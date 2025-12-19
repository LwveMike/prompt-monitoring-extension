import type { MessageBusMessages } from '@/common/types'
import { definePegasusMessageBus } from '@webext-pegasus/transport'
import { initPegasusTransport } from '@webext-pegasus/transport/window'
import consola from 'consola'
import { EXTENSION_NAMESPACE } from '@/utils/constants'

export default defineUnlistedScript(() => {
  initPegasusTransport({ namespace: EXTENSION_NAMESPACE })
  consola.log('Hello from the main world')

  const bus = definePegasusMessageBus<MessageBusMessages>()

  const proxiedFetch = new Proxy(fetch, {
    async apply(target, thisArg, argumentsList: Parameters<typeof fetch>) {
      consola.debug('Called fetch')

      const request = new Request(...argumentsList)
      const method = request.method.toLocaleLowerCase()
      const url = new URL(request.url)

      if (method !== 'post') {
        return target.apply(thisArg, [request])
      }

      if (url.origin !== URL_MATCH.origin) {
        consola.info('Different origin')

        return target.apply(thisArg, [request])
      }

      if (!url.pathname.match(CONVERSATION_API_REGEX)) {
        consola.info('Different pathname')

        return target.apply(thisArg, [request])
      }

      consola.info('IN conversations, not sending')

      // TODO: maybe I should target to 2022 for a wider range of compatibility and should create a separate personal withResolvers that will do the same thing
      const { resolve, promise } = Promise.withResolvers<Response>()

      const removeResolveListener = bus.onMessage('fetch.resolved', async () => {
        consola.info('RESOLVED')
        removeResolveListener()

        await bus.sendMessage('ui.modal.close', undefined, 'content-script')
        const result = await target.apply(thisArg, [request])
        resolve(result)
      })

      await bus.sendMessage('ui.modal.open', [{ email: 'mihai@mihai.com' }], 'content-script')

      return promise
    },
  })

  Reflect.set(globalThis, 'fetch', proxiedFetch)
})
