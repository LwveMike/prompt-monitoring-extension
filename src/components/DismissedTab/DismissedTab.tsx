import type { DismissedIssue } from '@/store/features/types'
import { CircleBackslashIcon } from '@radix-ui/react-icons'
import { Badge, Button, Card, Flex, Text } from '@radix-ui/themes'
import { useDispatch, useSelector } from 'react-redux'
import { issuesSlice } from '@/store/features/issues'
import { selectSortedDismissedIssues } from '@/store/features/selectors'
import { dateFormatter } from '@/utils/format-date'
import { EmptyContent } from '../EmptyContent/EmptyContent'

export function DismissedTab() {
  const dismissed = useSelector(selectSortedDismissedIssues)
  const dispatch = useDispatch()

  function handleCancelDismissal(value: DismissedIssue['value']) {
    const newValue = dismissed.filter(issue => issue.value !== value)

    dispatch(issuesSlice.actions.setDismissedIssues(newValue))
  }

  if (dismissed.length === 0) {
    return (
      <EmptyContent
        primaryText="No dismissed issues"
        secondaryText="Dismissed items will show up here."
      />
    )
  }

  return (
    <Flex gap="2" direction="column">
      {dismissed.map(({ value, expiresAt }) => {
        return (
          <Card
            key={value}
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
              <Flex gap="2" align="center">
                <Badge color="gray" size="3" variant="outline" highContrast>{`Expires at: ${dateFormatter.format(expiresAt)}`}</Badge>
                <Button
                  color="crimson"
                  variant="surface"
                  radius="large"
                  highContrast
                  size="2"
                  onClick={() => handleCancelDismissal(value)}
                >
                  <CircleBackslashIcon />
                </Button>
              </Flex>
            </Flex>
          </Card>
        )
      })}
    </Flex>
  )
}
