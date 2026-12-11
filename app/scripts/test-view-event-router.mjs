import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ViewEventRouter } from '../../packages/services/src/lib/views/viewEventRouter.ts'

const unexpected = error => assert.fail(String(error))

test('50 views receive only events addressed to them', () => {
  const router = new ViewEventRouter(unexpected)
  const received = []
  for (let i = 0; i < 50; i++) router.subscribe(String(i), event => received.push([i, event]))
  for (let i = 0; i < 100; i++) router.dispatch({ viewId: String(i % 50), sequence: i })
  assert.equal(received.length, 100)
  assert.ok(received.every(([i, event]) => String(i) === event.viewId))
  assert.deepEqual(received.map(([, event]) => event.sequence), Array.from({ length: 100 }, (_, i) => i))
})

test('preloaded view receives events before mounting, then replacement owns its subscription', () => {
  const router = new ViewEventRouter(unexpected)
  const received = []
  const off = router.subscribe('warm', () => received.push('preload'))
  router.dispatch({ viewId: 'warm' })
  off()
  router.subscribe('warm', () => received.push('mounted'))
  off()
  router.dispatch({ viewId: 'warm' })
  assert.deepEqual(received, ['preload', 'mounted'])
})

test('multiple registrations for one view are independent', () => {
  const router = new ViewEventRouter(unexpected)
  const received = []
  const callback = () => received.push('event')
  const off = router.subscribe('a', callback)
  router.subscribe('a', callback)
  router.dispatch({ viewId: 'a' })
  off()
  router.dispatch({ viewId: 'a' })
  assert.deepEqual(received, ['event', 'event', 'event'])
})

test('one failed subscriber does not prevent other subscribers receiving the event', () => {
  const errors = []
  const router = new ViewEventRouter(error => errors.push(error.message))
  const received = []
  router.subscribe('a', () => { throw new Error('failure') })
  router.subscribe('a', event => received.push(event))
  router.dispatch({ viewId: 'a' })
  assert.deepEqual(errors, ['failure'])
  assert.deepEqual(received, [{ viewId: 'a' }])
})

test('closed and unknown views are ignored and disposal is permanent', () => {
  const router = new ViewEventRouter(unexpected)
  const off = router.subscribe('closed', () => assert.fail('closed view called'))
  off()
  router.dispatch({ viewId: 'closed' })
  router.dispatch({ viewId: 'unknown' })
  router.subscribe('live', () => assert.fail('disposed router called'))
  router.dispose()
  router.subscribe('new', () => assert.fail('disposed router accepted registration'))
  router.dispatch({ viewId: 'live' })
  router.dispatch({ viewId: 'new' })
  off()
})

test('unsubscribe during dispatch prevents a stale callback', () => {
  const router = new ViewEventRouter(unexpected)
  let off = () => {}
  router.subscribe('a', () => off())
  off = router.subscribe('a', () => assert.fail('unsubscribed callback called'))
  router.dispatch({ viewId: 'a' })
})
