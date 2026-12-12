type NavigationItem = { url: string }

export type NavigationSnapshot<T extends NavigationItem> = {
  entries: T[]
  index: number
}

/** Never guess an active entry or discard opaque Electron page-state fields. */
export function validNavigationSnapshot<T extends NavigationItem>(
  entries: T[] | undefined,
  index: number | undefined
): NavigationSnapshot<T> | null {
  if (!Array.isArray(entries) || index === undefined || !Number.isInteger(index) ||
      index < 0 || index >= entries.length) return null
  for (const entry of entries) {
    if (!entry || typeof entry.url !== 'string' || !entry.url.trim()) return null
  }
  return { entries, index }
}

export function planNavigationRestore<T extends NavigationItem>(
  url: string | undefined,
  entries: T[] | undefined,
  index: number | undefined
) {
  const history = validNavigationSnapshot(entries, index)
  return { url: history?.entries[history.index].url ?? url, history }
}

/** Only the newest request from a live wrapper may publish a history result. */
export class NavigationReads {
  private revision = 0
  private disposed = false

  begin(): () => boolean {
    const revision = ++this.revision
    return () => !this.disposed && revision === this.revision
  }

  dispose(): void {
    this.disposed = true
    this.revision++
  }
}
