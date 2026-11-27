// Interface texts of the Mgrr-nx installer. Works in the page and in the worker (no DOM).
// Static texts in index.html name their key with data-i18n (plain text) or data-i18n-html (text with markup).

export const LANGUAGES = [
  { code: 'en', name: 'English', flag: 'uk' },
];

const SPHAIRA = '<a href="https://github.com/NaGaa95/sphaira/releases" target="_blank" rel="noopener">Sphaira</a>';
const EDITION = '<strong>Metal Gear Rising - Revengeance (USA, Europe) (En,Ja,Fr,De,Es,It,Pt)</strong>';
const XISO = '<a href="https://github.com/XboxDev/extract-xiso/releases" target="_blank" rel="noopener">github.com/XboxDev/extract-xiso</a>';

const TEXTS = {
  en: {
    legal:
      'Metal Gear Rising: Revengeance is a trademark of Konami Digital Entertainment. Mgrr-nx is an unofficial fan project built on mgr-nx-deko and is not affiliated with, endorsed or sponsored by Konami, PlatinumGames, Nintendo or Microsoft. Nintendo Switch is a trademark of Nintendo; Xbox 360 is a trademark of Microsoft. This site does not host or distribute game data or the original game executable: your game is read only inside your browser, is never uploaded, and its files are copied straight into the Mgrr-nx.zip saved on your computer. You need your own legally obtained copy of the game. The cover art is © Konami Digital Entertainment.',
    sourceCode: 'Source code',
    signature: 'Mgrr-nx v0.4 — by Spawnn-7 & Google Gemini',
    lead:
      'Builds the <strong>Nintendo Switch</strong> package of <strong>Metal Gear Rising: Revengeance</strong> from your own ' +
      '<strong>Xbox 360</strong> copy. Everything runs in <strong>this browser</strong>.',
    languageBar: 'Language',
    step1: '1. Choose your game',
    formatPackage: 'Package file',
    formatFolder: 'Folder',
    ownCopy:
      '<strong>Important:</strong> you need your own copy of the game. The installer reads the game from it to make the package; without it, it cannot be made. Every game file in the package comes from your copy: the installer does not supply any of its own.<br><strong>Supported version:</strong> ' + EDITION + ' (Xbox 360). Other versions are not supported.',
    formatHint:
      '<strong>Folder:</strong> the folder you extracted the game disc into: it holds <code>default.xex</code> and <code>media/</code> ' +
      '(<code>media/data000.cpk</code>, <code>media/data001.cpk</code>, <code>movie</code>, <code>movie_ui</code>, <code>sound</code>). ' +
      'Only have a disc image (<code>.iso</code>)? See below.',
    isoGuideTitle: 'How do I extract the ISO of my disc?',
    isoGuide:
      '<p>An Xbox 360 disc image is not an ordinary ISO: <strong>7-Zip and WinRAR cannot open it</strong>. Use ' +
      `<strong>extract-xiso</strong> (${XISO}). It is a command-line program with no window: double-clicking it only ` +
      'flashes a black window that closes at once.</p>' +
      '<ol>' +
      '<li>Download the Windows build from its Releases page (<code>extract-xiso-Win64_Release.zip</code>) and ' +
      '<strong>extract the zip first</strong> (right-click → <em>Extract All</em>). Do not run it from inside the zip.</li>' +
      '<li><strong>Easiest:</strong> drag your <code>.iso</code> file and drop it <strong>onto the icon</strong> of ' +
      '<code>extract-xiso.exe</code> (not into the window: Windows would copy the ISO into the folder). A black window ' +
      'works for a few minutes and makes a folder named after the ISO.</li>' +
      '<li><strong>Or with a command</strong> (PowerShell), to choose where it goes:<br>' +
      '<code>&amp; "C:\\path\\to\\extract-xiso.exe" -x "D:\\Games\\Metal Gear Rising.iso" -d "D:\\MGR_game"</code></li>' +
      '<li>Check the result: the folder holds <code>default.xex</code> and <code>media</code>. Choose that folder ' +
      'with the <strong>Folder</strong> button above.</li>' +
      '</ol>' +
      '<p>You need about 8 GB free. If Windows says "Windows protected your PC", choose <em>More info</em> → ' +
      '<em>Run anyway</em>. Use the image of your own disc.</p>',
    nothingChosen: 'Nothing chosen yet.',
    chosenGame: 'Game: {name} ({size})',
    chosenDlc: 'DLC: {name} ({size})',
    chosenNoDlc: '',
    step2: '2. Create the package',
    step2First: 'If you are installing the game for the first time, use:',
    create: 'Create Mgrr-nx.zip',
    step2Update:
      'If the game is already installed and you only want to update it (<code>Mgrr-nx.nro</code> and the shaders; your <code>mgr.toml</code> stays), use:',
    createUpdate: 'Create Mgrr-nx-update.zip',
    step3: '3. Copy it to the Switch',
    step3Extract:
      'Extract the downloaded zip into the root of the SD card: it makes <code>sdmc:/switch/Mgrr-nx/</code> (about 7.5 GB).',
    step3Start:
      'Start <strong>Mgrr-nx</strong> from the Homebrew Menu in title takeover mode (<strong>launch</strong> a game installed on the Switch ' +
      `<strong>while holding R</strong>) or create a <strong>39-bit forwarder</strong> with ${SPHAIRA} (from the second forwarder launch onward, <strong>4-Core Mode</strong> is enabled automatically). The album applet does not give the game enough memory.`,
    overclock:
      '<strong>For the best experience (Mgrr-nx v0.4):</strong> Playable at <strong>30 FPS on stock clocks</strong> (default <code>540p → 720p FSR</code>; occasional drops mainly in Sundowner QTE cutscenes). <strong>Overclocking is recommended</strong> for an even smoother experience, and <strong>60 FPS</strong> is possible with higher Horizon OC. Press <strong><code>L + R + +</code></strong> in-game for the Quick Menu (FPS cap, Handheld/Docked presets including Docked <code>720p Native</code>, Handheld-only Blade Boost) and <strong><code>L3 + R3</code></strong> for the live Perf HUD. Developed with Google Gemini — feedback/bugs: <a href="https://discord.com/users/479652043603181602" target="_blank" rel="noopener">Discord (ikhattab)</a> · <a href="https://www.instagram.com/spawnn_0/" target="_blank" rel="noopener">Instagram (spawnn_0)</a>.',
    step3First:
      'The first start compiles every shader for the console behind a progress screen (a few minutes, once); after that the game starts at once and never compiles while you play.',
    checking: 'Checking your game…',
    supported: 'Xbox 360 · supported',
    supportedWithDlc: 'Xbox 360 · supported',
    unsupported: 'This version of the game is not supported yet. Use Metal Gear Rising - Revengeance (USA, Europe).',
    notGame: 'Not the game',
    noGame: 'The game was not found: choose the folder with default.xex and media/.',
    otherTitle: '{name} is not Metal Gear Rising: Revengeance.',
    noStreaming: 'this browser window cannot stream downloads. Use a normal (not private) window.',
    downloadStarted: 'Download started ({size}). Keep this page open until it finishes.',
    finished: 'Finished in {seconds} s.',
    error: 'Error: {message}',
    cancelled: 'the download was cancelled',
    readingFiles: 'Reading your game',
    downloadingBuild: 'Downloading the Switch build',
    logBuild: 'Supported: Metal Gear Rising - Revengeance (USA, Europe) (En,Ja,Fr,De,Es,It,Pt), Xbox 360 (build {version})',
    logUpdate: 'Update package: Mgrr-nx.nro and the shaders',
    logDlc: 'DLC: {name}',
    readingShaders: "Reading the game's shaders from media/data000.cpk",
    deko3dShaders: "Making the deko3d renderer's shaders from the game's {count}",
    deko3dReady: 'deko3d shaders ready: they match the tested ones',
    packing: 'Writing the package',
    done: 'Done: extract the zip into the root of the SD card',
    notSupportedYet: 'this version of the game is not supported yet. Executable fingerprint: {hash}',
    buildMismatch: 'the downloaded Switch build is not the published one ({hash}); try again later',
    deko3dContainers: "the game's shaders were not all found ({found} of {wanted}); nothing was written",
    deko3dMismatch: 'the deko3d shaders do not match the tested ones ({hash}); nothing was written',
    noShaderArchive: 'media/data000.cpk is missing from your game folder',
    incompleteGame: 'Incomplete game: {count} of {expected} files. Only the update package can be made.',
    incompleteError: 'the game is incomplete ({count} of {expected} files): choose the whole game',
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

// The visitor's choice (saved in their browser), else the browser's language when it is one of ours, else English.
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

// Sizes as Windows Explorer shows them, so the page and the file's properties agree: units of 1024 bytes (which
// Windows calls KB, MB and GB) and three significant digits, truncated. 7,834,892,288 bytes is 7.29 GB, not 7.83.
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
  // The small epsilon keeps values such as 7.3 from becoming 7.29 through floating point.
  const shown = Math.floor(value * scale + 1e-9) / scale;
  const number = new Intl.NumberFormat(current, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${number.format(shown)} ${units[unit]}`;
}
