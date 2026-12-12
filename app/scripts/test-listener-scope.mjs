import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { test } from 'node:test'
import { ListenerScope } from '../src/main/listenerScope.ts'

const fail = error => assert.fail(String(error))

test('drains every listener even as callbacks remove themselves', () => {
  const scope = new ListenerScope()
  const owner = new EventEmitter()
  let calls = 0
  for (let i = 0; i < 64; i++) {
    const event = 'event-' + i
    const handler = () => calls++
    owner.on(event, handler)
    scope.track(() => owner.off(event, handler))
  }
  assert.equal(scope.size, 64)
  scope.clear(fail)
  assert.equal(scope.size, 0)
  assert.equal(owner.eventNames().length, 0)
  for (let i = 0; i < 64; i++) owner.emit('event-' + i)
  assert.equal(calls, 0)
})

test('manual unsubscribe is idempotent and does not affect other listeners', () => {
  const scope = new ListenerScope()
  let removed = 0
  const release = scope.track(() => removed++)
  scope.track(() => removed++)
  release()
  release()
  assert.equal(removed, 1)
  assert.equal(scope.size, 1)
  scope.clear(fail)
  scope.clear(fail)
  assert.equal(removed, 2)
})

test('a removal failure does not retain callbacks or skip later cleanup', () => {
  const scope = new ListenerScope()
  const errors = []
  let removed = false
  scope.track(() => { throw new Error('already destroyed') })
  scope.track(() => { removed = true })
  scope.clear(error => errors.push(error.message))
  assert.deepEqual(errors, ['already destroyed'])
  assert.equal(removed, true)
  assert.equal(scope.size, 0)
})

test('old releases cannot remove listeners from a replacement native owner', () => {
  const scope = new ListenerScope()
  const oldOwner = new EventEmitter()
  const newOwner = new EventEmitter()
  const handler = () => {}
  oldOwner.on('ready', handler)
  const oldRelease = scope.track(() => oldOwner.off('ready', handler))
  scope.clear(fail)
  newOwner.on('ready', handler)
  scope.track(() => newOwner.off('ready', handler))
  oldRelease()
  assert.equal(newOwner.listenerCount('ready'), 1)
  scope.clear(fail)
  assert.equal(newOwner.listenerCount('ready'), 0)
})

test('repeated renderer replacement leaves no retained listener records', () => {
  const scope = new ListenerScope()
  for (let generation = 0; generation < 100; generation++) {
    const owner = new EventEmitter()
    for (let i = 0; i < 25; i++) {
      const event = 'event-' + i
      const handler = () => {}
      owner.on(event, handler)
      scope.track(() => owner.off(event, handler))
    }
    scope.clear(fail)
    assert.equal(scope.size, 0)
    assert.equal(owner.eventNames().length, 0)
  }
})
