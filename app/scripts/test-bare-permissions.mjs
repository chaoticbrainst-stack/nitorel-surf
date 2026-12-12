import { test } from 'node:test'
import assert from 'node:assert/strict'
import { configureBarePermissions } from '../src/main/barePermissions.ts'

test('diagnostic permissions fail closed for checks, requests and devices', () => {
  const handlers = {}
  configureBarePermissions({
    setPermissionCheckHandler: (handler) => { handlers.check = handler },
    setPermissionRequestHandler: (handler) => { handlers.request = handler },
    setDevicePermissionHandler: (handler) => { handlers.device = handler }
  })
  for (const permission of ['media', 'geolocation', 'notifications', 'clipboard-read', 'openExternal', 'display-capture', 'unknown']) {
    assert.equal(handlers.check(null, permission, 'https://example.com', {}), false)
    let calls = 0
    handlers.request(null, permission, (allowed) => {
      calls++
      assert.equal(allowed, false)
    }, {})
    assert.equal(calls, 1)
  }
  assert.equal(handlers.device({ deviceType: 'usb' }), false)
})
