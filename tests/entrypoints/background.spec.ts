import {
  fakeBrowser,
  storage,
} from '#imports'
import { initPegasusTransport } from '@webext-pegasus/transport/background'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import background from '@/entrypoints/background'

vi.mock('@webext-pegasus/transport/background', () => ({
  initPegasusTransport: vi.fn(),
}))

describe('background Entrypoint', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    fakeBrowser.reset()
  })

  /**
   * On install the extension should clear the storage so that no old data is used.
   */
  it('should clear the storage on install', async () => {
    const storageKey = 'local:fake'
    await storage.setItem(storageKey, true)

    background.main()

    await fakeBrowser.runtime.onInstalled.trigger({
      reason: 'install',
      temporary: false,
    })

    const actual = await storage.getItem(storageKey)

    expect(actual).toBeNull()
  })

  it('should init the transport layer', async () => {
    background.main()

    expect(initPegasusTransport).toHaveBeenCalledOnce()
  })

  it('should not clear storage on update', async () => {
    const storageKey = 'local:fake'
    await storage.setItem(storageKey, true)

    background.main()

    await fakeBrowser.runtime.onInstalled.trigger({
      reason: 'update',
      temporary: false,
    })

    const actual = await storage.getItem(storageKey)

    expect(actual).toBe(true)
  })
})
