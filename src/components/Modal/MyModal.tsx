import { useEffect, useRef } from '#imports'
import { Cross2Icon } from '@radix-ui/react-icons'
import { Button, Flex, IconButton } from '@radix-ui/themes'
import styles from './MyModal.module.css'

type Props = {
  children?: React.ReactNode
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export function MyModal({
  children,
  isOpen,
  onClose,
  onConfirm,
}: Props) {
  const dialogElementRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogElementRef.current

    if (!dialog)
      return

    if (isOpen && !dialog.open) {
      dialog.show()

      return
    }

    if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  return (
    <>
      <div
        className={styles.overlay}
        data-is-open={isOpen}
      >
        <dialog
          ref={dialogElementRef}
          onClose={onClose}
          onCancel={onClose}
          className={styles.dialog}
        >
          <Flex direction="column" height="100%" justify="between" gapY="4">
            <Flex align="center" justify="end">
              <IconButton variant="ghost" radius="full" onClick={onClose}>
                <Cross2Icon width="18" height="18" />
              </IconButton>
            </Flex>
            { children }
            <Flex justify="end" gapX="2" align="center" flexGrow="1">
              <Button
                onClick={onClose}
                color="gray"
                variant="surface"
                highContrast
                radius="large"
              >
                Anonymize All
              </Button>
              <Button
                onClick={onConfirm}
                color="gray"
                variant="surface"
                highContrast
                radius="large"
              >
                Keep All
              </Button>
            </Flex>
          </Flex>
        </dialog>
      </div>
    </>
  )
}
