import { ContentScriptContext, fakeBrowser, injectScript } from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/content-script'
import { afterEach, assert, beforeEach, describe, expect, it, vi } from 'vitest'
import contentEntrypoint from '@/entrypoints/content/index'
import { injectScriptFirefox } from '@/utils/inject-script-firefox'

const MAIN_WORLD_SCRIPT_NAME = '/main-world.js'

vi.mock('@webext-pegasus/transport/content-script', () => ({
  initPegasusTransport: vi.fn(),
}))

vi.mock('@webext-pegasus/transport', () => ({
  definePegasusMessageBus: vi.fn(() => {
    return {
      onMessage: vi.fn(),
    }
  }),
}))

vi.mock('@/utils/inject-script-firefox', () => ({
  injectScriptFirefox: vi.fn(),
}))

vi.mock('wxt/utils/inject-script', () => ({
  injectScript: vi.fn(),
}))

describe('content script entrypoint', () => {
  beforeEach(() => {
    fakeBrowser.reset()
  })

  it('should init the transport layer', async () => {
    const ctx = new ContentScriptContext('test')
    await contentEntrypoint.main(ctx)

    expect(initPegasusTransport).toHaveBeenCalledOnce()
  })

  describe('chrome', () => {
    beforeEach(() => {
      vi.stubEnv('BROWSER', 'chrome')
      vi.resetAllMocks()
    })

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('should inject the main world using injectScript function', async () => {
      const ctx = new ContentScriptContext('test')
      await contentEntrypoint.main(ctx)

      const mockedInjectScript = vi.mocked(injectScript)

      expect(mockedInjectScript).toHaveBeenCalledOnce()
      expect(mockedInjectScript).toHaveBeenCalledWith(MAIN_WORLD_SCRIPT_NAME)
    })
  })

  describe('firefox', () => {
    beforeEach(() => {
      vi.stubEnv('BROWSER', 'firefox')
      vi.resetAllMocks()
    })

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('should inject the main world script using the cross-browser injection function', async () => {
      const ctx = new ContentScriptContext('test')
      await contentEntrypoint.main(ctx)

      const mockedInjectScriptFirefox = vi.mocked(injectScriptFirefox)

      expect(mockedInjectScriptFirefox).toHaveBeenCalledOnce()

      assert.isDefined(mockedInjectScriptFirefox.mock.calls[0])
      expect(mockedInjectScriptFirefox.mock.calls[0][1]).toStrictEqual(MAIN_WORLD_SCRIPT_NAME)
    })
  })
})
