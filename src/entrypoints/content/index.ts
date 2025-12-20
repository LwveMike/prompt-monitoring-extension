import { defineContentScript, injectScript } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/content-script'
import { UiMessagingService } from '@/services/UiMessagingService'
import { hydrateStore, store } from '@/store'
import { issuesSlice } from '@/store/features/issues'
import { EXTENSION_NAMESPACE } from '@/utils/constants'
import { injectScriptCrossBrowser } from '@/utils/inject-script'
import { getLogger } from '@/utils/logger'
import { mount } from './main'

export default defineContentScript({
  matches: ['https://chatgpt.com/*'],
  runAt: 'document_end',
  world: 'ISOLATED',
  cssInjectionMode: 'ui',
  async main(ctx) {
    const logger = getLogger('ContentScript')

    initPegasusTransport({ allowWindowMessagingForNamespace: EXTENSION_NAMESPACE })
    logger.info('Pegasus transport initialized')

    const uiMessagingService = UiMessagingService.create()

    if (import.meta.env.BROWSER === 'firefox') {
      await injectScriptCrossBrowser(document, '/injected-main-world.js')
    }
    else {
      await injectScript('/injected-main-world.js')
    }

    await hydrateStore()
    await mount(ctx)

    uiMessagingService.registerIssuesSet({
      onSetIssues: (issues) => {
        store.dispatch(issuesSlice.actions.set(issues))
      },
    })

    return () => {
      uiMessagingService.cleanup()
    }
  },
})
