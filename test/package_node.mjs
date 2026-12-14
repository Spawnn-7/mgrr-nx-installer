// Builds Mgrr-nx.zip (or Mgrr-nx-update.zip) in Node from the game folder/ISO, with the same code the page runs.
// The NRO is taken from release/.
// Usage: node test/package_node.mjs <output zip> <game folder or .iso> [--tu4=<path>] [--dlc=<path>] [--update]
import fs from 'node:fs';
import path from 'node:path';
import { chosenOnDisk, diskFile, loadModules, root } from './node_files.mjs';
import { createPackage, findGame } from '../lib/installer.js';
import { extractUpdateFromFiles, updateFromPackage } from '../lib/update.js';
import { inspectDlcFiles } from '../lib/dlc.js';

const args = process.argv.slice(2);
const update = args.includes('--update');
const tu4Arg = args.find((a) => a.startsWith('--tu4='))?.slice('--tu4='.length) || null;
const dlcArgs = args.filter((a) => a.startsWith('--dlc=')).map((a) => a.slice('--dlc='.length));
const positional = args.filter((a) => !a.startsWith('--'));
const [output, ...inputs] = positional;

if (!output || !inputs.length) {
  console.error('usage: node test/package_node.mjs <output zip> <game folder or .iso> [--tu4=<path>] [--dlc=<path>] [--update]');
  process.exit(1);
}

let chosen;
if (inputs.length === 1 && inputs[0].toLowerCase().endsWith('.iso')) {
  chosen = await findGame([], diskFile(inputs[0]));
} else {
  chosen = await findGame(chosenOnDisk(inputs));
}
if (!chosen.game) {
  throw new Error('the game was not found in ' + inputs.join(', '));
}

let updateFiles = [];
if (tu4Arg) {
  const tuRaw = chosenOnDisk([tu4Arg]);
  if (tuRaw.length === 1) {
    const pkg = await updateFromPackage(tuRaw[0].read, tuRaw[0].size);
    updateFiles = pkg ? pkg.files : extractUpdateFromFiles(tuRaw);
  } else {
    updateFiles = extractUpdateFromFiles(tuRaw);
  }
}

let dlcFiles = [];
if (dlcArgs.length) {
  const dlcRaw = chosenOnDisk(dlcArgs);
  const { valid, invalid } = await inspectDlcFiles(dlcRaw);
  if (invalid.length) {
    console.warn(`Skipped ${invalid.length} invalid DLC(s): ${invalid.map((i) => `${i.name} (${i.reason})`).join(', ')}`);
  }
  dlcFiles = valid;
}

console.log(`game: ${chosen.game.kind} ${chosen.game.name} (${chosen.game.files.length} files); ` +
  `TU4: ${updateFiles.length || chosen.embeddedUpdate?.length || 0} files; DLC: ${dlcFiles.length}`);

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'release/manifest.json'), 'utf8'));
const release = {
  manifest,
  nro: new Uint8Array(fs.readFileSync(path.join(root, 'release', manifest.builds[0].nro))),
  licenses: new Uint8Array(fs.readFileSync(path.join(root, 'release/LICENSES.txt'))),
  settings: new Uint8Array(fs.readFileSync(path.join(root, 'release/mgr.toml'))),
  renutShaderCommon: new Uint8Array(fs.readFileSync(path.join(root, 'renut_shader_common.h'))),
};

const out = fs.openSync(output, 'w');
const sink = { write: async (b) => { fs.writeSync(out, b); }, close: async () => fs.closeSync(out) };
const started = Date.now();
let last = -1;
let size = 0;

const result = await createPackage(chosen, release, await loadModules(), sink,
  (t) => console.log(`${((Date.now() - started) / 1000).toFixed(1).padStart(6)} s  ${t}`),
  (f) => {
    const p = Math.floor(f * 10);
    if (p !== last) {
      last = p;
      console.log(`${((Date.now() - started) / 1000).toFixed(1).padStart(6)} s  ${p * 10} %`);
    }
  },
  (bytes) => { size = bytes; },
  { update, updateFiles, dlcFiles });

const written = fs.statSync(output).size;
console.log(JSON.stringify(result), `zip ${(written / (1024 ** 3)).toFixed(2)} GB (exact match: ${written === size})`,
  `${((Date.now() - started) / 1000).toFixed(1)} s`);
if (written !== size) {
  throw new Error('the zip does not have the announced size');
}
