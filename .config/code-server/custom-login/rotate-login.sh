#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$HOME/.config/code-server/custom-login"
THEMES_DIR="$BASE_DIR/themes"
ACTIVE_FILE="$BASE_DIR/active-login.html"
STATE_FILE="$BASE_DIR/.current-theme-index"
NAME_FILE="$BASE_DIR/.current-theme-name"

if test ! -d "$THEMES_DIR"; then
  echo "Themes directory not found: $THEMES_DIR" >&2
  exit 1
fi

mapfile -t THEMES < <(find "$THEMES_DIR" -maxdepth 1 -type f -name "*.html" | sort)

if test ${#THEMES[@]} -eq 0; then
  echo "No .html theme files found in $THEMES_DIR" >&2
  exit 1
fi

set_theme_by_index() {
  local idx="$1"
  local target="${THEMES[$idx]}"
  local base_name
  base_name=$(basename "$target" .html)

  # Preserve inode for systemd BindReadOnlyPaths
  touch "$ACTIVE_FILE"
  chmod 644 "$ACTIVE_FILE"
  cat "$target" > "$ACTIVE_FILE"

  echo "$idx" > "$STATE_FILE"
  echo "$base_name" > "$NAME_FILE"
  echo "Active login theme set to: ${base_name}.html"
}

case "${1:-}" in
  --list|-l)
    active_name=$(cat "$NAME_FILE" 2>/dev/null || true)
    echo "Available themes in $THEMES_DIR:"
    for t in "${THEMES[@]}"; do
      name=$(basename "$t" .html)
      if test "$name" = "$active_name"; then
        echo "  * $name (active)"
      else
        echo "    $name"
      fi
    done
    ;;

  --status|-s)
    if test -s "$NAME_FILE"; then
      echo "Active theme: $(cat "$NAME_FILE").html"
    else
      echo "No active theme recorded yet."
    fi
    ;;

  --set)
    QUERY="${2:-}"
    if test -z "$QUERY"; then
      echo "Usage: $0 --set <theme-name>" >&2
      exit 1
    fi
    QUERY="${QUERY%.html}"
    for i in "${!THEMES[@]}"; do
      base=$(basename "${THEMES[$i]}" .html)
      if test "$base" = "$QUERY"; then
        set_theme_by_index "$i"
        exit 0
      fi
    done
    echo "Theme '$QUERY' not found. Run '$0 --list' to see available themes." >&2
    exit 1
    ;;

  "")
    CURRENT_INDEX=-1
    if test -f "$STATE_FILE"; then
      CURRENT_INDEX=$(cat "$STATE_FILE" 2>/dev/null || echo -1)
    fi
    NEXT_INDEX=$(( (CURRENT_INDEX + 1) % ${#THEMES[@]} ))
    set_theme_by_index "$NEXT_INDEX"
    ;;

  *)
    echo "Usage: $0 [--set <theme-name> | --list | --status]" >&2
    exit 1
    ;;
esac
