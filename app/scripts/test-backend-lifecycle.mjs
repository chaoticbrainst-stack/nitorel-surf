import assert from 'node:assert/strict'
import { test } from 'node:test'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import { SurfBackendServerManager } from '../src/main/surfBackend.ts'

function manager(source, binary = process.execPath) {
  const server = new SurfBackendServerManager(binary, ['-e', source])
  // Use real disposable child processes; never invoke the legacy name-based cleanup.
  server.killExistingProcess = () => {}
  server.on('error', () => {})
  server.restartDelay = 30
  server.startTimeout = 1500
  return server
}

test('stop cancels a queued restart even after the child has exited', async () => {
  const server = manager('process.exit(1)')
  let starts = 0
  server.on('start', () => starts++)
  try {
    const closed = once(server, 'close')
    server.start()
    await assert.rejects(server.waitForStart())
    await closed
    server.stop()
    await sleep(100)
    assert.equal(starts, 1)
    assert.equal(server.isHealthy, false)
  } finally { server.stop() }
})

test('restart ignores the previous child close and clears the previous startup timer', async () => {
  const server = manager('setTimeout(() => console.log("healthy"), 100); setInterval(() => {}, 1000)')
  try {
    server.startTimeout = 50
    server.start()
    const first = server.waitForStart()
    server.startTimeout = 1500
    server.restart()
    await assert.rejects(first, /stopped/)
    await server.waitForStart()
    assert.equal(server.isHealthy, true)
    await sleep(100)
    assert.equal(server.isHealthy, true)
    server.stop()
    assert.equal(server.isHealthy, false)
  } finally { server.stop() }
})

test('spawn failure clears the current child and permits a bounded retry', async () => {
  const server = manager('', '/nonexistent-nitorel-test-binary')
  try {
    const retry = new Promise(resolve => {
      let starts = 0
      server.on('start', () => { if (++starts === 2) resolve() })
    })
    server.start()
    await assert.rejects(server.waitForStart(), /ENOENT/)
    await Promise.race([retry, sleep(1000).then(() => { throw new Error('retry not observed') })])
  } finally { server.stop() }
})
