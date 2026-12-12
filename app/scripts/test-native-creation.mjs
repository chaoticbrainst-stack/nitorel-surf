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
