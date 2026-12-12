import assert from 'node:assert/strict'
import { test } from 'node:test'
import { planNavigationRestore, validNavigationSnapshot, NavigationReads } from '../../packages/services/src/lib/views/navigationRestore.ts'

const entries = [
  { url: 'https://example.test/a', title: 'A', pageState: 'opaque-a' },
  { url: 'https://example.test/b', title: 'B', pageState: 'opaque-b' },
  { url: 'https://example.test/c', title: 'C', pageState: 'opaque-c' }
]

test('restore retains the exact ordered entries and selected back-history index', () => {
  const result = planNavigationRestore('https://example.test/fallback', entries, 1)
  assert.equal(result.url, entries[1].url)
  assert.equal(result.history.entries, entries)
  assert.equal(result.history.index, 1)
  assert.equal(result.history.entries[2].pageState, 'opaque-c')
})

test('oldest and newest entries are valid restore targets', () => {
  for (const index of [0, 2]) {
    assert.equal(planNavigationRestore('fallback', entries, index).url, entries[index].url)
  }
})

test('invalid and absent indices use explicit current URL without guessing', () => {
  for (const index of [undefined, -1, 3, 0.5, NaN, Infinity, null, '1']) {
    assert.deepEqual(planNavigationRestore('fallback', entries, index), {
      url: 'fallback', history: null
    })
  }
})

test('missing, empty and malformed histories are rejected', () => {
  for (const history of [undefined, [], null, {}, [null], [{ url: '' }], [{ url: '  ' }], [{ url: 12 }]]) {
    assert.equal(validNavigationSnapshot(history, 0), null)
  }
})

test('no URL and no valid history does not invent a navigation', () => {
  assert.deepEqual(planNavigationRestore(undefined, [], -1), { url: undefined, history: null })
})

test('out-of-order history replies cannot replace newest state', () => {
  const reads = new NavigationReads()
  const first = reads.begin()
  const second = reads.begin()
  assert.equal(second(), true)
  assert.equal(first(), false)
})

test('disposed wrapper invalidates pending and future reads', () => {
  const reads = new NavigationReads()
  const old = reads.begin()
  reads.dispose()
  assert.equal(old(), false)
  assert.equal(reads.begin()(), false)
})
