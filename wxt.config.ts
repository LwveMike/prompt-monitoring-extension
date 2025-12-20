import { defineConfig } from 'wxt'

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
  imports: false,
  manifest: {
    name: 'prompt-monitoring-extension',
    permissions: ['storage'],
    web_accessible_resources: [
      {
        resources: ['injected-main-world.js'],
        matches: ['https://chatgpt.com/*'],
      },
    ],
  },
})
