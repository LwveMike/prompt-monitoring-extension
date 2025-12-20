import type { Change, DismissedIssue, HistoricalIssue, Issue } from '@/types/issues'
import type { HistoricalIssueWithId, InitialState } from '@/types/store'
import { createSlice, nanoid } from '@reduxjs/toolkit'
import { applyChanges, fetchResolve } from './thunks'

function prepareHistoricalIssues(issues: Omit<HistoricalIssue, 'id'>[]) {
  return {
    payload: issues.map(item => ({ ...item, id: nanoid() })) satisfies HistoricalIssue[],
  }
}

export const issuesSlice = createSlice({
  name: 'issues',
  initialState: {
    issues: [] as Issue[],
    dismissedIssues: [] as DismissedIssue[],
    changes: [] as Change[],
    history: [] as HistoricalIssueWithId[],
  } satisfies InitialState,
  reducers: (create) => {
    return {
      set: create.reducer<Issue[]>((state, action) => {
        return {
          ...state,
          issues: action.payload,
        }
      }),
      clear: create.reducer((state) => {
        return {
          ...state,
          issues: [],
        }
      }),
      addChange: create.reducer<Change>((state, action) => {
        const newIssues = state.issues.filter(issue => issue.value !== action.payload.value)

        return {
          ...state,
          issues: newIssues,
          changes: [...state.changes, action.payload],
        }
      }),
      setDismissedIssues: create.reducer<DismissedIssue[]>((state, action) => {
        const stillDismissedIssues = action.payload.filter(issue => issue.expiresAt > Date.now())

        return {
          ...state,
          dismissedIssues: stillDismissedIssues,
        }
      }),
      setHistory: create.preparedReducer(
        prepareHistoricalIssues,
        (state, action) => {
          return {
            ...state,
            history: action.payload,
          }
        },
      ),
      appendHistory: create.preparedReducer(
        prepareHistoricalIssues,
        (state, action) => {
          const newValue = [...state.history, ...action.payload]

          return {
            ...state,
            history: newValue,
          }
        },
      ),
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyChanges.fulfilled, (state) => {
        return {
          ...state,
          changes: [],
          issues: [],
        }
      })
      .addCase(fetchResolve.fulfilled, (state) => {
        return {
          ...state,
          issues: [],
        }
      })
  },
})
