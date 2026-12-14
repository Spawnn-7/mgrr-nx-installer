<div align=center>

<img src="icons/cover.jpg" alt="Metal Gear Rising: Revengeance" width="25%">

</div>
<h1 align=center>Mgrr-nx v1.0 installer</h1>

The web installer for **[Mgrr-nx](https://github.com/Spawnn-7/Mgrr-nx)**, a Nintendo Switch port of *Metal Gear Rising: Revengeance* (Xbox 360): **https://spawnn-7.github.io/mgrr-nx-installer/**

Built on the [renut_nx_ultimate_installer](https://github.com/ChanseyIsTheBest/renut_nx_ultimate_installer) workflow. Give it your own Xbox 360 copy of the game, **Title Update 4**, and optionally your **Xbox 360 DLC packages**, and it builds a ready-to-extract Switch zip entirely in your browser (nothing is uploaded).

**Support / One-Time Donations (No Subscription):** [Patreon Shop](https://www.patreon.com/c/mostafakhattab/shop)

## Requirements & Files Needed

| Item | Required | Format & Details |
|---|---|---|
| **Nintendo Switch** | Yes | Atmosphère CFW, **39-bit forwarder** via Sphaira (or title takeover holding `R`), **9.5 GB** free SD space (**11.5 GB** with all 10 DLCs) |
| **Base Game** | Yes | *Metal Gear Rising - Revengeance (USA, Europe)* (`4B4E080A`) — `.iso` disc image or extracted folder (`default.xex` + `media/`, 50 files, 7.29 GB) |
| **Title Update 4** | Yes | Xbox 360 **TU4** (`0.0.4.4`, Media ID `6CC18291`) — raw STFS package (`LIVE`/`PIRS`/`CON`) or extracted folder (`default.xexp` + `patch_data/`, 7 files, 62.7 MB). Required for Jetstream, Blade Wolf, and VR Missions |
| **Xbox 360 DLCs** | Optional | Up to all 10 raw STFS packages from `Content/0000000000000000/4B4E080A/00000002/` (Jetstream, Blade Wolf, VR Mission Expansion, Cyborg Ninja, MGS4 Raiden Body, White/Inferno/Commando/Ninja Armors) |

## What It Does

1. **Validates the Base Game** (`.iso` via `lib/xiso.js` or extracted folder): checks `default.xex` SHA-256 and all 50 base files (`lib/game_check.js`).
2. **Validates Title Update 4** (`lib/stfs.js` + `lib/update.js`): checks `default.xexp` SHA-256 and all 7 `patch_data/` files, placing them in `switch/Mgrr-nx/game_root/` (auto-detected if already inside your game folder).
3. **Validates Optional DLCs** (`lib/dlc.js`): checks STFS headers (`4B4E080A`, Marketplace type `0x00000002`) and copies them to `switch/Mgrr-nx/dlc/` for in-place mounting.
4. **Builds Shaders in Browser**: extracts the 1,202 shader containers from `media/data000.cpk` (`lib/cpk.js`), translates via `wasm/renut_hlsl` → `wasm/dxc_web` → `wasm/spirv_cross` → `lib/deko3d_glsl.js` → `deko3d_glsl.bin`, verified by SHA-256.
5. **Streams the Zip**: writes `switch/Mgrr-nx/Mgrr-nx.nro`, `LICENSES.txt`, `deko3d_glsl.bin`, `mgr.toml`, `game_root/` (with TU4), and `dlc/` straight to disk via `sw.js`.

`Mgrr-nx-update.zip` updates `Mgrr-nx.nro`, `LICENSES.txt`, `deko3d_glsl.bin`, TU4 files, and selected DLCs while preserving your existing `mgr.toml`.

## Testing

```bash
python serve.py 8766 .
node test/texts_node.mjs
node test/tu4_dlc_node.mjs
node .github/verify_release.mjs
```

## Legal

No affiliation with Konami, PlatinumGames, Microsoft, or Nintendo. *Metal Gear Rising: Revengeance* is a trademark of Konami Digital Entertainment. This repository hosts no game data and no original game executable; you need your own legally obtained copy. Licensed under GNU GPL v3 (see [LICENSE](LICENSE) and [NOTICES.md](NOTICES.md)).
