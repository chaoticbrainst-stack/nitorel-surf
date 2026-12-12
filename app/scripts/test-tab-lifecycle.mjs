import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TabLifecycle, inspectTabLifecycle } from '../../packages/services/src/lib/tabs/tabLifecycle.ts'

test('unselected and preloaded tabs have no inferred idle time', () => {
  const tracker = new TabLifecycle()
  assert.deepEqual(tracker.activity('warm', 5000), { state: 'unobserved', idleMs: null })
})

test('idle clock starts when the selected tab is left, not when opened', () => {
  const tracker = new TabLifecycle()
  tracker.select('a', 0)
  tracker.select('a', 500)
  assert.deepEqual(tracker.activity('a', 1000), { state: 'selected', idleMs: 0 })
  tracker.select('b', 1200)
  assert.deepEqual(tracker.activity('a', 1500), { state: 'background', idleMs: 300 })
  tracker.select('a', 1700)
  assert.deepEqual(tracker.activity('a', 1800), { state: 'selected', idleMs: 0 })
  assert.deepEqual(tracker.activity('b', 1800), { state: 'background', idleMs: 100 })
})

test('clearing selection and repeated null selection preserve idle time', () => {
  const tracker = new TabLifecycle()
  tracker.select('a', 100)
  tracker.select(null, 200)
  tracker.select(null, 300)
  assert.deepEqual(tracker.activity('a', 400), { state: 'background', idleMs: 200 })
  assert.equal(tracker.activity('a', 0).idleMs, 0)
})

test('closed tab identities are forgotten and reopening starts fresh', () => {
  const tracker = new TabLifecycle()
  tracker.select('a', 0)
  tracker.select('b', 10)
  tracker.forget('a')
  tracker.forget('b')
  assert.equal(tracker.activity('a', 100).state, 'unobserved')
  assert.equal(tracker.activity('b', 100).state, 'unobserved')
  tracker.select('a', 110)
  assert.equal(tracker.activity('a', 120).state, 'selected')
  tracker.clear()
  assert.equal(tracker.activity('a', 130).state, 'unobserved')
})

const ordinary = { pinned: false, mounted: true, externalPage: true, protectedView: false, loading: false, mediaReported: false, formActivityObserved: false, mediaActivityObserved: false, pendingDownload: false, pendingAIWork: false }

test('all observed protection conditions are represented', () => {
  const report = inspectTabLifecycle({ state: 'selected', idleMs: 0 }, {
    pinned: true, mounted: false, externalPage: false, protectedView: true, loading: true, mediaReported: true, formActivityObserved: true, mediaActivityObserved: true, pendingDownload: true, pendingAIWork: true
  })
  assert.deepEqual(report.observedBlockers, ['selected', 'pinned', 'not-mounted', 'not-external-page', 'protected-view', 'loading', 'media-reported', 'form-activity', 'media-activity', 'pending-download', 'pending-ai-work'])
  assert.equal(report.discardAllowed, false)
})

test('even a long-idle ordinary tab cannot be discarded without safety evidence', () => {
  const report = inspectTabLifecycle({ state: 'background', idleMs: 3600000 }, ordinary)
  assert.deepEqual(report.observedBlockers, [])
  assert.equal(report.discardAllowed, false)
  assert.ok(report.unknownProtection.includes('unsaved-form'))
  assert.ok(report.unknownProtection.includes('silent-media'))
})

test('observed form activity blocks even a long-idle background tab', () => {
  const report = inspectTabLifecycle({ state: 'background', idleMs: 3600000 }, {
    ...ordinary, formActivityObserved: true
  })
  assert.deepEqual(report.observedBlockers, ['form-activity'])
  assert.ok(report.unknownProtection.includes('unsaved-form'))
  assert.equal(report.discardAllowed, false)
})

test('native playback evidence protects even when audible indicator is false', () => {
  const report = inspectTabLifecycle({ state: 'background', idleMs: 3600000 }, {
    ...ordinary, mediaActivityObserved: true
  })
  assert.deepEqual(report.observedBlockers, ['media-activity'])
  assert.ok(report.unknownProtection.includes('silent-media'))
  assert.equal(report.discardAllowed, false)
})

test('pending download protects an otherwise idle tab and terminal state remains unknown', () => {
  const activity = { state: 'background', idleMs: 3600000 }
  const pending = inspectTabLifecycle(activity, { ...ordinary, pendingDownload: true })
  assert.deepEqual(pending.observedBlockers, ['pending-download'])
  const ended = inspectTabLifecycle(activity, ordinary)
  assert.deepEqual(ended.observedBlockers, [])
  assert.ok(ended.unknownProtection.includes('download'))
  assert.equal(ended.discardAllowed, false)
})

test('pending AI work protects otherwise idle tabs without assuming cross-renderer safety', () => {
  const activity = { state: 'background', idleMs: 3600000 }
  const pending = inspectTabLifecycle(activity, { ...ordinary, pendingAIWork: true })
  assert.deepEqual(pending.observedBlockers, ['pending-ai-work'])
  const ended = inspectTabLifecycle(activity, ordinary)
  assert.deepEqual(ended.observedBlockers, [])
  assert.ok(ended.unknownProtection.includes('ai-work'))
  assert.equal(ended.discardAllowed, false)
})
