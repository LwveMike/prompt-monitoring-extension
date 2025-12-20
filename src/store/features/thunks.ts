import type { AnonymizationChange } from '@/types/issues'
import type { RootState } from '@/types/store'
import { createAsyncThunk } from '@reduxjs/toolkit'
import { UiMessagingService } from '@/services/UiMessagingService'
import { groupBy } from '@/utils/array'
import { DISMISSAL_TIME } from '@/utils/constants'
import { issuesSlice } from './issues'
import { selectActiveIssues } from './selectors'

export const fetchResolve = createAsyncThunk<void, void, { state: RootState }>(
  'issues/fetchResolve',
  async () => {
    const uiMessagingService = UiMessagingService.getInstance()

    await uiMessagingService.sendFetchResolve()
  },
)

export const applyChanges = createAsyncThunk<void, void, { state: RootState }>(
  'issues/applyChanges',
  async (_, api) => {
    const uiMessagingService = UiMessagingService.getInstance()

    const state = api.getState()
    const changes = state.issues.changes
    const grouped = groupBy(changes, ({ action }) => action)

    const anonymizationChanges = (grouped.anonymize ?? []) as AnonymizationChange[]

    if (anonymizationChanges.length > 0) {
      await uiMessagingService.sendFetchAnonymize(
        anonymizationChanges.map(({ value }) => value),
      )
    }
    else {
      await uiMessagingService.sendFetchResolve()
    }

    const now = Date.now()
    const newValues = changes.map(({ value, action }) => ({ value, action, loggedAt: now }))
    api.dispatch(issuesSlice.actions.appendHistory(newValues))

    const dismissalChanges = (grouped.dismiss ?? [])
    if (dismissalChanges.length > 0) {
      const expiresAt = Date.now() + DISMISSAL_TIME

      const newValue = [
        ...state.issues.dismissedIssues,
        ...dismissalChanges.map(({ value }) => ({ value, expiresAt })),
      ]

      api.dispatch(issuesSlice.actions.setDismissedIssues(newValue))
    }
  },
)

export const anonymizeAll = createAsyncThunk<void, void, { state: RootState }>(
  'issues/anonymizeAll',
  async (_, api) => {
    const activeIssues = selectActiveIssues(api.getState())

    for (const { value } of activeIssues) {
      api.dispatch(issuesSlice.actions.addChange({
        value,
        action: 'anonymize',
      }))
    }
  },
)

export const keepAll = createAsyncThunk<void, void, { state: RootState }>(
  'issues/keepAll',
  async (_, api) => {
    const activeIssues = selectActiveIssues(api.getState())

    for (const { value } of activeIssues) {
      api.dispatch(issuesSlice.actions.addChange({
        value,
        action: 'keep',
      }))
    }
  },
)
