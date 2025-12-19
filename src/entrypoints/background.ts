import { browser, defineBackground } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/background'
import consola from 'consola'

export default defineBackground(() => {
  initPegasusTransport()

  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      consola.info('Installed, clearing storage')
      browser.storage.local.clear()
    }
  })
})
