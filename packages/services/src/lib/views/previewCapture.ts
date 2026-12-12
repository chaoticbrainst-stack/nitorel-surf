export type PreviewQuality = 'low' | 'medium' | 'high'
export type PreviewImage = { image: string; quality: PreviewQuality }

/** Guard asynchronous UI preview captures against stale results and teardown. */
export class PreviewCapture {
  private generation = 0
  private disposed = false

  async take(
    quality: PreviewQuality,
    capture: (quality: PreviewQuality) => Promise<string | null | undefined>,
    publish: (preview: PreviewImage | null) => void
  ): Promise<boolean> {
    if (this.disposed) return false
    const generation = ++this.generation
    const image = await capture(quality)
    if (this.disposed || generation !== this.generation) return false
    publish(image ? { image, quality } : null)
    return true
  }

  async refresh(
    take: (quality: PreviewQuality) => Promise<boolean>,
    upgrade: () => boolean,
    onError: (error: unknown) => void
  ): Promise<void> {
    if (this.disposed) return
    try {
      const current = await take('low')
      if (current && !this.disposed && upgrade()) {
        void take('high').catch(onError)
      }
    } catch (error) {
      onError(error)
    }
  }

  invalidate(): void {
    this.generation++
  }

  dispose(): void {
    this.disposed = true
    this.invalidate()
  }
}
