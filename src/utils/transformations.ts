import consola from 'consola'
import { CONVERSATION_API_REGEX, EMAIL_REGEX, URL_MATCH } from '@/utils/constants'
import { isObject } from './isObject'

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

export function isMessage(message: unknown): message is ChatGPTMessage {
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

export function isUserTextMessage(message: ChatGPTMessage): message is ChatGPTUserTextMessage {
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

export function extractTextMessagesMetadata(body: ParsedChatGPTBody) {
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

export async function parseBody(request: Request) {
  try {
    const body: unknown = await request.json()

    validateBody(body)

    return body
  }
  catch (err) {
    consola.error('Failed to parse body', err)

    return null
  }
}

/**
 * @throws {Error} If body is not valid
 */
export function validateBody(body: unknown): asserts body is ParsedChatGPTBody {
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

export function mapEmailsOccurencesToPartsIndices(parts: ChatGPTUserTextMessage['content']['parts']) {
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

export function shouldReadBody(request: Request) {
  const url = new URL(request.url)

  return (
    request.method.toLocaleLowerCase() === 'post'
    && url.origin === URL_MATCH.origin
    && url.pathname.match(CONVERSATION_API_REGEX)
  )
}

export async function getMappedEmailsToIndices(
  request: Request,
) {
  const body = await parseBody(request)

  if (!body) {
    consola.info('No valid body')

    return new Map()
  }

  const userTextMessage = extractTextMessagesMetadata(body)

  const lastUserTextMessage = userTextMessage.at(-1)

  if (!lastUserTextMessage) {
    consola.info('No last user text message')

    return new Map()
  }

  return mapEmailsOccurencesToPartsIndices(lastUserTextMessage.parts)
}
