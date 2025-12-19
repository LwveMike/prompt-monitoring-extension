import type { ActionType } from '@/store/features/types'
import { ACTION_TYPES } from '@/utils/constants'

export function isValidAction(action: string): action is ActionType {
  return ACTION_TYPES.includes(action as ActionType)
}
