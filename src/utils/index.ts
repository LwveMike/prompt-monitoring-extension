import type { ActionType } from '@/store/features/types'

export function isValidAction(action: string): action is ActionType {
  return ACTION_TYPES.includes(action as ActionType)
}
