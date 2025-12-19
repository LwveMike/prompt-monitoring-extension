import type { ACTION_TYPES } from '@/utils/constants'

export type Issue = {
  value: string
}

export type ActionType = typeof ACTION_TYPES[number]

export type Change
  = & Issue
    & (
      | Record<'action', Extract<ActionType, 'anonymize'>>
      | Record<'action', Extract<ActionType, 'dismiss'>>
      | Record<'action', Extract<ActionType, 'keep'>>
  )

export type AnonymizationChange = Extract<Change, { action: Extract<ActionType, 'anonymize'> }>

export type DismissedIssue = Issue & Record<'expiresAt', number>

export type HistoricalIssue = Issue & {
  action: ActionType
  loggedAt: number
}

export type HistoricalIssueWithId = HistoricalIssue & Record<'id', string>

export type InitialState = {
  issues: Issue[]
  dismissedIssues: DismissedIssue[]
  changes: Change[]
  history: HistoricalIssueWithId[]
}
