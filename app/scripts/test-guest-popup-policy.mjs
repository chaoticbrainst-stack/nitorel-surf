import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isBlockedGuestPopup } from '../src/main/guestPopupPolicy.ts'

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
