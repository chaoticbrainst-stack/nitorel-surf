#!/usr/bin/env bash
# Automated Linux QA only. Never installs, launches or publishes the browser.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
mode=${1:---regression}
if (( $# > 1 )) || [[ "$mode" != --regression && "$mode" != --full ]]; then
  echo 'Usage: bash scripts/omarchy/qa.sh [--regression|--full]' >&2
  exit 2
fi
[[ $(uname -s) == Linux ]] || { echo 'Linux required' >&2; exit 2; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if(a<22||(a===22&&b<18)) { console.error("Node >=22.18 required"); process.exit(2) }'
[[ $(yarn --version) == 1.22.22 ]] || { echo 'Yarn 1.22.22 required' >&2; exit 2; }
command -v flock >/dev/null
printf 'QA commit: %s\n' "$(git rev-parse HEAD)"
printf 'Working tree:\n'
git status --short
run() {
  printf '\n==> %s\n' "$1"
  local label=$1
  shift
  if "$@"; then printf 'PASS: %s\n' "$label"; else
    local status=$?
    printf 'FAIL: %s (exit %s)\n' "$label" "$status" >&2
    return "$status"
  fi
}
run 'Bash syntax' bash -c 'for script in scripts/omarchy/*.sh; do bash -n "$script" || exit; done'
run 'Installer rollback' bash scripts/omarchy/test-replace-install.sh
run 'Performance diagnostics' node --test scripts/omarchy/test-measure.mjs scripts/omarchy/test-benchmark.mjs
run 'Desktop regression suites' bash -c 'cd app && node --experimental-transform-types --test scripts/test-*.mjs'
if [[ "$mode" == --full ]]; then
  run 'Workspace build (no publish)' env TURBO_TELEMETRY_DISABLED=1 yarn build
  run 'Desktop TypeScript' yarn workspace desktop typecheck:node
  run 'Desktop Svelte check' yarn workspace desktop svelte-check
  run 'Desktop lint (no autofix)' bash -c 'cd app && yarn exec -- eslint . --ext .js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts'
else
  printf '\nNOT RUN: build, typecheck, Svelte check, lint (use --full)\n'
fi
printf '\nAutomated gates passed. NOT RUN: actual browser launch, Wayland, interaction, permission, OAuth, performance baseline and release QA.\n'
