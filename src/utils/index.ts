import type { ActionType } from '@/store/features/types'
import { ACTION_TYPES } from '@/utils/constants'

export function isValidAction(action: string): action is ActionType {
  return ACTION_TYPES.includes(action as ActionType)
}

// type PromiseResolveFn<TData> = (value: TData | PromiseLike<TData>) => void
// type PromiseRejectFn = (reason?: unknown) => void

// export function createPromiseWithResolvers<TData>() {
//   let resolve: PromiseResolveFn<TData> | undefined
//   let reject: PromiseRejectFn | undefined

//   const promise = new Promise<TData>((res, rej) => {
//     resolve = res
//     reject = rej
//   })

//   return {
//     promise,
//     resolve: resolve!,
//     reject: reject!,
//   }
// }
