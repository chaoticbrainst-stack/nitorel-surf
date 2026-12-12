import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isAdblockExempt, isAllowlistedHost, hostOf } from '../src/main/adblockAllowlist.ts'

test('AI chat sites and Nitorel are exempt', () => {
  assert.equal(isAdblockExempt('https://chatgpt.com/backend-api/conversation'), true)
  assert.equal(isAdblockExempt('https://cdn.oaistatic.com/x.js', 'https://chatgpt.com/'), true)
  assert.equal(isAdblockExempt('https://sentry.io/api/1', 'https://chatgpt.com/c/123'), true)
  assert.equal(isAdblockExempt('https://claude.ai/api'), true)
  assert.equal(isAdblockExempt('https://dump.nitorel.com/api'), true)
})

test('other sites are not exempt', () => {
  assert.equal(isAdblockExempt('https://doubleclick.net/ad', 'https://example.com/'), false)
  assert.equal(isAllowlistedHost('evilchatgpt.com', ['chatgpt.com']), false)
  assert.equal(isAllowlistedHost('google.com', ['gemini.google.com']), false)
  assert.equal(hostOf('not a url'), '')
})

test('X login, legacy Twitter and static resources are exempt', () => {
  assert.equal(isAdblockExempt('https://x.com/i/flow/login'), true)
  assert.equal(isAdblockExempt('https://api.x.com/1.1/onboarding/task.json'), true)
  assert.equal(isAdblockExempt('https://api.twitter.com/1.1/onboarding/task.json'), true)
  assert.equal(isAdblockExempt('https://abs.twimg.com/client-web/main.js'), true)
  assert.equal(isAdblockExempt('https://example.com/challenge', 'https://x.com/i/flow/login'), true)
  assert.equal(isAdblockExempt('https://notx.com/'), false)
  assert.equal(isAdblockExempt('https://x.com.example.org/'), false)
  assert.equal(isAdblockExempt('https://doubleclick.net/ad', 'https://example.com/'), false)
})
