import { Badge, Card, Flex, Text } from '@radix-ui/themes'
import { useSelector } from 'react-redux'
import { selectSortedHistory } from '@/store/features/selectors'
import { formatDate } from '@/utils/format-date'
import { EmptyContent } from '../EmptyContent/EmptyContent'

export function HistoryTab() {
  const history = useSelector(selectSortedHistory)

  if (history.length === 0) {
    return (
      <EmptyContent
        primaryText="No history"
        secondaryText="History will show up here."
      />
    )
  }

  return (
    <Flex gap="2" direction="column">
      {history.map(({ value, action, id, loggedAt }) => {
        return (
          <Card
            key={id}
            size="1"
          >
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
                <Badge color="indigo" size="3" variant="outline">{action}</Badge>
                <Badge color="amber" size="3" variant="outline">{formatDate(loggedAt)}</Badge>
              </Flex>
            </Flex>
          </Card>
        )
      })}
    </Flex>
  )
}
