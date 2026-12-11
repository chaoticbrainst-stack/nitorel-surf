/** Pure helpers for the web views' User-Agent (no Electron imports, so tests can load it). */

export const normalizeElectronUserAgent = (current: string, isGoogleAccounts: boolean): string => {
  // Electron puts "<app name>/<version>" between "(KHTML, like Gecko)" and "Chrome/", plus an
  // "Electron/<version>" token. Bot protection (Cloudflare, OpenAI, …) treats unknown tokens as
  // automation, so the UA is reduced to what Chrome itself sends, with the minor version zeroed
  // like Chrome's reduced UA. For Google sign-in pages the app version is kept at the end to
  // avoid "secure browser" warnings.
  const appVersion = current.match(/\(KHTML, like Gecko\)\s+.*?\/([\d.]+)\s+Chrome\//)?.[1] ?? ''
  const chrome = process.versions?.chrome || ''
  const reducedChrome = chrome
    ? chrome
        .split('.')
        .map((v, idx) => (idx === 0 ? v : '0'))
        .join('.')
    : ''

  let result = current
    .replace(/\(KHTML, like Gecko\)\s+.*?\s*Chrome\//, '(KHTML, like Gecko) Chrome/')
    .replace(/\s+Electron\/[\d.]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (chrome) result = result.replace(chrome, reducedChrome)

  if (isGoogleAccounts && appVersion) {
    result += ` NitorelSurf/${appVersion}`
  }

  return result
}
