import type { MessageBusMessages, RemoveListenerCallback } from '@/common/types'
import type { Issue } from '@/store/features/types'
import type { ChatGPTUserTextMessage } from '@/utils/transformations'
import { definePegasusMessageBus } from '@webext-pegasus/transport'
import consola from 'consola'
import { REDACTED_TOKEN } from '@/utils/constants'

export class MainMessagingService {
  readonly #bus
  readonly #listeners = new Map<keyof MessageBusMessages, RemoveListenerCallback>()

  private constructor() {
    this.#bus = definePegasusMessageBus<MessageBusMessages>()

    MainMessagingService._logger.info('Create')
  }

  #removeListenerIfExists(key: keyof MessageBusMessages) {
    const listener = this.#listeners.get(key)

    if (listener) {
      listener()

      this.#listeners.delete(key)
    }
  }

  public listenAndHandleFetchAnonymize(
    handleResolve: () => Promise<void>,
    m: Map<string, number[]>,
    messageRef: ChatGPTUserTextMessage,
  ) {
    const KEY = 'fetch.anonymize'

    this.#removeListenerIfExists(KEY)

    const listener = this.#bus.onMessage(KEY, async ({ sender, data }) => {
      // TODO: investigate why it is called twice
      MainMessagingService._logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'content-script') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        MainMessagingService._logger.error(error)

        return
      }

      for (const l of data) {
        const partIndexes = m.get(l)

        if (!partIndexes) {
          continue
        }

        for (const index of partIndexes) {
          if (messageRef.content.parts[index]) {
            messageRef.content.parts[index] = messageRef.content.parts[index].replaceAll(new RegExp(l, 'gi'), REDACTED_TOKEN)
          }
        }
      }

      await handleResolve()
      listener()
    })

    this.#listeners.set(KEY, listener)
  }

  public listenAndHandleFetchResolve(
    handleResolve: () => Promise<void>,
  ) {
    const KEY = 'fetch.resolve'

    this.#removeListenerIfExists(KEY)

    const listener = this.#bus.onMessage(KEY, async ({ sender }) => {
      MainMessagingService._logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'content-script') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        MainMessagingService._logger.error(error)

        return
      }

      await handleResolve()
      listener()
    })

    this.#listeners.set(KEY, listener)
  }

  public async sendIssuesSet(issues: Issue[]) {
    const KEY = 'issues.set'

    try {
      await this.#bus.sendMessage(KEY, issues, 'content-script')

      MainMessagingService._logger.info(`sendMessage: ${KEY}`)
    }
    catch (err) {
      MainMessagingService._logger.error(err)
    }
  }

  public cleanup() {
    MainMessagingService._logger.log('Cleanup')

    this.#listeners.forEach(listener => listener())
  }

  private static readonly _logger = consola.withTag(MainMessagingService.name)
  private static _instance: MainMessagingService

  public static create() {
    if (MainMessagingService._instance) {
      MainMessagingService._logger.info('MainMessaginService already initialized')

      return MainMessagingService._instance
    }

    MainMessagingService._instance = new MainMessagingService()

    return MainMessagingService._instance
  }

  public static getInstance() {
    if (!MainMessagingService._instance) {
      throw new Error('Call create first')
    }

    return MainMessagingService._instance
  }
}
