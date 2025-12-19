import type { Change } from '@/store/features/types'
import { Flex } from '@radix-ui/themes'
import { useDispatch, useSelector } from 'react-redux'
import { issuesSlice } from '@/store/features/issues'
import { selectActiveIssues } from '@/store/features/selectors'
import { Issue } from '../Issue/Issue'

export function IssuesTab() {
  const activeIssues = useSelector(selectActiveIssues)
  const dispatch = useDispatch()

  function handleChange(value: Change) {
    dispatch(issuesSlice.actions.addChange(value))
  }

  return (
    <Flex gap="2" direction="column">
      {activeIssues.map((issue) => {
        return (
          <Issue
            key={issue.value}
            value={issue.value}
            onChange={handleChange}
          />
        )
      })}
    </Flex>
  )
}
