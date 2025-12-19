import type { StorageItemKey } from '#imports'
import type { TransformFn } from '@/common/types'
import { storage } from '#imports'
import consola from 'consola'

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
    StorageService._logger.info(`Reading ${this.#key}`)

    const values = await storage
      .getItem<TType>(this.#key, {
        fallback: this.#defaultValue,
      })

    return this.#transformer(values, this.#defaultValue)
  }

  public async write(data: TType) {
    StorageService._logger.info(`Writing ${this.#key}`, data)

    await storage.setItem(this.#key, data)
  }

  private static readonly _logger = consola.withTag(StorageService.name)
}
