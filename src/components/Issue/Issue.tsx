import type { Change } from '@/store/features/types'
import { EyeOpenIcon, LapTimerIcon, MagicWandIcon } from '@radix-ui/react-icons'
import { Button, Card, Text } from '@radix-ui/themes'
import { Flex } from '@radix-ui/themes/dist/cjs/index.js'
import { useMediaQuery } from '@/hooks/useMediaQuery'

// TODO: make filenames to be CamelCase

type Props = {
  value: string
  onChange: (value: Change) => void
}

export function Issue({
  value,
  onChange,
}: Props) {
  function handleAnonymize() {
    onChange({ value, action: 'anonymize' })
  }

  function handleKeep() {
    onChange({ value, action: 'keep' })
  }

  function handleDismiss() {
    onChange({ value, action: 'dismiss' })
  }

  const isSmall = useMediaQuery('(max-width: 1000px)')

  return (
    <Card size="1">
      <Flex gap="4" align="center" direction="row" justify="between">
        <Text
          size="3"
          style={{ color: 'var(--gray-12)' }}
        >
          {value}
        </Text>
        <Flex
          gap="2"
          align="center"
          direction="row"
        >
          <Button
            color="gray"
            variant="surface"
            highContrast
            radius="large"
            onClick={handleAnonymize}
          >
            <MagicWandIcon />
            { !isSmall && 'Anonymize' }
          </Button>

          <Button
            onClick={handleKeep}
            color="gray"
            variant="surface"
            highContrast
            radius="large"
          >
            <EyeOpenIcon />
            { !isSmall && 'Keep' }
          </Button>

          <Button
            onClick={handleDismiss}
            color="gray"
            variant="surface"
            highContrast
            radius="large"
          >
            <LapTimerIcon />
            { !isSmall && 'Dismiss' }
          </Button>
        </Flex>
      </Flex>
    </Card>
  )
}
