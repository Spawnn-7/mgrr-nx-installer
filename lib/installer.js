// Builds the Mgrr-nx.zip package from the player's own copy of Metal Gear Rising: Revengeance (Xbox 360).
//
// Supports either an Xbox 360 .iso disc image (lib/xiso.js) or an extracted folder (default.xex + media/),
// requires Title Update 4 (0.0.4.4, Media ID 6CC18291; raw STFS package via lib/stfs.js or extracted folder with
// default.xexp + patch_data/), and optionally copies all 10 Xbox 360 DLC STFS packages into switch/Mgrr-nx/dlc/.
// Generates deko3d_glsl.bin in-browser from media/data000.cpk (1,202 shaders) and streams the zip via sw.js.

import { readXexImage } from './xex.js';
import { buildDeko3dPackage, mgrContainers } from './deko3d.js';
import { listXiso } from './xiso.js';
import { checkGame } from './game_check.js';
import { checkUpdate, extractUpdateFromFiles, updatePlacement } from './update.js';
import { ZipWriter, zipSize } from './zip.js';
import { t } from './i18n.js';

const CHUNK = 16 * 1024 * 1024;
const ROOT = 'switch/Mgrr-nx';

async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function* chunksOf(file) {
  for (let offset = 0; offset < file.size; offset += CHUNK) {
    yield await file.read(offset, Math.min(CHUNK, file.size - offset));
  }
}

function baseName(path) {
  const norm = path.replace(/\\/g, '/');
  return norm.slice(norm.lastIndexOf('/') + 1);
}

// The LZX step of readXexImage, done by libmspack compiled to WebAssembly.
export function lzxStep(lzx) {
  return async (compressed, bits, size) => {
    lzx.FS.writeFile('/image.lzx', compressed);
    const rc = lzx.callMain(['/image.lzx', '/image.bin', String(bits), String(size)]);
    if (rc) {
      throw new Error(`LZX decompression failed (${rc})`);
    }
    const out = lzx.FS.readFile('/image.bin');
    lzx.FS.unlink('/image.lzx');
    lzx.FS.unlink('/image.bin');
    return out;
  };
}

// Where the program is downloaded from. Its SHA-256 is part of the address, so every version is a different address
// and a copy kept by the browser is never mistaken for a newer one.
export function programPath(build) {
  return `./release/${build.nro}?sha256=${build.nro_sha256}`;
}

// Base game files: default.xex and media/ (excludes $SystemUpdate/, AvatarAssetPack/, nxeart/).
export function isGameFile(path) {
  const p = path.replace(/\\/g, '/').toLowerCase();
  return p === 'default.xex' || p.startsWith('media/');
}

// Finds the game from either an .iso file or an extracted folder ([{ path, size, read }]).
// Also detects embedded TU4 files (default.xexp + patch_data/) if already present in the folder.
export async function findGame(chosen, isoFile = null) {
  if (isoFile) {
    const entries = await listXiso(isoFile.read, isoFile.size);
    if (!entries) {
      throw new Error(t('invalidIso'));
    }
    const files = entries
      .filter((e) => isGameFile(e.path))
      .map((e) => ({
        path: e.path,
        size: e.size,
        read: (offset, length) => isoFile.read(e.offset + offset, length),
      }));
    const hasXex = files.some((f) => f.path.toLowerCase() === 'default.xex');
    if (!hasXex) {
      return { game: null, embeddedUpdate: [], dlc: [], others: [] };
    }
    const game = {
      kind: 'iso',
      name: isoFile.name || 'game.iso',
      size: files.reduce((sum, f) => sum + f.size, 0),
      files,
    };
    return { game, embeddedUpdate: [], dlc: [], others: [] };
  }

  const normalized = chosen.map((f) => ({ ...f, path: f.path.replace(/\\/g, '/') }));
  const executables = normalized
    .filter((f) => baseName(f.path).toLowerCase() === 'default.xex')
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length);
  if (!executables.length) {
    return { game: null, embeddedUpdate: [], dlc: [], others: [] };
  }
  const prefix = executables[0].path.slice(0, -'default.xex'.length);
  const underPrefix = normalized
    .filter((f) => f.path.startsWith(prefix))
    .map((f) => ({ ...f, path: f.path.slice(prefix.length) }));
  const files = underPrefix.filter((f) => isGameFile(f.path));
  const embeddedUpdate = extractUpdateFromFiles(underPrefix);
  const game = {
    kind: 'folder',
    name: prefix ? baseName(prefix.slice(0, -1)) : '',
    size: files.reduce((sum, f) => sum + f.size, 0),
    files,
  };
  return { game, embeddedUpdate, dlc: [], others: [] };
}

export async function identifyGame(files, manifest, decompressLzx = null) {
  const xexFile = files.find((f) => f.path.toLowerCase() === 'default.xex');
  if (!xexFile) {
    const error = new Error(t('noGame'));
    error.code = 'noGame';
    throw error;
  }
  const xex = await xexFile.read(0, xexFile.size);
  const xexHash = await sha256(xex);
  let build = manifest.builds.find((b) => b.xex_sha256 === xexHash) || null;
  if (!build && decompressLzx) {
    try {
      const { image } = await readXexImage(xex, decompressLzx);
      const imageHash = await sha256(image);
      build = manifest.builds.find((b) => b.image_sha256 === imageHash) || null;
    } catch {
      // not a readable executable: unsupported
    }
  }
  return { xex, xexHash, build };
}

export async function makeDeko3dPackage(files, build, modules, renutCommon, log = () => {}, progress = () => {}) {
  const cpk = files.find((f) => f.path.toLowerCase() === 'media/data000.cpk');
  if (!cpk) {
    throw new Error(t('noShaderArchive'));
  }
  log(t('readingShaders'));
  const wanted = new Set(build.deko3d.containers_sha256);
  const containers = [];
  const found = new Set();
  for (const c of await mgrContainers(cpk, progress)) {
    const hash = await sha256(c.bytes);
    if (wanted.has(hash) && !found.has(hash)) {
      found.add(hash);
      containers.push(c);
    }
  }
  if (found.size !== wanted.size) {
    throw new Error(t('deko3dContainers', { found: found.size, wanted: wanted.size }));
  }
  log(t('deko3dShaders', { count: build.deko3d.shaders.length }));
  const { package: pkg } = await buildDeko3dPackage(containers, build.deko3d.shaders, build.deko3d.passes, modules,
    renutCommon);
  const hash = await sha256(pkg);
  if (hash !== build.deko3d.package_sha256) {
    throw new Error(t('deko3dMismatch', { hash }));
  }
  log(t('deko3dReady'));
  return pkg;
}

export async function createPackage(chosen, release, modules, sink, log = () => {}, progress = () => {},
  onSize = () => {}, { update = false, updateFiles = [], dlcFiles = [] } = {}) {
  const { game } = chosen;
  if (!game) {
    throw new Error(t('noGame'));
  }
  const { xexHash, build } = await identifyGame(game.files, release.manifest, lzxStep(modules.lzx));
  if (!build) {
    throw new Error(t('notSupportedYet', { hash: xexHash }));
  }
  log(t('logBuild', { version: build.version }));
  if (update) {
    log(t('logUpdate'));
  }

  if (!update) {
    const gameProblem = checkGame(build, game.files);
    if (gameProblem) {
      throw new Error(gameProblem);
    }
  }

  const effectiveUpdate = updateFiles.length ? updateFiles : (chosen.embeddedUpdate || []);
  const updateProblem = await checkUpdate(build, effectiveUpdate, build.update?.title || 'Title Update 4');
  if (updateProblem) {
    throw new Error(updateProblem);
  }
  const tuEntries = updatePlacement(build, effectiveUpdate).sort((a, b) => (a.to < b.to ? -1 : 1));
  log(t('logTuReady', { count: tuEntries.length }));

  for (const d of dlcFiles) {
    log(t('logDlc', { name: d.displayName || d.name }));
  }

  // Shaders first: most likely step to fail, nothing written to zip before they pass.
  const deko3d = await makeDeko3dPackage(game.files, build, modules, release.renutShaderCommon, log,
    (f) => progress(0.05 * f));

  const files = update ? [] : [...game.files].sort((a, b) => (a.path < b.path ? -1 : 1));
  const dlcDir = build.dlc_dir || 'dlc';
  const totalBytes =
    files.reduce((sum, f) => sum + f.size, 0) +
    tuEntries.reduce((sum, u) => sum + u.file.size, 0) +
    dlcFiles.reduce((sum, d) => sum + d.size, 0) || 1;
  let done = 0;
  const onChunk = (chunk) => {
    done += chunk.length;
    progress(0.05 + 0.95 * (done / totalBytes));
  };

  const entries = [
    { path: `${ROOT}/${build.nro}`, size: release.nro.length },
    { path: `${ROOT}/LICENSES.txt`, size: release.licenses.length },
    { path: `${ROOT}/deko3d_glsl.bin`, size: deko3d.length },
    ...(update ? [] : [{ path: `${ROOT}/mgr.toml`, size: release.settings.length }]),
    ...files.map((f) => ({ path: `${ROOT}/game_root/${f.path}`, size: f.size })),
    ...tuEntries.map((u) => ({ path: `${ROOT}/${u.to}`, size: u.file.size })),
    ...dlcFiles.map((d) => ({ path: `${ROOT}/${dlcDir}/${d.name}`, size: d.size })),
  ];

  onSize(zipSize(entries));
  log(t('packing'));
  const zip = new ZipWriter(sink);
  await zip.addBytes(`${ROOT}/${build.nro}`, release.nro);
  await zip.addBytes(`${ROOT}/LICENSES.txt`, release.licenses);
  await zip.addBytes(`${ROOT}/deko3d_glsl.bin`, deko3d);
  if (!update) {
    await zip.addBytes(`${ROOT}/mgr.toml`, release.settings);
  }
  for (const f of files) {
    await zip.addFile(`${ROOT}/game_root/${f.path}`, f.size, chunksOf(f), onChunk);
  }
  for (const u of tuEntries) {
    await zip.addFile(`${ROOT}/${u.to}`, u.file.size, chunksOf(u.file), onChunk);
  }
  for (const d of dlcFiles) {
    await zip.addFile(`${ROOT}/${dlcDir}/${d.name}`, d.size, chunksOf(d.file), onChunk);
  }
  await zip.finish();
  progress(1);
  log(t('done'));
  return { version: build.version, dlc: dlcFiles.length, update };
}
