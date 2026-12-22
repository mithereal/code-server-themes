#!/usr/bin/env bash
set -euo pipefail

TARGET_USER="${SUDO_USER:-code-server-user}"
USER_HOME=$(eval echo "~$TARGET_USER")
BASE_DIR="$USER_HOME/.config/code-server/custom-login"
THEMES_DIR="$BASE_DIR/themes"
ASSETS_DIR="$BASE_DIR/assets"
ACTIVE_LINK="$BASE_DIR/active-login.html"
OVERRIDE_DIR="/etc/systemd/system/code-server@${TARGET_USER}.service.d"
OVERRIDE_FILE="$OVERRIDE_DIR/custom-login.conf"

echo "=== Code-Quest: Installing Sandboxed Custom Login for $TARGET_USER ==="

mkdir -p "$THEMES_DIR" "$ASSETS_DIR"
chmod +x "$BASE_DIR"/*.sh 2>/dev/null || true

# 1. Download phaser.min.js locally into assets/ (no writes to /usr/lib needed)
if test ! -f "$ASSETS_DIR/phaser.min.js"; then
  echo "Downloading phaser.min.js into $ASSETS_DIR..."
  curl -fsSL "https://jsdelivr.net" -o "$ASSETS_DIR/phaser.min.js"
  chmod 644 "$ASSETS_DIR/phaser.min.js"
else
  echo "phaser.min.js already present in $ASSETS_DIR"
fi

# 2. Ensure bind-mounted files exist before systemd mounts them
touch "$BASE_DIR/repos.json" "$BASE_DIR/quote.json"
chmod 644 "$BASE_DIR/repos.json" "$BASE_DIR/quote.json"

if test ! -s "$BASE_DIR/repos.json"; then
  echo '{"totalStages":0,"repos":[]}' > "$BASE_DIR/repos.json"
fi
if test ! -s "$BASE_DIR/quote.json"; then
  echo '{"quote":"WHAT A HORRIBLE NIGHT TO HAVE A CURSE."}' > "$BASE_DIR/quote.json"
fi

if test ! -f "$ACTIVE_LINK"; then
  FIRST_THEME=$(find "$THEMES_DIR" -maxdepth 1 -type f -name "*.html" | sort | head -n 1 || true)
  if test -n "$FIRST_THEME"; then
    cp "$FIRST_THEME" "$ACTIVE_LINK"
    chmod 644 "$ACTIVE_LINK"
    echo "Initialized active-login.html from $(basename "$FIRST_THEME")"
  else
    touch "$ACTIVE_LINK"
    chmod 644 "$ACTIVE_LINK"
  fi
fi

# 3. Populate initial repos.json and quote.json
if test -x "$BASE_DIR/scan-repos.sh"; then
  "$BASE_DIR/scan-repos.sh" /srv/shared-projects || true
fi
if test -x "$BASE_DIR/update-quote.sh"; then
  "$BASE_DIR/update-quote.sh" || true
fi

# 4. Write systemd sandboxed BindReadOnlyPaths override
sudo mkdir -p "$OVERRIDE_DIR"
cat << EOF | sudo tee "$OVERRIDE_FILE" >/dev/null
[Service]
ProtectHome=tmpfs
BindPaths=${USER_HOME} /srv/shared-projects /run/user/$(id -u "$TARGET_USER")
ProtectSystem=strict
ReadWritePaths=${USER_HOME} /srv/shared-projects /run/user/$(id -u "$TARGET_USER") /tmp /var/tmp
BindReadOnlyPaths=${ACTIVE_LINK}:/usr/lib/code-server/src/browser/pages/login.html \\
  ${ASSETS_DIR}/phaser.min.js:/usr/lib/code-server/src/browser/pages/static/phaser.min.js \\
  ${BASE_DIR}/repos.json:/usr/lib/code-server/src/browser/pages/static/repos.json \\
  ${BASE_DIR}/quote.json:/usr/lib/code-server/src/browser/pages/static/quote.json
NoNewPrivileges=no
EOF
echo "Wrote systemd override: $OVERRIDE_FILE"

# 5. Reload systemd and restart code-server
sudo systemctl daemon-reload
if systemctl is-active --quiet "code-server@${TARGET_USER}"; then
  sudo systemctl restart "code-server@${TARGET_USER}"
  echo "Restarted code-server@${TARGET_USER}"
fi

echo "=== Installation Complete! ==="
