/** Renderer-local positive evidence; not a cross-process cancellation signal. */
export class AIWorkTracker {
  private active = 0

  get hasPendingWork(): boolean {
    return this.active > 0
  }

  begin(): () => void {
    this.active++
    let released = false
    return () => {
      if (released) return
      released = true
      this.active--
    }
  }

  async run<T>(work: () => Promise<T>): Promise<T> {
    const release = this.begin()
    try {
      return await work()
    } finally {
      release()
    }
  }
}

export const aiWork = new AIWorkTracker()
