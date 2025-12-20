import { Box, Tabs, Theme } from '@radix-ui/themes'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { DismissedTab } from '@/components/DismissedTab/DismissedTab'
import { HistoryTab } from '@/components/HistoryTab/HistoryTab'
import { IssuesTab } from '@/components/IssuesTab/IssuesTab'
import { MyModal } from '@/components/Modal/MyModal'
import { store } from '@/store'
import { selectIsModalOpen } from '@/store/features/selectors'
import { anonymizeAll, keepAll } from '@/store/features/thunks'
import '@csstools/normalize.css'
import '@/assets/style.css'
import '@radix-ui/themes/styles.css'

function App() {
  const isModalOpen = useSelector(selectIsModalOpen)

  function handleAnonymizeAll() {
    store.dispatch(anonymizeAll())
  }

  function handleKeepAll() {
    store.dispatch(keepAll())
  }

  const tabs = [
    {
      key: 'issues',
      label: 'Issues',
      content: <IssuesTab />,
    },
    {
      key: 'history',
      label: 'History',
      content: <HistoryTab />,
    },
    {
      key: 'dismissed',
      label: 'Dismissed',
      content: <DismissedTab />,
    },
  ]

  const media = matchMedia('(prefers-color-scheme: dark)')
  const [appearance, setAppearance] = useState<'dark' | 'light'>(
    media.matches ? 'dark' : 'light',
  )

  useEffect(() => {
    const handler = (e: MediaQueryListEvent) => setAppearance(e.matches ? 'dark' : 'light')
    media.addEventListener('change', handler)

    return () => media.removeEventListener('change', handler)
  }, [media])

  return (
    <>
      <Theme appearance={appearance} accentColor="gray">
        <MyModal
          isOpen={isModalOpen}
          onClose={handleAnonymizeAll}
          onConfirm={handleKeepAll}
        >
          {
            isModalOpen && (
              <Tabs.Root
                defaultValue="issues"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  minHeight: 0,
                }}
              >
                <Tabs.List>
                  {tabs.map(({ key, label }) => {
                    return (
                      <Tabs.Trigger
                        value={key}
                        key={key}
                      >
                        { label }
                      </Tabs.Trigger>
                    )
                  })}
                </Tabs.List>

                <div style={{ flex: 1, minHeight: 0 }}>
                  {tabs.map(({ key, content }) => {
                    return (
                      <Tabs.Content
                        value={key}
                        key={key}
                        className="tabs-content"
                        style={{
                          height: '100%',
                        }}
                      >
                        <Box
                          py="4"
                          height="100%"
                          overflowY="auto"
                        >
                          { content }
                        </Box>
                      </Tabs.Content>
                    )
                  })}
                </div>
              </Tabs.Root>
            )
          }
        </MyModal>
      </Theme>
    </>
  )
}

export default App
