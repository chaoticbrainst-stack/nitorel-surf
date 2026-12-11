#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/replace-install.sh"
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
src="$root/source"; dest="$root/installed"
mkdir "$src"; printf 'new' > "$src/app"; chmod +x "$src/app"
replace_install "$src" "$dest"
[[ $(cat "$dest/app") == new && -x "$dest/app" ]]
printf 'old' > "$dest/app"; printf 'stale' > "$dest/stale"
replace_install "$src" "$dest"
[[ $(cat "$dest/app") == new && ! -e "$dest/stale" ]]
printf 'old' > "$dest/app"
if (cp() { return 1; }; replace_install "$src" "$dest"); then exit 1; fi
[[ $(cat "$dest/app") == old ]]
if (mv() { if [[ "$*" == *'/next '* ]]; then return 1; fi; command mv "$@"; }; replace_install "$src" "$dest"); then exit 1; fi
[[ $(cat "$dest/app") == old ]]
(exec 8>"$root/.nitorel-surf-install.lock"; flock -n 8; if replace_install "$src" "$dest"; then exit 1; fi)
[[ $(cat "$dest/app") == old ]]
[[ -z $(find "$root" -maxdepth 1 -type d -name '.nitorel-surf-install.*' -print) ]]
echo 'PASS: fresh install, upgrade, copy failure, activation failure rollback, concurrent install lock, cleanup'
