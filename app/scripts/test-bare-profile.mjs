import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createBareProfile } from '../src/main/bareProfile.ts'

test('diagnostic processes have distinct directories and never remove the normal profile', () => {
  const root = mkdtempSync(join(tmpdir(), 'nitorel-profile-test-'))
  try {
    const normal = join(root, 'Nitorel Surf')
    mkdirSync(normal)
    writeFileSync(join(normal, 'Cookies'), 'preserve')
    const first = createBareProfile(root)
    const second = createBareProfile(root)
    assert.notEqual(first.path, second.path)
    assert.notEqual(first.path, normal)
    assert.ok(existsSync(first.path))
    assert.ok(existsSync(second.path))
    first.cleanup()
    first.cleanup()
    assert.equal(existsSync(first.path), false)
    assert.ok(existsSync(second.path))
    assert.equal(readFileSync(join(normal, 'Cookies'), 'utf8'), 'preserve')
    second.cleanup()
    assert.equal(existsSync(second.path), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('bare startup isolates both Electron paths before ready and uses a non-persistent partition', () => {
  const bare = readFileSync(new URL('../src/main/bareMode.ts', import.meta.url), 'utf8')
  const startup = readFileSync(new URL('../src/main/index.ts', import.meta.url), 'utf8')
  const setup = startup.slice(startup.indexOf('const setupApplication ='))
  assert.ok(setup.indexOf('if (runBareModeIfRequested()) return') < setup.indexOf('initializePaths()'))
  assert.match(setup, /initializePaths\(\)\s+const gotTheLock = app\.requestSingleInstanceLock\(\)/)
  for (const path of ['userData', 'sessionData']) {
    const position = bare.indexOf("app.setPath('" + path + "', profile.path)")
    assert.ok(position >= 0 && position < bare.indexOf('app.whenReady()'))
  }
  assert.match(bare, /session\.fromPartition\('nitorel-bare'\)/)
  assert.doesNotMatch(bare, /persist:horizon/)
})
