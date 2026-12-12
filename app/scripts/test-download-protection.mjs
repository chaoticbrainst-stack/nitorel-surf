import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasPendingDownload } from '../../packages/services/src/lib/tabs/downloadProtection.ts'

test('empty and terminal-only records do not block', () => {
  assert.equal(hasPendingDownload([], 0), false)
  assert.equal(hasPendingDownload([{ state: 'completed' }, { state: 'cancelled' }], 0), false)
})

test('all nonterminal records block including silent and paused transfers', () => {
  for (const state of ['idle', 'progressing', 'interrupted', 'unknown']) {
    assert.equal(hasPendingDownload([{ state, silent: true, isPaused: true }], 0), true)
  }
})

test('pending intercepted work blocks even before a download record exists', () => {
  assert.equal(hasPendingDownload([], 1), true)
  assert.equal(hasPendingDownload([{ state: 'completed' }], 1), true)
})

test('mixed iterable detects active work without allocating another array', () => {
  const records = new Map([['a', { state: 'completed' }], ['b', { state: 'progressing' }]])
  assert.equal(hasPendingDownload(records.values(), 0), true)
  records.delete('b')
  assert.equal(hasPendingDownload(records.values(), 0), false)
})
