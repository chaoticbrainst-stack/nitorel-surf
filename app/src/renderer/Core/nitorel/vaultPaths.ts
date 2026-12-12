/** Pure path helpers for the Surf <-> vault sync (no imports; tested by scripts/test-nitorel-sync.mjs). */

export const ROOT = 'Surf'
export const DRAFTS = 'Taslaklar'

export function safeName(name: string, fallback: string): string {
  const clean = (name || '')
    .replace(/[\u0000-\u001f\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .slice(0, 120)
    .trim()
  return clean || fallback
}

export function conflictPath(path: string, at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}-${pad(at.getMinutes())}`
  return path.replace(/\.md$/, ` (çakışma Surf ${stamp}).md`)
}

/** `Surf/<notebook>/<a>/<b>.md` -> notebook name (null for drafts) and note title. */
export function parseVaultPath(path: string): { notebook: string | null; title: string } | null {
  const parts = path.split('/')
  if (parts[0] !== ROOT || parts.length < 3 || !path.endsWith('.md')) return null
  const folder = parts[1]
  const title = parts.slice(2).join(' - ').replace(/\.md$/, '')
  return { notebook: folder === DRAFTS ? null : folder, title }
}
