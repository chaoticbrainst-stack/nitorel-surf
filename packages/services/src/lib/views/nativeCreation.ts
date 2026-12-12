/** Coalesce overlapping native creation requests for a single logical view. */
export class NativeCreation<T> {
  private pending: Promise<T> | undefined

  run(create: () => Promise<T>): Promise<T> {
    if (this.pending) return this.pending
    // Publish the flight before invoking the producer, including synchronous re-entry.
    const flight = Promise.resolve().then(create).finally(() => {
      if (this.pending === flight) this.pending = undefined
    })
    this.pending = flight
    return flight
  }
}
