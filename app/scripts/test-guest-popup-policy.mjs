import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isBlockedGuestPopup, isAllowedSettingsLink } from '../src/main/guestPopupPolicy.ts'

test('guest popups deny internal protocols and malformed URLs', () => {
  for (const url of ['surf://library', 'SURFLET://app', 'surf-internal://settings', '', 'not a URL']) {
    assert.equal(isBlockedGuestPopup(url), true, url)
  }
})

test('normal web and blank authentication popups remain eligible for existing handling', () => {
  for (const url of ['https://example.com/login', 'http://localhost:3000', 'about:blank']) {
    assert.equal(isBlockedGuestPopup(url), false, url)
  }
})

test('guest popups reject local, executable and non-web schemes', () => {
  for (const url of ['file:///tmp/example.html', 'data:text/html,example', 'javascript:void(0)', 'blob:https://example.com/id', 'custom:example', 'https://user@example.com/']) {
    assert.equal(isBlockedGuestPopup(url), true)
  }
})

test('settings external links require an exact HTTPS origin', () => {
  const origins = ['https://github.com', 'https://nitorel.com']
  assert.equal(isAllowedSettingsLink('https://github.com/nitorel', origins), true)
  assert.equal(isAllowedSettingsLink('https://NITOREL.com:443/help', origins), true)
  for (const url of ['http://github.com', 'https://github.com.example.org', 'https://github.com:444', 'https://github.com@other.example', 'https://user@github.com', 'file:///tmp/example', 'invalid']) {
    assert.equal(isAllowedSettingsLink(url, origins), false)
  }
})
