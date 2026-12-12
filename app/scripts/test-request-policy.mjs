import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runBeforeRequestPolicy } from '../src/main/requestPolicy.ts'

test('a denial is final', async () => {
  assert.deepEqual(await runBeforeRequestPolicy({}, [
    (_, reply) => reply({ cancel: true }),
    () => assert.fail('later hook must not run')
  ]), { cancel: true })
})

test('async denial overrides an earlier redirect', async () => {
  assert.deepEqual(await runBeforeRequestPolicy({}, [
    (_, reply) => reply({ redirectURL: 'https://example.com/' }),
    (_, reply) => queueMicrotask(() => reply({ cancel: true }))
  ]), { cancel: true })
})

test('first redirect remains intact and ordinary requests remain permitted', async () => {
  assert.deepEqual(await runBeforeRequestPolicy({}, [
    (_, reply) => reply({ redirectURL: 'https://example.com/' }),
    (_, reply) => reply({ redirectURL: 'https://other.example/' })
  ]), { redirectURL: 'https://example.com/' })
  assert.deepEqual(await runBeforeRequestPolicy({}, [(_, reply) => reply({})]), {})
})

test('exception and missing response fail closed; duplicate callbacks do not override', async () => {
  assert.deepEqual(await runBeforeRequestPolicy({}, [() => { throw Error('test') }]), { cancel: true })
  assert.deepEqual(await runBeforeRequestPolicy({}, [() => {}], 10), { cancel: true })
  assert.deepEqual(await runBeforeRequestPolicy({}, [(_, reply) => { reply({ cancel: true }); reply({}) }]), { cancel: true })
})
