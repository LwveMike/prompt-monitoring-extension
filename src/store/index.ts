import type { TypedAddListener, TypedStartListening } from '@reduxjs/toolkit'
import { configureStore } from '@reduxjs/toolkit'
import { dismissedStorageService } from '@/services/DismissedStorageService'
import { historyStorageService } from '@/services/HistoryStorageService'
import { getLogger } from '@/utils/logger'
import { issuesSlice } from './features/issues'
import { issuesListenerMiddleware } from './features/listener'

export const store = configureStore({
  reducer: {
    issues: issuesSlice.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(
        issuesListenerMiddleware.middleware,
      ),
})

export async function hydrateStore() {
  const logger = getLogger('Store')
  logger.info('Hydrating store')

  const [history, dismissedIssues] = await Promise.all([
    historyStorageService.read(),
    dismissedStorageService.read(),
  ])

  store.dispatch(issuesSlice.actions.setHistory(history))
  store.dispatch(issuesSlice.actions.setDismissedIssues(dismissedIssues))

  logger.info('Store hydrated')
}

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export type AppStartListening = TypedStartListening<RootState, AppDispatch>
export type AppAddListener = TypedAddListener<RootState, AppDispatch>
