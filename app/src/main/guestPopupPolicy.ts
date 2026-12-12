/** Only ordinary web URLs and blank OAuth bootstrap windows are eligible for guest popups. */
export function isBlockedGuestPopup(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.href === 'about:blank') return false
    return !['http:', 'https:'].includes(parsed.protocol) || !!parsed.username || !!parsed.password
  } catch {
    return true
  }
}

/** Settings may open only explicitly trusted HTTPS origins, never lookalike prefixes. */
export function isAllowedSettingsLink(url: string, allowedOrigins: readonly string[]): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
      allowedOrigins.includes(parsed.origin)
  } catch {
    return false
  }
}
