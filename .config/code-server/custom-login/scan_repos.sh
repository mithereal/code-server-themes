#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$HOME/.config/code-server/custom-login"
mkdir -p "$BASE_DIR"

SHARED_DIR="${1:-${REPOS_DIR:-}}"
if test -z "$SHARED_DIR"; then
  if test -d "/srv/shared-projects"; then
    SHARED_DIR="/srv/shared-projects"
  elif test -d "$HOME/repos"; then
    SHARED_DIR="$HOME/repos"
  else
    echo "Usage: $0 /srv/shared-projects" >&2
    exit 1
  fi
fi

if test ! -d "$SHARED_DIR"; then
  echo "Directory not found: $SHARED_DIR" >&2
  exit 1
fi

OUT_FILE="$BASE_DIR/repos.json"
TMP_JSON=$(mktemp)
trap 'rm -f "$TMP_JSON"' EXIT

python3 - "$SHARED_DIR" << 'PY' > "$TMP_JSON"
import itertools, json, os, subprocess, sys
from datetime import datetime, timezone

shared_dir = sys.argv.pop(1)
repos = list()
zone_rank = {"town": 1, "outworld": 2, "castle": 3}

def git_cmd(repo_path, *args):
    cmd = ("git", "-c", "safe.directory=*", "-C", repo_path) + args
    return subprocess.check_output(cmd, stderr=subprocess.DEVNULL, text=True)

for entry in sorted(os.listdir(shared_dir)):
    if entry.startswith("."):
        continue
    full = os.path.join(shared_dir, entry)
    if not os.path.isdir(full):
        continue

    is_git = os.path.isdir(os.path.join(full, ".git"))
    branch = "main"
    dirty_files = list()
    ahead_count = 0
    age_hours = 0

    if is_git:
        try:
            branch = git_cmd(full, "rev-parse", "--abbrev-ref", "HEAD").strip() or "main"

            status = git_cmd(full, "status", "--porcelain").splitlines()
            for line in itertools.islice(status, 10):
                raw_name = "".join(itertools.islice(line, 3, None)).strip()
                fname = os.path.basename(raw_name)
                if fname:
                    dirty_files.append(fname)

            ahead_raw = git_cmd(full, "rev-list", "--count", "@{u}..HEAD").strip()
            ahead_count = int(ahead_raw) if ahead_raw.isdigit() else 0

            ts = git_cmd(full, "log", "-1", "--format=%ct").strip()
            if ts:
                age_hours = max(0, int((datetime.now(timezone.utc).timestamp() - int(ts)) // 3600))
        except Exception:
            pass

    dirty_count = len(dirty_files)
    dirty = dirty_count > 0

    if dirty:
        zone = "castle"
    elif age_hours > 168:
        zone = "outworld"
    else:
        zone = "town"

    enemies = list()
    for f in dirty_files:
        if f.endswith((".ts", ".tsx", ".js", ".py", ".go", ".rs")):
            kind = "medusa"
        elif f.endswith((".json", ".yml", ".yaml", ".toml", ".env")):
            kind = "ghost"
        else:
            kind = "skeleton"
        enemies.append({"kind": kind, "label": f})

    if ahead_count > 0:
        enemies.append({"kind": "bat", "label": f"{ahead_count} unpushed"})

    if not enemies:
        if zone == "outworld":
            enemies = (
                {"kind": "fishman", "label": f"{entry}:stale"},
                {"kind": "wolf", "label": branch}
            )
        else:
            enemies = ({"kind": "zombie", "label": branch},)

    boss_hp = max(4, 3 + dirty_count + ahead_count)
    boss = {
        "kind": "death" if (dirty or zone == "castle") else "dragon",
        "label": f"GUARDIAN OF {entry.upper()}",
        "hp": boss_hp
    }

    repos.append({
        "name": entry,
        "zone": zone,
        "zoneRank": zone_rank.get(zone, 1),
        "branch": branch,
        "dirty": dirty,
        "dirtyCount": dirty_count,
        "aheadCount": ahead_count,
        "enemies": list(enemies),
        "boss": boss
    })

repos.sort(key=lambda r: (r.get("zoneRank", 1), r.get("name", "")))
for i, r in enumerate(repos, start=1):
    r["stage"] = i

print(json.dumps({"totalStages": len(repos), "repos": repos}))
PY

# Preserve inode for systemd BindReadOnlyPaths
touch "$OUT_FILE"
chmod 644 "$OUT_FILE"
cat "$TMP_JSON" > "$OUT_FILE"
echo "Updated $OUT_FILE"
