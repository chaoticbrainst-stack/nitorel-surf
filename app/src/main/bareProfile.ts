import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'

// Each diagnostic process owns a unique temporary directory. Do not copy the
// normal browsing profile or remove its Chromium LOCK files.
export function createBareProfile(tempDir: string) {
  const path = mkdtempSync(join(tempDir, 'nitorel-surf-bare-'))
  return {
    path,
    cleanup: () => {
      try {
        rmSync(path, { recursive: true, force: true })
      } catch {
        // A platform may still have Chromium files open during process exit.
        // Leave the isolated directory rather than touching the normal profile.
      }
    }
  }
}
