#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$HOME/.config/code-server/custom-login"
OUT_ARCHIVE="${1:-$HOME/code-quest-themes.tar.gz}"

if [[ ! -d "$BASE_DIR" ]]; then
  echo "[!] Directory not found: $BASE_DIR" >&2
  exit 1
fi

chmod +x "$BASE_DIR"/*.sh 2>/dev/null || true

tar -czf "$OUT_ARCHIVE" \
  -C "$HOME/.config/code-server" \
  --exclude="custom-login/active-login.html" \
  --exclude="custom-login/.current-theme-index" \
  --exclude="custom-login/.current-theme-name" \
  --exclude="custom-login/repos.json" \
  --exclude="custom-login/quote.json" \
  custom-login/README.md \
  custom-login/install.sh \
  custom-login/uninstall.sh \
  custom-login/rotate-login.sh \
  custom-login/scan-repos.sh \
  custom-login/update-quote.sh \
  custom-login/package.sh \
  custom-login/assets \
  custom-login/themes \
  systemd/user \
  systemd/custom.logon.conf

echo "[+] Created distributable archive: $OUT_ARCHIVE"
