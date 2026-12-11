#!/usr/bin/env bash
# Compare page load times: full Nitorel Surf vs a bare Electron window (same engine,
# same session, none of the app's layers). Bare is the "plain Chromium" baseline.
#
#   scripts/omarchy/bench.sh                 # default site list
#   scripts/omarchy/bench.sh https://a.com https://b.org
#
# Close Nitorel Surf before running: a running instance would receive the URLs instead.
set -u

BIN="${NITOREL_SURF_BIN:-nitorel-surf}"
TIMEOUT_S="${BENCH_TIMEOUT:-40}"
SITES=("$@")
if [ ${#SITES[@]} -eq 0 ]; then
  SITES=(
    https://en.wikipedia.org/wiki/Linux
    https://github.com/
    https://www.youtube.com/
    https://chatgpt.com/
    https://nitorel.com/
  )
fi

if pgrep -x nitorel-surf >/dev/null; then
  echo "Nitorel Surf is running. Close it first (all windows), then run again." >&2
  exit 1
fi

now_ms() { date +%s%3N; }

# run_one <mode> <url> -> prints "<page_ms> <wall_ms> <rss_mb>"
run_one() {
  local mode="$1" url="$2" log pid start line page wall rss host
  log="$(mktemp)"
  host="$(printf '%s' "$url" | sed -E 's#^https?://([^/]+).*#\1#')"
  start="$(now_ms)"
  if [ "$mode" = bare ]; then
    NITOREL_SURF_BARE="$url" setsid "$BIN" >"$log" 2>&1 &
  else
    NITOREL_SURF_PERF_LOG=1 setsid "$BIN" "$url" >"$log" 2>&1 &
  fi
  pid=$!
  page="" wall=""
  for _ in $(seq 1 $((TIMEOUT_S * 10))); do
    if [ "$mode" = bare ]; then
      line="$(grep -m1 '\[bare\] did-finish-load after' "$log" || true)"
    else
      line="$(grep -m1 "\[perf\] did-finish-load after .*://$host" "$log" || true)"
    fi
    if [ -n "$line" ]; then
      wall=$(($(now_ms) - start))
      page="$(printf '%s' "$line" | sed -E 's/.*after ([0-9]+) ms.*/\1/')"
      break
    fi
    sleep 0.1
  done
  sleep 2
  rss="$(ps -o rss= --sid "$pid" 2>/dev/null | awk '{s+=$1} END {printf "%d", s/1024}')"
  kill -TERM -- "-$pid" 2>/dev/null
  sleep 2
  kill -KILL -- "-$pid" 2>/dev/null
  rm -f "$log"
  echo "${page:-timeout} ${wall:-timeout} ${rss:-?}"
}

printf '\n%-40s | %10s %10s %8s | %10s %10s %8s\n' "site" "bare page" "bare wall" "bare MB" "full page" "full wall" "full MB"
printf '%s\n' "$(printf '%.0s-' $(seq 1 110))"
for url in "${SITES[@]}"; do
  read -r bp bw bm < <(run_one bare "$url")
  read -r fp fw fm < <(run_one full "$url")
  printf '%-40s | %8s ms %8s ms %6s | %8s ms %8s ms %6s\n' "${url:0:40}" "$bp" "$bw" "$bm" "$fp" "$fw" "$fm"
done
echo
echo "page = load time of the page itself; wall = from launch until the page finished (includes app start)."
echo "MB = memory of all app processes ~2 s after load."
echo "Full runs restore earlier tabs, as in daily use: close extra tabs if numbers drift up."
