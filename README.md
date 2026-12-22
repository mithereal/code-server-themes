# Code-Quest — Sandboxed `code-server` RPG Login Themes & Repo World Generator

A collection of interactive, retro RPG login screens for [`code-server`](https://github.com) powered by **Phaser**, procedural pixel-art sprites, and Web Audio API chiptune synthesizers.

Your local Git repositories in `/srv/shared-projects` dynamically generate the game world—building landmarks, signs, enemies, and scaled stage guardians based on active branches, uncommitted changes, and unpushed commits.

---

## Included Themes (`themes/`)

1. **`code-quest.html` (*Castlevania II: Simon's Quest* Edition)**
    * **3-Biome Repo Progression:** Clean repos build lit **Town Inns & Chapels**, stale repos (>7 days) form **Belasco Marshes & River Bridges**, and dirty repos with uncommitted files transform into **Dracula's Castle** guarded by **Death** or the **Bone Dragon**.
    * **Beatable Quest & New Game+:** Defeat every repository's guardian to purify the workspace and break the curse, or click **`↻ ENTER NEW GAME+`** to rescan `repos.json` at higher difficulty (`+3` Boss HP, `+15%` enemy speed).
    * **Controls:** Click background or `Z` to whip (`Leather` → `Chain` → `Flame`), double-click `[WATER/CROSS]` or press `X` for sub-weapons, `Arrows` / `Space` to move and jump, `☾` / `☀` to toggle Day and Horrible Night, and `_` to fly the login card into the upper-right `☰` menu.

2. **`zelda-ff6-quest.html` (*A Link to the Past* × *Final Fantasy VI* Edition)**
    * **Top-Down Hyrule Overworld:** Link patrols past repository shrines and cuttable bushes (dropping Rupees, Hearts, and Magic Jars) with a **Light World / Dark World** (`☀` / `☾`) toggle.
    * **FF6 Screen-Wipe & ATB Battles:** Running into roaming **Octoroks**, **Moblins**, **Stalfos**, or **Ganon** (repo guardians) triggers an SNES shutter wipe into a side-view **Final Fantasy VI** ATB battle with `FIGHT`, `ULTIMA`, `POTION`, and `RUN` commands.
    * **Beatable Quest & New Game+:** Purify every repository guardian across Hyrule to restore the Triforce and unlock **`↻ ENTER NEW GAME+`**.
    * **Controls:** `Arrows` to roam Hyrule, `Z` or Click to swing the Master Sword, `_` to minimize to `☰`.

3. **`cicero.html` (Classical Study Edition)**
    * Clean, atmospheric classical study login theme for quieter sessions.

---

## Directory Structure

```text
/home/code-server-user/
└── .config/
    ├── code-server/
    │   └── custom-login/
    │       ├── README.md                  # This setup & usage guide
    │       ├── install.sh                 # Admin installer (configures BindReadOnlyPaths & timers)
    │       ├── uninstall.sh               # Cleanly disables timers & restores stock login
    │       ├── rotate-login.sh            # Zero-downtime theme switcher (--set, --list, --status)
    │       ├── scan-repos.sh              # Scans /srv/shared-projects -> writes repos.json
    │       ├── update-quote.sh            # Quote rotator -> writes quote.json
    │       ├── package.sh                 # Bundles scripts & themes into .tar.gz
    │       ├── active-login.html          # Target file bound to code-server login.html
    │       ├── .current-theme-index       # Rotation index state
    │       ├── .current-theme-name        # Active theme name tracker
    │       ├── repos.json                 # Dynamic repo stages, enemies & boss HP
    │       ├── quote.json                 # Dynamic subtitle quote/hint
    │       ├── assets/
    │       │   └── phaser.min.js          # Local Phaser library bound into static assets
    │       └── themes/
    │           ├── cicero.html
    │           ├── code-quest.html
    │           └── zelda-ff6-quest.html
    │
    └── systemd/
        └── user/                          # Rootless Arch Linux user timers (code-server-user)
            ├── code-quest-repos.service
            ├── code-quest-repos.path
            ├── code-quest-repos.timer
            ├── code-quest-quote.service
            ├── code-quest-quote.timer
            ├── code-quest-rotate.service
            └── code-quest-rotate.timer
```

---

## 1. Installation & Uninstallation (Run as Admin User)

Because `code-server-user` is a restricted service account without `sudo` or `su`, run `install.sh` and `uninstall.sh` from your admin user account. The scripts use `sudo -u code-server-user` for user files and `systemctl --user -M code-server-user@` for `code-server-user`'s systemd timers.

### Install
```bash
sudo chmod +x /home/code-server-user/.config/code-server/custom-login/*.sh
/home/code-server-user/.config/code-server/custom-login/install.sh
```

What `install.sh` configures:
1. Downloads `phaser.min.js` into `/home/code-server-user/.config/code-server/custom-login/assets/`.
2. Initializes `active-login.html`, `repos.json`, and `quote.json`.
3. Installs and enables `systemd --user` timers for `code-server-user` (with `loginctl enable-linger code-server-user`).
4. Writes `/etc/systemd/system/code-server@code-server-user.service.d/custom-login.conf` using `ProtectSystem=strict`, `ProtectHome=tmpfs`, and `BindReadOnlyPaths` to mount the login template, Phaser, `repos.json`, and `quote.json` directly into `/usr/lib/code-server/src/browser/pages/` without modifying system packages.

### Uninstall
```bash
/home/code-server-user/.config/code-server/custom-login/uninstall.sh
```

---

## 2. How Live Updates Work with `BindReadOnlyPaths`

Systemd `BindReadOnlyPaths` mounts single files by **inode**. All updater scripts (`scan-repos.sh`, `update-quote.sh`, and `rotate-login.sh`) write to a temporary file first and then overwrite the target **in-place** (`cat "$TMP" > "$TARGET"`). This preserves the mounted inode so browser refreshes immediately reflect new repos, quotes, or themes without restarting `code-server`.

---

## 3. Manual Commands

### Switch Themes (`rotate-login.sh`)
Run as `code-server-user` (or via `sudo -u code-server-user`):
```bash
~/.config/code-server/custom-login/rotate-login.sh --set zelda-ff6-quest
~/.config/code-server/custom-login/rotate-login.sh --set code-quest
~/.config/code-server/custom-login/rotate-login.sh --set cicero
~/.config/code-server/custom-login/rotate-login.sh --list
~/.config/code-server/custom-login/rotate-login.sh --status
```

### Scan Repositories & Refresh Quotes Manually
```bash
~/.config/code-server/custom-login/scan-repos.sh /srv/shared-projects
~/.config/code-server/custom-login/update-quote.sh
```

---

## 4. Managing Arch `systemd --user` Timers

Check timer schedules from your admin account:
```bash
sudo systemctl --user -M code-server-user@list-timers 'code-quest-*'
```

Trigger an immediate refresh:
```bash
sudo systemctl --user -M code-server-user@start code-quest-repos.service
sudo systemctl --user -M code-server-user@start code-quest-quote.service
```

| Unit | Trigger | Purpose |
| :--- | :--- | :--- |
| `code-quest-repos.path` | `PathModified=/srv/shared-projects` | Instant rescan when repos are added/changed |
| `code-quest-repos.timer` | Every `2min` | Catches nested working-tree edits & unpushed commits |
| `code-quest-quote.timer` | Every `1h` | Rotates `quote.json` hints |
| `code-quest-rotate.timer` | Every `6h` | Cycles the active login theme |

---

## Troubleshooting

* **`code-server@code-server-user` fails to start after package upgrade:** Arch package upgrades leave `/usr/lib/code-server/src/browser/pages/login.html` intact, so `BindReadOnlyPaths` normally survives upgrades automatically. If paths ever change upstream, re-run `install.sh`.
* **Changes not appearing on refresh:** Hard-refresh the browser (`Ctrl + Shift + R`) to bypass browser cache, and verify `repos.json` / `quote.json` were not replaced by an atomic `mv` (which changes the inode).
