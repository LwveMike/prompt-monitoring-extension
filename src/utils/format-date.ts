export const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDate(input: Date | number) {
  const date = new Date(input)
  const now = new Date()

  // normalize to midnight
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  const diffDays
    = (startOfDate.getTime() - startOfToday.getTime()) / 86400000

  if (diffDays === 0) {
    return `Today at ${date.toLocaleTimeString('en-US', { timeStyle: 'short' })}`
  }

  if (diffDays === -1) {
    return `Yesterday at ${date.toLocaleTimeString('en-US', { timeStyle: 'short' })}`
  }

  return dateFormatter.format(date)
}
