import type { StorageItemKey } from '#imports'
import type { TransformFn } from '@/types/storage'
import { storage } from '#imports'

export class StorageService<TType> {
  readonly #defaultValue: TType
  readonly #key: StorageItemKey
  readonly #transformer: TransformFn<TType>

  public constructor(
    defaultValue: TType,
    key: StorageItemKey,
    transformer: TransformFn<TType>,
  ) {
    this.#defaultValue = defaultValue
    this.#key = key
    this.#transformer = transformer
  }

  public async read() {
    const values = await storage
      .getItem<TType>(this.#key, {
        fallback: this.#defaultValue,
      })

    return this.#transformer(values, this.#defaultValue)
  }

  public async write(data: TType) {
    await storage.setItem(this.#key, data)
  }
}
