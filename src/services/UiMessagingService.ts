import type { MessageBusMessages, RemoveListenerCallback } from '@/common/types'
import type { ActionType, Change, Issue } from '@/store/features/types'
import { definePegasusMessageBus } from '@webext-pegasus/transport'
import consola from 'consola'

type RegisterIssuesSetArgs = {
  onSetIssues: (issues: Issue[]) => void
}

export class UiMessagingService {
  readonly #bus
  readonly #listeners = new Map<keyof MessageBusMessages, RemoveListenerCallback>()

  private constructor() {
    this.#bus = definePegasusMessageBus<MessageBusMessages>()

    UiMessagingService._logger.info('Create')
  }

  #removeListenerIfExists(key: keyof MessageBusMessages) {
    const listener = this.#listeners.get(key)

    if (listener) {
      listener()

      this.#listeners.delete(key)
    }
  }

  public registerIssuesSet({ onSetIssues }: RegisterIssuesSetArgs) {
    const KEY = 'issues.set'

    this.#removeListenerIfExists(KEY)

    const listener = this.#bus.onMessage(KEY, async ({ data, sender }) => {
      UiMessagingService._logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'window') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        UiMessagingService._logger.error(error)

        return
      }

      onSetIssues(structuredClone(data))
    })

    this.#listeners.set(KEY, listener)
  }

  public cleanup() {
    UiMessagingService._logger.log('Cleanup')

    this.#listeners.forEach(listener => listener())
  }

  public async sendFetchAnonymize(changes: Extract<Change, { action: Extract<ActionType, 'anonymize'> }>[]) {
    const KEY = 'fetch.anonymize'

    try {
      const vals = changes.map(({ value }) => value)

      await this.#bus.sendMessage(KEY, structuredClone(vals), 'window')

      UiMessagingService._logger.info(KEY)
    }
    catch (err) {
      UiMessagingService._logger.error(err)
    }
  }

  public async sendFetchResolve() {
    const KEY = 'fetch.resolve'

    try {
      await this.#bus.sendMessage(KEY, undefined, 'window')

      UiMessagingService._logger.info(KEY)
    }
    catch (err) {
      UiMessagingService._logger.error(err)
    }
  }

  private static readonly _logger = consola.withTag(UiMessagingService.name)
  private static _instance: UiMessagingService

  public static create() {
    if (UiMessagingService._instance) {
      UiMessagingService._logger.info('UiMessaginService already initialized')

      return UiMessagingService._instance
    }

    UiMessagingService._instance = new UiMessagingService()

    return UiMessagingService._instance
  }

  public static getInstance() {
    if (!UiMessagingService._instance) {
      throw new Error('Call create first')
    }

    return UiMessagingService._instance
  }
}
