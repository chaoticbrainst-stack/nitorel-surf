import assert from 'node:assert/strict'
import { test } from 'node:test'
import { httpsNavigationDecision, UNSAFE_SECURITY_SWITCHES } from '../src/main/httpsPolicy.ts'

test('HTTP GET navigation upgrades without changing hostname or path', () => {
  assert.deepEqual(httpsNavigationDecision('http://example.com/path?q=1', 'GET'), { redirectURL: 'https://example.com/path?q=1' })
  assert.deepEqual(httpsNavigationDecision('http://example.com:8080/', 'GET'), { redirectURL: 'https://example.com:8080/' })
})

test('non-GET and credential-bearing HTTP requests are blocked', () => {
  for (const method of ['POST', 'PUT', 'DELETE', 'HEAD']) {
    assert.deepEqual(httpsNavigationDecision('http://example.com/', method), { cancel: true })
  }
  assert.deepEqual(httpsNavigationDecision('http://user:pass@example.com/', 'GET'), { cancel: true })
  assert.deepEqual(httpsNavigationDecision('bad url', 'GET'), { cancel: true })
})

test('HTTPS and internal schemes remain subject to the normal policy', () => {
  assert.deepEqual(httpsNavigationDecision('https://example.com/', 'POST'), {})
  assert.deepEqual(httpsNavigationDecision('surf://surf/notebook', 'GET'), {})
  assert.ok(UNSAFE_SECURITY_SWITCHES.includes('ignore-certificate-errors'))
  assert.ok(UNSAFE_SECURITY_SWITCHES.includes('no-sandbox'))
})
