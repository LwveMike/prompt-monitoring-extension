import type { ReactNode } from 'react'
import { Container } from '@radix-ui/themes'
import { ScrollArea } from '@radix-ui/themes/dist/cjs/index.js'
import { useState } from 'react'
import styles from './Tabs.module.css'

type Tab = {
  key: string
  label: ReactNode
  content: ReactNode
}

type Props = {
  tabs: Tab[]
  initialSelectedTabKey: string
}

export function Tabs({ tabs, initialSelectedTabKey }: Props) {
  const [selectedTabKey, setSelectedTabKey] = useState(initialSelectedTabKey)

  return (
    <div className={styles.root}>
      <nav className={styles.nav}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            className={styles.tab}
            data-is-selected={tab.key === selectedTabKey}
            onClick={() => setSelectedTabKey(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* <div className={styles.content}></div> */}
      <ScrollArea>
        {tabs.map(tab => (
          <Container
            key={tab.key}
            data-is-selected={tab.key === selectedTabKey}
            className={styles.pane}
          >
            {tab.content}
          </Container>
        ))}
      </ScrollArea>
    </div>
  )
}
