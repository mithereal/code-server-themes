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

# Dual Map: ".ext": ("code_vi_kind", "code_quest_kind")
EXT_ENEMY_MAP = {
    ".ts": ("mizzrobe", "warlock"),       ".tsx": ("darknut", "axeknight"),
    ".js": ("rockmonster", "medusa"),     ".jsx": ("boblin", "goblin"),
    ".py": ("rope", "serpent"),           ".rb": ("keese", "bat"),
    ".php": ("zora", "fishman"),          ".pl": ("tektite", "spider"),
    ".go": ("armos", "golem"),            ".rs": ("ironknuckle", "automaton"),
    ".c": ("fostal", "skeleton"),         ".cpp": ("gibdo", "mummy"),
    ".h": ("bubble", "skull"),            ".java": ("ballchain", "executioner"),
    ".kt": ("eyegore", "dullahan"),       ".cs": ("lynel", "werewolf"),
    ".swift": ("crow", "raven"),          ".dart": ("buzzblob", "ooze"),
    ".lua": ("deku", "scarecrow"),        ".sh": ("bokoblin", "fleaman"),
    ".bash": ("lizalfos", "swampthing"),  ".zsh": ("hinox", "mireman"),
    ".ps1": ("goron", "inquisitor"),      ".json": ("poe", "ghost"),
    ".yml": ("ghini", "wraith"),          ".yaml": ("palsvoice", "banshee"),
    ".toml": ("wallmaster", "phantom"),   ".env": ("shadowlink", "shade"),
    ".xml": ("floormaster", "poltergeist"), ".sql": ("likelike", "blob"),
    ".db": ("geldman", "cultist"),        ".sqlite": ("leevers", "leech"),
    ".html": ("redeads", "zombie"),       ".css": ("bari", "witch"),
    ".scss": ("biri", "necromancer"),     ".md": ("cucco", "owl"),
    ".txt": ("chuchu", "slime"),          ".lock": ("beamos", "bonepillar"),
    ".dockerfile": ("magitek", "demon"),  ".tf": ("ultros", "wyvern")
}

BOSS_SQ_MAP = {
    "kefka": "dracula",
    "bannon": "pazuzu",
    "agahnim": "death",
    "atmaweapon": "carmilla",
    "trinexx": "frankenstein",
    "helmasaur": "dragon"
}

for entry in sorted(os.listdir(shared_dir)):
    if entry.startswith("."):
        continue
    full = os.path.join(shared_dir, entry)
    if not os.path.isdir(full):
        continue

    is_git = os.path.isdir(os.path.join(full, ".git"))
    branch = "main"
    enemies = list()
    dirty_count = 0
    ahead_count = 0
    behind_count = 0
    stash_count = 0
    conflict_count = 0
    age_hours = 0

    if is_git:
        try:
            branch = git_cmd(full, "rev-parse", "--abbrev-ref", "HEAD").strip() or "HEAD"
            status = git_cmd(full, "status", "--porcelain").splitlines()

            for line in itertools.islice(status, 18):
                code = line[:2]
                raw_name = line[3:].strip()
                fname = os.path.basename(raw_name)
                if not fname:
                    continue

                dirty_count += 1
                if "U" in code or code in ("AA", "DD"):
                    conflict_count += 1
                    enemies.append({"kind": "tonberry", "sqKind": "cerberus", "label": f"CONFLICT:{fname}"})
                elif code == "??":
                    enemies.append({"kind": "cactuar", "sqKind": "imp", "label": f"untracked:{fname}"})
                elif "D" in code:
                    enemies.append({"kind": "deadhand", "sqKind": "reaperling", "label": f"deleted:{fname}"})
                else:
                    lower_f = fname.lower()
                    ext = os.path.splitext(lower_f)[1]
                    if lower_f == "dockerfile":
                        ext = ".dockerfile"
                    h_kind, sq_kind = EXT_ENEMY_MAP.get(ext, ("slime", "slime"))
                    enemies.append({"kind": h_kind, "sqKind": sq_kind, "label": fname})

            ahead_raw = git_cmd(full, "rev-list", "--count", "@{u}..HEAD").strip()
            ahead_count = int(ahead_raw) if ahead_raw.isdigit() else 0
            if ahead_count > 0:
                enemies.append({"kind": "bomb", "sqKind": "bat", "label": f"{ahead_count} unpushed"})

            behind_raw = git_cmd(full, "rev-list", "--count", "HEAD..@{u}").strip()
            behind_count = int(behind_raw) if behind_raw.isdigit() else 0
            if behind_count > 0:
                enemies.append({"kind": "malboro", "sqKind": "vampire", "label": f"{behind_count} behind"})

            stashes = git_cmd(full, "stash", "list").splitlines()
            stash_count = len(stashes)
            if stash_count > 0:
                enemies.append({"kind": "flan", "sqKind": "hellhound", "label": f"{stash_count} stashed"})

            if branch == "HEAD":
                enemies.append({"kind": "phantomtrain", "sqKind": "dullahan", "label": "DETACHED HEAD"})

            ts = git_cmd(full, "log", "-1", "--format=%ct").strip()
            if ts:
                age_hours = max(0, int((datetime.now(timezone.utc).timestamp() - int(ts)) // 3600))
        except Exception:
            pass

    dirty = dirty_count > 0
    if dirty or conflict_count > 0:
        zone = "castle"
    elif age_hours > 168:
        zone = "outworld"
    else:
        zone = "town"

    # Clean / Stale Zone Patrols
    if not enemies:
        if age_hours > 720:
            enemies = [
                {"kind": "lanmola", "sqKind": "mummy", "label": f"{entry}:ancient"},
                {"kind": "moldorm", "sqKind": "widow", "label": branch}
            ]
        elif zone == "outworld":
            enemies = [
                {"kind": "peahat", "sqKind": "fishman", "label": f"{entry}:stale"},
                {"kind": "wolfos", "sqKind": "wolf", "label": branch}
            ]
        elif branch not in ("main", "master"):
            enemies = [{"kind": "soldier", "sqKind": "axeknight", "label": f"branch:{branch}"}]
        else:
            enemies = [{"kind": "boblin", "sqKind": "zombie", "label": branch}]

    # 6 Stage Bosses mapped for both games
    boss_hp = max(75, 60 + dirty_count * 15 + ahead_count * 10 + conflict_count * 40)
    if conflict_count > 0:
        boss_kind = "kefka"
    elif dirty_count >= 8:
        boss_kind = "bannon"
    elif dirty:
        boss_kind = "agahnim"
    elif behind_count > 0:
        boss_kind = "atmaweapon"
    elif zone == "outworld":
        boss_kind = "trinexx"
    else:
        boss_kind = "helmasaur"

    sq_boss_kind = BOSS_SQ_MAP.get(boss_kind, "death")
    boss = {
        "kind": boss_kind,
        "sqKind": sq_boss_kind,
        "label": f"{boss_kind.upper()} ({entry.upper()})",
        "sqLabel": f"{sq_boss_kind.upper()} ({entry.upper()})",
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
        "enemies": enemies,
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
