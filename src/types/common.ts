export type PromiseResolveFn<TData> = (value: TData | PromiseLike<TData>) => void
export type PromiseRejectFn = (reason?: any) => void
