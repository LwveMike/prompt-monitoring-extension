import { browser, defineBackground } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/background'
import { getLogger } from '@/utils/logger'

export default defineBackground(() => {
  const logger = getLogger('Background')

  initPegasusTransport()
  logger.info('Initialized transport layer')

  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      logger.info('Installed, clearing storage')
      browser.storage.local.clear()
    }
  })
})
