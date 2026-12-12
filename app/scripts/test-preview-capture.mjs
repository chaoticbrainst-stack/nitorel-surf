import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PreviewCapture } from '../../packages/services/src/lib/views/previewCapture.ts'

function deferred() {
  let resolve
  const promise = new Promise(done => { resolve = done })
  return { promise, resolve }
}

test('memory saver refresh captures only the low-resolution preview', async () => {
  const preview = new PreviewCapture()
  const captures = []
  const results = []
  const take = quality => preview.take(quality, async q => { captures.push(q); return 'image' }, value => results.push(value))
  await preview.refresh(take, () => false, error => assert.fail(String(error)))
  assert.deepEqual(captures, ['low'])
  assert.deepEqual(results, [{ image: 'image', quality: 'low' }])
})

test('normal mode preserves low preview followed by high resolution upgrade', async () => {
  const preview = new PreviewCapture()
  const captures = []
  const take = quality => preview.take(quality, async q => { captures.push(q); return 'image' }, () => {})
  await preview.refresh(take, () => true, error => assert.fail(String(error)))
  assert.deepEqual(captures, ['low', 'high'])
})

test('a newer capture supersedes an old pending high-resolution image', async () => {
  const preview = new PreviewCapture()
  const pending = deferred()
  const results = []
  const first = preview.take('high', () => pending.promise, value => results.push(value))
  await preview.take('low', async () => 'new', value => results.push(value))
  pending.resolve('old')
  assert.equal(await first, false)
  assert.deepEqual(results, [{ image: 'new', quality: 'low' }])
})

test('teardown rejects late results and prevents new captures', async () => {
  const preview = new PreviewCapture()
  const pending = deferred()
  const first = preview.take('low', () => pending.promise, () => assert.fail('late publish'))
  preview.dispose()
  pending.resolve('late')
  assert.equal(await first, false)
  assert.equal(await preview.take('low', () => assert.fail('new capture'), () => {}), false)
})

test('enabling memory saver during low capture prevents upgrade', async () => {
  const preview = new PreviewCapture()
  const pending = deferred()
  let memorySaver = false
  const captures = []
  const take = quality => preview.take(quality, q => { captures.push(q); return pending.promise }, () => {})
  const work = preview.refresh(take, () => !memorySaver, error => assert.fail(String(error)))
  memorySaver = true
  pending.resolve('image')
  await work
  assert.deepEqual(captures, ['low'])
})

test('capture rejection is handled by the refresh error callback', async () => {
  const preview = new PreviewCapture()
  const errors = []
  await preview.refresh(async () => { throw new Error('capture failed') }, () => true, error => errors.push(error.message))
  assert.deepEqual(errors, ['capture failed'])
})

test('reclaim invalidates pending image but permits fresh capture after reactivation', async () => {
  const preview = new PreviewCapture()
  const pending = deferred()
  const results = []
  const stale = preview.take('low', () => pending.promise, value => results.push(value))
  preview.invalidate()
  pending.resolve('old')
  assert.equal(await stale, false)
  assert.equal(await preview.take('low', async () => 'fresh', value => results.push(value)), true)
  assert.deepEqual(results, [{ image: 'fresh', quality: 'low' }])
})
