# CODE-QUEST: Custom Sandboxed Login Themes for `code-server`

Retro 8-bit & 16-bit interactive Phaser 3 login screens for `code-server` that scan your live Git repositories and turn dirty files, unpushed commits, stashes, and merge conflicts into playable RPG encounters—without modifying `/usr/lib/code-server` on disk.

---

## Included Games & Sprite Factories

1. **`themes/code-quest.html` + `assets/code-quest-sprites.js`** *(Gothic Castlevania II Style)*
    - **250+ Procedural 16-Bit Gothic Sprites:** 50 archetypes (`Medusa`, `Vampire`, `Dullahan`, `Werewolf`, `Dracula`, `Death`, etc.) × 5 curse tiers (`Dusk`, `Horrible Night`, `Blood Moon`, `Ashen`, `Elder`).
    - **Weapons & Items:** 5 upgradable whips (`Leather`, `Thorn`, `Chain`, `Morning Star`, `Flame`), 8 sub-weapons (`Holy Water`, `Sacred Cross`, `Diamond`, `Oak Stake`), `Garlic` curse immunity, `Roast Meat`, and status debuffs (`Poison`, `Curse`, `Petrify`, `Bleed`).
    - **Environment:** Swaying gnarled dead trees, Day / Horrible Night toggle (`☾`/`☀`), and dusk/blood-moon rain.

2. **`themes/code-vi.html` + `assets/code-vi-sprites.js`** *(Zelda 3 × Final Fantasy VI Style)*
    - **500+ Dual-Mode 16-Bit SNES Textures:** 50 archetypes × 5 elemental tiers (`Base`, `Fire`, `Ice`, `Shadow`, `Royal Gold`) rendered as top-down **overworld sprites** (`ov_*`) and side-view **combat sprites** (`btl_*`).
    - **FF6 ATB Battle System:** Screen-wipe transitions into turn-based combat with 8 progressive swords (`Fighter` → `Master` → `Tempered` → `Golden` → `Excalibur` → `Ragnarok` → `Masamune` → `Ultima`), `Ultima` magic, `Potions`, and negative status effects (`Poison`, `Burn`, `Freeze`, `Curse`).
    - **Environment:** Swaying Light World / Dark World trees, Light/Dark World warp toggle (`☀`/`☾`), and zone-based dynamic weather (`Town` sunbeams, `Outworld` autumn drift, `Castle` storm rain).

---

## Directory Structure

```text
~/.config/code-server/custom-login/
├── README.md
├── install.sh           # Sets up systemd user timers & BindReadOnlyPaths sandbox
├── uninstall.sh         # Disables timers, unmounts overrides, cleans state files
├── rotate-login.sh      # Rotates active-login.html in-place (preserves inode)
├── scan-repos.sh        # Scans /srv/shared-projects into dual-mapped repos.json
├── update-quote.sh      # Generates hourly fortune / retro RPG quotes in quote.json
├── package.sh           # Bundles distributable code-quest-themes.tar.gz
├── assets/
│   ├── phaser.min.js
│   ├── code-quest-sprites.js
│   └── code-vi-sprites.js
└── themes/
    ├── code-quest.html
    └── code-vi.html
```

---

## Installation

Extract the archive into the target `code-server` user's config directory and run `install.sh`:

```bash
mkdir -p /home/code-server-user/.config/code-server
tar -xzf code-quest-themes.tar.gz -C /home/code-server-user/.config/code-server
sudo /home/code-server-user/.config/code-server/custom-login/install.sh code-server-user
```

### What `install.sh` Configures
- **Zero Disk Modification:** Uses `systemd` `BindReadOnlyPaths` inside `/etc/systemd/system/code-server@<user>.service.d/custom-login.conf` to overlay `login.html`, `phaser.min.js`, sprite libraries, `repos.json`, and `quote.json` over `/usr/lib/code-server/src/browser/pages/`.
- **Live Automation (`systemd --user`):**
    - `code-quest-repos.path` & `.timer`: Rescans `/srv/shared-projects` whenever files change or every 2 minutes.
    - `code-quest-quote.timer`: Rotates `quote.json` every hour.
    - `code-quest-rotate.timer`: Cycles between your installed `.html` themes every 6 hours.

---

## Usage & Controls

### Theme Management
```bash
# List installed themes and see which one is active
~/.config/code-server/custom-login/rotate-login.sh --list

# Switch immediately to a specific game (no code-server restart needed)
~/.config/code-server/custom-login/rotate-login.sh --set code-quest
~/.config/code-server/custom-login/rotate-login.sh --set code-vi

# Manually rescan repositories
~/.config/code-server/custom-login/scan-repos.sh /srv/shared-projects
```

### In-Browser Controls
- **Auto-Pilot vs. Manual:** Both games patrol and fight automatically while you type your password. Click the background or press any movement/action key to take manual control.
- **CODE-QUEST (Gothic):** `Left/Right` move · `Up/Space` jump · `Z` or `Click` whip · `X` or `Right-Click` / `Dbl-Click [WATER/CROSS]` sub-weapon.
- **CODE-VI (Code × VI):** `Arrow Keys` move Link · `Z` or `Click` Master Sword · Touch an enemy to trigger an **FF6 ATB Battle** (`FIGHT`, `ULTIMA`, `POTION`, `RUN`).
- **UI Toggles:** Top-left button toggles Day/Night or Light/Dark World; `_` minimizes the login box to the upper-right `☰` menu so you can watch or play fullscreen.

---

## Uninstalling

```bash
sudo /home/code-server-user/.config/code-server/custom-login/uninstall.sh code-server-user
```
