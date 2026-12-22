#!/usr/bin/env bash
set -euo pipefail

TARGET_USER="${1:-code-server-user}"
if ! id "$TARGET_USER" >/dev/null 2>&1; then
  echo "User not found: $TARGET_USER" >&2
  exit 1
fi

USER_HOME=$(getent passwd "$TARGET_USER" | cut -d: -f6)
BASE_DIR="$USER_HOME/.config/code-server/custom-login"
USER_SYSTEMD_DIR="$USER_HOME/.config/systemd/user"
OVERRIDE_DIR="/etc/systemd/system/code-server@${TARGET_USER}.service.d"
OVERRIDE_FILE="$OVERRIDE_DIR/custom-login.conf"

run_as_target() {
  if test "$(id -un)" = "$TARGET_USER"; then
    "$@"
  else
    sudo -u "$TARGET_USER" HOME="$USER_HOME" "$@"
  fi
}

echo "=== Code-Quest: Uninstalling for '$TARGET_USER' ==="

# 1. Disable user timers and remove unit files via machine bus
sudo systemctl --user -M "${TARGET_USER}@" disable --now \
  code-quest-repos.path \
  code-quest-repos.timer \
  code-quest-quote.timer \
  code-quest-rotate.timer 2>/dev/null || true

run_as_target rm -f \
  "$USER_SYSTEMD_DIR/code-quest-repos.service" \
  "$USER_SYSTEMD_DIR/code-quest-repos.path" \
  "$USER_SYSTEMD_DIR/code-quest-repos.timer" \
  "$USER_SYSTEMD_DIR/code-quest-quote.service" \
  "$USER_SYSTEMD_DIR/code-quest-quote.timer" \
  "$USER_SYSTEMD_DIR/code-quest-rotate.service" \
  "$USER_SYSTEMD_DIR/code-quest-rotate.timer"

sudo systemctl --user -M "${TARGET_USER}@" daemon-reload 2>/dev/null || true
echo "Disabled and removed systemd user units for $TARGET_USER"

# 2. Remove system-level BindReadOnlyPaths override and restart code-server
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

# 3. Clean generated state and JSON files (keeps themes/, assets/, and scripts intact)
run_as_target rm -f \
  "$BASE_DIR/repos.json" \
  "$BASE_DIR/quote.json" \
  "$BASE_DIR/active-login.html" \
  "$BASE_DIR/.current-theme-index" \
  "$BASE_DIR/.current-theme-name"
echo "Cleaned generated JSON and state files in $BASE_DIR"

echo "=== Uninstall Complete for $TARGET_USER! ==="
