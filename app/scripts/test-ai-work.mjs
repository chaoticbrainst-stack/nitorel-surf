import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AIWorkTracker } from '../../packages/services/src/lib/ai/aiWork.ts'

function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

test('overlapping work releases only its own protection', async () => {
  const tracker = new AIWorkTracker()
  const a = deferred(), b = deferred()
  const first = tracker.run(() => a.promise)
  const second = tracker.run(() => b.promise)
  assert.equal(tracker.hasPendingWork, true)
  a.resolve('a')
  assert.equal(await first, 'a')
  assert.equal(tracker.hasPendingWork, true)
  b.resolve('b')
  assert.equal(await second, 'b')
  assert.equal(tracker.hasPendingWork, false)
})

test('release is idempotent and cannot clear another task', () => {
  const tracker = new AIWorkTracker()
  const a = tracker.begin(), b = tracker.begin()
  a()
  a()
  assert.equal(tracker.hasPendingWork, true)
  b()
  assert.equal(tracker.hasPendingWork, false)
})

test('rejection and synchronous throw release protection', async () => {
  const tracker = new AIWorkTracker()
  const pending = deferred()
  const work = tracker.run(() => pending.promise)
  pending.reject(new Error('backend failure'))
  await assert.rejects(work, /backend failure/)
  assert.equal(tracker.hasPendingWork, false)
  await assert.rejects(tracker.run(() => { throw new Error('sync failure') }), /sync failure/)
  assert.equal(tracker.hasPendingWork, false)
})

test('UI cancellation does not release an outstanding backend operation', async () => {
  const tracker = new AIWorkTracker()
  const backend = deferred()
  const work = tracker.run(() => backend.promise)
  const ui = tracker.begin()
  await Promise.race([work, Promise.resolve('cancelled')])
  ui()
  assert.equal(tracker.hasPendingWork, true)
  backend.resolve('finished')
  assert.equal(await work, 'finished')
  assert.equal(tracker.hasPendingWork, false)
})
