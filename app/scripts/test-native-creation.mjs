import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NativeCreation } from '../../packages/services/src/lib/views/nativeCreation.ts'

function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

test('overlapping mounts and preloads share exactly one native creation', async () => {
  const flight = new NativeCreation()
  const pending = deferred()
  let calls = 0
  const create = () => { calls++; return pending.promise }
  const requests = Array.from({ length: 100 }, () => flight.run(create))
  assert.ok(requests.every(request => request === requests[0]))
  await Promise.resolve()
  assert.equal(calls, 1)
  const renderer = { id: 42 }
  pending.resolve(renderer)
  assert.ok((await Promise.all(requests)).every(result => result === renderer))
})

test('a failed shared creation can retry after settlement', async () => {
  const flight = new NativeCreation()
  const pending = deferred()
  const first = flight.run(() => pending.promise)
  const second = flight.run(() => assert.fail('duplicate producer'))
  pending.reject(new Error('native create failed'))
  await assert.rejects(first, /native create failed/)
  await assert.rejects(second, /native create failed/)
  assert.equal(await flight.run(async () => 43), 43)
})

test('successful completion permits a subsequent generation', async () => {
  const flight = new NativeCreation()
  assert.equal(await flight.run(async () => 1), 1)
  assert.equal(await flight.run(async () => 2), 2)
})

test('synchronous producer failure does not strand the flight', async () => {
  const flight = new NativeCreation()
  await assert.rejects(flight.run(() => { throw new Error('sync failure') }), /sync failure/)
  assert.equal(await flight.run(async () => 42), 42)
})

test('synchronous re-entry sees the current flight', async () => {
  const flight = new NativeCreation()
  let nested
  const outer = flight.run(async () => {
    nested = flight.run(async () => assert.fail('duplicate producer'))
    return 42
  })
  assert.equal(await outer, 42)
  assert.equal(nested, outer)
})

test('invalidated creation releases its result before starting the replacement', async () => {
  const flight = new NativeCreation()
  const created = deferred()
  const released = deferred()
  const steps = []
  const old = flight.run(async isCurrent => {
    await created.promise
    assert.equal(isCurrent(), false)
    steps.push('release-start')
    await released.promise
    steps.push('release-end')
    throw new Error('superseded')
  })
  await Promise.resolve()
  flight.invalidate()
  const next = flight.run(async () => { steps.push('create-new'); return 43 })
  const oldFailure = assert.rejects(old, /superseded/)
  created.resolve(42)
  await Promise.resolve()
  assert.deepEqual(steps, ['release-start'])
  released.resolve()
  await oldFailure
  assert.equal(await next, 43)
  assert.deepEqual(steps, ['release-start', 'release-end', 'create-new'])
})

test('invalidation before producer starts avoids allocating stale native content', async () => {
  const flight = new NativeCreation()
  const stale = flight.run(async () => assert.fail('stale producer'))
  flight.invalidate()
  const rejection = assert.rejects(stale, /superseded/)
  assert.equal(await flight.run(async () => 42), 42)
  await rejection
})

test('a replacement invalidated while waiting cannot allocate a renderer', async () => {
  const flight = new NativeCreation()
  const pending = deferred()
  const first = flight.run(() => pending.promise)
  await Promise.resolve()
  flight.invalidate()
  const stale = flight.run(async () => assert.fail('superseded waiter'))
  const rejection = assert.rejects(stale, /superseded/)
  flight.invalidate()
  const newest = flight.run(async () => 44)
  pending.resolve(42)
  await first
  await rejection
  assert.equal(await newest, 44)
})
