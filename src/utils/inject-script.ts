import type { PublicPath } from 'wxt/browser'
import { browser } from 'wxt/browser'

/**
 * This is needed because, the injectScript from WXT doesn't work for firefox, because firefox has sctricter CSP rules
 */
export function injectScriptCrossBrowser(
  document: Document,
  path: PublicPath,
) {
  return new Promise<void>((resolve) => {
    const scriptElement = document.createElement('script')
    scriptElement.src = browser.runtime.getURL(path)
    scriptElement.async = true
    document.documentElement.appendChild(scriptElement)

    scriptElement.addEventListener('load', () => {
      scriptElement.remove()
      resolve()
    }, { once: true })
  })
}
