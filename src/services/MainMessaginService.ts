import type { Issue } from '@/store/features/types'
import type { ChatGPTUserTextMessage } from '@/utils/chatgpt-parser'
import { BaseMessagingService } from '@/services/BaseMessagingService'
import { REDACTED_TOKEN } from '@/utils/constants'

export class MainMessagingService extends BaseMessagingService {
  private static _instance: MainMessagingService

  private constructor() {
    super('MainMessagingService')
  }

  public static create() {
    if (MainMessagingService._instance) {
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

  public async sendIssuesSet(issues: Issue[]) {
    const KEY = 'issues.set'

    try {
      this.logger.info(`sendMessage: ${KEY}`)
      await this.bus.sendMessage(KEY, issues, 'content-script')
    }
    catch (err) {
      this.logger.error(err)
    }
  }

  public listenAndHandleFetchResolve(
    handleResolve: () => Promise<void>,
  ) {
    const KEY = 'fetch.resolve'

    this.removeListenerIfExists(KEY)

    const listener = this.bus.onMessage(KEY, async ({ sender }) => {
      this.logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'content-script') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        this.logger.error(error)

        return
      }

      await handleResolve()
      listener()
    })

    this.listeners.set(KEY, listener)
  }

  /**
   * Here we mutate the original messages part content to anonymize the email addresses, then we can use the original body to pass to the ChatGPT API
   */
  public listenAndHandleFetchAnonymize(
    handleResolve: () => Promise<void>,
    emailToPartIndices: Map<string, number[]>,
    messageRef: ChatGPTUserTextMessage,
  ) {
    const KEY = 'fetch.anonymize'

    this.removeListenerIfExists(KEY)

    const listener = this.bus.onMessage(KEY, async ({ sender, data: emails }) => {
      this.logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'content-script') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        this.logger.error(error)

        return
      }

      for (const email of emails) {
        const partIndices = emailToPartIndices.get(email)

        if (!partIndices) {
          continue
        }

        for (const index of partIndices) {
          if (messageRef.content.parts[index]) {
            messageRef.content.parts[index] = messageRef.content.parts[index].replaceAll(
              new RegExp(email, 'gi'),
              REDACTED_TOKEN,
            )
          }
        }
      }

      await handleResolve()
      listener()
    })

    this.listeners.set(KEY, listener)
  }
}
