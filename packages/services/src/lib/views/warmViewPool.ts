/** One speculative view per kind, including in-flight creation. */
export class WarmViewPool<T> {
  private value: T | undefined
  private filling = false
  private disposed = false
  private enabled = true
  private generation = 0

  get size(): number {
    return this.value === undefined ? 0 : 1
  }

  take(): T | undefined {
    const value = this.value
    this.value = undefined
    return value
  }

  async fill(create: () => T, prepare: (value: T) => Promise<void>, destroy: (value: T) => void) {
    if (this.disposed || !this.enabled || this.filling || this.value !== undefined) return
    this.filling = true
    const generation = this.generation
    let value: T | undefined
    try {
      value = create()
      try {
        await prepare(value)
      } catch (error) {
        destroy(value)
        throw error
      }
      if (this.disposed || !this.enabled || generation !== this.generation) destroy(value)
      else this.value = value
    } finally {
      this.filling = false
    }
  }

  setEnabled(enabled: boolean, destroy: (value: T) => void) {
    if (this.disposed || this.enabled === enabled) return
    this.enabled = enabled
    if (!enabled) {
      this.generation++
      const value = this.take()
      if (value !== undefined) destroy(value)
    }
  }

  dispose(destroy: (value: T) => void) {
    this.disposed = true
    const value = this.take()
    if (value !== undefined) destroy(value)
  }
}
