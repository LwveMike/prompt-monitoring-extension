import type { RootState } from '..'
import { createSelector } from '@reduxjs/toolkit'

export const selectActiveIssues = createSelector(
  [
    (state: RootState) => state.issues.issues,
    (state: RootState) => state.issues.dismissedIssues,
  ],
  (issues, dismissedIssues) => {
    const now = Date.now()
    const dismissedValues = new Set(
      dismissedIssues
        .filter(({ expiresAt }) => expiresAt > now)
        .map(({ value }) => value),
    )

    return issues.filter(({ value }) => !dismissedValues.has(value))
  },
)

export const selectIsModalOpen = createSelector(
  [selectActiveIssues],
  activeIssues => activeIssues.length > 0,
)

export const selectSortedHistory = createSelector(
  [
    (state: RootState) => state.issues.history,
  ],
  history => history.toSorted((a, b) => b.loggedAt - a.loggedAt),
)

export const selectSortedDismissedIssues = createSelector(
  [
    (state: RootState) => state.issues.dismissedIssues,
  ],
  dismissed => dismissed.toSorted((a, b) => b.expiresAt - a.expiresAt),
)
