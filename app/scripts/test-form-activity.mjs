import assert from 'node:assert/strict'
import { test } from 'node:test'
import { observeFormActivity } from '../src/preload/helpers/formActivity.ts'

function fixture() {
  const listeners = new Map()
  const target = {
    addEventListener(type, listener, options) {
      assert.equal(options.capture, true)
      assert.equal(options.passive, true)
      listeners.set(type, listener)
    },
    removeEventListener(type, listener, capture) {
      assert.equal(capture, true)
      assert.equal(listeners.get(type), listener)
      listeners.delete(type)
    }
  }
  const emit = (type, trusted) => listeners.get(type)?.({
    isTrusted: trusted,
    get target() { assert.fail('must not inspect field target') },
    get data() { assert.fail('must not inspect input content') },
    get value() { assert.fail('must not inspect field value') }
  })
  return { target, listeners, emit }
}

test('synthetic events never produce positive edit evidence', () => {
  const { target, listeners, emit } = fixture()
  let reports = 0
  observeFormActivity(target, () => reports++)
  for (const type of ['beforeinput', 'input', 'change']) emit(type, false)
  assert.equal(reports, 0)
  assert.equal(listeners.size, 3)
})

test('each trusted edit event reports without reading field data', () => {
  for (const type of ['beforeinput', 'input', 'change']) {
    const { target, listeners, emit } = fixture()
    let reports = 0
    observeFormActivity(target, () => reports++)
    emit(type, true)
    assert.equal(reports, 1)
    assert.equal(listeners.size, 0)
  }
})

test('only one report per document observer, even for repeated edits', () => {
  const { target, listeners, emit } = fixture()
  let reports = 0
  observeFormActivity(target, () => reports++)
  const queued = listeners.get('input')
  emit('beforeinput', true)
  for (let i = 0; i < 100; i++) {
    emit('input', true)
    queued({ isTrusted: true })
  }
  assert.equal(reports, 1)
})

test('real EventTarget rejects synthetic input dispatch', () => {
  const target = new EventTarget()
  observeFormActivity(target, () => assert.fail('synthetic event reported'))
  target.dispatchEvent(new Event('input'))
})
