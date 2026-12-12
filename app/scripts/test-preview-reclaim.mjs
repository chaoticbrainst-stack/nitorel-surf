import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canReclaimPreview } from '../../packages/services/src/lib/views/previewReclaim.ts'

const inactive = {
  memorySaver: true,
  hasActiveView: true,
  isActive: false,
  isTab: true,
  isProtected: false
}

test('only inactive unprotected tabs qualify in memory saver', () => {
  assert.equal(canReclaimPreview(inactive), true)
  for (const patch of [
    { memorySaver: false },
    { hasActiveView: false },
    { isActive: true },
    { isTab: false },
    { isProtected: true }
  ]) {
    assert.equal(canReclaimPreview({ ...inactive, ...patch }), false)
  }
})
