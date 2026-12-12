export const UNSAFE_SECURITY_SWITCHES = [
  'no-sandbox',
  'disable-web-security',
  'ignore-certificate-errors',
  'ignore-certificate-errors-spki-list',
  'allow-insecure-localhost',
  'allow-running-insecure-content',
  'disable-site-isolation-trials'
] as const

/** Opt-in top-level HTTPS-only navigation. No silent HTTP fallback.
 * Non-GET HTTP navigations are denied rather than replayed to another origin.
 * Non-HTTP schemes continue through the separate protocol policy.
 */
export function httpsNavigationDecision(url: string, method: string): { cancel?: boolean; redirectURL?: string } {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:') return {}
    if (method.toUpperCase() !== 'GET' || parsed.username || parsed.password) return { cancel: true }
    parsed.protocol = 'https:'
    return { redirectURL: parsed.href }
  } catch {
    return { cancel: true }
  }
}
