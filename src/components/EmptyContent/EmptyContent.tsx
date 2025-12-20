import { Flex, Text } from '@radix-ui/themes'

type Props = {
  primaryText: string
  secondaryText: string
}

export function EmptyContent({ primaryText, secondaryText }: Props) {
  return (
    <Flex
      gap="1"
      direction="column"
      align="center"
      justify="center"
      style={{ minHeight: '120px' }}
    >
      <Text size="3" color="gray">{ primaryText }</Text>
      <Text size="2" color="gray">{ secondaryText }</Text>
    </Flex>
  )
}
