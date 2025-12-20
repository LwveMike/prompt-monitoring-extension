import { assert, describe, expect, it } from 'vitest'
import { getChatGPTRequestContext } from '@/utils/chatgpt-parser'

const CHATGPT_CONVERSATION_URL = 'https://chatgpt.com/backend-api/conversation'

function buildRequest(body: unknown) {
  return new Request(CHATGPT_CONVERSATION_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

describe('getChatGPTRequestContext', () => {
  it.each([
    { condition: 'request method is not POST', request: new Request(CHATGPT_CONVERSATION_URL, { method: 'GET' }) },
    {
      condition: 'content-type is not application/json',
      request: new Request(CHATGPT_CONVERSATION_URL, {
        method: 'POST',
        headers: {
          'content-type': 'text/plain',
        },
      }),
    },
    {
      condition: 'request url does not match',
      request: new Request('https://example.com/api/conversation', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
      }),
    },
    {
      condition: 'request pathname does not match',
      request: new Request('https://chatgpt.com/fake-path', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
      }),
    },
  ])('should return null when $condition', async ({ request }) => {
    expect(await getChatGPTRequestContext(request)).toBeNull()
  })

  it('returns null when body has no user text messages', async () => {
    const request = buildRequest({
      messages: [
        {
          author: { role: 'assistant' },
          content: { content_type: 'text', parts: ['Hello'] },
        },
      ],
    })

    await expect(getChatGPTRequestContext(request)).resolves.toBeNull()
  })

  it('returns null when last user message has no emails', async () => {
    const request = buildRequest({
      messages: [
        {
          author: { role: 'user' },
          content: { content_type: 'text', parts: ['No sensitive info here'] },
        },
      ],
    })

    await expect(getChatGPTRequestContext(request)).resolves.toBeNull()
  })

  it('returns context with email indices for the last user message', async () => {
    const request = buildRequest({
      messages: [
        {
          author: { role: 'user' },
          content: { content_type: 'text', parts: ['first@example.com'] },
        },
        {
          author: { role: 'user' },
          content: {
            content_type: 'text',
            parts: [
              'Send email here: TEST@example.com and test@example.com',
              'No email here',
              'Secondary user@domain.com and USER@DOMAIN.COM, test@Example.com',
            ],
          },
        },
      ],
    })

    const context = await getChatGPTRequestContext(request)

    assert.isNotNull(context)

    expect(context.lastUserTextMessage.index).toBe(1)
    expect(context.mappedEmailsToIndices).toStrictEqual(new Map([
      ['test@example.com', [0, 2]],
      ['user@domain.com', [2]],
    ]))
  })
})
