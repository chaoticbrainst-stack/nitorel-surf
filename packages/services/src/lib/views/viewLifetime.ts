/** Permanent closure is distinct from a temporary component unmount. */
export class ViewLifetime {
  private closed = false

  get isClosed(): boolean {
    return this.closed
  }

  close(): boolean {
    if (this.closed) return false
    this.closed = true
    return true
  }

  acceptCreated<T>(value: T, release: (value: T) => void): T {
    if (!this.closed) return value
    release(value)
    throw new Error('View was closed during creation')
  }
}
