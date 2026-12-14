import { findGame, identifyGame, lzxStep, programPath } from './lib/installer.js';
import { checkGame } from './lib/game_check.js';
import { checkUpdate, extractUpdateFromFiles, updateFromPackage } from './lib/update.js';
import { inspectDlcFiles } from './lib/dlc.js';
import { formatSize, getLanguage, setLanguage, t } from './lib/i18n.js';

const chosenBox = document.getElementById('chosen');
const create = document.getElementById('create');
const update = document.getElementById('update');
const bar = document.getElementById('bar');
const logBox = document.getElementById('log');
const detected = document.getElementById('detected');
const status = document.getElementById('status');
const detail = document.getElementById('detail');
const fingerprint = document.getElementById('fingerprint');

const updateChosenBox = document.getElementById('update-chosen');
const updateDetected = document.getElementById('update-detected');
const updateStatus = document.getElementById('update-status');
const updateDetail = document.getElementById('update-detail');

const dlcChosenBox = document.getElementById('dlc-chosen');
const dlcDetected = document.getElementById('dlc-detected');
const dlcDetail = document.getElementById('dlc-detail');
const dlcClear = document.getElementById('dlc-clear');

const sourceLink = document.getElementById('sourceLink');
const manifest = fetch('./release/manifest.json').then((r) => r.json());

let sourceEntries = null;
let sourceIso = null;
let matchedBuild = null;
let completeGame = false;

let updateEntries = null;
let updateValid = false;
let autoUpdateValid = false;

let dlcEntries = [];
let dlcSummary = null;

let checkSeq = 0;
let updateSeq = 0;
let dlcSeq = 0;
let downloadFrame = null;
let busy = false;
let chosenView = null;
let detectedView = null;

if (location.hostname.endsWith('.github.io')) {
  sourceLink.href = `https://github.com/${location.hostname.split('.')[0]}/Mgrr-nx`;
} else {
  sourceLink.removeAttribute('href');
}

function log(text, error = false) {
  const line = document.createElement('div');
  line.textContent = text;
  if (error) line.className = 'error';
  logBox.appendChild(line);
  logBox.scrollTop = logBox.scrollHeight;
}

function renderChosen() {
  chosenBox.textContent = '';
  if (!chosenView) {
    chosenBox.textContent = t('nothingChosen');
    return;
  }
  if (chosenView.game) {
    const name = chosenView.game.name || chosenView.label || 'default.xex';
    const div = document.createElement('div');
    div.textContent = t('chosenGame', { name, size: formatSize(chosenView.game.size) });
    chosenBox.appendChild(div);
  }
}

function showDetected(state, statusText, detailText = '', hash = '') {
  detected.hidden = false;
  detected.className = `detected ${state}`;
  status.textContent = statusText;
  detail.textContent = detailText;
  detail.hidden = !detailText;
  fingerprint.textContent = hash;
  fingerprint.hidden = !hash;
}

function renderDetected() {
  const v = detectedView;
  if (!v) {
    detected.hidden = true;
    return;
  }
  switch (v.kind) {
    case 'checking':
      showDetected('', t('checking'));
      break;
    case 'supported':
      showDetected('good', 'Metal Gear Rising: Revengeance', t('supported'));
      break;
    case 'incomplete':
      showDetected('bad', 'Metal Gear Rising: Revengeance', t('incompleteGame', { detail: v.detail }));
      break;
    case 'unsupported':
      showDetected('bad', 'Metal Gear Rising: Revengeance', t('unsupported'), v.hash);
      break;
    case 'notGame':
      showDetected('bad', t('notGame'), v.other ? t('otherTitle', { name: v.other }) : t(v.code || 'noGame'));
      break;
    case 'error':
      showDetected('bad', t('notGame'), v.message);
      break;
  }
}

function renderUpdateState(state, statusText, detailText = '', chosenLabel = '') {
  updateChosenBox.textContent = chosenLabel || t('updateNothing');
  if (!state) {
    updateDetected.hidden = true;
    return;
  }
  updateDetected.hidden = false;
  updateDetected.className = `detected ${state}`;
  updateStatus.textContent = statusText;
  updateDetail.textContent = detailText;
  updateDetail.hidden = !detailText;
}

function renderDlcState() {
  dlcClear.hidden = !dlcEntries.length;
  if (!dlcEntries.length) {
    dlcChosenBox.textContent = t('dlcNothing');
    dlcDetected.hidden = true;
    return;
  }
  if (!dlcSummary) {
    dlcChosenBox.textContent = t('checking');
    dlcDetected.hidden = true;
    return;
  }
  const { valid, invalid } = dlcSummary;
  const totalSize = valid.reduce((sum, d) => sum + d.size, 0);
  const names = valid.map((d) => d.displayName).join(', ');
  dlcChosenBox.textContent = valid.length
    ? t('dlcReady', { count: valid.length, size: formatSize(totalSize), names })
    : t('dlcNothing');

  if (invalid.length) {
    dlcDetected.hidden = false;
    dlcDetected.className = 'detected bad';
    dlcDetail.textContent = t('dlcSkipped', { count: invalid.length, names: invalid.map((i) => i.name).join(', ') });
  } else if (valid.length) {
    dlcDetected.hidden = false;
    dlcDetected.className = 'detected good';
    dlcDetail.textContent = `${valid.length} valid Xbox 360 DLC(s)`;
  } else {
    dlcDetected.hidden = true;
  }
}

function setButtons() {
  const hasGame = Boolean(matchedBuild) && (Boolean(sourceEntries) || Boolean(sourceIso));
  const hasTu4 = updateValid || autoUpdateValid;
  create.disabled = busy || !hasGame || !completeGame || !hasTu4;
  update.disabled = busy || !hasGame || !hasTu4;
}

function applyLanguage(code) {
  setLanguage(code);
  document.documentElement.lang = getLanguage();
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll('[data-i18n-html]')) {
    el.innerHTML = t(el.dataset.i18nHtml);
  }
  renderChosen();
  renderDetected();
  renderDlcState();
  if (!updateEntries && !autoUpdateValid) {
    renderUpdateState('', '', '');
  }
}

applyLanguage('en');

let lzxModule = null;
async function decompressLzx(compressed, bits, size) {
  lzxModule ??= import('./wasm/lzx.mjs').then(({ default: create }) => create({ print: () => {}, printErr: () => {} }));
  return lzxStep(await lzxModule)(compressed, bits, size);
}

function wrapFile(file) {
  return {
    name: file.name,
    size: file.size,
    read: async (offset, length) => new Uint8Array(await file.slice(offset, offset + length).arrayBuffer()),
  };
}

function asFiles(entries) {
  return entries.map(({ path, file }) => ({
    path,
    size: file.size,
    read: async (offset, length) => new Uint8Array(await file.slice(offset, offset + length).arrayBuffer()),
  }));
}

async function chooseGame(entries, isoFile = null, label = '') {
  const id = ++checkSeq;
  sourceEntries = null;
  sourceIso = null;
  matchedBuild = null;
  completeGame = false;
  autoUpdateValid = false;
  setButtons();
  chosenView = null;
  renderChosen();
  detectedView = { kind: 'checking' };
  renderDetected();
  try {
    const found = await findGame(entries ? asFiles(entries) : [], isoFile ? wrapFile(isoFile) : null);
    if (id !== checkSeq) return;
    chosenView = { game: found.game, label };
    renderChosen();
    if (!found.game) {
      detectedView = { kind: 'notGame', other: found.others[0] };
    } else {
      const m = await manifest;
      const game = await identifyGame(found.game.files, m, decompressLzx);
      if (id !== checkSeq) return;
      if (game.build) {
        sourceEntries = entries;
        sourceIso = isoFile;
        matchedBuild = game.build;
        const problem = checkGame(game.build, found.game.files);
        completeGame = !problem;
        detectedView = completeGame
          ? { kind: 'supported' }
          : { kind: 'incomplete', detail: problem };

        if (!updateEntries && found.embeddedUpdate?.length) {
          const tuProblem = await checkUpdate(game.build, found.embeddedUpdate, game.build.update?.title);
          if (!tuProblem) {
            autoUpdateValid = true;
            renderUpdateState('good', t('updateAutoValid', { count: found.embeddedUpdate.length }), '', label || 'game_root');
          }
        }
        const url = new URL(programPath(game.build), location.href).href;
        helper.then((controller) => controller.postMessage({ type: 'keep-program', url }), () => {});
      } else {
        detectedView = { kind: 'unsupported', hash: game.xexHash };
      }
    }
  } catch (error) {
    if (id !== checkSeq) return;
    detectedView = error.code ? { kind: 'notGame', code: error.code } : { kind: 'error', message: error.message };
  }
  setButtons();
  renderDetected();
}

async function chooseUpdate(entries, label = '') {
  const id = ++updateSeq;
  updateEntries = null;
  updateValid = false;
  setButtons();
  renderUpdateState('checking', t('updateChecking'), '', label);
  try {
    const m = await manifest;
    const build = matchedBuild || m.builds[0];
    const wrapped = asFiles(entries);
    let files = [];
    if (wrapped.length === 1) {
      const pkg = await updateFromPackage(wrapped[0].read, wrapped[0].size);
      files = pkg ? pkg.files : extractUpdateFromFiles(wrapped);
    } else {
      files = extractUpdateFromFiles(wrapped);
    }
    if (id !== updateSeq) return;
    const problem = await checkUpdate(build, files, build.update?.title);
    if (id !== updateSeq) return;
    if (problem) {
      renderUpdateState('bad', t('updateInvalid'), problem, label);
    } else {
      updateEntries = entries;
      updateValid = true;
      renderUpdateState('good', t('updateValid', { count: files.length }), build.update?.title || '', label);
    }
  } catch (error) {
    if (id !== updateSeq) return;
    renderUpdateState('bad', t('updateInvalid'), error.message, label);
  }
  setButtons();
}

async function chooseDlc(entries) {
  const id = ++dlcSeq;
  dlcEntries = entries;
  dlcSummary = null;
  renderDlcState();
  if (!entries.length) return;
  const summary = await inspectDlcFiles(asFiles(entries));
  if (id !== dlcSeq) return;
  dlcEntries = entries.filter((e) => summary.valid.some((v) => v.name === e.path.split('/').pop()));
  dlcSummary = summary;
  renderDlcState();
}

document.getElementById('iso').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (file) await chooseGame(null, file, file.name);
});

document.getElementById('folder').addEventListener('change', async (event) => {
  const list = [...event.target.files];
  event.target.value = '';
  if (!list.length) return;
  const top = list[0].webkitRelativePath.split('/')[0] + '/';
  await chooseGame(list.map((file) => ({
    path: file.webkitRelativePath.startsWith(top) ? file.webkitRelativePath.slice(top.length) : file.webkitRelativePath,
    file,
  })), null, top.slice(0, -1));
});

document.getElementById('update-file').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (file) await chooseUpdate([{ path: file.name, file }], file.name);
});

document.getElementById('update-folder').addEventListener('change', async (event) => {
  const list = [...event.target.files];
  event.target.value = '';
  if (!list.length) return;
  const top = list[0].webkitRelativePath.split('/')[0] + '/';
  await chooseUpdate(list.map((file) => ({
    path: file.webkitRelativePath.startsWith(top) ? file.webkitRelativePath.slice(top.length) : file.webkitRelativePath,
    file,
  })), top.slice(0, -1));
});

document.getElementById('dlc').addEventListener('change', async (event) => {
  const list = [...event.target.files];
  event.target.value = '';
  if (list.length) await chooseDlc(list.map((file) => ({ path: file.name, file })));
});

document.getElementById('dlc-folder').addEventListener('change', async (event) => {
  const list = [...event.target.files];
  event.target.value = '';
  if (list.length) await chooseDlc(list.map((file) => ({ path: file.name, file })));
});

dlcClear.addEventListener('click', () => {
  dlcEntries = [];
  dlcSummary = null;
  renderDlcState();
});

async function downloadHelper() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('noStreaming');
  }
  await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  const registration = await navigator.serviceWorker.ready;
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!chosenView && !reloading) {
        reloading = true;
        location.reload();
      }
    });
  }
  if (!navigator.serviceWorker.controller) {
    const claimed = new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    registration.active.postMessage({ type: 'claim' });
    await claimed;
  }
  navigator.serviceWorker.controller.postMessage({ type: 'keep-page' });
  return navigator.serviceWorker.controller;
}
let reloading = false;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'version' && event.ports[0]) {
      event.ports[0].postMessage('current');
    }
  });
  navigator.serviceWorker.startMessages();
}
const helper = downloadHelper();
helper.catch(() => {});

async function makePackage(onlyUpdate) {
  if ((!sourceEntries && !sourceIso) || busy) return;
  let controller;
  try {
    controller = await helper;
  } catch (error) {
    log(t('error', { message: error.message === 'noStreaming' ? t('noStreaming') : error.message }), true);
    return;
  }
  const filename = onlyUpdate ? 'Mgrr-nx-update.zip' : 'Mgrr-nx.zip';
  busy = true;
  setButtons();
  bar.hidden = false;
  bar.value = 0;
  logBox.textContent = '';
  const started = Date.now();
  const channel = new MessageChannel();
  const keepAlive = setInterval(() => controller.postMessage({ type: 'ping' }), 10000);
  const worker = new Worker('./worker.js', { type: 'module' });
  const finish = () => {
    clearInterval(keepAlive);
    worker.terminate();
    busy = false;
    setButtons();
  };
  worker.onmessage = async ({ data }) => {
    if (data.type === 'log') {
      log(data.text);
    } else if (data.type === 'progress') {
      bar.value = data.fraction;
    } else if (data.type === 'size') {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const ack = new MessageChannel();
      const registered = new Promise((resolve) => (ack.port1.onmessage = resolve));
      controller.postMessage({ type: 'download', id, filename, size: data.size }, [channel.port2, ack.port2]);
      await registered;
      downloadFrame?.remove();
      downloadFrame = document.createElement('iframe');
      downloadFrame.hidden = true;
      downloadFrame.src = `./download/${id}/${filename}`;
      document.body.appendChild(downloadFrame);
      log(t('downloadStarted', { size: formatSize(data.size) }));
    } else if (data.type === 'done') {
      bar.value = 1;
      log(t('finished', { seconds: Math.round((Date.now() - started) / 1000) }));
      finish();
    } else if (data.type === 'error') {
      log(t('error', { message: data.message }), true);
      finish();
    }
  };
  worker.onerror = (event) => {
    log(t('error', { message: event.message }), true);
    finish();
  };
  worker.postMessage({
    entries: sourceEntries,
    isoFile: sourceIso,
    updateEntries,
    dlcEntries,
    lang: getLanguage(),
    update: onlyUpdate,
    port: channel.port1,
  }, [channel.port1]);
}

create.addEventListener('click', () => makePackage(false));
update.addEventListener('click', () => makePackage(true));
