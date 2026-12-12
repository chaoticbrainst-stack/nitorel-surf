import path from 'node:path'
import { lstat, realpath } from 'node:fs/promises'

/** Filename is metadata, not a path. Reject both platform separator styles. */
export function isSafeDownloadName(name: unknown): name is string {
  return typeof name === 'string' && name.length > 0 && name !== '.' && name !== '..' &&
    !/[\\/\u0000-\u001f\u007f:]/.test(name) && !/[. ]$/.test(name)
}

/** Renderer-supplied destinations are confined to the resource directory.
 * User-selected external paths must instead come from the native save dialog.
 * This is not protection against a malicious local user racing filesystem changes.
 */
export async function isResourceDownloadDestination(base: string, target: string): Promise<boolean> {
  try {
    if (!path.isAbsolute(target)) return false
    const root = await realpath(base)
    const relative = path.relative(path.resolve(base), path.resolve(target))
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return false
    const parent = await realpath(path.dirname(target))
    const canonicalRelative = path.relative(root, parent)
    if (canonicalRelative === '..' || canonicalRelative.startsWith('..' + path.sep) || path.isAbsolute(canonicalRelative)) return false
    try {
      const info = await lstat(target)
      return info.isFile() && !info.isSymbolicLink()
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === 'ENOENT'
    }
  } catch {
    return false
  }
}
