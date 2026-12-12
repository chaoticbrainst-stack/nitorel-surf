/** Pure helper (no Electron imports) so scripts/test-nitorel-sync.mjs can load it. */

/** Only Markdown files inside the vault's `Surf/` folder, no traversal. */
export function isSurfVaultPath(p: unknown): p is string {
  if (typeof p !== 'string' || !p.startsWith('Surf/') || !p.endsWith('.md')) return false
  if (p.length > 512 || /[\u0000-\u001f\\]/.test(p)) return false
  return p.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
}

/** Web clips written by the main process only: Markdown files directly in the vault's `Marks/`. */
export function isMarksVaultPath(p: unknown): p is string {
  if (typeof p !== 'string' || !p.startsWith('Marks/') || !p.endsWith('.md')) return false
  if (p.length > 512 || /[\u0000-\u001f\\]/.test(p)) return false
  const parts = p.split('/')
  return parts.length === 2 && parts.every((part) => part !== '' && part !== '.' && part !== '..')
}
