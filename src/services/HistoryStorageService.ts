import type { HistoricalIssue } from '@/store/features/types'
import { isObject } from '@/utils/is-object'
import { StorageService } from './StorageService'

export const historyStorageService = new StorageService<HistoricalIssue[]>(
  [],
  'local:issues:history',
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
        && 'action' in current
        && typeof current.action === 'string'
        && ['anonymize', 'dismiss', 'keep'].includes(current.action)
        && 'loggedAt' in current
        && typeof current.loggedAt === 'number'
        && !Number.isNaN(new Date(current.loggedAt).getTime())
      ) {
        return [...accumulator, {
          value: current.value,
          action: current.action,
          loggedAt: current.loggedAt,
        }]
      }

      return accumulator
    }, [] as HistoricalIssue[])
  },
)
