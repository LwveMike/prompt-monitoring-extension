type PromiseResolveFn<TData> = (value: TData | PromiseLike<TData>) => void
type PromiseRejectFn = (reason?: any) => void

/**
 * Created this instead of using `Promise.withResolvers()` so we can assure better browser support.
 */
export function createPromiseWithResolvers<TData>() {
  let resolve!: PromiseResolveFn<TData>
  let reject!: PromiseRejectFn

  const promise = new Promise<TData>((innerResolve, innerReject) => {
    resolve = innerResolve
    reject = innerReject
  })

  return {
    promise,
    resolve,
    reject,
  }
}
