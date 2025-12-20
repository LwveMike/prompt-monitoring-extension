import { describe, expect, it } from 'vitest'
import { createPromiseWithResolvers } from '@/utils/create-promise-with-resolvers'

describe('createPromiseWithResolvers', () => {
  it('resolves the promise when resolve is called', async () => {
    const { promise, resolve } = createPromiseWithResolvers<number>()

    resolve(42)

    await expect(promise).resolves.toBe(42)
  })

  it('rejects the promise when reject is called', async () => {
    const { promise, reject } = createPromiseWithResolvers<number>()
    const error = new Error('Rejected')

    reject(error)

    await expect(promise).rejects.toBe(error)
  })
})
