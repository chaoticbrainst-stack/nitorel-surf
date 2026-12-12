import assert from 'node:assert/strict'
import { test } from 'node:test'
import { median, summarizeSamples, compareReports } from './benchmark.mjs'

const metric = (sum, measured = 2, total = 2) => ({ sum, measured, total })
const sample = (value, churn = { started: 0, exited: 0 }) => ({ churn,
  totals: { cpuPercent: metric(value), pssKiB: metric(value * 100), rssKiB: metric(value * 200) } })
const report = values => ({ schema: 1, scenario: 'idle-5', repeats: values.length, seconds: 5,
  environment: { arch: 'x64', kernel: 'test', logicalCpus: 8, ramBytes: 1000 }, samples: values.map(v => sample(v)) })

test('median does not mutate samples and handles even and odd counts', () => {
  const values = [3, 1, 2]
  assert.equal(median(values), 2)
  assert.deepEqual(values, [3, 1, 2])
  assert.equal(median([1, 4]), 2.5)
  assert.equal(median([]), null)
})

test('missing PSS coverage invalidates the complete series, not other metrics', () => {
  const samples = [sample(1), sample(2), sample(3)]
  samples[1].totals.pssKiB = metric(200, 1, 2)
  const result = summarizeSamples(samples)
  assert.deepEqual(result.pssKiB, { median: null, valid: 2, total: 3 })
  assert.equal(result.rssKiB.median, 400)
})

test('known or unknown process churn invalidates CPU without hiding valid PSS', () => {
  for (const churn of [{ started: 1, exited: 0 }, { started: 0, exited: 1 }, null]) {
    const result = summarizeSamples([sample(1), sample(2, churn), sample(3)])
    assert.equal(result.cpuPercent.median, null)
    assert.equal(result.pssKiB.median, 200)
  }
})

test('compare uses raw samples, not supplied summary, and computes signed deltas', () => {
  const reference = report([10, 20, 30]), candidate = report([10, 12, 14])
  candidate.summary = { pssKiB: { median: 1 } }
  assert.deepEqual(compareReports(reference, candidate).pssKiB,
    { reference: 2000, candidate: 1200, delta: -800, percentChange: -40 })
})

test('mismatched scenario, duration, machine details and incomplete series fail', () => {
  const a = report([1, 2, 3])
  for (const b of [{ ...a, scenario: 'idle-10' }, { ...a, seconds: 10 },
    { ...a, environment: { ...a.environment, logicalCpus: 16 } }, { ...a, samples: a.samples.slice(1) }]) {
    assert.throws(() => compareReports(a, b))
  }
})

test('zero CPU baseline does not invent a percentage', () => {
  assert.deepEqual(compareReports(report([0, 0, 0]), report([1, 2, 3])).cpuPercent,
    { reference: 0, candidate: 2, delta: 2, percentChange: null })
})
