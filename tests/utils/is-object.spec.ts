import { describe, expect, it } from 'vitest'
import { isObject } from '@/utils/is-object'

describe('isObject', () => {
  it('returns true for plain objects', () => {
    expect(isObject({})).toBe(true)
    expect(isObject({ value: 1 })).toBe(true)
  })

  it('returns false for arrays, null, and primitives', () => {
    expect(isObject([])).toBe(false)
    expect(isObject(null)).toBe(false)
    expect(isObject('text')).toBe(false)
    expect(isObject(12)).toBe(false)
  })
})
