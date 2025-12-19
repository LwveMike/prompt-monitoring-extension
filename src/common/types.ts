type Issue = {
  email: string
}

type FetchMessages = {
  'fetch.resolved': void
}

export type MessageBusMessages
  = & {
    'ui.modal.open': Issue[]
    'ui.modal.close': void
  }
  & FetchMessages
