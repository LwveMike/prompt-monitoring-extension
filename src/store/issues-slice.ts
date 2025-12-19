// import type { AppStartListening, RootState } from '.'
// import { createListenerMiddleware, createSelector, createSlice } from '@reduxjs/toolkit'
// import { dismissedStorageService } from '@/services/dismissed-storage-service'
// import { historyStorageService } from '@/services/history-storage-service'

// export type Issue = {
//   value: string
//   detectedAt: number
//   dismissedAt?: number
// }

// export type ActionType = 'anonymize' | 'keep' | 'dismiss'

// type BaseIssueData = {
//   value: string
// }

// export type Change
//   = & BaseIssueData
//     & (
//       | Record<'type', Extract<ActionType, 'anonymize'>>
//       | Record<'type', Extract<ActionType, 'dismiss'>>
//       | Record<'type', Extract<ActionType, 'keep'>>
//   )

// export type AnonymizationChange = Extract<Change, { type: Extract<ActionType, 'anonymize'> }>

// export type DismissedIssue
//   = & BaseIssueData
//     & {
//       expiresAt: number
//     }

// export type HistoricalIssue = {
//   value: string
//   action: ActionType
//   loggedAt: number
// }

// // export const closeModal = createAsyncThunk(
// //   'issues/closeModal',
// //   async () => {
// //     await uiMessagingService.sendFetchResolve()
// //   },
// // )

// type InitialState = {
//   issues: Issue[]
//   dismissedIssues: DismissedIssue[]
//   isModalOpen: boolean
//   changes: Change[]
//   history: HistoricalIssue[]
// }

// export const issuesSlice = createSlice({
//   name: 'issues',
//   initialState: {
//     issues: [] as Issue[],
//     dismissedIssues: [] as DismissedIssue[],
//     isModalOpen: false as boolean,
//     changes: [] as Change[],
//     history: [] as HistoricalIssue[],
//   } satisfies InitialState,
//   reducers: (create) => {
//     return {
//       openModal: create.reducer<void>((state, _) => {
//         return {
//           ...state,
//           isModalOpen: true,
//         }
//       }),
//       set: create.reducer<Issue[]>((state, action) => {
//         return {
//           ...state,
//           issues: action.payload,
//         }
//       }),
//       clear: create.reducer((state) => {
//         return {
//           ...state,
//           issues: [],
//         }
//       }),
//       addChange: create.reducer<Change>((state, action) => {
//         const newIssues = state.issues.filter(issue => issue.value !== action.payload.value)

//         return {
//           ...state,
//           issues: newIssues,
//           changes: [...state.changes, action.payload],
//         }
//       }),
//       setDismissedIssues: create.reducer<DismissedIssue[]>((state, action) => {
//         const stillDismissedIssues = action.payload.filter(issue => issue.expiresAt > Date.now())

//         return {
//           ...state,
//           dismissedIssues: stillDismissedIssues,
//         }
//       }),
//       setHistory: create.reducer<HistoricalIssue[]>((state, action) => {
//         return {
//           ...state,
//           history: action.payload,
//         }
//       }),
//       // appendHistory: create.reducer<HistoricalIssue[]>((state, action) => {
//       //   const newValue = [...state.history, ...action.payload]

//       //   return {
//       //     ...state,
//       //     history: newValue,
//       //   }
//       // }),
//       logChangesToHistory: create.reducer<Change[]>((state, action) => {
//         const now = Date.now()

//         const values = action.payload.map((change) => {
//           return {
//             value: change.value,
//             action: change.type,
//             loggedAt: now,
//           }
//         })

//         const newValue = [...state.history, ...values]

//         return {
//           ...state,
//           history: newValue,
//         }
//       }),
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // .addCase(closeModal.pending, () => {
//       //   consola.info('pending close modal')
//       // })
//       // .addCase(closeModal.fulfilled, (state) => {
//       //   return {
//       //     ...state,
//       //     isModalOpen: false,
//       //   }
//       // })
//       .addCase(applyChanges.fulfilled, (state) => {
//         return {
//           ...state,
//           changes: [],
//           isModalOpen: false,
//         }
//       })
//   },
// })

// export const selectActiveIssues = createSelector(
//   [(state: RootState) => state.issues.issues],
//   issues => issues.filter(i => !i.dismissedAt),
// )

// export const selectIsModalOpen = createSelector(
//   [
//     (state: RootState) => state.issues.isModalOpen,
//     selectActiveIssues,
//   ],
//   (isModalOpen, activeIssues) => isModalOpen && activeIssues.length > 0,
// )

// export const issuesListenerMiddleware = createListenerMiddleware()

// const startListening = issuesListenerMiddleware.startListening as AppStartListening

// startListening({
//   // predicate: (_, currentState) => {
//   //   const activeIssues = selectActiveIssues(currentState)

//   //   console.log('aaaactive', activeIssues)
//   //   return activeIssues.length === 0 && currentState.issues.changes.length > 0
//   // },
//   actionCreator: issuesSlice.actions.addChange,
//   effect: async (_, api) => {
//     const state = api.getState()
//     const activeIssues = selectActiveIssues(state)

//     if (activeIssues.length === 0 && state.issues.changes.length > 0) {
//       console.log('All issues resolved, applying changes')
//       api.dispatch(applyChanges())
//     }
//   },
// })

// startListening({
//   actionCreator: issuesSlice.actions.setDismissedIssues,
//   effect: async (_, api) => {
//     await dismissedStorageService.write(api.getState().issues.dismissedIssues)
//   },
// })

// startListening({
//   actionCreator: issuesSlice.actions.appendHistory,
//   effect: async (_, api) => {
//     await historyStorageService.write(api.getState().history)
//   },
// })
