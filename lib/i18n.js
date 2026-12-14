// Interface texts of the Mgrr-nx v1.0 installer. Works in the page and in the worker (no DOM).
// Static texts in index.html name their key with data-i18n (plain text) or data-i18n-html (text with markup).

export const LANGUAGES = [
  { code: 'en', name: 'English', flag: 'uk' },
];

const SPHAIRA = '<a href="https://github.com/NaGaa95/sphaira/releases" target="_blank" rel="noopener">Sphaira</a>';
const EDITION = '<strong>Metal Gear Rising - Revengeance (USA, Europe) (En,Ja,Fr,De,Es,It,Pt)</strong>';

const TEXTS = {
  en: {
    legal:
      'Metal Gear Rising: Revengeance is a trademark of Konami Digital Entertainment. Mgrr-nx is an unofficial fan project built on mgr-nx-deko and is not affiliated with, endorsed or sponsored by Konami, PlatinumGames, Nintendo or Microsoft. Nintendo Switch is a trademark of Nintendo; Xbox 360 is a trademark of Microsoft. This site does not host or distribute game data or the original game executable: your game is read only inside your browser, is never uploaded, and its files are copied straight into the Mgrr-nx.zip saved on your computer. You need your own legally obtained copy of the game. The cover art is © Konami Digital Entertainment.',
    sourceCode: 'Source code',
    supportLink: 'Support (One-Time Donations)',
    signature: 'Mgrr-nx v1.0 — by Spawnn-7 & Google Gemini',
    lead:
      'Builds the <strong>Nintendo Switch</strong> package of <strong>Metal Gear Rising: Revengeance (v1.0 · TU4 + all 10 DLCs)</strong> ' +
      'from your own <strong>Xbox 360</strong> copy. Everything runs in <strong>this browser</strong>: nothing is uploaded.',
    languageBar: 'Language',
    reqsTitle: 'What you need (Requirements & Files)',
    reqsIntro: 'Gather your own Xbox 360 files before starting. All 50 base files + Title Update 4 are validated in your browser before packing:',
    reqSwitch:
      '<strong>Nintendo Switch:</strong> Atmosphère CFW with at least <strong>9.5 GB</strong> free on the SD card (<strong>11.5 GB</strong> with all 10 DLCs). Launch via a <strong>39-bit forwarder</strong> in Sphaira or title takeover (hold R).',
    reqGame:
      '<strong>Base Game (Required):</strong> ' + EDITION + ' — either your <code>.iso</code> disc image or the extracted folder (<code>default.xex</code> + <code>media/</code>, 50 files, 7.29 GB).',
    reqUpdate:
      '<strong>Title Update 4 (Required for v1.0):</strong> Xbox 360 <strong>TU4</strong> (<code>0.0.4.4</code>, Media ID <code>6CC18291</code>) — either the raw STFS package (<code>LIVE</code>/<code>PIRS</code>/<code>CON</code>) or the extracted folder (<code>default.xexp</code> + <code>patch_data/</code>, 7 files, 62.7 MB). Required for Jetstream, Blade Wolf, and VR Missions.',
    reqDlc:
      '<strong>Xbox 360 DLCs (Optional — all 10 supported):</strong> Raw STFS packages from <code>Content/0000000000000000/4B4E080A/00000002/</code> — <em>Sam\'s Side Story (Jetstream)</em>, <em>Wolf\'s Side Story (Blade Wolf)</em>, <em>VR Mission Expansion</em>, <em>Cyborg Ninja</em>, <em>MGS4 Raiden Body</em>, <em>White Armor</em>, <em>Inferno Armor</em>, <em>Commando Armor</em>, and <em>Ninja Armor</em>.',
    step1: '1. Choose your game',
    formatIso: 'Choose disc image (.iso)',
    formatFolder: 'Choose extracted folder',
    ownCopy:
      '<strong>Important:</strong> every game file in the package comes from your own copy. Supported edition: ' + EDITION + ' (Title ID <code>4B4E080A</code>).',
    formatHint:
      'Choose either your Xbox 360 <code>.iso</code> directly or the extracted folder containing <code>default.xex</code> and <code>media/</code>. If <code>default.xexp</code> and <code>patch_data/</code> are already inside your game folder, Step 2 will detect TU4 automatically.',
    nothingChosen: 'Nothing chosen yet.',
    chosenGame: 'Game: {name} ({size})',
    chosenDlc: 'DLC: {name} ({size})',
    chosenNoDlc: '',
    stepUpdate: '2. Add Title Update 4 (required)',
    updateFileBtn: 'Choose TU4 package',
    updateFolderBtn: 'Choose extracted TU4 folder',
    updateHint:
      'Choose the Xbox 360 Title Update 4 package (<code>LIVE</code>/<code>PIRS</code>/<code>CON</code>) or the extracted folder holding <code>default.xexp</code> and <code>patch_data/</code>.',
    updateNothing: 'No Title Update 4 selected yet.',
    updateChecking: 'Checking Title Update 4…',
    updateValid: 'Title Update 4 verified ({count} files)',
    updateAutoValid: 'Title Update 4 auto-detected from your game folder ({count} files)',
    updateInvalid: 'Invalid Title Update 4',
    stepDlc: '3. Add Xbox 360 DLC (optional)',
    dlcFilesBtn: 'Choose DLC packages',
    dlcFolderBtn: 'Choose 00000002 folder',
    dlcClearBtn: 'Clear DLC',
    dlcHint:
      'Select your raw Xbox 360 DLC files (or the whole <code>00000002</code> folder). They are validated and copied to <code>switch/Mgrr-nx/dlc/</code> so Mgrr-nx mounts them in place.',
    dlcNothing: 'No DLC selected (optional).',
    dlcReady: '{count} Xbox 360 DLC package(s) ready ({size}): {names}',
    dlcSkipped: 'Skipped {count} non-DLC file(s): {names}',
    step2: '4. Create the package',
    step2First: 'For a fresh install (writes <code>Mgrr-nx.nro</code>, shaders, <code>mgr.toml</code>, <code>game_root/</code> with TU4, and any DLCs):',
    create: 'Create Mgrr-nx.zip',
    step2Update:
      'Already installed? Create an update zip (updates <code>Mgrr-nx.nro</code>, shaders, TU4 files, and selected DLCs while keeping your <code>mgr.toml</code>):',
    createUpdate: 'Create Mgrr-nx-update.zip',
    step3: '5. Copy it to the Switch',
    step3Extract:
      'If upgrading from an older version, delete old <code>switch/Mgrr-nx/deko3d_shaders.bin</code> if prompted, then extract the downloaded zip into the root of your SD card (<code>sdmc:/switch/Mgrr-nx/</code>).',
    step3Start:
      `Start <strong>Mgrr-nx</strong> with a <strong>39-bit forwarder</strong> created in ${SPHAIRA} (recommended, enables full 4-Core Mode from the second launch onward) or via Homebrew Menu title takeover (launch any Switch game while holding <strong>R</strong>). Do not use album applet mode.`,
    overclock:
      '<strong>Mgrr-nx v1.0 Notes:</strong> Includes Title Update 4 (<code>0.0.4.4</code>), full in-place support for all 10 Xbox 360 DLCs (Jetstream, Blade Wolf, VR Missions, and all armors/skins), audited Wwise DSP &amp; 29 D3D11/deko3d hooks, and clean release defaults (<code>log_to_file = false</code>). Feedback/bugs: <a href="https://discord.com/users/479652043603181602" target="_blank" rel="noopener">Discord (ikhattab)</a> · <a href="https://www.instagram.com/spawnn_0/" target="_blank" rel="noopener">Instagram (spawnn_0)</a>.',
    step3First:
      'The first launch compiles the 1,202 shaders on your Switch behind a progress screen (once, a few minutes); after that it boots straight to the logos.',
    checking: 'Checking your game…',
    supported: 'Xbox 360 · all 50 base files verified',
    supportedWithDlc: 'Xbox 360 · all 50 base files verified',
    unsupported: 'This version of the game is not supported. Use Metal Gear Rising - Revengeance (USA, Europe).',
    notGame: 'Not the game',
    noGame: 'The game was not found: choose an .iso or the folder with default.xex and media/.',
    invalidIso: 'This file is not a valid Xbox 360 disc image (.iso).',
    otherTitle: '{name} is not Metal Gear Rising: Revengeance.',
    noStreaming: 'this browser window cannot stream downloads. Use a normal (not private) window.',
    downloadStarted: 'Download started ({size}). Keep this page open until it finishes.',
    finished: 'Finished in {seconds} s.',
    error: 'Error: {message}',
    cancelled: 'the download was cancelled',
    readingFiles: 'Reading your game',
    downloadingBuild: 'Downloading the Switch build',
    logBuild: 'Supported: Metal Gear Rising - Revengeance (USA, Europe), Xbox 360 (Mgrr-nx v{version})',
    logUpdate: 'Update package: Mgrr-nx.nro, shaders, TU4, and selected DLCs (mgr.toml preserved)',
    logTuReady: 'Title Update 4 verified ({count} files)',
    logDlc: 'DLC: {name}',
    readingShaders: "Reading the game's shaders from media/data000.cpk",
    deko3dShaders: "Making the deko3d renderer's shaders from the game's {count}",
    deko3dReady: 'deko3d shaders ready: they match the tested ones',
    packing: 'Writing the package',
    done: 'Done: extract the zip into the root of your SD card',
    notSupportedYet: 'this version of the game is not supported. Executable fingerprint: {hash}',
    buildMismatch: 'the downloaded Switch build does not match manifest ({hash}); try again later',
    deko3dContainers: "the game's shaders were not all found ({found} of {wanted}); nothing was written",
    deko3dMismatch: 'the deko3d shaders do not match the tested ones ({hash}); nothing was written',
    noShaderArchive: 'media/data000.cpk is missing from your game folder',
    incompleteGame: '{detail} Only the update package can be made.',
    downloadFailed: 'could not download {url} ({status})',
  },
};

let current = 'en';

export function getLanguage() {
  return current;
}

export function setLanguage(code) {
  current = TEXTS[code] ? code : 'en';
  return current;
}

export function preferredLanguage(saved, browser = []) {
  if (saved && TEXTS[saved]) {
    return saved;
  }
  for (const tag of browser) {
    const code = String(tag).toLowerCase().split('-')[0];
    if (TEXTS[code]) {
      return code;
    }
  }
  return 'en';
}

export function t(key, params = {}) {
  const text = TEXTS[current][key] ?? TEXTS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (params[name] ?? `{${name}}`));
}

const SIZE_UNITS = { fr: ['Ko', 'Mo', 'Go'] };

export function formatSize(bytes) {
  const units = SIZE_UNITS[current] ?? ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const decimals = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  const scale = 10 ** decimals;
  const shown = Math.floor(value * scale + 1e-9) / scale;
  const number = new Intl.NumberFormat(current, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${number.format(shown)} ${units[unit]}`;
}
