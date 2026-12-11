import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WarmViewPool } from '../../packages/services/src/lib/views/warmViewPool.ts'

function deferred() {
  let resolve
  const promise = new Promise((done) => { resolve = done })
  return { promise, resolve }
}

test('overlapping refills reserve one slot before awaiting preparation', async () => {
  const pool = new WarmViewPool()
  const pending = deferred()
  let created = 0
  const fill = () => pool.fill(() => ++created, () => pending.promise, () => {})
  const first = fill()
  await Promise.all([fill(), fill(), fill()])
  assert.equal(created, 1)
  pending.resolve()
  await first
  await fill()
  assert.equal(pool.size, 1)
  assert.equal(created, 1)
  assert.equal(pool.take(), 1)
  await fill()
  assert.equal(pool.take(), 2)
})

test('disposing during preparation releases the late view and prevents new work', async () => {
  const pool = new WarmViewPool()
  const pending = deferred()
  const destroyed = []
  const destroy = (view) => destroyed.push(view)
  const fill = pool.fill(() => 'late', () => pending.promise, destroy)
  pool.dispose(destroy)
  pending.resolve()
  await fill
  await pool.fill(() => { throw new Error('disposed pool created a view') }, async () => {}, destroy)
  assert.deepEqual(destroyed, ['late'])
  assert.equal(pool.size, 0)
})

test('failed preparation releases the view and permits retry', async () => {
  const pool = new WarmViewPool()
  const destroyed = []
  const destroy = (view) => destroyed.push(view)
  await assert.rejects(pool.fill(() => 'failed', async () => { throw new Error('prepare') }, destroy), /prepare/)
  await pool.fill(() => 'next', async () => {}, destroy)
  pool.dispose(destroy)
  pool.dispose(destroy)
  assert.deepEqual(destroyed, ['failed', 'next'])
})

test('shared notebook consumers cannot take an unfinished or already claimed view', async () => {
  const pool = new WarmViewPool()
  const pending = deferred()
  const notebook = { id: 'notebook' }
  const fill = pool.fill(() => notebook, () => pending.promise, () => {})
  assert.equal(pool.take(), undefined)
  pending.resolve()
  await fill
  const sidebar = pool.take()
  const tab = pool.take()
  assert.equal(sidebar, notebook)
  assert.equal(tab, undefined)
  await pool.fill(() => ({ id: 'next' }), async () => {}, () => {})
  assert.deepEqual(pool.take(), { id: 'next' })
})

test('memory saver releases only the unclaimed spare and blocks refills', async () => {
  const pool = new WarmViewPool()
  const released = []
  const destroy = (value) => released.push(value)
  await pool.fill(() => 'active', async () => {}, destroy)
  const active = pool.take()
  await pool.fill(() => 'spare', async () => {}, destroy)
  pool.setEnabled(false, destroy)
  await pool.fill(() => assert.fail('disabled pool allocated'), async () => {}, destroy)
  assert.equal(active, 'active')
  assert.deepEqual(released, ['spare'])
  assert.equal(pool.size, 0)
  pool.setEnabled(true, destroy)
  await pool.fill(() => 'next', async () => {}, destroy)
  assert.equal(pool.take(), 'next')
})

test('disabling invalidates in-flight warm-up even after re-enabling', async () => {
  const pool = new WarmViewPool()
  const pending = deferred()
  const released = []
  const destroy = (value) => released.push(value)
  const first = pool.fill(() => 'old', () => pending.promise, destroy)
  pool.setEnabled(false, destroy)
  pool.setEnabled(true, destroy)
  pending.resolve()
  await first
  assert.deepEqual(released, ['old'])
  assert.equal(pool.size, 0)
  await pool.fill(() => 'new', async () => {}, destroy)
  assert.equal(pool.take(), 'new')
})

test('disposed pools cannot be re-enabled', async () => {
  const pool = new WarmViewPool()
  pool.dispose(() => {})
  pool.setEnabled(true, () => {})
  await pool.fill(() => assert.fail('disposed pool allocated'), async () => {}, () => {})
  assert.equal(pool.size, 0)
})
