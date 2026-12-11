import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ViewLifetime } from '../../packages/services/src/lib/views/viewLifetime.ts'

test('permanent closure is idempotent', () => {
  const lifetime = new ViewLifetime()
  assert.equal(lifetime.isClosed, false)
  assert.equal(lifetime.close(), true)
  assert.equal(lifetime.close(), false)
  assert.equal(lifetime.isClosed, true)
})

test('a renderer arriving after closure is released instead of accepted', async () => {
  const lifetime = new ViewLifetime()
  let finish
  const created = new Promise(resolve => { finish = resolve })
  const released = []
  const result = created.then(id => lifetime.acceptCreated(id, id => released.push(id)))
  lifetime.close()
  finish(42)
  await assert.rejects(result, /closed during creation/)
  assert.deepEqual(released, [42])
})

test('a live view accepts its renderer without releasing it', () => {
  const lifetime = new ViewLifetime()
  assert.equal(lifetime.acceptCreated(42, () => assert.fail('unexpected release')), 42)
})
