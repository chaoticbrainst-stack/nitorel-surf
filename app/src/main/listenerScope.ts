/** Own listener teardown callbacks for one native renderer generation. */
export class ListenerScope {
  private readonly releases = new Set<() => void>()

  track(remove: () => void): () => void {
    const release = () => {
      if (!this.releases.delete(release)) return
      remove()
    }
    this.releases.add(release)
    return release
  }

  clear(onError: (error: unknown) => void): void {
    for (const release of [...this.releases]) {
      try {
        release()
      } catch (error) {
        onError(error)
      }
    }
  }

  get size(): number {
    return this.releases.size
  }
}
