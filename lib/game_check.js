// Adapted from renut_nx_ultimate_installer (lib/game_check.js): checks whether the player's copy of MGRR is whole
// against build.game_files_list in release/manifest.json.

const ALWAYS_OPTIONAL = [/^\$SystemUpdate\//i, /^\$TitleUpdate\//i, /^nxeart$/i, /^AvatarAssetPack$/i];

export function optionalPaths(extra = []) {
  const res = [...ALWAYS_OPTIONAL, ...extra.map((p) => new RegExp(`^(?:${p})$`, 'i'))];
  return (path) => res.some((r) => r.test(path));
}

export function checkGameFiles(files, wanted, optional = optionalPaths()) {
  const have = new Map(files.map((f) => [f.path.replace(/\\/g, '/').toLowerCase(), f.size]));
  const required = Object.entries(wanted || {}).filter(([path]) => !optional(path));
  const missing = [];
  const wrong = [];
  for (const [path, size] of required) {
    const got = have.get(path.toLowerCase());
    if (got === undefined) missing.push(path);
    else if (got !== size) wrong.push({ path, size: got, want: size });
  }
  return { required, missing, wrong };
}

function list(names, most) {
  return names.length <= most ? names.join(', ') : `${names.slice(0, most).join(', ')} and ${names.length - most} more`;
}

function formatSize(n) {
  if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  return `${(n / 1024).toFixed(2)} KB`;
}

export function describeProblems({ required, missing, wrong }) {
  const parts = [];
  if (missing.length) {
    const inFolder = new Map();
    for (const [path] of required) {
      const i = path.indexOf('/');
      if (i > 0) inFolder.set(path.slice(0, i), (inFolder.get(path.slice(0, i)) || 0) + 1);
    }
    const top = [];
    const folders = new Map();
    for (const path of missing) {
      const i = path.indexOf('/');
      if (i < 0) {
        top.push(path);
        continue;
      }
      const folder = path.slice(0, i);
      if (!folders.has(folder)) folders.set(folder, []);
      folders.get(folder).push(path.slice(i + 1));
    }
    const names = [...top];
    for (const [folder, inside] of folders) {
      const all = inFolder.get(folder);
      names.push(inside.length === all ? `${folder}/ (all ${all} file${all === 1 ? '' : 's'})`
        : `${folder}/ (${inside.length} of ${all} files: ${list(inside, 3)})`);
    }
    parts.push(`${missing.length} of the game's ${required.length} files ${missing.length === 1 ? 'is' : 'are'} missing: ${list(names, 12)}`);
  }
  if (wrong.length) {
    const names = wrong.map((w) => `${w.path} (${formatSize(w.size)}, expected ${formatSize(w.want)})`);
    parts.push(`${wrong.length} file${wrong.length === 1 ? ' is' : 's are'} not the expected size (damaged or truncated): ${list(names, 4)}`);
  }
  return parts.length ? `This copy of the game is incomplete. ${parts.join('. ')}. Choose the whole extracted game, or the disc image (.iso).` : '';
}

export function checkGame(build, files) {
  if (!build?.game_files_list) return '';
  return describeProblems(checkGameFiles(files, build.game_files_list));
}
