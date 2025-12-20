import { afterEach, describe, expect, it, vi } from 'vitest'
import { dateFormatter, formatDate } from '@/utils/format-date'

describe('formatDate', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats dates as today with a time', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-02-15T12:00:00'))

    const input = new Date('2024-02-15T08:30:00')
    const expected = `Today at ${input.toLocaleTimeString('en-US', { timeStyle: 'short' })}`

    expect(formatDate(input)).toBe(expected)
  })

  it('formats dates as yesterday with a time', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-02-16T12:00:00'))

    const input = new Date('2024-02-15T22:10:00')
    const expected = `Yesterday at ${input.toLocaleTimeString('en-US', { timeStyle: 'short' })}`

    expect(formatDate(input)).toBe(expected)
  })

  it('formats older dates with the shared formatter', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-02-16T12:00:00'))

    const input = new Date('2023-12-31T23:59:00')

    expect(formatDate(input)).toBe(dateFormatter.format(input))
  })
})
