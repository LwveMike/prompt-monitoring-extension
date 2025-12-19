import type { AppStartListening } from '..'
import { createListenerMiddleware } from '@reduxjs/toolkit'
import { dismissedStorageService } from '@/services/DismissedStorageService'
import { historyStorageService } from '@/services/HistoryStorageService'
import { issuesSlice } from './issues'
import { selectActiveIssues } from './selectors'
import { applyChanges, fetchResolve } from './thunks'

export const issuesListenerMiddleware = createListenerMiddleware()

const startListening = issuesListenerMiddleware.startListening as AppStartListening

startListening({
  // actionCreator: issuesSlice.actions.addChange,
  matcher: (action) => {
    return issuesSlice.actions.addChange.match(action)
      || issuesSlice.actions.set.match(action)
  },
  effect: async (_, api) => {
    const state = api.getState()
    const activeIssues = selectActiveIssues(state)

    if (activeIssues.length === 0) {
      if (state.issues.changes.length === 0) {
        api.dispatch(fetchResolve())

        return
      }

      api.dispatch(applyChanges())
    }
  },
})

startListening({
  actionCreator: issuesSlice.actions.setDismissedIssues,
  effect: async (_, api) => {
    await dismissedStorageService.write(api.getState().issues.dismissedIssues)
  },
})

startListening({
  actionCreator: issuesSlice.actions.appendHistory,
  effect: async (_, api) => {
    const issuesWithoutId = api.getState().issues.history.map(({ id, ...issue }) => issue)

    await historyStorageService.write(issuesWithoutId)
  },
})
