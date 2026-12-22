#!/usr/bin/env bash
set -euo pipefail

TARGET_USER="${1:-code-server-user}"
if ! id "$TARGET_USER" >/dev/null 2>&1; then
  echo "User not found: $TARGET_USER" >&2
  exit 1
fi

TARGET_UID=$(id -u "$TARGET_USER")
USER_HOME=$(getent passwd "$TARGET_USER" | cut -d: -f6)
BASE_DIR="$USER_HOME/.config/code-server/custom-login"
THEMES_DIR="$BASE_DIR/themes"
ASSETS_DIR="$BASE_DIR/assets"
USER_SYSTEMD_DIR="$USER_HOME/.config/systemd/user"
ACTIVE_FILE="$BASE_DIR/active-login.html"
OVERRIDE_DIR="/etc/systemd/system/code-server@${TARGET_USER}.service.d"
OVERRIDE_FILE="$OVERRIDE_DIR/custom-login.conf"

run_as_target() {
  if test "$(id -un)" = "$TARGET_USER"; then
    "$@"
  else
    sudo -u "$TARGET_USER" HOME="$USER_HOME" "$@"
  fi
}

echo "=== Code-Quest: Installing for '$TARGET_USER' (UID $TARGET_UID) ==="

# 1. Prepare directories and script permissions as target user
run_as_target mkdir -p "$THEMES_DIR" "$ASSETS_DIR" "$USER_SYSTEMD_DIR"
run_as_target chmod +x "$BASE_DIR"/*.sh 2>/dev/null || true

# 2. Download phaser.min.js locally into assets/ if missing or empty
if test ! -s "$ASSETS_DIR/phaser.min.js"; then
  echo "Downloading phaser.min.js into $ASSETS_DIR..."
  TMP_PHASER=$(mktemp)
  trap 'rm -f "$TMP_PHASER"' EXIT
  curl -fsSL "https://jsdelivr.net" -o "$TMP_PHASER"
  sudo install -o "$TARGET_USER" -g "$TARGET_USER" -m 644 "$TMP_PHASER" "$ASSETS_DIR/phaser.min.js"
else
  echo "phaser.min.js already present in $ASSETS_DIR"
fi

# 3. Pre-create bind-mounted target files as target user
run_as_target touch "$BASE_DIR/repos.json" "$BASE_DIR/quote.json" "$ACTIVE_FILE" \
                    "$ASSETS_DIR/code-quest-sprites.js" "$ASSETS_DIR/code-vi-sprites.js"
run_as_target chmod 644 "$BASE_DIR/repos.json" "$BASE_DIR/quote.json" "$ACTIVE_FILE" "$ASSETS_DIR"/*.js

if test ! -s "$BASE_DIR/repos.json"; then
  echo '{"totalStages":0,"repos":[]}' | run_as_target tee "$BASE_DIR/repos.json" >/dev/null
fi
if test ! -s "$BASE_DIR/quote.json"; then
  echo '{"quote":"WHAT A HORRIBLE NIGHT TO HAVE A CURSE."}' | run_as_target tee "$BASE_DIR/quote.json" >/dev/null
fi

if test ! -s "$ACTIVE_FILE"; then
  FIRST_THEME=$(find "$THEMES_DIR" -maxdepth 1 -type f -name "*.html" | sort | head -n 1 || true)
  if test -n "$FIRST_THEME"; then
    run_as_target cp "$FIRST_THEME" "$ACTIVE_FILE"
    echo "Initialized active-login.html from $(basename "$FIRST_THEME")"
  fi
fi

# 4. Run initial repo scan and quote generation as target user
if test -x "$BASE_DIR/scan-repos.sh"; then
  run_as_target "$BASE_DIR/scan-repos.sh" /srv/shared-projects || true
fi
if test -x "$BASE_DIR/update-quote.sh"; then
  run_as_target "$BASE_DIR/update-quote.sh" || true
fi

# 5. Write systemd user units for target user
cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-repos.service" >/dev/null
[Unit]
Description=Scan Git repositories for Code-Quest

[Service]
Type=oneshot
ExecStart=%h/.config/code-server/custom-login/scan-repos.sh /srv/shared-projects
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-repos.path" >/dev/null
[Unit]
Description=Watch Git repositories for Code-Quest changes

[Path]
PathModified=/srv/shared-projects
TriggerLimitIntervalSec=5s
TriggerLimitBurst=2
Unit=code-quest-repos.service

[Install]
WantedBy=default.target
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-repos.timer" >/dev/null
[Unit]
Description=Periodically scan /srv/shared-projects for Code-Quest

[Timer]
OnBootSec=30s
OnUnitActiveSec=2min
AccuracySec=15s
Unit=code-quest-repos.service

[Install]
WantedBy=timers.target
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-quote.service" >/dev/null
[Unit]
Description=Rotate Code-Quest login quote.json

[Service]
Type=oneshot
ExecStart=%h/.config/code-server/custom-login/update-quote.sh
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-quote.timer" >/dev/null
[Unit]
Description=Rotate Code-Quest login quote every hour

[Timer]
OnBootSec=1min
OnUnitActiveSec=1h
AccuracySec=1min
Unit=code-quest-quote.service

[Install]
WantedBy=timers.target
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-rotate.service" >/dev/null
[Unit]
Description=Rotate active Code-Quest login theme

[Service]
Type=oneshot
ExecStart=%h/.config/code-server/custom-login/rotate-login.sh
EOF

cat << EOF | run_as_target tee "$USER_SYSTEMD_DIR/code-quest-rotate.timer" >/dev/null
[Unit]
Description=Cycle Code-Quest login theme every 6 hours

[Timer]
OnBootSec=2min
OnUnitActiveSec=6h
AccuracySec=1min
Unit=code-quest-rotate.service

[Install]
WantedBy=timers.target
EOF

# 6. Enable lingering and start user timers via machine bus (-M code-server-user@)
sudo loginctl enable-linger "$TARGET_USER"
sudo systemctl --user -M "${TARGET_USER}@" daemon-reload
sudo systemctl --user -M "${TARGET_USER}@" enable --now \
  code-quest-repos.path \
  code-quest-repos.timer \
  code-quest-quote.timer \
  code-quest-rotate.timer
echo "Enabled systemd user timers for $TARGET_USER"

# 7. Write sandboxed BindReadOnlyPaths override for code-server@code-server-user
sudo mkdir -p "$OVERRIDE_DIR"
cat << EOF | sudo tee "$OVERRIDE_FILE" >/dev/null
[Service]
ProtectHome=tmpfs
BindPaths=${USER_HOME} /srv/shared-projects /run/user/${TARGET_UID}
ProtectSystem=strict
ReadWritePaths=${USER_HOME} /srv/shared-projects /run/user/${TARGET_UID} /tmp /var/tmp
BindReadOnlyPaths=${ACTIVE_FILE}:/usr/lib/code-server/src/browser/pages/login.html \\
  ${ASSETS_DIR}/phaser.min.js:/usr/lib/code-server/src/browser/pages/static/phaser.min.js \\
  ${ASSETS_DIR}/code-quest-sprites.js:/usr/lib/code-server/src/browser/pages/static/code-quest-sprites.js \\
  ${ASSETS_DIR}/code-vi-sprites.js:/usr/lib/code-server/src/browser/pages/static/code-vi-sprites.js \\
  ${BASE_DIR}/repos.json:/usr/lib/code-server/src/browser/pages/static/repos.json \\
  ${BASE_DIR}/quote.json:/usr/lib/code-server/src/browser/pages/static/quote.json
NoNewPrivileges=no
EOF
echo "Wrote systemd override: $OVERRIDE_FILE"

# 8. Reload systemd and restart code-server
sudo systemctl daemon-reload
if systemctl is-active --quiet "code-server@${TARGET_USER}"; then
  sudo systemctl restart "code-server@${TARGET_USER}"
  echo "Restarted code-server@${TARGET_USER}"
fi

echo "=== Installation Complete for $TARGET_USER! ==="
