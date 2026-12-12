import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPermission, shouldShortCircuit } from '../src/main/permissionPolicy.ts'

test('device permissions fail closed even if a previous setting allowed them', () => {
  const origin = 'https://example.com'
  for (const permission of ['hid', 'usb', 'serial', 'bluetooth']) {
    assert.equal(checkPermission(permission, origin, {}, { [origin]: { [permission]: true } }), false)
  }
})

test('privacy-sensitive features no longer receive blanket permission', () => {
  const origin = 'https://example.com'
  for (const permission of ['sensors', 'system-wake-lock', 'idle-detection', 'pointerLock', 'keyboardLock']) {
    assert.equal(shouldShortCircuit(permission), null)
    assert.equal(checkPermission(permission, origin, {}, undefined), false)
    assert.equal(checkPermission(permission, origin, {}, { [origin]: { [permission]: true } }), true)
    assert.equal(checkPermission(permission, 'https://other.example', {}, { [origin]: { [permission]: true } }), false)
  }
})
