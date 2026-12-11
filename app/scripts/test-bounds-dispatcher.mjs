import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BoundsDispatcher } from '../../packages/services/src/lib/views/boundsDispatcher.ts'

const rect = (x) => ({ x, y: 0, width: 800, height: 600 })
const tick = () => new Promise(resolve => setImmediate(resolve))
function deferred() {
  let resolve
  const promise = new Promise(done => { resolve = done })
  return { promise, resolve }
}
const unexpected = error => assert.fail(String(error))

test('100 identical geometry updates send just one IPC request', async () => {
  const sent = []
  const queue = new BoundsDispatcher(async bounds => { sent.push(bounds) }, unexpected)
  for (let i = 0; i < 100; i++) queue.submit(rect(0))
  await tick()
  queue.submit(rect(0))
  await tick()
  assert.deepEqual(sent, [rect(0)])
})

test('rapid resize retains only latest pending geometry and never overlaps requests', async () => {
  const sent = []
  const first = deferred()
  const queue = new BoundsDispatcher(async bounds => {
    sent.push(bounds)
    if (sent.length === 1) await first.promise
  }, unexpected)
  queue.submit(rect(0))
  for (let i = 1; i <= 100; i++) queue.submit(rect(i))
  assert.deepEqual(sent, [rect(0)])
  first.resolve()
  await tick()
  assert.deepEqual(sent, [rect(0), rect(100)])
})

test('returning to original geometry during a pending send skips redundant work', async () => {
  const sent = []
  const first = deferred()
  const queue = new BoundsDispatcher(async bounds => { sent.push(bounds); await first.promise }, unexpected)
  queue.submit(rect(0))
  queue.submit(rect(1))
  queue.submit(rect(0))
  first.resolve()
  await tick()
  assert.deepEqual(sent, [rect(0)])
})

test('failed send allows retry of the same geometry', async () => {
  const sent = []
  const errors = []
  const queue = new BoundsDispatcher(async bounds => {
    sent.push(bounds)
    if (sent.length === 1) throw new Error('IPC failed')
  }, error => errors.push(error.message))
  queue.submit(rect(0))
  await tick()
  queue.submit(rect(0))
  await tick()
  assert.deepEqual(sent, [rect(0), rect(0)])
  assert.deepEqual(errors, ['IPC failed'])
})

test('dispose drops pending geometry and blocks later requests', async () => {
  const sent = []
  const first = deferred()
  const queue = new BoundsDispatcher(async bounds => { sent.push(bounds); await first.promise }, unexpected)
  queue.submit(rect(0))
  queue.submit(rect(1))
  queue.dispose()
  queue.submit(rect(2))
  first.resolve()
  await tick()
  assert.deepEqual(sent, [rect(0)])
})

test('geometry is copied, including width and height changes', async () => {
  const sent = []
  const first = deferred()
  const queue = new BoundsDispatcher(async bounds => {
    sent.push(bounds)
    if (sent.length === 1) await first.promise
  }, unexpected)
  queue.submit(rect(0))
  const next = { ...rect(0), height: 601 }
  queue.submit(next)
  next.height = 800
  first.resolve()
  await tick()
  assert.deepEqual(sent, [rect(0), { ...rect(0), height: 601 }])
})
