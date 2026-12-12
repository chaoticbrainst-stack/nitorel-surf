/** Diagnostics deliberately never include URL paths, queries, headers or cookies. */
const authHosts = [
  'x.com', 'twitter.com', 'twimg.com', 'accounts.google.com', 'chatgpt.com',
  'auth.openai.com', 'claude.ai', 'github.com', 'youtube.com', 'linkedin.com',
  'instagram.com', 'whatsapp.com', 'login.microsoftonline.com',
  'login.live.com', 'discord.com', 'reddit.com'
]

export function safeRequestHost(value: string): string {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.hostname : '[non-http]'
  } catch {
    return '[invalid-url]'
  }
}

export function isAuthDiagnosticHost(host: string): boolean {
  return authHosts.some((domain) => host === domain || host.endsWith('.' + domain))
}

export function safeNetworkError(error: string): string {
  return /^net::ERR_[A-Z0-9_]+$/.test(error) ? error : '[network-error]'
}
