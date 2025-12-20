import type { Issue } from '@/types/issues'

type FetchMessages = {
  'fetch.anonymize': Issue['value'][]
  'fetch.resolve': void
}

type UiMessages = {
  'issues.set': Issue[]
}

export type MessageBusMessages
  = & UiMessages
    & FetchMessages

/**
 * Taken from pegasus module
 */
export type RemoveListenerCallback = () => void
