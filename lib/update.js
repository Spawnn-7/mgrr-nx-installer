// Adapted from renut_nx_ultimate_installer (lib/update.js) for Mgrr-nx v1.0 (Title Update 4: 0.0.4.4, Media ID 6CC18291).
// Reads either a raw Xbox 360 STFS Title Update package (LIVE/PIRS/CON) or an extracted TU4 folder (default.xexp +
// patch_data/). Places default.xexp at game_root/default.xexp and patch_data/... at game_root/patch_data/... so the
// runtime's update: -> game_root/ symlink resolves both the XEX patch and all TU4 patch_data archives.

import { readStfs } from './stfs.js';

async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function updateFromPackage(read, size) {
  if (size < 0x1000) return null;
  const head = await read(0, 4);
  const magic = String.fromCharCode(...head);
  if (magic !== 'LIVE' && magic !== 'PIRS' && magic !== 'CON ') return null;
  const pkg = await readStfs(read, size);
  return {
    name: pkg.name,
    titleId: pkg.titleId,
    files: pkg.files.map((f) => {
      let whole = null;
      return {
        path: f.path.replace(/\\/g, '/'),
        size: f.size,
        read: async (offset, length) => {
          whole ??= await f.read();
          return whole.subarray(offset, offset + length);
        },
      };
    }),
  };
}

// Extracts TU4 files (default.xexp + patch_data/...) from a chosen folder or an already-merged game_root folder.
export function extractUpdateFromFiles(chosen) {
  const normalized = chosen.map((f) => ({ ...f, path: f.path.replace(/\\/g, '/') }));
  const xexps = normalized
    .filter((f) => f.path.split('/').pop().toLowerCase() === 'default.xexp')
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length);
  if (!xexps.length) return [];
  const prefix = xexps[0].path.slice(0, -'default.xexp'.length);
  return normalized
    .filter((f) => f.path.startsWith(prefix))
    .map((f) => ({ ...f, path: f.path.slice(prefix.length) }))
    .filter((f) => {
      const p = f.path.toLowerCase();
      return p === 'default.xexp' || p.startsWith('patch_data/');
    });
}

// Checks TU4 files against build.update in release/manifest.json. Returns '' if valid, or an error string.
export async function checkUpdate(build, files, title = 'Title Update 4') {
  const want = build?.update;
  if (!want) return '';
  const byPath = new Map(files.map((f) => [f.path.replace(/\\/g, '/').toLowerCase(), f]));
  const xexp = byPath.get('default.xexp');
  if (!xexp) {
    return `No default.xexp found: this is not ${title}. Choose the TU4 package (LIVE/PIRS/CON) or the extracted TU4 folder.`;
  }
  const hash = await sha256(await xexp.read(0, xexp.size));
  if (hash !== want.xexp_sha256) {
    return `This default.xexp does not match ${title} (SHA-256: ${hash}).`;
  }
  const missing = [];
  const wrong = [];
  for (const [path, size] of Object.entries(want.files || {})) {
    const f = byPath.get(path.toLowerCase());
    if (!f) missing.push(path);
    else if (f.size !== size) wrong.push(path);
  }
  if (missing.length) {
    return `${title} is incomplete: ${missing.slice(0, 6).join(', ')} ${missing.length === 1 ? 'is' : 'are'} missing.`;
  }
  if (wrong.length) {
    return `${title} is damaged: ${wrong.slice(0, 6).join(', ')} ${wrong.length === 1 ? 'has' : 'have'} the wrong size.`;
  }
  return '';
}

// Maps TU4 files into game_root/ inside the Switch package.
export function updatePlacement(build, files) {
  const named = new Set(Object.keys(build?.update?.files || {}).map((p) => p.toLowerCase()));
  const out = [];
  for (const f of files) {
    const path = f.path.replace(/\\/g, '/');
    const key = path.toLowerCase();
    if (key === 'default.xexp') {
      out.push({ file: f, to: 'game_root/default.xexp' });
    } else if (named.has(key)) {
      out.push({ file: f, to: `game_root/${path}` });
    }
  }
  return out;
}
