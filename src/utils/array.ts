/**
 * Initialy used Object.groupBy, for better compaibility with older browsers we gonna define it ourselves
 */
export function groupBy<T, K extends PropertyKey>(
  items: T[],
  getKey: (item: T) => K,
): Record<K, T[]> {
  const result = {} as Record<K, T[]>

  for (const item of items) {
    const key = getKey(item)
    result[key] ??= []
    result[key].push(item)
  }

  return result
}

export function toSorted<T>(items: T[], compareFn: (a: T, b: T) => number): T[] {
  return items
    .slice()
    .sort(compareFn)
}
