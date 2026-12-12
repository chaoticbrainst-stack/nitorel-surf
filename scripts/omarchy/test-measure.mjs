import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseStat, descendants, summarize, processChurn } from './measure.mjs'

test('stat supports parentheses and spaces in process names', () => {
  const fields = Array(24).fill('0'); fields[0] = 'S'; fields[1] = '7'; fields[11] = '12'; fields[12] = '8'; fields[19] = '12345'
  assert.deepEqual(parseStat(`42 (a ) b) ${fields.join(' ')}`), { pid: 42, ppid: 7, ticks: 20, started: '12345', name: 'a ) b' })
  assert.throws(() => parseStat('bad'))
})
test('tree excludes unrelated processes', () => {
  const rows = [{ pid: 4, ppid: 1 }, { pid: 8, ppid: 4 }, { pid: 9, ppid: 8 }, { pid: 10, ppid: 1 }]
  assert.deepEqual(descendants(rows, 4).map(x => x.pid), [4, 8, 9])
  assert.deepEqual(descendants(rows, 99), [])
})
test('CPU uses elapsed time and skips new or reused PIDs', () => {
  const before = [{ pid: 4, started: '1', ticks: 10 }, { pid: 8, started: '2', ticks: 10 }]
  const after = [{ pid: 4, started: '1', ticks: 310, name: 'surf' }, { pid: 8, started: '3', ticks: 1, name: 'surf-backend' }, { pid: 9, started: '4', ticks: 1, name: 'child' }]
  const rows = summarize(before, after, 2, 100)
  assert.deepEqual(rows.map(x => x.cpuPercent), [150, null, null])
  assert.deepEqual(rows.map(x => x.role), ['root', 'backend', 'child'])
})

test('process churn includes exited, new and reused identities', () => {
  const before = [{ pid: 4, started: '1' }, { pid: 8, started: '2' }, { pid: 10, started: '3' }]
  const after = [{ pid: 4, started: '1' }, { pid: 8, started: '4' }, { pid: 9, started: '5' }]
  assert.deepEqual(processChurn(before, after), { started: 2, exited: 2 })
  assert.deepEqual(processChurn(before, before), { started: 0, exited: 0 })
})
