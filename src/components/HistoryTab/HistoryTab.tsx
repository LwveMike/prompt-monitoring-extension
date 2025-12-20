import { Flex } from '@radix-ui/themes'
import { useSelector } from 'react-redux'
import { selectSortedHistory } from '@/store/features/selectors'
import { EmptyContent } from '../EmptyContent/EmptyContent'
import { HistoryIssue } from '../HistoryIssue/HistoryIssue'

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
    <Flex
      gap="2"
      direction="column"
    >
      {history.map(({ value, action, id, loggedAt }) => {
        return (
          <HistoryIssue
            key={id}
            value={value}
            action={action}
            loggedAt={loggedAt}
          />
        )
      })}
    </Flex>
  )
}
