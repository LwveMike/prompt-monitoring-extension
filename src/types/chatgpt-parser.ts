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
