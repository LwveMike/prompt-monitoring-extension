import type { DismissedIssue } from '@/store/features/types'
import { isObject } from '@/utils/is-object'
import { StorageService } from './StorageService'

export const dismissedStorageService = new StorageService<DismissedIssue[]>(
  [],
  'local:issues:dismissed',
  (value, defaultValue) => {
    if (
      !value
      || !Array.isArray(value)
    ) {
      return defaultValue
    }

    return value.reduce((accumulator, current) => {
      if (
        isObject(current)
        && 'value' in current
        && typeof current.value === 'string'
        && 'expiresAt' in current
        && typeof current.expiresAt === 'number'
        && !Number.isNaN(new Date(current.expiresAt).getTime())
      ) {
        return [...accumulator, {
          value: current.value,
          expiresAt: current.expiresAt,
        }]
      }

      return accumulator
    }, [] as DismissedIssue[])
  },
)
