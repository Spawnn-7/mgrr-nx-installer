// Verifies Base Game (50 files), Title Update 4 (default.xexp + 7 patch_data/ files), and all 10 Xbox 360 DLCs
// against release/manifest.json using the exact browser modules.
// Usage: node test/tu4_dlc_node.mjs <game_root_dir> <dlc_dir>
import fs from 'node:fs';
import path from 'node:path';
import { checkGame } from '../lib/game_check.js';
import { checkUpdate, extractUpdateFromFiles, updatePlacement } from '../lib/update.js';
import { inspectDlcFiles } from '../lib/dlc.js';
import { root } from './node_files.mjs';

const gameRoot = process.argv[2];
const dlcRoot = process.argv[3];
if (!gameRoot || !dlcRoot) {
  console.error('Usage: node test/tu4_dlc_node.mjs <game_root_dir> <dlc_dir>');
  process.exit(1);
}

function walkFiles(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      out.push(...walkFiles(full, base));
    } else if (stat.isFile()) {
      const rel = path.relative(base, full).replace(/\\/g, '/');
      out.push({
        path: rel,
        size: stat.size,
        read: async (offset, length) => {
          const fd = fs.openSync(full, 'r');
          try {
            const buf = Buffer.alloc(length);
            const n = fs.readSync(fd, buf, 0, length, offset);
            return new Uint8Array(buf.buffer, buf.byteOffset, n);
          } finally {
            fs.closeSync(fd);
          }
        },
      });
    }
  }
  return out;
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'release/manifest.json'), 'utf8'));
const build = manifest.builds[0];

const allGameFiles = walkFiles(gameRoot);
const gameErr = checkGame(build, allGameFiles);
if (gameErr) {
  console.error('FAIL checkGame:', gameErr);
  process.exit(1);
}
console.log(`PASS checkGame: ${build.game_files} base files verified (${(build.game_bytes / (1024 ** 3)).toFixed(2)} GB)`);

const tuFiles = extractUpdateFromFiles(allGameFiles);
const tuErr = await checkUpdate(build, tuFiles, build.update.title);
if (tuErr) {
  console.error('FAIL checkUpdate:', tuErr);
  process.exit(1);
}
const placed = updatePlacement(build, tuFiles);
console.log(`PASS checkUpdate: ${placed.length} TU4 files verified -> ${placed.map((p) => p.to).join(', ')}`);

const dlcRaw = walkFiles(dlcRoot);
const { valid, invalid } = await inspectDlcFiles(dlcRaw);
if (invalid.length) {
  console.error('FAIL inspectDlcFiles invalid entries:', invalid);
  process.exit(1);
}
console.log(`PASS inspectDlcFiles: ${valid.length} DLC packages verified:`);
for (const d of valid) {
  console.log(`  - ${d.displayName} (${d.name}, ${(d.size / (1024 ** 2)).toFixed(2)} MB)`);
}
