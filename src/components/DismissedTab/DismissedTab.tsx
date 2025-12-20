import type { DismissedIssue as DismissedIssueType } from '@/types/issues'
import { Flex } from '@radix-ui/themes'
import { useDispatch, useSelector } from 'react-redux'
import { issuesSlice } from '@/store/features/issues'
import { selectSortedDismissedIssues } from '@/store/features/selectors'
import { DismissedIssue } from '../DismissedIssue/DismissedIssue'
import { EmptyContent } from '../EmptyContent/EmptyContent'

export function DismissedTab() {
  const dismissed = useSelector(selectSortedDismissedIssues)
  const dispatch = useDispatch()

  function handleCancelDismissal(value: DismissedIssueType['value']) {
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
          <DismissedIssue
            key={value}
            value={value}
            expiresAt={expiresAt}
            onCancel={handleCancelDismissal}
          />
        )
      })}
    </Flex>
  )
}
