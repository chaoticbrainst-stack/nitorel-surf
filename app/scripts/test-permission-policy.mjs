import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPermission, getUrlOrigin, normalizePermissionType } from '../src/main/permissionPolicy.ts'

const origin = 'https://example.com'
const decisions = { [origin]: { 'media:audio': true, 'media:video': false, geolocation: false, notifications: true, media: true, openExternal: true, 'display-capture': true } }

test('unremembered sensitive permissions are not implicitly granted', () => {
  for (const permission of ['media', 'geolocation', 'notifications', 'clipboard-read', 'openExternal']) {
    assert.equal(checkPermission(permission, origin, {}, undefined), false, permission)
  }
})
test('canonical origins and remembered decisions are respected', () => {
  assert.equal(checkPermission('notifications', 'https://EXAMPLE.com:443/path', {}, decisions), true)
  assert.equal(checkPermission('geolocation', origin, {}, decisions), false)
  assert.equal(checkPermission('notifications', 'https://other.example', {}, decisions), false)
})
test('Electron singular mediaType matches request mediaTypes', () => {
  assert.equal(normalizePermissionType('media', { mediaTypes: ['video', 'audio'] }), 'media:audio:video')
  assert.equal(normalizePermissionType('media', { mediaTypes: ['audio'] }), 'media:audio')
  assert.equal(checkPermission('media', origin, { mediaType: 'audio' }, decisions), true)
  assert.equal(checkPermission('media', origin, { mediaType: 'video' }, decisions), false)
  assert.equal(checkPermission('media', origin, { mediaType: 'unknown' }, decisions), false)
})
test('malformed and opaque origins fail closed', () => {
  for (const url of ['', 'not a URL', 'null', 'data:text/plain,hi', 'file:///tmp/a', 'about:blank']) {
    assert.equal(getUrlOrigin(url), null)
    assert.equal(checkPermission('fullscreen', url, {}, decisions), false)
  }
})
test('explicit policy wins and external requests require validation', () => {
  assert.equal(checkPermission('fullscreen', origin, {}, undefined), true)
  assert.equal(checkPermission('display-capture', origin, {}, decisions), false)
  assert.equal(checkPermission('openExternal', origin, {}, decisions), false)
})
