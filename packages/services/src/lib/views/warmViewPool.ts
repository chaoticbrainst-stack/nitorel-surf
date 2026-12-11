/** One speculative view per kind, including in-flight creation. */
export class WarmViewPool<T> {
  private value: T | undefined
  private filling = false
  private disposed = false

  get size(): number {
    return this.value === undefined ? 0 : 1
  }

  take(): T | undefined {
    const value = this.value
    this.value = undefined
    return value
  }

  async fill(create: () => T, prepare: (value: T) => Promise<void>, destroy: (value: T) => void) {
    if (this.disposed || this.filling || this.value !== undefined) return
    this.filling = true
    let value: T | undefined
    try {
      value = create()
      await prepare(value)
      if (this.disposed) destroy(value)
      else this.value = value
    } catch (error) {
      if (value !== undefined) destroy(value)
      throw error
    } finally {
      this.filling = false
    }
  }

  dispose(destroy: (value: T) => void) {
    this.disposed = true
    const value = this.take()
    if (value !== undefined) destroy(value)
  }
}
