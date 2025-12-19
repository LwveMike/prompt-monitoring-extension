import consola from 'consola'

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      consola.info('Installed, clearing storage')
      browser.storage.local.clear()
    }
  })
})
