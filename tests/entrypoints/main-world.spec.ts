import type { ChatGPTUserTextMessage } from '@/utils/chatgpt-parser'
import { initPegasusTransport } from '@webext-pegasus/transport/window'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import injectedMainWorld from '@/entrypoints/main-world'
import { getChatGPTRequestContext } from '@/utils/chatgpt-parser'
import { EXTENSION_NAMESPACE } from '@/utils/constants'

const mainMessagingMocks = vi.hoisted(() => ({
  sendIssuesSet: vi.fn(),
  listenAndHandleFetchResolve: vi.fn(),
  listenAndHandleFetchAnonymize: vi.fn(),
  cleanup: vi.fn(),
}))

vi.mock('#imports', () => ({
  defineUnlistedScript: (config: any) => config,
}))

vi.mock('@webext-pegasus/transport/window', () => ({
  initPegasusTransport: vi.fn(),
}))

vi.mock('@/services/MainMessaginService', () => ({
  MainMessagingService: {
    create: () => ({
      listenAndHandleFetchResolve: mainMessagingMocks.listenAndHandleFetchResolve,
      listenAndHandleFetchAnonymize: mainMessagingMocks.listenAndHandleFetchAnonymize,
      sendIssuesSet: mainMessagingMocks.sendIssuesSet,
      cleanup: mainMessagingMocks.cleanup,
    }),
  },
}))

vi.mock('@/utils/chatgpt-parser', () => ({
  getChatGPTRequestContext: vi.fn(),
}))

vi.mock('@/utils/logger', () => ({
  getLogger: vi.fn(() => {
    return {
      info: vi.fn(),
    }
  }),
}))

describe('injected main world entrypoint', () => {
  let originalFetch: typeof fetch
  let cleanupFn: (() => void) | undefined
  let storedResolveHandler: (() => Promise<void>) | undefined
  let storedAnonymizeHandler: (() => Promise<void>) | undefined
  let storedEmailMap: Map<string, number[]> | undefined
  let storedMessageRef: ChatGPTUserTextMessage | undefined
  let mockFetch: ReturnType<typeof vi.fn>

  const resetStoredHandlers = () => {
    storedResolveHandler = undefined
    storedAnonymizeHandler = undefined
    storedEmailMap = undefined
    storedMessageRef = undefined
  }

  const setupMessagingHandlers = () => {
    mainMessagingMocks.listenAndHandleFetchResolve.mockImplementation((handler: () => Promise<void>) => {
      storedResolveHandler = handler
    })
    mainMessagingMocks.listenAndHandleFetchAnonymize.mockImplementation(
      (handler: () => Promise<void>, mapped: Map<string, number[]>, messageRef: ChatGPTUserTextMessage) => {
        storedAnonymizeHandler = handler
        storedEmailMap = mapped
        storedMessageRef = messageRef
      },
    )
  }

  const stubFetch = () => {
    mockFetch = vi.fn().mockResolvedValue(new Response('ok'))
    vi.stubGlobal('fetch', mockFetch)
  }

  beforeEach(() => {
    vi.resetAllMocks()
    originalFetch = globalThis.fetch
    resetStoredHandlers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    globalThis.fetch = originalFetch
    cleanupFn?.()
  })

  it('initializes transport and overrides fetch', async () => {
    stubFetch()
    const initialRef = globalThis.fetch

    cleanupFn = await injectedMainWorld.main()

    expect(globalThis.fetch).not.toStrictEqual(initialRef)
    expect(initPegasusTransport).toHaveBeenCalledWith({ namespace: EXTENSION_NAMESPACE })
  })

  describe('when fetch is proxied', () => {
    beforeEach(() => {
      stubFetch()
      setupMessagingHandlers()
    })

    it('forwards fetch calls when no context is available', async () => {
      const mocked = vi.mocked(getChatGPTRequestContext).mockResolvedValue(null)

      cleanupFn = injectedMainWorld.main()

      const response = await fetch('https://chatgpt.com/backend-api/conversation', { method: 'POST' })

      expect(response).toBeInstanceOf(Response)
      expect(mocked).toHaveBeenCalledOnce()
      expect(mockFetch).toHaveBeenCalledOnce()
      expect(mainMessagingMocks.sendIssuesSet).not.toHaveBeenCalled()
      expect(mainMessagingMocks.listenAndHandleFetchResolve).not.toHaveBeenCalled()
      expect(mainMessagingMocks.listenAndHandleFetchAnonymize).not.toHaveBeenCalled()
    })

    it('proxies fetch, sends issues, and resolves via resolve handler', async () => {
      const messageRef: ChatGPTUserTextMessage = {
        author: { role: 'user' },
        content: { content_type: 'text', parts: ['Email test@example.com'] },
      }
      const mappedEmailsToIndices = new Map([['test@example.com', [0]]])
      vi.mocked(getChatGPTRequestContext).mockResolvedValue({
        body: { messages: [messageRef] },
        lastUserTextMessage: {
          index: 0,
          parts: messageRef.content.parts,
          messageRef,
        },
        mappedEmailsToIndices,
      })

      cleanupFn = injectedMainWorld.main()

      const fetchPromise = fetch('https://chatgpt.com/backend-api/conversation', { method: 'POST' })
      await Promise.resolve()
      await Promise.resolve()

      expect(mainMessagingMocks.sendIssuesSet).toHaveBeenCalledWith([{ value: 'test@example.com' }])
      expect(mainMessagingMocks.listenAndHandleFetchResolve).toHaveBeenCalledOnce()
      expect(mainMessagingMocks.listenAndHandleFetchAnonymize).toHaveBeenCalledOnce()
      expect(storedEmailMap).toBe(mappedEmailsToIndices)
      expect(storedMessageRef).toBe(messageRef)
      expect(mockFetch).not.toHaveBeenCalled()

      expect(storedResolveHandler).toBeTypeOf('function')
      await storedResolveHandler?.()
      await expect(fetchPromise).resolves.toBeInstanceOf(Response)
      expect(mockFetch).toHaveBeenCalledOnce()
    })

    it('resolves anonymize handler using the provided body', async () => {
      const messageRef: ChatGPTUserTextMessage = {
        author: { role: 'user' },
        content: { content_type: 'text', parts: ['Email test@example.com'] },
      }
      const body = { messages: [messageRef] }
      const mappedEmailsToIndices = new Map([['test@example.com', [0]]])
      vi.mocked(getChatGPTRequestContext).mockResolvedValue({
        body,
        lastUserTextMessage: {
          index: 0,
          parts: messageRef.content.parts,
          messageRef,
        },
        mappedEmailsToIndices,
      })

      cleanupFn = injectedMainWorld.main()

      const fetchPromise = fetch('https://chatgpt.com/backend-api/conversation', { method: 'POST' })
      await Promise.resolve()
      await Promise.resolve()

      expect(storedAnonymizeHandler).toBeTypeOf('function')
      await storedAnonymizeHandler?.()

      const response = await fetchPromise
      expect(response).toBeInstanceOf(Response)
      expect(mockFetch).toHaveBeenCalledOnce()

      const request = mockFetch.mock.calls[0]?.[0] as Request
      const requestBody = await request.clone().json()
      expect(requestBody).toEqual(body)
    })
  })
})
