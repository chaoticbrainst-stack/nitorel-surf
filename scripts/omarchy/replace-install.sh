#!/usr/bin/env bash
# Copy into a sibling staging directory before touching the live installation.
# Usage: replace_install SOURCE DESTINATION
replace_install() (
  set -euo pipefail
  local src="$1" dest="$2" parent stage
  parent="$(dirname -- "$dest")"
  mkdir -p -- "$parent" || exit 1
  exec 9>"$parent/.nitorel-surf-install.lock" || exit 1
  flock -n 9 || { printf 'Another Nitorel Surf installation is running.\n' >&2; exit 1; }
  stage="$(mktemp -d "$parent/.nitorel-surf-install.XXXXXXXX")" || exit 1

  cleanup() {
    local status=$?
    trap - EXIT HUP INT TERM
    if [[ -e "$stage/previous" || -L "$stage/previous" ]]; then
      if [[ ! -e "$dest" && ! -L "$dest" ]]; then
        if ! mv -T -- "$stage/previous" "$dest"; then
          printf 'Rollback failed; previous installation preserved at %s\n' "$stage/previous" >&2
          exit 1
        fi
      elif (( status != 0 )); then
        printf 'Previous installation preserved at %s\n' "$stage/previous" >&2
        exit "$status"
      fi
    fi
    rm -rf -- "$stage" || exit 1
    exit "$status"
  }
  trap cleanup EXIT
  trap 'exit 129' HUP
  trap 'exit 130' INT
  trap 'exit 143' TERM

  mkdir -- "$stage/next" || exit 1
  cp -a -- "$src/." "$stage/next/" || exit 1
  if [[ -e "$dest" || -L "$dest" ]]; then
    mv -T -- "$dest" "$stage/previous" || exit 1
  fi
  mv -T -- "$stage/next" "$dest" || exit 1
)
