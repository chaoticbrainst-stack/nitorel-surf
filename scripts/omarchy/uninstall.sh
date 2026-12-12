#!/usr/bin/env bash
# Removes the user install made by install.sh. Browsing data (~/.config/Nitorel Surf) stays.
set -euo pipefail
APP_ID="nitorel-surf"
DATA="${XDG_DATA_HOME:-$HOME/.local/share}"
UNIT="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user/$APP_ID-prefetch.service"
if [[ -f "$UNIT" ]]; then
  systemctl --user disable "$APP_ID-prefetch.service" >/dev/null 2>&1 || true
  rm -f "$UNIT"
  rm -rf "${XDG_CACHE_HOME:-$HOME/.cache}/$APP_ID"
  systemctl --user daemon-reload 2>/dev/null || true
fi
rm -rf "$DATA/$APP_ID"
rm -f "$HOME/.local/bin/$APP_ID" "$HOME/.local/bin/$APP_ID-prefetch" "$DATA/applications/$APP_ID.desktop" \
  "$DATA/icons/hicolor/512x512/apps/$APP_ID.png" "$DATA/icons/hicolor/scalable/apps/$APP_ID.svg"
command -v update-desktop-database >/dev/null && update-desktop-database "$DATA/applications" || true
echo "Kaldırıldı. Ayar dosyası kaldı: ${XDG_CONFIG_HOME:-$HOME/.config}/$APP_ID-flags.conf"
