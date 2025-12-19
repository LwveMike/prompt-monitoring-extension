import { uiMessagingService } from '@/services/UiMessagingService'
import { hydrateStore, store } from '@/store'
import { issuesSlice } from '@/store/features/issues'
import { injectScriptCrossBrowser } from '@/utils/inject-script'
import { mount } from './main'

export default defineContentScript({
  matches: ['https://chatgpt.com/*'],
  runAt: 'document_idle',
  world: 'ISOLATED',
  cssInjectionMode: 'ui',
  async main(ctx) {
    await hydrateStore()

    await mount(ctx)

    injectScriptCrossBrowser(document, '/injected-main-world.js')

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
