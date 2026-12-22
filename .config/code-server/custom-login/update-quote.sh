#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$HOME/.config/code-server/custom-login"
mkdir -p "$BASE_DIR"
OUT_FILE="$BASE_DIR/quote.json"

FALLBACK_QUOTES=(
  "WHAT A HORRIBLE NIGHT TO HAVE A CURSE."
  "THE MORNING SUN HAS VANQUISHED THE HORRIBLE NIGHT."
  "IT'S DANGEROUS TO GO ALONE! TAKE THIS."
  "A STRANGER FROM AFAR HAS ENTERED THE REPOSITORY."
  "A LAUREL IN YOUR SOUP ENHANCES ITS AROMA."
  "HIT DEBORAH CLIFF WITH YOUR HEAD TO MAKE A HOLE."
  "KNEEL BY THE LAKE WITH THE BLUE CRYSTAL."
  "GARLIC IN THE GRAVEYARD SUMMONS A STRANGER."
  "GET A SILK BAG FROM THE GRAVEYARD DUCK TO LIVE LONGER."
  "SILENCE IS ONE OF THE GREAT ARTS OF CONVERSATION."
)

RAW_QUOTE=""
if command -v fortune >/dev/null 2>&1; then
  RAW_QUOTE=$(fortune -s 2>/dev/null | tr '\n\t' '  ' | sed -E 's/  +/ /g; s/^ +| +$//g' || true)
fi

if test -z "$RAW_QUOTE"; then
  RAW_QUOTE="${FALLBACK_QUOTES[$RANDOM % ${#FALLBACK_QUOTES[@]}]}"
fi

TMP_JSON=$(mktemp)
trap 'rm -f "$TMP_JSON"' EXIT

python3 -c 'import json, sys; print(json.dumps({"quote": sys.argv.pop(1)}))' "$RAW_QUOTE" > "$TMP_JSON"

# Preserve inode for systemd BindReadOnlyPaths
touch "$OUT_FILE"
chmod 644 "$OUT_FILE"
cat "$TMP_JSON" > "$OUT_FILE"
echo "Updated quote.json: $RAW_QUOTE"
