import type { MessageBusMessages } from '@/common/types'
import { definePegasusMessageBus } from '@webext-pegasus/transport'
import { initPegasusTransport } from '@webext-pegasus/transport/content-script'
import consola from 'consola/browser'
import { injectScriptCrossBrowser } from '@/utils/inject-script'

export default defineContentScript({
  matches: ['https://chatgpt.com/*'],
  runAt: 'document_idle',
  world: 'ISOLATED',
  async main() {
    initPegasusTransport({ allowWindowMessagingForNamespace: EXTENSION_NAMESPACE })

    const logger = consola.withTag('CONTENT_SCRIPT')

    injectScriptCrossBrowser(document, '/injected-main-world.js')

    const bus = definePegasusMessageBus<MessageBusMessages>()

    bus.onMessage('ui.modal.open', async ({ data }) => {
      logger.info('OPEN MODAL')
      logger.info('PAYLOAD', data)

      const removeUiModalCloseListener = bus.onMessage('ui.modal.close', () => {
        removeUiModalCloseListener()
        logger.info('CLOSE MODAL')
      })

      await bus.sendMessage('fetch.resolved', undefined, 'window')
    })
  },
})
