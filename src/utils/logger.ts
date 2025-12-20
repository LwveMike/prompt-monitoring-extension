import { createConsola } from 'consola/browser'

const baseLogger = createConsola()

export function getLogger(tag: string) {
  return baseLogger.withTag(tag)
}
