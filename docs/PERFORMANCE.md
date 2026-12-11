# Nitorel Surf — Linux performance baseline

Run from a separate terminal after starting the browser. Select the main Nitorel Surf process PID using your system monitor (not a renderer or the measurement shell).

```bash
node scripts/omarchy/measure.mjs ROOT_PID 5
node --test scripts/omarchy/test-measure.mjs
```

Replace ROOT_PID with the numeric PID. Sampling duration is 1–60 seconds. Output is JSON on stdout; nothing is uploaded or persisted automatically. No browsing history, URLs, page content, command-line arguments or credentials are collected.

## Measurements

- CPU percentage: process CPU time delta divided by wall-clock time; 100% means one fully occupied logical CPU. New, exited or reused PIDs cannot be fully measured; the aggregate is a partial estimate when process churn occurs.
- RSS: resident memory; sums can double-count shared pages.
- PSS: proportional resident memory, preferred for aggregate comparisons. Missing or inaccessible process statistics are null; inspect measured/total coverage before comparing.
- Backend presence: identifies a surf-backend descendant by Linux process name. This is process presence, not a functional health probe.
- The tool covers the process tree, not individual tabs. Detached processes, GPU allocation and kernel memory are not fully represented.

## Repeatable scenarios

Use a dedicated synthetic test profile, identical machine/build/Wayland settings and comparable page fixtures. Measure three times per scenario after a stable warm-up, and record commit, environment, sample duration, median and coverage.

1. Browser idle with one blank tab.
2. Five and ten identical test tabs (idle, then active browsing).
3. Open and navigate a synthetic PDF, then close it.
4. Exercise the local backend with synthetic inputs and repeat idle sampling.
5. Close all test tabs; compare recovery to the initial idle measurement.
6. Restart and verify that session restoration, permission prompts, Marks/Dump capture and normal authentication popups still work.

No performance improvement is claimed until real browser measurements are collected. Full Electron build, Omarchy/Hyprland smoke testing, tab attribution and backend functional health verification are separate acceptance gates.
