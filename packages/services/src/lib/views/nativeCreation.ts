/** Serialize native creation across logical renderer generations. */
export class NativeCreation<T> {
  private generation = 0
  private pending: { generation: number; promise: Promise<T> } | undefined

  invalidate(): void {
    this.generation++
  }

  run(create: (isCurrent: () => boolean) => Promise<T>): Promise<T> {
    const generation = this.generation
    const isCurrent = () => generation === this.generation
    if (this.pending) {
      if (this.pending.generation === generation) return this.pending.promise
      // The old producer must finish releasing its stale native result first.
      const resume = () => {
        if (!isCurrent()) throw new Error('Native creation superseded')
        return this.run(create)
      }
      return this.pending.promise.then(resume, resume)
    }

    const promise = Promise.resolve().then(() => {
      if (!isCurrent()) throw new Error('Native creation superseded')
      return create(isCurrent)
    }).finally(() => {
      if (this.pending?.promise === promise) this.pending = undefined
    })
    this.pending = { generation, promise }
    return promise
  }
}
