import type { DismissedIssue as DismissedIssueType } from '@/types/issues'
import { CircleBackslashIcon } from '@radix-ui/react-icons'
import { Badge, Button, Card, Flex, Text } from '@radix-ui/themes'
import { dateFormatter } from '@/utils/format-date'

type Props
  = & {
    onCancel: (value: DismissedIssueType['value']) => void
  }
  & Pick<DismissedIssueType, 'value' | 'expiresAt'>

export function DismissedIssue({ value, expiresAt, onCancel }: Props) {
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
        <Flex
          gap="2"
          align="center"
        >
          <Badge
            color="gray"
            size="3"
            variant="outline"
            highContrast
          >
            {`Expires at: ${dateFormatter.format(
              expiresAt,
            )}`}
          </Badge>
          <Button
            color="crimson"
            variant="surface"
            radius="large"
            highContrast
            size="2"
            onClick={() => onCancel(value)}
          >
            <CircleBackslashIcon />
          </Button>
        </Flex>
      </Flex>
    </Card>
  )
}
