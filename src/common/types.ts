import type { Issue } from '@/store/features/types'

type FetchMessages = {
  'fetch.anonymize': Issue['value'][]
  'fetch.resolve': void
}

export type UiMessages = {
  /**
   * It is closed by the state
   */
  'issues.set': Issue[]
  // 'ui.modal.close': void
}

export type MessageBusMessages = & UiMessages
  & FetchMessages

/**
 * Taken from pegasus module
 */
export type RemoveListenerCallback = () => void

export type TransformFn<TType> = (value: unknown, defaultValue: TType) => TType
