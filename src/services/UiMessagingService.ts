import type { Issue } from '@/store/features/types'
import { BaseMessagingService } from '@/services/BaseMessagingService'

type RegisterIssuesSetArgs = {
  onSetIssues: (issues: Issue[]) => void
}

export class UiMessagingService extends BaseMessagingService {
  private static _instance: UiMessagingService

  private constructor() {
    super('UiMessagingService')
  }

  public static create() {
    if (UiMessagingService._instance) {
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

  public registerIssuesSet({ onSetIssues }: RegisterIssuesSetArgs) {
    const KEY = 'issues.set'

    this.removeListenerIfExists(KEY)

    const listener = this.bus.onMessage(KEY, async ({ data, sender }) => {
      this.logger.info(`onMessage: ${KEY}`)

      if (sender.context !== 'window') {
        const error = new Error(`Sender not allowed: ${sender.context}`)
        this.logger.error(error)

        return
      }

      onSetIssues(structuredClone(data))
    })

    this.listeners.set(KEY, listener)
  }

  public async sendFetchAnonymize(values: string[]) {
    const KEY = 'fetch.anonymize'

    try {
      this.logger.info(`sendMessage: ${KEY}`)

      await this.bus.sendMessage(KEY, structuredClone(values), 'window')
    }
    catch (err) {
      this.logger.error(err)
    }
  }

  public async sendFetchResolve() {
    const KEY = 'fetch.resolve'

    try {
      this.logger.info(`sendMessage: ${KEY}`)

      await this.bus.sendMessage(KEY, undefined, 'window')
    }
    catch (err) {
      this.logger.error(err)
    }
  }
}
