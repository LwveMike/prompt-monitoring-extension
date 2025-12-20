import { defineUnlistedScript } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/window'
import { MainMessagingService } from '@/services/MainMessaginService'
import { getChatGPTRequestContext } from '@/utils/chatgpt-parser'
import { EXTENSION_NAMESPACE } from '@/utils/constants'
import { createPromiseWithResolvers } from '@/utils/create-promise-with-resolvers'
import { getLogger } from '@/utils/logger'

export default defineUnlistedScript({
  main: () => {
    const logger = getLogger('MainWorld')

    initPegasusTransport({ namespace: EXTENSION_NAMESPACE })
    logger.info('Initialized transport layer')

    const mainWorldMessager = MainMessagingService.create()

    const proxiedFetch = new Proxy(fetch, {
      async apply(target, thisArg, argumentsList: Parameters<typeof fetch>) {
        const request = new Request(...argumentsList)

        const context = await getChatGPTRequestContext(request)

        if (!context) {
          return target.apply(thisArg, [request])
        }

        const { body, lastUserTextMessage, mappedEmailsToIndices } = context

        const { promise, resolve } = createPromiseWithResolvers<Response>()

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

        const emails = [...mappedEmailsToIndices.keys()].map(value => ({ value }))
        await mainWorldMessager.sendIssuesSet(emails)

        return promise
      },
    })

    Reflect.set(globalThis, 'fetch', proxiedFetch)

    return () => {
      logger.info('Cleaning up')
      mainWorldMessager.cleanup()
    }
  },
})
