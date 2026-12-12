#!/usr/bin/env bash
# Reads Nitorel Surf's files into the page cache at login (idle I/O and CPU priority), so
# the first launch after a reboot does not wait on the disk. Measured on Omarchy: launch
# with a cold page cache 5.2 s, with the files already cached 1.4 s.
# Installed by install.sh as a systemd user service; safe to run by hand at any time.
#   --record  Run by the launcher shortly after the app starts: saves the files its processes
#             have mapped (GPU driver, GTK, fonts, ...) so later prefetches read them too.
set -u
APP_ID="nitorel-surf"
INSTALL_DIR="${NITOREL_SURF_INSTALL_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/$APP_ID}"
PROFILE_DIR="${NITOREL_SURF_PROFILE_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/Nitorel Surf}"
LIST="${XDG_CACHE_HOME:-$HOME/.cache}/$APP_ID/prefetch.list"
[[ -d "$INSTALL_DIR" ]] || exit 0

if [[ "${1:-}" == "--record" ]]; then
  mkdir -p "${LIST%/*}" || exit 0
  real="$(readlink -f "$INSTALL_DIR")"
  for exe in /proc/[0-9]*/exe; do
    [[ "$(readlink "$exe" 2>/dev/null)" == "$real"/* ]] || continue
    awk '$6 ~ /^\// { print $6 }' "${exe%/exe}/maps" 2>/dev/null
  done | grep -Ev '^/(dev|proc|sys|run|tmp|memfd:|SYSV)|\(deleted\)$' | sort -u |
    while IFS= read -r f; do [[ -f "$f" ]] && printf '%s\n' "$f"; done >"$LIST.tmp"
  # An empty list means the app was not running: keep the previous one.
  if [[ -s "$LIST.tmp" ]]; then mv -f "$LIST.tmp" "$LIST"; else rm -f "$LIST.tmp"; fi
  exit 0
fi

read_all() { xargs -0 -r cat -- >/dev/null 2>&1 || true; }

# App files a launch reads. Skips licenses, OCR training data, musl builds and other locales.
find "$INSTALL_DIR" -type f ! -name 'LICENSE*' ! -path '*/locales/*' ! -path '*/tessdata/*' \
  ! -path '*musl*' -print0 | read_all
lang="${LANG:-}"; lang="${lang%%[_.]*}"
for pak in "$INSTALL_DIR/locales/en-US.pak" "$INSTALL_DIR/locales/${lang:-en-US}.pak"; do
  [[ -f "$pak" ]] && cat -- "$pak" >/dev/null 2>&1
done

# System libraries the browser links against (GTK, NSS, ...), if not cached already.
for bin in "$INSTALL_DIR/$APP_ID" "$INSTALL_DIR/desktop"; do
  [[ -x "$bin" ]] || continue
  ldd "$bin" 2>/dev/null | awk '$3 ~ /^\// { printf "%s\0", $3 }' | read_all
  break
done

# Libraries loaded at run time, not by the linker: GPU driver (libLLVM, libgallium: over
# 180 MB), GTK, ICU, fonts. Recorded by the launcher (--record) on this machine.
if [[ -f "$LIST" ]]; then
  tr '\n' '\0' <"$LIST" | read_all
fi

# Profile: databases, code caches and settings. Skips saved resources and the HTTP cache,
# which can be large and are not needed to open the window.
if [[ -d "$PROFILE_DIR" ]]; then
  find "$PROFILE_DIR" -type f -size -64M ! -path '*/sffs_backend/resources/*' \
    ! -path '*/Cache/Cache_Data/*' ! -path '*/Service Worker/CacheStorage/*' -print0 | read_all
fi
