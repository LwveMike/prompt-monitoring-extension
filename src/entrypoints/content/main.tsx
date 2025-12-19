import type { ContentScriptContext } from '#imports'
import { createShadowRootUi } from '#imports'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from '@/store'
import App from './App'

export async function mount(ctx: ContentScriptContext) {
  const ui = await createShadowRootUi(ctx, {
    name: 'prompt-monitoring-extension',
    position: 'overlay',
    anchor: 'body',
    isolateEvents: true,
    onMount: (container) => {
      const app = document.createElement('div')
      container.append(app)

      const root = createRoot(app)

      root.render(
        <Provider store={store}>
          <App />
        </Provider>,
      )
      return root
    },
    onRemove: (root) => {
      root?.unmount()
    },
  })

  ui.mount()
}
