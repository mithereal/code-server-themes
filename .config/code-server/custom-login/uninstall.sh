#!/usr/bin/env bash
set -euo pipefail

TARGET_USER="${SUDO_USER:-code-server-user}"
USER_HOME=$(eval echo "~$TARGET_USER")
BASE_DIR="$USER_HOME/.config/code-server/custom-login"
OVERRIDE_DIR="/etc/systemd/system/code-server@${TARGET_USER}.service.d"
OVERRIDE_FILE="$OVERRIDE_DIR/custom-login.conf"

echo "=== Code-Quest: Uninstalling Custom Login Themes ==="

# 1. Disable user systemd timers if active
systemctl --user disable --now \
  code-quest-repos.timer \
  code-quest-repos.path \
  code-quest-quote.timer \
  code-quest-rotate.timer 2>/dev/null || true
echo "Disabled Code-Quest user systemd timers (if active)"

# 2. Remove systemd BindReadOnlyPaths override first so files are unmounted
if test -f "$OVERRIDE_FILE"; then
  sudo rm -f "$OVERRIDE_FILE"
  echo "Removed systemd override: $OVERRIDE_FILE"
  sudo rmdir "$OVERRIDE_DIR" 2>/dev/null || true
  sudo systemctl daemon-reload
  if systemctl is-active --quiet "code-server@${TARGET_USER}"; then
    sudo systemctl restart "code-server@${TARGET_USER}"
    echo "Restarted code-server@${TARGET_USER} with stock login screen"
  fi
else
  echo "No system override found at $OVERRIDE_FILE"
fi

# 3. Clean generated state and JSON files (keeps themes/ and scripts intact)
rm -f \
  "$BASE_DIR/repos.json" \
  "$BASE_DIR/quote.json" \
  "$BASE_DIR/active-login.html" \
  "$BASE_DIR/.current-theme-index" \
  "$BASE_DIR/.current-theme-name"
echo "Cleaned generated JSON and state files in $BASE_DIR"

echo "=== Uninstall Complete! ==="
