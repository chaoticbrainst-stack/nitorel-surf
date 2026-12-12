import { test } from 'node:test'
import assert from 'node:assert/strict'
import { safeRequestHost, isAuthDiagnosticHost, safeNetworkError } from '../src/main/authDiagnostics.ts'

test('diagnostics never expose auth URL credentials, paths, query or fragments', () => {
  assert.equal(safeRequestHost('https://user:secret@x.com/oauth/secret?token=abc#code'), 'x.com')
  assert.equal(safeRequestHost('https://api.x.com/1.1/onboarding/task.json'), 'api.x.com')
  assert.equal(safeRequestHost('file:///home/private'), '[non-http]')
  assert.equal(safeRequestHost('not a url secret'), '[invalid-url]')
  assert.equal(safeNetworkError('net::ERR_BLOCKED_BY_CLIENT'), 'net::ERR_BLOCKED_BY_CLIENT')
  assert.equal(safeNetworkError('secret token abc'), '[network-error]')
})

test('host matching is bounded to the intended domains', () => {
  assert.equal(isAuthDiagnosticHost('api.x.com'), true)
  assert.equal(isAuthDiagnosticHost('accounts.google.com'), true)
  assert.equal(isAuthDiagnosticHost('notx.com'), false)
  assert.equal(isAuthDiagnosticHost('x.com.example.org'), false)
  assert.equal(isAuthDiagnosticHost('example.org'), false)
})
