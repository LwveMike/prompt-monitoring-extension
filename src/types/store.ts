import type { TypedAddListener, TypedStartListening } from '@reduxjs/toolkit'
import type { Change, DismissedIssue, HistoricalIssue, Issue } from './issues'
import type { store } from '@/store'

export type InitialState = {
  issues: Issue[]
  dismissedIssues: DismissedIssue[]
  changes: Change[]
  history: HistoricalIssueWithId[]
}

export type HistoricalIssueWithId = HistoricalIssue & Record<'id', string>

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export type AppStartListening = TypedStartListening<RootState, AppDispatch>
export type AppAddListener = TypedAddListener<RootState, AppDispatch>
