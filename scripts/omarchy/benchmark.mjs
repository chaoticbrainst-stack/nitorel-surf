import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { arch, release, totalmem, availableParallelism } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseStat } from './measure.mjs'

const metrics = ['cpuPercent', 'pssKiB', 'rssKiB']
const scenarios = ['idle-1', 'idle-5', 'idle-10', 'active-5', 'active-10', 'pdf', 'after-close', 'backend-idle', 'backend-active']
const token = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/

export function median(values) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function summarizeSamples(samples) {
  return Object.fromEntries(metrics.map(key => {
    const values = samples.flatMap(sample => {
      const metric = sample.totals?.[key]
      const complete = metric && metric.total > 0 && metric.measured === metric.total &&
        Number.isFinite(metric.sum) && metric.sum >= 0
      // CPU deltas omit exited/new processes; reject known churn instead of understating CPU.
      const stable = key !== 'cpuPercent' || (sample.churn?.started === 0 && sample.churn?.exited === 0)
      return complete && stable ? [metric.sum] : []
    })
    return [key, { median: values.length === samples.length ? median(values) : null,
      valid: values.length, total: samples.length }]
  }))
}

export function compareReports(reference, candidate) {
  if (reference.schema !== 1 || candidate.schema !== 1) throw new Error('Unsupported benchmark schema')
  for (const key of ['scenario', 'repeats', 'seconds']) {
    if (reference[key] !== candidate[key]) throw new Error(`Mismatched ${key}`)
  }
  for (const key of ['arch', 'kernel', 'logicalCpus', 'ramBytes']) {
    if (reference.environment?.[key] === undefined || reference.environment[key] !== candidate.environment?.[key]) {
      throw new Error(`Mismatched environment: ${key}`)
    }
  }
  if (![reference, candidate].every(report => Array.isArray(report.samples) && report.samples.length === report.repeats && report.repeats >= 3)) {
    throw new Error('Incomplete sample series')
  }
  const a = summarizeSamples(reference.samples), b = summarizeSamples(candidate.samples)
  return Object.fromEntries(metrics.map(key => {
    const before = a[key].median, after = b[key].median
    const delta = before !== null && after !== null ? after - before : null
    return [key, { reference: before, candidate: after, delta,
      percentChange: delta !== null && before > 0 ? Math.round(delta / before * 10000) / 100 : null }]
  }))
}

function identity(pid) {
  return parseStat(readFileSync(`/proc/${pid}/stat`, 'utf8')).started
}

function collect(args) {
  const [pid, browser, scenario, build, repeatsArg = '3', secondsArg = '5', ...extra] = args
  const root = Number(pid), repeats = Number(repeatsArg), seconds = Number(secondsArg)
  if (extra.length || !/^\d+$/.test(pid ?? '') || !Number.isSafeInteger(root) || root < 2 ||
      !token.test(browser ?? '') || !scenarios.includes(scenario) || !token.test(build ?? '') ||
      !Number.isInteger(repeats) || repeats < 3 || repeats > 10 ||
      !Number.isInteger(seconds) || seconds < 1 || seconds > 60) throw new Error('Invalid collect arguments')
  const started = identity(root)
  const samples = []
  const script = fileURLToPath(new URL('./measure.mjs', import.meta.url))
  for (let i = 0; i < repeats; i++) {
    if (identity(root) !== started) throw new Error('Root PID changed during series')
    const sample = JSON.parse(execFileSync(process.execPath, [script, pid, String(seconds)], {
      encoding: 'utf8', timeout: (seconds + 30) * 1000
    }))
    if (identity(root) !== started) throw new Error('Root PID changed during series')
    samples.push({ elapsedSeconds: sample.elapsedSeconds, processCount: sample.processCount,
      backendPresent: sample.backendPresent, churn: sample.churn, totals: sample.totals })
  }
  return { schema: 1, browser, build, scenario, repeats, seconds,
    environment: { arch: arch(), kernel: release(), logicalCpus: availableParallelism(), ramBytes: totalmem() },
    samples, summary: summarizeSamples(samples) }
}

function main() {
  const [command, ...args] = process.argv.slice(2)
  if (process.platform !== 'linux') throw new Error('Linux required')
  if (command === 'collect') console.log(JSON.stringify(collect(args), null, 2))
  else if (command === 'compare' && args.length === 2) {
    const [reference, candidate] = args.map(path => JSON.parse(readFileSync(path, 'utf8')))
    console.log(JSON.stringify({ scenario: reference.scenario, reference: reference.browser,
      referenceBuild: reference.build, candidate: candidate.browser, candidateBuild: candidate.build,
      metrics: compareReports(reference, candidate),
      caveat: 'Same workload, profile, display, and machine must be independently verified.' }, null, 2))
  } else throw new Error('Usage: benchmark.mjs collect PID BROWSER SCENARIO BUILD [3-10 repeats] [1-60 seconds] | compare REFERENCE.json CANDIDATE.json')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main() } catch (error) { console.error(error.message); process.exitCode = 1 }
}
