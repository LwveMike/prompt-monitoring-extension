import type { MessageBusMessages, RemoveListenerCallback } from '@/types/messaging'
import { definePegasusMessageBus } from '@webext-pegasus/transport'
import { getLogger } from '@/utils/logger'

export class BaseMessagingService {
  protected readonly logger
  protected readonly bus
  protected readonly listeners = new Map<keyof MessageBusMessages, RemoveListenerCallback>()

  protected constructor(tag: string) {
    this.logger = getLogger(tag)
    this.bus = definePegasusMessageBus<MessageBusMessages>()
  }

  public cleanup() {
    this.listeners.forEach(listener => listener())
    this.listeners.clear()
  }

  protected removeListenerIfExists(key: keyof MessageBusMessages) {
    const listener = this.listeners.get(key)

    if (listener) {
      listener()
      this.listeners.delete(key)
    }
  }
}
