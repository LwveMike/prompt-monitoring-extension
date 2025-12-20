import type { HistoricalIssue } from '@/types/issues'
import { Badge, Card, Flex, Text } from '@radix-ui/themes'
import { formatDate } from '@/utils/format-date'

export function HistoryIssue({ value, action, loggedAt }: HistoricalIssue) {
  return (
    <Card size="1">
      <Flex
        justify="between"
        align="center"
        flexGrow="1"
      >
        <Text
          size="3"
          style={{ color: 'var(--gray-12)' }}
        >
          {value}
        </Text>
        <Flex gap="2">
          <Badge
            color="indigo"
            size="3"
            variant="outline"
          >
            {action}
          </Badge>
          <Badge
            color="amber"
            size="3"
            variant="outline"
          >
            {formatDate(loggedAt)}
          </Badge>
        </Flex>
      </Flex>
    </Card>
  )
}
