import { CONVERSATION_API_REGEX, EMAIL_REGEX, URL_MATCH } from '@/utils/constants'
import { isObject } from './is-object'

export type TextMessagesMetadata = {
  index: number
  parts: ChatGPTUserTextMessage['content']['parts']
  messageRef: ChatGPTUserTextMessage
}

export type ChatGPTMessage = {
  author: {
    role: string
  }
  content: {
    content_type: string
    parts: unknown[]
  }
}

export type ChatGPTUserTextMessage = {
  author: {
    role: 'user'
  }
  content: {
    content_type: 'text'
    parts: string[]
  }
}

export type ParsedChatGPTBody = {
  messages: unknown[]
}

export type ChatGPTRequestContext = {
  body: ParsedChatGPTBody
  lastUserTextMessage: TextMessagesMetadata
  mappedEmailsToIndices: Map<string, number[]>
}

function isMessage(message: unknown): message is ChatGPTMessage {
  return (
    isObject(message)
    && 'author' in message
    && isObject(message.author)
    && 'role' in message.author
    && typeof message.author.role === 'string'
    && 'content' in message
    && isObject(message.content)
    && 'content_type' in message.content
    && typeof message.content.content_type === 'string'
    && 'parts' in message.content
    && Array.isArray(message.content.parts)
  )
}

function isUserTextMessage(message: ChatGPTMessage): message is ChatGPTUserTextMessage {
  const {
    author: { role },
    content,
  } = message

  return (
    role === 'user'
    && content.content_type === 'text'
    && Array.isArray(content.parts)
    && content.parts.every(part => typeof part == 'string')
  )
}

function extractTextMessagesMetadata(body: ParsedChatGPTBody) {
  return body.messages.reduce<TextMessagesMetadata[]>((accumulator, current, index) => {
    if (
      isMessage(current)
      && isUserTextMessage(current)
    ) {
      accumulator.push({
        index,
        parts: current.content.parts,
        messageRef: current,
      })
    }

    return accumulator
  }, [])
}

async function parseBody(request: Request) {
  try {
    const body: unknown = await request.json()

    validateBody(body)

    return body
  }
  catch (_) {
    return null
  }
}

/**
 * @throws {Error} If body is not valid
 */
function validateBody(body: unknown): asserts body is ParsedChatGPTBody {
  if (!isObject(body)) {
    throw new Error('Invalid body')
  }

  if (
    !('messages' in body
      && Array.isArray(body.messages))
  ) {
    throw new Error('Invalid body, missing messages')
  }
}

function mapEmailsOccurencesToPartsIndices(parts: ChatGPTUserTextMessage['content']['parts']) {
  return parts
    .reduce((accumulator, current, index) => {
      const raw = [...current.matchAll(EMAIL_REGEX)].map(value => value[0].toLocaleLowerCase())

      const uniq = new Set(raw)

      for (const email of uniq) {
        const newValue = accumulator.get(email) ?? []
        newValue.push(index)

        accumulator.set(email, newValue)
      }

      return accumulator
    }, new Map<string, number[]>())
}

function shouldReadBody(request: Request) {
  const url = new URL(request.url)

  return (
    request.method.toLocaleLowerCase() === 'post'
    && url.origin === URL_MATCH.origin
    && url.pathname.match(CONVERSATION_API_REGEX)
    && request.headers.get('content-type')?.toLowerCase() === 'application/json'
  )
}

export async function getChatGPTRequestContext(request: Request): Promise<ChatGPTRequestContext | null> {
  if (!shouldReadBody(request)) {
    return null
  }

  const body = await parseBody(request.clone())

  if (!body) {
    return null
  }

  const userTextMessage = extractTextMessagesMetadata(body)
  const lastUserTextMessage = userTextMessage.at(-1)

  if (!lastUserTextMessage) {
    return null
  }

  const mappedEmailsToIndices = mapEmailsOccurencesToPartsIndices(lastUserTextMessage.parts)

  if (mappedEmailsToIndices.size === 0) {
    return null
  }

  return {
    body,
    lastUserTextMessage,
    mappedEmailsToIndices,
  }
}
