/** Guest web content must not open privileged Surf protocol URLs in a popup. */
export function isBlockedGuestPopup(url: string): boolean {
  try {
    const { protocol } = new URL(url)
    return protocol === 'surf:' || protocol === 'surflet:' || protocol === 'surf-internal:'
  } catch {
    return true
  }
}
