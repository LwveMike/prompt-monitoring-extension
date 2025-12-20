import type { RootState } from '@/types/store'
import { createSelector } from '@reduxjs/toolkit'
import { toSorted } from '@/utils/array'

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
  history => toSorted(history, (a, b) => b.loggedAt - a.loggedAt),
)

export const selectSortedDismissedIssues = createSelector(
  [
    (state: RootState) => state.issues.dismissedIssues,
  ],
  dismissed => toSorted(dismissed, (a, b) => b.expiresAt - a.expiresAt),
)
