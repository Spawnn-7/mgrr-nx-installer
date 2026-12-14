// Xbox 360 STFS DLC validator for Mgrr-nx v1.0 (Title ID 4B4E080A, Content Type 0x00000002).
// Validates raw STFS packages (LIVE/PIRS/CON) that Mgrr-nx mounts in-place from switch/Mgrr-nx/dlc/.

const MGR_TITLE_ID = 0x4b4e080a;
const CONTENT_TYPE_MARKETPLACE = 0x00000002;

function be16(d, o) { return (d[o] << 8) | d[o + 1]; }
function be32(d, o) { return ((d[o] << 24) | (d[o + 1] << 16) | (d[o + 2] << 8) | d[o + 3]) >>> 0; }

function baseName(path) {
  const norm = path.replace(/\\/g, '/');
  return norm.slice(norm.lastIndexOf('/') + 1);
}

export async function inspectDlcFiles(entries) {
  const valid = [];
  const invalid = [];
  const seen = new Set();

  for (const entry of entries) {
    const name = baseName(entry.path || entry.name || '');
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;

    if (entry.size < 0x1000) {
      invalid.push({ name, reason: 'too small to be an Xbox 360 STFS package' });
      continue;
    }
    const header = await entry.read(0, 0x500);
    if (header.length < 0x491) {
      invalid.push({ name, reason: 'truncated STFS header' });
      continue;
    }
    const magic = String.fromCharCode(header[0], header[1], header[2], header[3]);
    if (magic !== 'LIVE' && magic !== 'PIRS' && magic !== 'CON ') {
      invalid.push({ name, reason: 'not a LIVE/PIRS/CON package' });
      continue;
    }
    const contentType = be32(header, 0x344);
    const titleId = be32(header, 0x360);
    if (titleId !== MGR_TITLE_ID) {
      invalid.push({ name, reason: `wrong Title ID (${titleId.toString(16).toUpperCase().padStart(8, '0')}, expected 4B4E080A)` });
      continue;
    }
    if (contentType !== CONTENT_TYPE_MARKETPLACE) {
      invalid.push({ name, reason: `not Marketplace DLC (type 0x${contentType.toString(16).padStart(8, '0')})` });
      continue;
    }

    let displayName = '';
    for (let o = 0x411; o < 0x411 + 128; o += 2) {
      const ch = be16(header, o);
      if (!ch) break;
      displayName += String.fromCharCode(ch);
    }

    seen.add(key);
    valid.push({
      name,
      displayName: displayName.trim() || name,
      size: entry.size,
      file: entry,
    });
  }

  valid.sort((a, b) => a.displayName.localeCompare(b.displayName));
  return { valid, invalid };
}
