import { defineUnlistedScript } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/window'
import consola from 'consola'
import { MainMessagingService } from '@/services/MainMessaginService'
import { EXTENSION_NAMESPACE } from '@/utils/constants'
import { extractTextMessagesMetadata, mapEmailsOccurencesToPartsIndices, parseBody, shouldReadBody } from '@/utils/transformations'

export default defineUnlistedScript({
  main: () => {
    initPegasusTransport({ namespace: EXTENSION_NAMESPACE })

    const mainWorldMessager = MainMessagingService.create()

    const logger = consola.withTag('TrappedFetch')
    logger.level = 5

    const proxiedFetch = new Proxy(fetch, {
      async apply(target, thisArg, argumentsList: Parameters<typeof fetch>) {
        logger.debug('Called fetch')

        const request = new Request(...argumentsList)

        if (!shouldReadBody(request)) {
          return target.apply(thisArg, [request])
        }

        logger.debug('Criteria met for reading body')

        const body = await parseBody(request.clone())

        if (!body) {
          logger.debug('Body is invalid or empty')

          return target.apply(thisArg, [request])
        }

        const userTextMessage = extractTextMessagesMetadata(body)

        const lastUserTextMessage = userTextMessage.at(-1)

        if (!lastUserTextMessage) {
          logger.debug('Last user text message is not found')

          return target.apply(thisArg, [request])
        }

        const mappedEmailsToIndices = mapEmailsOccurencesToPartsIndices(lastUserTextMessage.parts)

        const emails = [...mappedEmailsToIndices.keys()]

        if (emails.length === 0) {
          logger.debug('No active emails')

          return target.apply(thisArg, [request])
        }

        const {
          promise,
          resolve,
        } = Promise.withResolvers<Response>()

        mainWorldMessager.listenAndHandleFetchResolve(async () => {
          resolve(await target.apply(thisArg, [request]))
        })

        mainWorldMessager.listenAndHandleFetchAnonymize(
          async () => {
            resolve(await target.apply(thisArg, [new Request(request, { body: JSON.stringify(body) })]))
          },
          mappedEmailsToIndices,
          lastUserTextMessage.messageRef,
        )

        const vals = emails.map(value => ({ value }))

        await mainWorldMessager.sendIssuesSet(vals)

        return promise
      },
    })

    Reflect.set(globalThis, 'fetch', proxiedFetch)

    return () => {
      mainWorldMessager.cleanup()
    }
  },
})
