import type { PublicPath } from 'wxt/browser'
import consola from 'consola'

/**
 * This is needed because, the injectScript from WXT doesn't workf for firefox, because firefox has sctricter CSP rules
 */
export function injectScriptCrossBrowser(
  document: Document,
  path: PublicPath,
) {
  const logger = consola.withTag('injectScriptCrossBrowser')

  const scriptElement = document.createElement('script')
  scriptElement.src = browser.runtime.getURL(path)
  scriptElement.async = false
  document.documentElement.appendChild(scriptElement)

  logger.info('Inject MAIN world script')

  scriptElement.addEventListener('load', () => {
    logger.info('MAIN world script injected')

    scriptElement.remove()
  }, { once: true })
}
