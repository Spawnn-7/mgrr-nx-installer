<div align=center>

<img src="icons/cover.jpg" alt="Metal Gear Rising: Revengeance" width="25%">

</div>
<h1 align=center>Mgrr-nx installer</h1>

The installer page of **[Mgrr-nx](https://github.com/Spawnn-7/Mgrr-nx)**, a Nintendo Switch port of Metal Gear Rising: Revengeance (Xbox 360): **https://spawnn-7.github.io/mgrr-nx-installer/**

You give it your own copy of the game (the folder you extracted the disc into) and it gives you a zip ready to extract into the root of the SD card. Everything runs in your browser: the game files never leave your computer.

## What it does

1. Finds the game in the folder you chose: the shallowest `default.xex`, and `media/` beside it.
2. Identifies the game by the SHA-256 of `default.xex` and picks its build from `release/manifest.json`.
3. Downloads `Mgrr-nx.nro` and checks its SHA-256. The NRO carries no translated game shader (only a table of numbers: hashes, constant masks, vertex input formats).
4. Makes the game's shaders from its own files: the 1,202 shader containers inside `media/data000.cpk` (read in place: the CPK table of contents and CRILAYLA decompression, `lib/cpk.js`), translated to HLSL (`wasm/renut_hlsl`), compiled to SPIR-V by DXC (`wasm/dxc_web`), turned into GLSL by SPIRV-Cross (`wasm/spirv_cross`), converted for deko3d (`lib/deko3d_glsl.js`) and packed (`lib/deko3d_package.js`) into `deko3d_glsl.bin`. The package must match the build's SHA-256. The console compiles each shader once, behind a progress screen at its first start, and keeps them in `deko3d_shaders.bin`.
5. Writes the zip: `switch/Mgrr-nx/Mgrr-nx.nro`, `LICENSES.txt`, `deko3d_glsl.bin`, `mgr.toml` and the game folder as `game_root/` (`default.xex` and `media/`; the game is 7.5 GB, over FAT32's 4 GB file limit, so it is not packed into one file). The zip is streamed to disk through the service worker, so it never has to fit in memory.

The update zip (`Mgrr-nx-update.zip`) holds only `Mgrr-nx.nro`, its licenses and `deko3d_glsl.bin`: your `mgr.toml` stays.

## Layout

| Path | Contents |
|---|---|
| `index.html`, `app.js` | The page and its interface (`lib/i18n.js`) |
| `worker.js` | Builds the package off the main thread |
| `sw.js` | Offline cache and the download stream |
| `lib/` | CPK reader, XEX reader, the deko3d shader chain (`deko3d*.js`), zip writer |
| `wasm/` | WebAssembly builds of the shader translator (`renut_hlsl`), DXC, SPIRV-Cross and the LZX decoder |
| `renut_shader_common.h` | The translator's HLSL header (`app/thirdparty/reblue-XenosRecomp/XenosRecomp/shader_common.h`) |
| `release/` | The list of builds (`manifest.json`), `Mgrr-nx.nro`, `mgr.toml` and licenses |
| `test/` | Node scripts that run the same code as the page (`mgr_deko3d_node.mjs`, `package_node.mjs`, `cpk_node.mjs`) |

## Testing

```
python serve.py 8766 .
node test/mgr_deko3d_node.mjs <game folder> <native glsl folder> --json chain.json
node test/package_node.mjs out.zip <game folder> [--update]
```

## Legal

No affiliation with Konami, PlatinumGames, Microsoft or Nintendo. "Metal Gear Rising: Revengeance" is a trademark of Konami Digital Entertainment. This page hosts no game data and no original game executable; you need your own legally obtained copy. Licensed under the GNU GPL v3 (see [LICENSE](LICENSE) and [NOTICES.md](NOTICES.md)).
