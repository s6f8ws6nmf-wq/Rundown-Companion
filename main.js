// Rundown Companion – Mac app (Electron 32: runs on macOS 11 Big Sur) and Windows app (Windows 10/11, x64).
// One window = one scenario file (.rundown, JSON). Projects live in iCloud Drive › Rundown Companion.
'use strict';
const I18N_DICT = require('./web/i18n-dict.js');
const { app, BrowserWindow, ipcMain, dialog, Menu, shell, clipboard, net, nativeTheme, session, safeStorage, screen, nativeImage, powerMonitor } = require('electron');
// popis prehliadača bez „RundownCompanion/…“ a „Electron/…“ (WhatsApp inak hlási starý Chrome)
app.userAgentFallback = app.userAgentFallback.replace(/ (?!AppleWebKit\/|Chrome\/|Safari\/)[\w.-]+\/[\w.]+/g, '');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const RD = require('./web/model.js');
const RDPlan = require('./web/plan.js');
const cloudph = require('./cloudph.js');

app.commandLine.appendSwitch('use-mock-keychain');   // ad-hoc signed app: never touch the keychain
// Intel Macy (12" MacBook): kreslenie na grafickej karte, inak sa obraz pri scrollovaní seká
if (process.platform === 'darwin' && process.arch === 'x64') for (const s of ['ignore-gpu-blocklist', 'enable-gpu-rasterization', 'enable-zero-copy']) app.commandLine.appendSwitch(s);
const PKG = require('./package.json');
if (process.platform === 'win32') app.setAppUserModelId('sk.creativision.rundown');
// diagnostics log (Nastavenia › Pomoc › Uložiť diagnostiku na plochu): app events, sync, moves and every error of the IPC calls
const log = require('./logger.js').createLogger(app.getPath('logs'));
{
  const handle = ipcMain.handle.bind(ipcMain);
  ipcMain.handle = (ch, fn) => handle(ch, async (...a) => { try { return await fn(...a); } catch (err) { log.error('ipc', `${ch.replace(/^rd:/, '')}: ${err && err.message}`); throw err; } });
}
process.on('uncaughtException', (err) => { log.error('crash', (err && err.stack) || String(err)); });
process.on('unhandledRejection', (err) => { log.warn('promise', (err && err.message) || String(err)); });
const GH_REPO = 'https://api.github.com/repos/s6f8ws6nmf-wq/Rundown-Companion';
const UPDATE_URL = GH_REPO + '/contents/version.json?ref=main';
const RELEASE_API = GH_REPO + '/releases/latest';
// the repository is private: read-only token (Contents: Read) for updates – version.json, releases, downloads
const GH_TOKEN = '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';
// the repository is public → first WITHOUT a token (an expired token makes GitHub answer 401 even for public repos); the token only as a fallback (private repo, rate limit)
const ghHead = (accept, auth) => Object.assign(auth === false ? {} : { Authorization: 'Bearer ' + GH_TOKEN }, { Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Rundown-Companion' });
async function ghFetch(url, accept) {
  try { const r = await net.fetch(url, { cache: 'no-store', headers: ghHead(accept, false) }); if (r.ok) return r; } catch (_) {}
  return net.fetch(url, { cache: 'no-store', headers: ghHead(accept, true) });
}
// posledný tag vydania z verejnej stránky github.com (presmerovanie /releases/latest → /releases/tag/<tag>) – bez API, bez limitu a bez tokenu
function publicLatestTag() {
  return new Promise((resolve) => {
    const req = net.request({ url: 'https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest', redirect: 'manual' });
    req.setHeader('User-Agent', 'Rundown-Companion');
    req.on('redirect', (_c, _m, url) => { resolve((/\/releases\/tag\/([^/?#]+)/.exec(url) || [])[1] || ''); try { req.abort(); } catch (_) {} });
    req.on('response', () => resolve(''));
    req.on('error', () => resolve(''));
    req.end();
  });
}
// asset of the latest release → short-lived signed download URL (no token needed, works in the browser too)
async function ghAssetUrl(name) {
  const rr = await ghFetch(RELEASE_API + '?t=' + Date.now());
  if (!rr.ok) throw new Error('GitHub HTTP ' + rr.status);
  const stem = name.replace(/\.(dmg|exe)$/i, ''), ext = (/\.(dmg|exe)$/i.exec(name) || [''])[0];   // inštalátory majú v názve verziu a build
  const as = (await rr.json()).assets || [], a = as.find((x) => x.name === name) || (ext && as.find((x) => x.name.startsWith(stem + '-') && x.name.endsWith(ext))); if (!a) throw new Error('súbor ' + name + ' vo vydaní chýba');
  return ghSigned(a.url);
}
// net.fetch with redirect:'manual' throws „Redirect was cancelled“ in Electron → net.request + its 'redirect' event (as in TC Logger)
function ghSigned(assetApiUrl) { return ghSigned1(assetApiUrl, false).catch(() => ghSigned1(assetApiUrl, true)); }
function ghSigned1(assetApiUrl, auth) {
  return new Promise((resolve, reject) => {
    const req = net.request({ url: assetApiUrl, redirect: 'manual' });
    for (const [k, v] of Object.entries(ghHead('application/octet-stream', auth))) req.setHeader(k, v);
    req.on('redirect', (_code, _method, url) => { resolve(url); try { req.abort(); } catch (_) {} });
    req.on('response', (res) => reject(new Error('GitHub HTTP ' + res.statusCode)));
    req.on('error', reject);
    req.end();
  });
}

// ---------- folders ----------
const WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
// iCloud Drive: Mac ~/Library/Mobile Documents/…, Windows „iCloud pre Windows“ %USERPROFILE%\iCloudDrive (staršie „iCloud Drive“)
const ICLOUD = WIN ? ([path.join(os.homedir(), 'iCloudDrive'), path.join(os.homedir(), 'iCloud Drive')].find((d) => fs.existsSync(d)) || path.join(os.homedir(), 'iCloudDrive'))
  : path.join(os.homedir(), 'Library', 'Mobile Documents', 'com~apple~CloudDocs');
const setRep = (w, f) => { if (MAC) try { w.setRepresentedFilename(f); } catch (_) {} };
const { pathToFileURL, fileURLToPath } = require('url');
// projects folder: chosen in Nastavenia (any folder a cloud app syncs – Nextcloud, OneDrive, Dropbox, Google Drive…),
// otherwise iCloud Drive › Rundown Companion, otherwise Documents › Rundown Companion
const ROOT_NAME = 'RUNDOWN APPS';   // koreň: 00 SYSTEM · 01 LIBRARY · 02 LOCATIONS · 03 CREW · 04 STARS (aj Rundown Companion aj TC Logger)
const defaultDir = () => fs.existsSync(ICLOUD) ? path.join(ICLOUD, ROOT_NAME) : path.join(app.getPath('documents'), ROOT_NAME);
const customDir = () => (prefs.projectsDir && fs.existsSync(prefs.projectsDir) ? prefs.projectsDir : '');
// preferred storage (Nastavenia › Súbory a cloud): 'icloud' = iCloud Drive only (no Nextcloud sync),
// 'nextcloud' = a local folder outside iCloud that the app keeps in sync with Nextcloud, '' = as before
const storage = () => (prefs.web && prefs.web.storage) || '';
const ncLocal = () => (customDir() && !customDir().startsWith(ICLOUD) ? customDir() : path.join(os.homedir(), ROOT_NAME));
function projDirKind() { const d = projectsDir(); return storage() === 'ncapp' ? 'ncapp' : storage() === 'nextcloud' ? 'nextcloud' : customDir() && d === customDir() ? 'custom' : d.startsWith(ICLOUD) ? 'icloud' : 'documents'; }
// nová štruktúra priečinkov (existujúce súbory sa NEPRESÚVAJÚ – staré rozloženie sa naďalej číta)
const L_SYS = '00 SYSTEM', L_LIB = '01 LIBRARY', L_LOC = '02 LOCATIONS', L_CREW = '03 CREW', L_STARS = '04 STARS';
let skeletonFor = '';
function projectsDir() {
  const st = storage();
  const nca = st === 'ncapp' && prefs.web && prefs.web.ncAppDir && fs.existsSync(path.dirname(prefs.web.ncAppDir)) ? prefs.web.ncAppDir : '';
  const base = process.env.RDC_DIR || (st === 'icloud' && fs.existsSync(ICLOUD) ? path.join(ICLOUD, ROOT_NAME) : nca || (st === 'nextcloud' || st === 'ncapp' ? ncLocal() : customDir() || defaultDir()));
  try { fs.mkdirSync(base, { recursive: true }); } catch (_) {}
  if (skeletonFor !== base) { skeletonFor = base; for (const n of [L_SYS, L_LIB, L_LOC, L_CREW, L_STARS]) { try { fs.mkdirSync(path.join(base, n), { recursive: true }); } catch (_) {} } }
  return base;
}
const inICloud = (f) => !!f && f.startsWith(ICLOUD);

// ---------- prefs (API keys encrypted with a local key, not the keychain) ----------
const prefsFile = () => path.join(app.getPath('userData'), 'prefs.json');
let prefs = {};
try { prefs = JSON.parse(fs.readFileSync(prefsFile(), 'utf8')) || {}; } catch (_) {}
// library names once in NFC and without duplicates that differed only in how „Ž“ was written (one library showed twice, the empty copy could not be deleted)
try { if (prefs.web && Array.isArray(prefs.web.libs)) { const seen = new Set(); prefs.web.libs = prefs.web.libs.map((x) => String(x).normalize('NFC')).filter((x) => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); } } catch (_) {}
const savePrefs = () => { try { fs.mkdirSync(path.dirname(prefsFile()), { recursive: true }); fs.writeFileSync(prefsFile(), JSON.stringify(prefs, null, 1)); } catch (_) {} };
let localKey = null;
function key() {
  if (localKey) return localKey;
  const f = path.join(app.getPath('userData'), 'rd.key');
  try { localKey = Buffer.from(fs.readFileSync(f, 'utf8').trim(), 'base64'); } catch (_) {}
  if (!localKey || localKey.length !== 32) { localKey = crypto.randomBytes(32); try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, localKey.toString('base64'), { mode: 0o600 }); } catch (_) {} }
  return localKey;
}
const enc = (s) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv); const ct = Buffer.concat([c.update(s, 'utf8'), c.final()]); return 'k:' + Buffer.concat([iv, ct, c.getAuthTag()]).toString('base64'); };
const dec = (v) => { try { const b = Buffer.from(v.slice(2), 'base64'); const d = crypto.createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12)); d.setAuthTag(b.subarray(b.length - 16)); return Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString('utf8'); } catch (_) { return ''; } };

// ---------- windows ----------
const wins = new Map();          // webContents.id → { win, file, lastWrite, watching }
function addRecent(f) { prefs.recent = [f].concat((prefs.recent || []).filter((x) => x !== f)).slice(0, 12); prefs.last = f; savePrefs(); buildMenu(); }

// veľkosť a poloha okna sa pamätá (prefs.winBounds) – pri ďalšom otvorení rovnaká ako pri poslednom zatvorení
function winPlace() {
  const d = { width: 1180, height: 820 }, w = prefs.winBounds;
  if (!w || !(w.width > 0) || !(w.height > 0)) return d;
  try {
    const wa = screen.getDisplayMatching({ x: w.x | 0, y: w.y | 0, width: w.width, height: w.height }).workArea;
    const width = Math.max(520, Math.min(w.width, wa.width)), height = Math.max(420, Math.min(w.height, wa.height));
    let x = w.x, y = w.y;
    const seen = typeof x === 'number' && typeof y === 'number' && x < wa.x + wa.width - 80 && x + width > wa.x + 80 && y >= wa.y - 10 && y < wa.y + wa.height - 60;
    if (!seen) return { width, height, max: !!w.max };                                     // monitor, na ktorom okno bolo, už nie je → stred
    for (const o of BrowserWindow.getAllWindows()) { const r = o.getBounds(); if (Math.abs(r.x - x) < 8 && Math.abs(r.y - y) < 8) { x += 24; y += 24; } }   // ďalšie okno trochu posunúť
    x = Math.min(x, wa.x + wa.width - width); y = Math.min(y, wa.y + wa.height - height);
    return { x: Math.max(wa.x, x), y: Math.max(wa.y, y), width, height, max: !!w.max };
  } catch (_) { return { width: Math.max(520, w.width), height: Math.max(420, w.height), max: !!w.max }; }
}
function keepPlace(win) {
  let t = null;
  const put = () => {
    clearTimeout(t); t = null;
    try {
      if (win.isDestroyed() || win.isMinimized() || win.isFullScreen()) return;
      const r = win.getNormalBounds(), max = win.isMaximized();
      const o = prefs.winBounds || {};
      if (o.x === r.x && o.y === r.y && o.width === r.width && o.height === r.height && !!o.max === max) return;
      prefs.winBounds = { x: r.x, y: r.y, width: r.width, height: r.height, max }; savePrefs();
    } catch (_) {}
  };
  const soon = () => { clearTimeout(t); t = setTimeout(put, 600); };
  for (const ev of ['resize', 'move', 'maximize', 'unmaximize']) win.on(ev, soon);
  win.on('close', put);
}

function createWindow(file, opts) {
  opts = opts || {};
  const pl = winPlace();
  const win = new BrowserWindow({
    width: pl.width, height: pl.height, ...(pl.x != null ? { x: pl.x, y: pl.y } : {}), minWidth: 520, minHeight: 420, title: 'Rundown Companion', backgroundColor: nativeTheme.shouldUseDarkColors ? '#0b0d12' : '#f5f6f8',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: true },
  });
  if (pl.max) win.maximize();
  keepPlace(win);
  const st = { win, file: file || null, lastWrite: 0, isNew: !!opts.isNew, browse: !!opts.browse };
  wins.set(win.webContents.id, st);
  win.webContents.session.setSpellCheckerLanguages(['sk', 'en-US']);
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('context-menu', (e, p) => {
    const items = [];
    for (const s of (p.dictionarySuggestions || []).slice(0, 5)) items.push({ label: s, click: () => win.webContents.replaceMisspelling(s) });
    if (items.length) items.push({ type: 'separator' });
    items.push({ role: 'cut', label: 'Vystrihnúť' }, { role: 'copy', label: 'Kopírovať' }, { role: 'paste', label: 'Vložiť' });
    Menu.buildFromTemplate(items).popup();
  });
  const wcId = win.webContents.id;
  // okno spadlo (napr. nedostatok pamäte): zapísať dôvod do denníka a načítať ho znova – dokument je uložený priebežne
  let crashes = 0;
  win.webContents.on('render-process-gone', (e, d) => {
    if (d.reason === 'clean-exit') return;
    log.error('okno', `pád okna: ${d.reason} (kód ${d.exitCode})`);
    if (crashes++ < 3 && !win.isDestroyed()) setTimeout(() => { if (!win.isDestroyed()) win.webContents.reload(); }, 500);
  });
  win.on('unresponsive', () => log.warn('okno', 'okno neodpovedá'));
  win.on('closed', () => { unwatch(st); wins.delete(wcId); });
  if (file) { watch(st); setRep(win, file); }
  return win;
}
function watch(st) {
  if (!st.file || st.watching === st.file) return;
  unwatch(st);
  st.watching = st.file;
  st.listener = (cur) => {
    if (!st.win || st.win.isDestroyed() || st.win.webContents.isDestroyed()) { unwatch(st); return; }
    if (!cur.mtimeMs || Math.abs(cur.mtimeMs - st.lastWrite) < 1500) return;      // our own write
    try { const text = fs.readFileSync(st.watching, 'utf8'); JSON.parse(text); st.win.webContents.send('rd:event', 'external', text); } catch (_) {}
  };
  fs.watchFile(st.watching, { interval: 2000 }, st.listener);
}
function unwatch(st) {
  if (st.watching && st.listener) fs.unwatchFile(st.watching, st.listener);
  st.watching = null; st.listener = null;
}
const stOf = (e) => wins.get(e.sender.id);

// the backup of the previous content: not next to the file (Finder was full of .bak copies), but in the hidden 00 SYSTEM/.zalohy/<same path>.bak;
// files in hidden folders (.verzie…) get none, files outside the projects folder keep it beside them
const BAKD = '.zalohy';
function bakPath(file) {
  try {
    const r = path.relative(projectsDir(), path.resolve(file));
    if (!r || r.startsWith('..') || path.isAbsolute(r)) return file + '.bak';
    if (r.split(path.sep).some((x) => x.startsWith('.'))) return '';
    return path.join(projectsDir(), L_SYS, BAKD, r + '.bak');
  } catch (_) { return file + '.bak'; }
}
function writeAtomic(file, data) {
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, data);
  try { if (fs.existsSync(file)) { const b = bakPath(file); if (b) { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(file, b, fs.constants.COPYFILE_FICLONE); } } } catch (_) {}
  fs.renameSync(tmp, file);
}
function uniqueFile(dir, base, ext) {
  let f = path.join(dir, base + ext), n = 2;
  while (fs.existsSync(f)) f = path.join(dir, `${base} ${n++}${ext}`);
  return f;
}

// ---------- IPC (the editor's Host bridge) ----------
ipcMain.handle('rd:load', (e) => {
  const st = stOf(e);
  if (!st || !st.file) { if (!st || !st.isNew) return null; const b = st.browse; st.browse = false; return { text: '', isNew: true, browse: b }; }
  return { text: fs.readFileSync(st.file, 'utf8'), name: path.basename(st.file), path: st.file };
});
// versions of a document: <projects>/00 SYSTEM/.verzie/<id>/<RRRRMMDD_HHMMSS>.rundown – the state BEFORE every save that changed something
// (not more often than once per VERS_GAP), the newest VERS_MAX are kept. A hidden folder: not in the libraries, the archive, the search or the sync.
const VERS = '.verzie', VERS_MAX = 100, DAY = 24 * 3600 * 1000;
const VERS_GAP = process.env.RDC_VERS_GAP ? Number(process.env.RDC_VERS_GAP) : 20 * 1000;   // RDC_VERS_GAP: tests
const versionDir = (id) => path.join(projectsDir(), L_SYS, VERS, safeName(id) || 'x');
const vstamp = (t) => { const d = new Date(t), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; };
const vtime = (n) => { const m = /^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/.exec(n); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : 0; };
// treba už novú verziu? (bez čítania celého súboru); veľký scenár s fotkami najviac raz za 2 minúty
const versGap = (n) => (process.env.RDC_VERS_GAP || n < 2e6 ? VERS_GAP : 120 * 1000);
function versionDue(text, saved) {
  try {
    const h = text.slice(0, 800), dd = h.indexOf('"days"'), q = /"id"\s*:\s*"([^"]+)"/.exec(h); if (!q || (dd >= 0 && q.index > dd)) return true;
    const l = fs.readdirSync(versionDir(q[1])).filter((n) => /\.rundown$/.test(n)).sort().pop(); return !l || saved - vtime(l) >= versGap(text.length);
  } catch (_) { return true; }
}
function keepVersion(prev, prevSaved, force) {
  try {
    const pj = JSON.parse(prev), id = pj.id; if (!id) return;
    const who = pj.by && pj.by.n ? String(pj.by.n).replace(/[\/\\:*?"<>|~.]/g, '').trim().slice(0, 40) : '';
    const dir = versionDir(id), now = Date.now(); if (!(prevSaved > 1e12)) prevSaved = now;
    let list = []; try { list = fs.readdirSync(dir).filter((n) => /\.rundown$/.test(n)).sort(); } catch (_) {}
    const lastN = list[list.length - 1];
    if (!force && lastN && prevSaved - vtime(lastN) < versGap(prev.length)) return;
    if (lastN && fs.readFileSync(path.join(dir, lastN), 'utf8') === prev) return;
    fs.mkdirSync(dir, { recursive: true });
    const name = vstamp(prevSaved) + (who ? '~' + who : '') + '.rundown'; writeAtomic(path.join(dir, name), prev); if (!list.includes(name)) list.push(name); list.sort();
    for (const n of list.slice(0, Math.max(0, list.length - VERS_MAX))) { try { fs.unlinkSync(path.join(dir, n)); } catch (_) {} }
  } catch (e) { if (force) throw e; }
}
// záloha pred aktualizáciou scenára (Import › Aktualizovať, AI podľa komentárov) – vždy, bez ohľadu na VERS_GAP
ipcMain.handle('rd:keepVersion', (e, { text }) => { keepVersion(String(text || ''), Date.now(), true); return true; });
// Duplikovať: presná kópia súborov (bez normalize – nič sa nezahodí) s novým id; prepojenia medzi kopírovanými dokumentmi idú na kópie, ostatné sa zrušia
ipcMain.handle('rd:docCopy', (e, { paths, show }) => {      // show = vložiť do inej knižnice (⌘V)
  const src = (paths || []).map((f) => { const t = path.resolve(String(f || '')); if (!inProjects(t) || !/\.rundown$/i.test(t) || !fs.existsSync(t)) throw new Error('Dokument sa nenašiel.'); return { f: t, p: JSON.parse(fs.readFileSync(t, 'utf8')) }; });
  const ids = new Map(src.map((x) => [x.p.id, RD.rid('p')])), now = Date.now(), out = [], used = new Map();
  const titles = (lib) => { if (!used.has(lib)) used.set(lib, rundownFiles(libDirOf(lib), 0).filter((f) => !isArchived(f)).map((f) => { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); return (j.kind || 'scen') + '|' + String(j.title || '').toLowerCase(); } catch (_) { return ''; } })); return used.get(lib); };
  const names = new Map();      // prepojené dokumenty majú rovnaký názov, aj po skopírovaní
  for (const { f, p } of src) {
    const lib = show ? safeName(show) : libNameOf(f), moved = lib !== libNameOf(f), base = String(p.title || 'Bez názvu').replace(/ \(kópia(?: \d+)?\)$/, ''), T = titles(lib), kind = p.kind || 'scen';
    const grp = p.link && ids.has(p.link.id) ? p.link.id : p.id; let title = names.get(grp) || '';
    const free = (t) => !src.filter((x) => x.p.id === grp || (x.p.link && x.p.link.id === grp)).some((x) => T.includes((x.p.kind || 'scen') + '|' + t.toLowerCase()));
    if (moved) p.show = String(show);
    if (!title && moved && free(base)) { title = base; names.set(grp, title); }
    if (!title) { title = base + ' (kópia)'; const kinds = src.filter((x) => x.p.id === grp || (x.p.link && x.p.link.id === grp)).map((x) => x.p.kind || 'scen'); for (let n = 2; kinds.some((k) => T.includes(k + '|' + title.toLowerCase())); n++) title = `${base} (kópia ${n})`; names.set(grp, title); }
    T.push(kind + '|' + title.toLowerCase());
    Object.assign(p, { id: ids.get(p.id), title, m: now, created: new Date(now).toISOString() });
    if (p.link) { if (ids.has(p.link.id)) p.link = { id: ids.get(p.link.id), title }; else delete p.link; }
    if (p.dispo && p.dispo.online) delete p.dispo.online;      // kópia nesmie prepisovať zverejnené dispozície originálu
    const tag = kind === 'pres' ? ' – prezentácia' : kind === 'dispo' ? ' – dispozícia' : '';
    const to = path.join(uniqueDir(path.join(runDir(lib), safeName(title + tag) || 'Kópia')), RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '.rundown');
    fs.mkdirSync(path.dirname(to), { recursive: true }); writeAtomic(to, JSON.stringify(p, null, 1)); out.push({ path: to, title }); log.info('kopia', path.relative(projectsDir(), to));
  }
  linkIdx.clear(); buildMenu(); backupSoon(); return out;
});
ipcMain.handle('rd:versions', (e, { id }) => {
  // 04 System/.verzie (new) + .verzie in the root (before 1.4.27 – left where it is)
  const list = [];
  for (const dir of [versionDir(id), path.join(projectsDir(), SYSD, VERS, safeName(id) || 'x'), path.join(projectsDir(), VERS, safeName(id) || 'x')]) { try { for (const n of fs.readdirSync(dir)) if (/\.rundown$/.test(n) && !list.some((x) => x.n === n)) list.push({ n, dir }); } catch (_) {} }
  return list.map(({ n, dir }) => { const f = path.join(dir, n); const mm = /~(.+)\.rundown$/.exec(n); return { path: f, at: vtime(n) || fs.statSync(f).mtimeMs, size: fs.statSync(f).size, by: mm ? mm[1] : '' }; }).sort((a, b) => b.at - a.at);
});
// kto má práve čo otvorené: každý zapisuje svoj súbor <00 SYSTEM>/presence/<meno>.json (synchronizuje sa ako ostatné), tu sa čítajú všetky
ipcMain.handle('rd:presenceList', () => {
  const dir = path.join(projectsDir(), L_SYS, 'presence'), out = [];
  try { for (const n of fs.readdirSync(dir)) if (/\.json$/.test(n)) { try { const j = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); if (j && j.n) out.push(j); } catch (_) {} } } catch (_) {}
  return out;
});
// an older version as a new scenario (new id, „(verzia …)“ in the title) next to the current one – nothing is overwritten
ipcMain.handle('rd:versionCopy', (e, { path: f }) => {
  if (!inProjects(f)) throw new Error('Verzia sa nenašla.');
  const p = RD.normalize(fs.readFileSync(f, 'utf8'));
  const m = /(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})/.exec(path.basename(f)); const when = m ? `${+m[3]}. ${+m[2]}. ${m[4]}:${m[5]}` : '';
  p.id = RD.rid('p'); p.title = `${p.title || 'Scenár'} (verzia ${when})`;
  const to = path.join(uniqueDir(path.join(runDir(p.show), safeName(p.title) || 'Verzia')), RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '.rundown');
  fs.mkdirSync(path.dirname(to), { recursive: true }); writeAtomic(to, RD.serialize(p)); buildMenu();
  return { path: to, title: p.title };
});

// ---------- prepojené dokumenty: po uložení sa zmeny prenesú do partnerov (RD.linkSync) ----------
const linkIdx = new Map();      // knižnica → { at, items: [{file, id, linkId}] }
function linkIndex(show) {
  const key = safeName(show).toLowerCase(), c = linkIdx.get(key);
  if (c && Date.now() - c.at < 120000) return c.items;
  const items = [];
  for (const f of rundownFiles(libDirOf(show), 0)) { if (isArchived(f)) continue; try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); items.push({ file: f, id: j.id, linkId: (j.link && j.link.id) || '' }); } catch (_) {} }
  linkIdx.set(key, { at: Date.now(), items }); return items;
}
const linkT = new Map();
function syncPartners(file, text) {
  clearTimeout(linkT.get(file));
  linkT.set(file, setTimeout(() => {
    linkT.delete(file);
    try {
      const p = RD.normalize(text); if (!p.kind) return;
      const items = linkIndex(p.show);
      if (p.link && p.link.id && !items.some((i) => i.id === p.id && i.file === file)) linkIdx.delete(safeName(p.show).toLowerCase());
      for (const it of linkIndex(p.show)) {
        if (it.file === file || !(it.linkId === p.id || (p.link && p.link.id === it.id))) continue;
        const open = [...wins.values()].find((st) => st.file && path.resolve(st.file) === path.resolve(it.file) && st.win && !st.win.isDestroyed());
        if (open) { open.win.webContents.send('rd:event', 'linkSync', text); continue; }
        const prevText = fs.readFileSync(it.file, 'utf8'), q = RD.normalize(prevText);
        if (!RD.linkSync(p, q)) continue;
        try { keepVersion(prevText, fs.statSync(it.file).mtimeMs); } catch (_) {}      // zmenu z prepojeného dokumentu sa dá vrátiť cez Verzie
        writeAtomic(it.file, RD.serialize(q)); backupSoon();
        log.info('prepojenie', `${path.basename(file)} → ${path.basename(it.file)}`);
      }
    } catch (e) { log.info('prepojenie', 'chyba: ' + e.message); }
  }, text.length > 2e6 ? 12000 : 2500));
}
// po uložení kalendára výrob sa zmenia dátumy prepojených dní (d.cal) v scenároch a dispozíciách – aj v zatvorených súboroch
const calT = new Map(), calPrev = new Map();      // calPrev = kalendár pred zmenou (podľa neho sa prepoja aj dátumy vyplnené skôr)
function syncCalendar(file, text, prevText) {
  if (!/"kind":\s*"plan"/.test(text)) return;
  clearTimeout(calT.get(file)); if (prevText && !calPrev.has(file)) calPrev.set(file, prevText);
  calT.set(file, setTimeout(() => {
    calT.delete(file);
    try {
      const was = calPrev.get(file); calPrev.delete(file);
      const plan = RD.normalize(text); if (plan.kind !== 'plan') return;
      let old = null, moved = []; const day0 = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      try {
        old = was ? RD.normalize(was) : null; const ev = (x) => (x && x.plan && x.plan.cache && x.plan.cache.e) || [], now = new Set(ev(plan).map((e) => e.join('|')));
        moved = [...new Set(ev(old).filter((e) => !now.has(e.join('|'))).map((e) => e[0]))];
      } catch (_) { old = null; }
      for (const f of rundownFiles(projectsDir(), 0)) {
        if (f === file || isArchived(f) || isSystem(f)) continue;
        try {
          const prev = fs.readFileSync(f, 'utf8'); const linked = prev.includes('"cal"') && prev.includes(plan.id); if (!linked && !moved.some((d) => prev.includes(`"date": "${d}"`))) continue;
          const open = [...wins.values()].find((st) => st.file && path.resolve(st.file) === path.resolve(f) && st.win && !st.win.isDestroyed());
          if (open) { open.win.webContents.send('rd:event', 'calSync', text); continue; }
          const q = RD.normalize(prev); if (old) RDPlan.calLink(q, old, day0);
          const ch = RD.calSync(q, plan); if (!ch.length) continue;
          try { keepVersion(prev, fs.statSync(f).mtimeMs); } catch (_) {}
          writeAtomic(f, RD.serialize(q)); backupSoon(); log.info('kalendár', `${ch.length} dátumov → ${path.basename(f)}`);
        } catch (e) { log.info('kalendár', path.basename(f) + ': ' + e.message); }
      }
    } catch (e) { log.info('kalendár', 'chyba: ' + e.message); }
  }, 2000));
}
ipcMain.handle('rd:saveImg', (e, { sid, i, v }) => { const st = stOf(e); if (!st) return false; if (!st.imgs || st.imgs.sid !== sid) st.imgs = { sid, m: new Map() }; st.imgs.m.set(String(i), String(v)); return true; });
ipcMain.handle('rd:save', (e, { text, base, title, imgs, sid }) => {
  const st = stOf(e); if (!st) return false;
  if (sid) {      // fotky prišli raz, v texte je len odkaz "\u0001B12"
    if (!st.imgs || st.imgs.sid !== sid) st.imgs = { sid, m: new Map() };
    for (const [k, v] of Object.entries(imgs || {})) st.imgs.m.set(k, v);
    let miss = false; text = text.replace(/"\\u0001B(\d+)"/g, (x, i) => { const v = st.imgs.m.get(i); if (v === undefined) { miss = true; return x; } return '"' + v + '"'; });
    if (miss) return 'need';
  }
  if (!st.file) {   // first save of a new scenario → Rundown Companion › 01 Rundown › <názov scenára>/
    const short = String(base || 'Scenar').replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '');
    const dir = uniqueDir(path.join(runDir(showOfText(text)), safeName(title) || 'Bez názvu')); fs.mkdirSync(dir, { recursive: true });
    st.file = path.join(dir, short + '.rundown');
    setRep(st.win, st.file); watch(st); addRecent(st.file);
  }
  let prevText = '';
  try { if (fs.existsSync(st.file)) { const mt = fs.statSync(st.file).mtimeMs, plan = /"kind":\s*"plan"/.test(text); if (plan || versionDue(text, mt)) { const prev = prevText = fs.readFileSync(st.file, 'utf8'); if (prev !== text) keepVersion(prev, mt); } } } catch (_) {}   // the state before this work session
  writeAtomic(st.file, text);
  syncPartners(st.file, text);
  syncCalendar(st.file, text, prevText);
  st.lastWrite = Date.now();
  try { st.lastWrite = fs.statSync(st.file).mtimeMs; } catch (_) {}
  st.win.setTitle(path.basename(st.file, '.rundown') + ' — Rundown Companion');
  clearTimeout(st.renT); if (title && inScenarioFolder(st.file) && path.basename(path.dirname(st.file)) !== safeName(title)) st.renT = setTimeout(() => renameScenarioFolder(st, title), Number(process.env.RDC_RENAME_MS) || 8000);
  backupLater();
  return true;
});
// exporty: <knižnica>/<scenár>/EXPORT, prezentácie: <knižnica>/CASTING (mimo knižnice = priečinok scenára / projektov)
function exportDirOf(st) {
  if (st && st.file && inScenarioFolder(st.file)) { const d = path.join(path.dirname(st.file), 'EXPORT'); try { fs.mkdirSync(d, { recursive: true }); return d; } catch (_) {} }
  return st && st.file ? path.dirname(st.file) : projectsDir();
}
function castingDirOf(st) {
  if (st && st.file) { const sh = showOf(st.file); if (sh) { const d = path.join(libDirOf(sh), 'CASTING'); try { fs.mkdirSync(d, { recursive: true }); return d; } catch (_) {} } }
  return exportDirOf(st);
}
// kam uložiť export: `to.dir` = predvolený priečinok formátu (Nastavenia › Export) → uloží sa bez otázky; `to.auto` = hromadný export → priečinok dokumentu; inak dialóg
async function exportTarget(st, name, def, to, opt) {
  const free = (dir) => { const x = path.extname(name), b = name.slice(0, name.length - x.length); let f = path.join(dir, name); for (let i = 2; fs.existsSync(f); i++) f = path.join(dir, `${b} ${i}${x}`); return { filePath: f }; };
  let lost = false;
  if (to && to.dir) { try { if (fs.statSync(to.dir).isDirectory()) return free(to.dir); } catch (_) {} lost = true; log.warn('export', 'predvolený priečinok sa nenašiel: ' + to.dir); }
  if (process.env.RDC_EXPORT_DIR) return { filePath: path.join(process.env.RDC_EXPORT_DIR, name) };
  if (to && to.auto) { fs.mkdirSync(def, { recursive: true }); return free(def); }
  return dialog.showSaveDialog(st.win, Object.assign({ defaultPath: path.join(def, name), title: 'Uložiť' }, opt || {}, lost ? { title: 'Predvolený priečinok sa nenašiel – vyberte, kam uložiť', message: 'Predvolený priečinok sa nenašiel – vyberte, kam uložiť' } : {}));
}
ipcMain.handle('rd:expDirPick', async (e, { dir }) => {
  const r = process.env.RDC_PICK_DIR ? { filePaths: [process.env.RDC_PICK_DIR] } : await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Priečinok pre export', buttonLabel: 'Vybrať', defaultPath: dir || app.getPath('documents'), properties: ['openDirectory', 'createDirectory'] });
  return r.canceled || !r.filePaths[0] ? '' : r.filePaths[0];
});
ipcMain.handle('rd:exportShow', (e, { file }) => { if (!process.env.RDC_EXPORT_DIR && file && fs.existsSync(file)) shell.showItemInFolder(file); return true; });
ipcMain.handle('rd:exportFile', async (e, { name, base64, text, to }) => {
  const st = stOf(e);
  const r = await exportTarget(st, name, exportDirOf(st), to);
  if (r.canceled || !r.filePath) return false;
  try { fs.mkdirSync(path.dirname(r.filePath), { recursive: true }); } catch (_) {}
  fs.writeFileSync(r.filePath, text != null ? text : Buffer.from(base64, 'base64'));
  if (!process.env.RDC_EXPORT_DIR && !(to && to.auto)) shell.showItemInFolder(r.filePath);
  return r.filePath;
});
// Apple Numbers: .numbers vie zapísať iba aplikácia Numbers → otvorí v nej Excel a uloží ho. Bez Numbers (alebo pri chybe) ostane .xlsx, ktorý Numbers otvorí.
ipcMain.handle('rd:toNumbers', async (e, { name, base64, to }) => {
  const st = stOf(e), r = await exportTarget(st, name, exportDirOf(st), to);
  if (r.canceled || !r.filePath) return false;
  fs.mkdirSync(path.dirname(r.filePath), { recursive: true });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdc-num-')), tmp = path.join(dir, path.basename(r.filePath).replace(/\.numbers$/i, '') + '.xlsx');
  fs.writeFileSync(tmp, Buffer.from(base64, 'base64'));
  let out = r.filePath;
  try {
    const script = 'on run argv\n set src to POSIX file (item 1 of argv)\n set dst to POSIX file (item 2 of argv)\n tell application "Numbers"\n set d to open src\n delay 1\n save d in dst\n close d saving no\n end tell\nend run';
    await new Promise((ok, no) => require('child_process').execFile('osascript', ['-e', script, tmp, r.filePath], { timeout: 90000 }, (er, so, se) => (er ? no(new Error(String(se || er.message).slice(0, 300))) : ok())));
    if (!fs.existsSync(r.filePath)) throw new Error('súbor nevznikol');
  } catch (er) { log.warn('numbers', er.message); out = r.filePath.replace(/\.numbers$/i, '') + '.xlsx'; fs.copyFileSync(tmp, out); }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  if (!process.env.RDC_EXPORT_DIR && !(to && to.auto)) shell.showItemInFolder(out);
  return out;
});
// A4 PDF from print HTML (header text red on top, footer text + STRANA x z y at the bottom)
// PDF sa nezmenšuje podľa veľkosti súboru: fotky musia ostať čitateľné.
// PDF s priebehom: editor pošle fotky po jednej ako súbory (`rd:pdfImg`, v HTML sú iba mená img-N) – jeden dlhý text so všetkými fotkami narazil na limit 512 MB.
// Priebeh ide udalosťou `pdfProg` {job, t, p}; `rd:pdfCancel` zavrie tlačové okno.
const pdfJobs = new Map();
const jobEnd = (id) => { const j = pdfJobs.get(id); if (!j) return; pdfJobs.delete(id); fs.rm(j.dir, { recursive: true, force: true }, () => {}); };
ipcMain.handle('rd:pdfJob', (e) => {
  const id = RD.rid('j'), wc = e.sender, j = { dir: fs.mkdtempSync(path.join(os.tmpdir(), 'rdc-pdf-')), stop: false, pw: null, n: 0, of: 1 };
  j.emit = (t, p) => { if (!wc.isDestroyed()) wc.send('rd:event', 'pdfProg', { job: id, t, p }); };
  pdfJobs.set(id, j); wc.once('destroyed', () => { j.stop = true; if (j.pw && !j.pw.isDestroyed()) j.pw.destroy(); jobEnd(id); });
  return id;
});
ipcMain.handle('rd:pdfImg', (e, { job, name, data }) => {
  const j = pdfJobs.get(job); if (!j || j.stop) throw new Error('Zrušené.');
  if (!/^img-\d+\.(jpg|png|webp|gif|svg)$/.test(name)) throw new Error('Neplatný názov fotky.');
  fs.writeFileSync(path.join(j.dir, name), typeof data === 'string' ? Buffer.from(data, 'base64') : Buffer.from(data)); return true;
});
ipcMain.handle('rd:pdfCancel', (e, { job }) => { const j = pdfJobs.get(job); if (!j) return false; j.stop = true; if (j.pw && !j.pw.isDestroyed()) j.pw.destroy(); if (!j.busy) jobEnd(job); return true; });
async function makePdf(html, watermark, footer, slides, plan, job) {
  const j = job ? pdfJobs.get(job) : null; if (job && !j) throw new Error('Zrušené.');
  if (j) {      // fotky už pripravil editor → jedno skladanie
    j.busy = true;
    try { return await makePdfOnce(html, watermark, footer, slides, plan, j); } catch (e) { throw j.stop ? new Error('Zrušené.') : e; } finally { jobEnd(job); }
  }
  return makePdfOnce(html, watermark, footer, slides, plan);
}
async function makePdfOnce(html, watermark, footer, slides, plan, job) {
  const tmp = path.join(job ? job.dir : os.tmpdir(), 'rdc-print-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.html');
  fs.writeFileSync(tmp, html);
  const pw = new BrowserWindow({ show: false, webPreferences: { offscreen: false } });
  // keď tlačové okno spadne (málo pamäte) alebo ho zruší používateľ, printToPDF by inak čakal navždy
  let fail; const dead = new Promise((_, no) => { fail = no; }); dead.catch(() => {});
  pw.webContents.on('render-process-gone', (e, d) => fail(new Error('počítaču nestačila pamäť na také dlhé PDF (' + d.reason + ') – skúste zavrieť iné aplikácie alebo exportovať po dňoch')));
  pw.on('closed', () => fail(new Error('Zrušené.')));
  if (job) job.pw = pw;
  const say = (t, p) => { if (job) job.emit(t, p); };
  const work = async () => {
    say('Pripravujem strany…', 0.05); await pw.loadFile(tmp);
    await new Promise((r) => setTimeout(r, 400));
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    // presentation slides 16:9 (casting): page size from CSS, no header/footer
    if (plan) return await pw.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true, landscape: true, margins: { top: 0, bottom: 0, left: 0, right: 0 } });      // harmonogram: strana z CSS (@page A4 na šírku)
    if (slides) return await pw.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true, pageSize: { width: 13.333, height: 7.5 }, margins: { top: 0, bottom: 0, left: 0, right: 0 } });
    // scenár (print.js) si nesie nastavenia tlače v <meta name="rd-print">: menšie okraje, LITE na každej strane, slová STRANA/z, a fit = ušetriť stranu miernym zmenšením
    let P = null; try { P = JSON.parse(await pw.webContents.executeJavaScript(`(document.querySelector('meta[name="rd-print"]') || {}).content || 'null'`)); } catch (_) {}
    const W = (P && P.page) || ['STRANA', 'z'], lite = P && P.lite ? `<span style="float:right;margin-right:10mm;border:1px solid #8a919d;border-radius:3px;padding:0 5px;color:#6B7280;letter-spacing:1px">${esc(P.lite)}</span>` : '';
    const one = () => { return pw.webContents.printToPDF({
      pageSize: 'A4', printBackground: true, displayHeaderFooter: true, preferCSSPageSize: false,
      margins: P && !P.wide ? { top: 0.42, bottom: 0.42, left: 0.36, right: 0.36 } : { top: 0.55, bottom: 0.55, left: 0.39, right: 0.39 },
      headerTemplate: `<div style="width:100%;font-family:Arial,Helvetica;font-size:8px;font-weight:bold;color:${P && P.lite ? '#8a5a5a' : '#B01C1C'};padding-left:10mm">${esc(watermark)}${lite}</div>`,
      footerTemplate: `<div style="width:100%;font-family:Arial,Helvetica;font-size:8px;color:#888;padding:0 10mm;display:flex;justify-content:space-between;gap:10mm"><span>${esc(footer)}</span><span style="white-space:nowrap">${esc(W[0])} <span class="pageNumber"></span> ${esc(W[1])} <span class="totalPages"></span></span></div>`,
    }); };
    const js = (c) => pw.webContents.executeJavaScript(c);
    // skúšanie rozloženia beží BEZ kreslenia fotiek (miesto po nich ostane) – s fotkami sa PDF skladá iba raz na konci
    const photos = (on) => js(`(() => { let s = document.getElementById('rd-np'); if (!s) { s = document.createElement('style'); s.id = 'rd-np'; document.head.append(s); } s.textContent = ${on ? "''" : "'img{visibility:hidden!important}'"}; })()`);
    let tn = 0; const trial = () => { tn++; say(tn === 1 ? 'Skladám strany…' : `Šetrím papier – skúšam rozloženie ${tn - 1} z 4…`, 0.1 + 0.08 * tn); return one(); };
    let layout = async () => {};      // zvolené zmenšenie; po novom načítaní stránky sa použije znova
    if (P && P.fit === 2) try {      // vysoká úspora: dni idú za sebou → celý dokument sa zmenší iba vtedy, keď tým ušetrí stranu
      const { PDFDocument } = require('pdf-lib'), count = async (b) => (await PDFDocument.load(b)).getPageCount();
      const set = (k) => js(`(() => { const k = ${k}; document.body.style.zoom = k === 1 ? '' : Math.abs(k); document.querySelectorAll('.front,.day').forEach((e) => e.classList.toggle('tight', k < 0)); })()`);
      await photos(false);
      let n = await count(await trial()), bk = 1; if (n > 1) for (const k of [0.96, 0.92, -0.92, -0.88]) { await set(k); const c = await count(await trial()); if (c < n) { n = c; bk = k; } }
      layout = () => set(bk);
    } catch (e) { log.warn('pdf', 'zmenšenie dokumentu zlyhalo: ' + e.message); layout = () => js("document.body.style.zoom = ''; document.querySelectorAll('.tight').forEach((e) => e.classList.remove('tight'))"); }
    // každý deň začína na novej strane → keď časť (úvod, deň) pretečie o kúsok, zmenší sa iba tá časť, aby ušetrila stranu
    if (P && P.fit === 1) {
      const zoom = (z) => js(`(() => { const z = ${JSON.stringify(z)}, set = (e, v) => { e.style.zoom = v === 1 ? '' : Math.abs(v); e.classList.toggle('tight', v < 0); }; let i = 0; const f = document.querySelector('.front'); if (f) set(f, z[i]); i++;
        const ds = [...document.querySelectorAll('.day')]; ds.forEach((d) => set(d, z[i++])); document.querySelectorAll('.lists').forEach((l) => set(l, z[z.length - 1])); })()`);
      let z = null;
      try {
        await photos(false); const base = await sectionPages(await trial()), best = base.slice(); z = base.map(() => 1);
        if (base.some((n) => n > 1)) for (const k of [0.96, 0.92, -0.92, -0.88]) {      // záporné = aj menšie fotky (trieda tight)
          await zoom(z.map(() => k)); const n = await sectionPages(await trial()); if (n.length === base.length) n.forEach((v, i) => { if (v < best[i]) { best[i] = v; z[i] = k; } }); }
      } catch (e) { log.warn('pdf', 'zmenšenie dní zlyhalo: ' + e.message); if (z) z = z.map(() => 1); }
      if (z) layout = () => zoom(z);
    }
    // fotka orezaná cez CSS (object-fit: cover, priblíženie) by v PDF bola bez kompresie → oreže sa vopred ako súbor (najviac 1600 px na šírku) a vloží sa ako JPEG
    const crop = async () => {
      if (!job) return;
      const L = await js(`[...document.images].map((im, i) => { const c = getComputedStyle(im), m = /(img-\\d+\\.jpg)$/.exec(im.src); if (!m || c.objectFit !== 'cover' || !im.naturalWidth) return null;
        const p = c.objectPosition.split(' ').map(parseFloat), t = c.transform === 'none' ? 1 : new DOMMatrix(c.transform).a; return { i, f: m[1], w: im.clientWidth, h: im.clientHeight, x: p[0] / 100, y: p[1] / 100, z: t, W: im.naturalWidth, H: im.naturalHeight }; }).filter((x) => x && x.w && x.h && /%/.test(getComputedStyle(document.images[x.i]).objectPosition))`);
      const done = new Map(), src = new Map(), set = [];
      for (const o of L) try {
        const k = [o.f, o.w, o.h, o.x, o.y, o.z].join('|');
        if (!done.has(k)) {
          if (!src.has(o.f)) src.set(o.f, nativeImage.createFromPath(path.join(job.dir, o.f)));
          const im = src.get(o.f), S = im.getSize(), a = o.w / o.h; if (im.isEmpty() || S.width !== o.W) continue;      // otočená fotka (EXIF) ostane, ako je
          let w = Math.min(S.width, S.height * a), h = w / a; w /= o.z; h /= o.z;
          const R = { x: Math.round((S.width - w) * o.x), y: Math.round((S.height - h) * o.y), width: Math.max(1, Math.floor(w)), height: Math.max(1, Math.floor(h)) };
          let c = im.crop(R); const mx = 1600;      // rozlíšenie ostáva, aby sa po priblížení dal prečítať aj text na fotke if (R.width > mx) c = c.resize({ width: mx, height: Math.max(1, Math.round(mx / a)), quality: 'best' });
          const n = `img-c${done.size}.jpg`; fs.writeFileSync(path.join(job.dir, n), c.toJPEG(90)); done.set(k, n);
        }
        set.push([o.i, done.get(k)]);
      } catch (e) { log.warn('pdf', 'fotka sa nedá orezať: ' + e.message); }
      if (set.length) await js(`Promise.all(${JSON.stringify(set)}.map(([i, n]) => { const im = document.images[i]; im.style.objectFit = 'fill'; im.style.transform = 'none'; im.src = n; return im.decode().catch(() => {}); })).then(() => 1)`);
    };
    await layout(); await crop(); await photos(true); say('Vkladám fotky do PDF…', 0.6);
    let pdf = await one();
    say('Dopĺňam čísla strán a dni…', 0.93); pdf = await dayFooters(pdf, P && P.cont); say('Hotovo', 1); return pdf;
  };
  try { return await Promise.race([work(), dead]); }
  finally { if (!pw.isDestroyed()) pw.destroy(); fs.unlink(tmp, () => {}); }
}
// počet strán úvodu a každého dňa (podľa neviditeľných odkazov v hlavičkách dní)
async function sectionPages(pdf) {
  const { PDFDocument, PDFName, PDFString, PDFHexString } = require('pdf-lib');
  const d = await PDFDocument.load(pdf), pages = d.getPages(), at = [];
  pages.forEach((pg, n) => { const an = pg.node.Annots(); if (!an) return;
    for (let i = 0; i < an.size(); i++) { const a = d.context.lookup(an.get(i)), A = a && a.get(PDFName.of('A')), act = A && d.context.lookup(A), u = act && act.get(PDFName.of('URI')); const uri = u instanceof PDFString || u instanceof PDFHexString ? u.decodeText() : ''; if (/^https:\/\/rd\.day\//.test(uri)) at.push(n); } });
  const all = [0, ...at, pages.length]; return all.slice(1).map((v, i) => v - all[i]);
}
// „DEŇ n názov“ next to the page number: the day headers carry tiny links https://rd.day/?l=<label> (print.js) → which page starts which day;
// the labels are printed once by Chromium (one page per label, transparent) and drawn onto the pages with pdf-lib; the marker links are removed.
async function dayFooters(pdf, cont) {
  let PDFLib; try { PDFLib = require('pdf-lib'); } catch (_) { return pdf; }
  try {
    const { PDFDocument, PDFName, PDFString, PDFHexString } = PDFLib;
    const d = await PDFDocument.load(pdf);
    const pages = d.getPages(), at = [], scn = new Map();      // scn: scéna → strana, kde začína a kde končí
    let cur = '';
    for (const [pn, pg] of pages.entries()) {
      const annots = pg.node.Annots(); let first = '';
      if (annots) {
        for (let i = annots.size() - 1; i >= 0; i--) {
          const a = d.context.lookup(annots.get(i)); const A = a && a.get(PDFName.of('A')); const act = A && d.context.lookup(A);
          const u = act && act.get(PDFName.of('URI')); const uri = u instanceof PDFString || u instanceof PDFHexString ? u.decodeText() : '';
          if (/^https:\/\/rd\.day\/\?l=/.test(uri)) { if (!first) first = decodeURIComponent(uri.split('?l=')[1] || '');   // the last day header on the page (annotations are in page order)
            annots.remove(i); }
          const m = /^https:\/\/rd\.scn\/\?([se])=([^&]*)&t=(.*)$/.exec(uri);
          if (m) { const o = scn.get(m[2]) || {}; o[m[1]] = pn; o.t = decodeURIComponent(m[3]); scn.set(m[2], o); annots.remove(i); }
        }
      }
      // a page that starts a day keeps the day it starts with if the header is near the top; otherwise the day from before
      if (first) { cur = first; }
      at.push(cur);
    }
    // scéna dlhšia ako strana: dole „▼ pokračuje na ďalšej strane“, hore na ďalšej „▲ pokračovanie“
    const down = {}, up = {}; if (cont) for (const o of scn.values()) for (let i = o.s; i < o.e; i++) { down[i] = o.t; up[i + 1] = o.t; }
    const key = (i) => (at[i] || down[i] != null || up[i] != null ? JSON.stringify([at[i], down[i], up[i]]) : ''), keys = pages.map((_, i) => key(i));
    const labels = [...new Set(keys.filter(Boolean))]; if (!labels.length) return scn.size ? Buffer.from(await d.save()) : pdf;
    const { width, height } = pages[0].getSize();
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:0}html,body{margin:0;background:transparent}.p{position:relative;width:210mm;height:296.5mm;page-break-after:always;overflow:hidden}.l{position:absolute;right:31mm;bottom:4.6mm;font:bold 8px Arial,Helvetica;color:#888;white-space:nowrap}.c{position:absolute;left:0;right:0;text-align:center;font:bold 8.5px Arial,Helvetica;color:#B01C1C;white-space:nowrap}.c i{display:inline-block;border:4px solid transparent;margin:0 7px}.dn{bottom:7.4mm}.dn i{border-top:6px solid #B01C1C;border-bottom:0}.up{top:7.3mm}.up i{border-bottom:6px solid #B01C1C;border-top:0}</style></head><body>${labels.map((l) => JSON.parse(l)).map(([l, dn, u]) => `<div class="p"><div class="l">${esc(l)}</div>${dn != null ? `<div class="c dn"><i></i>${esc((dn ? dn.toUpperCase() + ' – ' : '') + cont[0])}<i></i></div>` : ''}${u != null ? `<div class="c up"><i></i>${esc(cont[1] + (u ? ' – ' + u.toUpperCase() : ''))}<i></i></div>` : ''}</div>`).join('')}</body></html>`;
    const tmp = path.join(os.tmpdir(), 'rdc-days-' + Date.now() + '.html'); fs.writeFileSync(tmp, html);
    const w = new BrowserWindow({ show: false });
    let lab;
    try { await w.loadFile(tmp); lab = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: false, margins: { top: 0, bottom: 0, left: 0, right: 0 } }); } finally { w.destroy(); fs.unlink(tmp, () => {}); }
    const L = await PDFDocument.load(lab);
    const emb = await d.embedPdf(L, labels.map((_, i) => i));
    pages.forEach((pg, i) => { const k = labels.indexOf(keys[i]); if (k >= 0) pg.drawPage(emb[k], { x: 0, y: 0, width, height }); });
    return Buffer.from(await d.save());
  } catch (err) { console.error('dayFooters', err); return pdf; }
}
// PDF as base64 without a dialog (online dispozície → Nextcloud)
// the dispozície as a PDF in the scenario folder (always the current one)
ipcMain.handle('rd:dispoPdfBeside', (e, { base64, title }) => {
  const st = stOf(e); if (!st || !st.file || !inScenarioFolder(st.file)) return null;
  const dir = path.join(path.dirname(st.file), 'EXPORT'), name = `${safeName(title) || path.basename(path.dirname(st.file))} – dispozície.pdf`; fs.mkdirSync(dir, { recursive: true });
  try { for (const n of fs.readdirSync(dir)) if (/ – dispozície\.pdf$/i.test(n) && n !== name) fs.unlinkSync(path.join(dir, n)); } catch (_) {}
  const f = path.join(dir, name), tmp = f + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, Buffer.from(String(base64 || ''), 'base64')); fs.renameSync(tmp, f);
  backupSoon(); return name;
});
// HEIC → JPEG systémovým nástrojom (macOS `sips` číta aj HDR/gain map fotky z novších iPhonov, heic2any nie); inde chyba → web použije heic2any
ipcMain.handle('rd:heicConvert', async (e, { base64, max }) => {
  if (process.platform !== 'darwin') throw new Error('sips nie je k dispozícii');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdheic-'));
  const src = path.join(dir, 'in.heic'), out = path.join(dir, 'out.jpg');
  try {
    fs.writeFileSync(src, Buffer.from(base64, 'base64'));
    await new Promise((ok, no) => require('child_process').execFile('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', '-Z', String(max || 2400), src, '--out', out], { timeout: 60000 }, (er, so, se) => er ? no(new Error(String(se || er.message).slice(0, 200))) : ok()));
    return fs.readFileSync(out).toString('base64');
  } finally { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }
});
ipcMain.handle('rd:renderPdf', async (e, { html, watermark, footer, maxMB, slides, plan, job }) => Buffer.from(await makePdf(html, watermark, footer, slides, plan, job)).toString('base64'));
ipcMain.handle('rd:exportPdf', async (e, { html, name, watermark, footer, maxMB, slides, plan, to, job }) => {
  const st = stOf(e);
  {
    const pdf = await makePdf(html, watermark, footer, slides, plan, job);
    const r = await exportTarget(st, name, slides ? castingDirOf(st) : exportDirOf(st), to, { title: 'Uložiť PDF', filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled || !r.filePath) return false;
    fs.mkdirSync(path.dirname(r.filePath), { recursive: true });
    fs.writeFileSync(r.filePath, pdf);
    if (!process.env.RDC_EXPORT_DIR && !(to && to.auto)) shell.openPath(r.filePath);
    return r.filePath;
  }
});
ipcMain.handle('rd:http', async (e, { url, method, headers, body, base64, redirect, partition }) => {
  // partition 'talent' = with the cookies of the Prihlášky window (photos of applicants)
  const f = partition === 'talent' ? (u, o) => talentSes().fetch(u, o) : (u, o) => net.fetch(u, o);
  const r = await f(url, { method: method || 'GET', headers: headers || {}, body: base64 ? Buffer.from(base64, 'base64') : body, redirect: redirect || 'follow' });
  const buf = Buffer.from(await r.arrayBuffer());
  // cookies + redirect target for logins (Prihlášky): the web side keeps the session cookie itself
  const setCookie = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : (r.headers.get('set-cookie') ? [r.headers.get('set-cookie')] : []);
  return { status: r.status, text: buf.toString('utf8'), base64: buf.toString('base64'), type: r.headers.get('content-type') || '', setCookie, location: r.headers.get('location') || '', url: r.url || url };
});
// ---------- Prihlášky: the talent site as a normal web page in its own window (own persistent session = stays logged in) ----------
// The person logs in there like in a browser; every loaded page is sent to the editors (rd:event talentPage) – the one with
// the table of applicants is read by app.js. rd:talentFetch = the same page in the background with that session's cookies.
const talentSes = () => session.fromPartition('persist:talent');
let talentWin = null, talentTarget = '', talentGoes = 0, talentAutoClose = false;
const talentSend = (data) => { for (const w of BrowserWindow.getAllWindows()) if (w !== talentWin && !w.isDestroyed()) w.webContents.send('rd:event', 'talentPage', data); };

// ---- Prihlášky: automatické prihlásenie (meno, heslo, TOTP z autentifikátora) – uložené šifrovane (macOS kľúčenka cez safeStorage) ----
const talentCredFile = () => path.join(app.getPath('userData'), 'talent-cred.json');
const credSeal = (s) => { if (!s) return ''; try { if (safeStorage.isEncryptionAvailable()) return 'ss:' + safeStorage.encryptString(s).toString('base64'); } catch (_) {} return enc(s); };
const credOpen = (v) => { if (!v) return ''; try { if (v.startsWith('ss:')) return safeStorage.decryptString(Buffer.from(v.slice(3), 'base64')); } catch (_) { return ''; } return dec(v); };
const credRead = () => { try { const o = JSON.parse(fs.readFileSync(talentCredFile(), 'utf8')); return { user: credOpen(o.user), pass: credOpen(o.pass), totp: credOpen(o.totp) }; } catch (_) { return { user: '', pass: '', totp: '' }; } };
ipcMain.handle('rd:talentCredGet', () => { const c = credRead(); return { user: c.user, hasPass: !!c.pass, hasTotp: !!c.totp }; });
ipcMain.handle('rd:talentCredSet', (e, { user, pass, totp, keepPass, keepTotp }) => {
  const old = credRead();
  const o = { user: credSeal(String(user || '').trim()), pass: credSeal(keepPass && !pass ? old.pass : String(pass || '')), totp: credSeal(keepTotp && !totp ? old.totp : String(totp || '').trim()) };
  fs.writeFileSync(talentCredFile(), JSON.stringify(o), { mode: 0o600 }); return true;
});
ipcMain.handle('rd:talentCredClear', () => { try { fs.unlinkSync(talentCredFile()); } catch (_) {} return true; });
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function totpCode(spec, now) {   // spec = base32 kľúč alebo otpauth://totp/...?secret=...
  let secret = String(spec || '').trim(), digits = 6, period = 30, algo = 'sha1';
  const mo = /otpauth:\/\/[^\s"'<>]+/i.exec(secret); if (mo) secret = mo[0];   // odkaz vložený aj s ďalším textom okolo
  else { const ms = /secret\s*[=:]\s*([A-Za-z2-7 =-]{8,})/i.exec(secret); if (ms) secret = ms[1]; }   // „secret=XXXX“ alebo „Secret: XXXX“
  if (/^otpauth:/i.test(secret)) { try { const u = new URL(secret); secret = u.searchParams.get('secret') || ''; digits = +u.searchParams.get('digits') || 6; period = +u.searchParams.get('period') || 30; algo = (u.searchParams.get('algorithm') || 'sha1').toLowerCase(); } catch (_) {} }
  let s = secret.replace(/[\s=-]/g, '').toUpperCase(); if (!s) return '';
  s = s.replace(/0/g, 'O').replace(/1/g, 'L').replace(/8/g, 'B');   // zámeny v prepise (O/0, L/1, B/8) – base32 tieto číslice nepozná
  if (s.length < 16) return '';   // pravý kľúč má aspoň 16 znakov (6 číslic je jednorazový kód, nie kľúč)
  let bits = ''; for (const ch of s) { const i = B32.indexOf(ch); if (i < 0) return ''; bits += i.toString(2).padStart(5, '0'); }
  const bytes = Buffer.from(bits.match(/.{8}/g) ? bits.match(/.{8}/g).map((b) => parseInt(b, 2)) : []);
  const ctr = Buffer.alloc(8); ctr.writeBigUInt64BE(BigInt(Math.floor((now || Date.now()) / 1000 / period)));
  const h = crypto.createHmac(['sha1', 'sha256', 'sha512'].includes(algo) ? algo : 'sha1', bytes).update(ctr).digest();
  const o = h[h.length - 1] & 15, n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** digits).padStart(digits, '0');
}
ipcMain.handle('rd:checkUpdate', () => { checkUpdate(true); return true; });
ipcMain.handle('rd:talentTotpTest', (e, { totp }) => totpCode(totp));
// vyplní prihlasovací formulár / pole na kód v okne stránky (každý krok najviac 3× za 3 minúty, aby sa pri chybnom hesle nezamklo konto)
const autoTries = { user: [], otp: [] };
const canTry = (k) => { const t = Date.now(); autoTries[k] = autoTries[k].filter((x) => t - x < 180000); return autoTries[k].length < 3; };
const markTry = (k) => autoTries[k].push(Date.now());
const FILL_JS = (data) => `(() => { const d = ${JSON.stringify(data)};
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.disabled && !el.readOnly; };
  const setV = (el, v) => { const p = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); p.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const submit = (el) => { const f = el.form; const scope = f || document;
    const cand = [...scope.querySelectorAll('button,input[type=submit],input[type=button],a.btn,[role=button]')].filter((x) => vis(x) && !/zru|cancel|back|späť|spat|odhl|logout/i.test(x.textContent || x.value || ''));
    const b = scope.querySelector('button[type=submit],input[type=submit]') || cand.find((x) => /prihl|login|sign|pokra|ďalej|dalej|continue|next|overi|verify|potvrd|odosl|submit|ok|send/i.test(x.textContent || x.value || '')) || cand[0];
    if (b) b.click(); else if (f && f.requestSubmit) f.requestSubmit(); else if (f) f.submit(); else el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true })); };
  const trust = (el) => { for (const c of (el.form || document).querySelectorAll('input[type=checkbox]')) if (vis(c) && !c.checked) c.click(); };      // „dôverovať tomuto zariadeniu“ – nabudúce kód nebude treba
  const inputs = [...document.querySelectorAll('input')].filter(vis);
  const pw = inputs.find((i) => i.type === 'password');
  const otp = inputs.find((i) => i.autocomplete === 'one-time-code' || (!['password', 'email', 'hidden', 'checkbox', 'radio', 'search'].includes(i.type) && /otp|totp|2fa|mfa|authenticator|verif|overen|kód|kod|code|token/i.test([i.name, i.id, i.placeholder, i.getAttribute('aria-label')].join(' ')) && !/user|login|meno|mail/i.test(i.name + i.id)));
  if (otp && d.otp) { if (otp.value) return 'otp-filled'; otp.focus(); setV(otp, d.otp); trust(otp); setTimeout(() => submit(otp), 250); return 'otp'; }
  if (pw && d.user && d.pass) {
    const all = [...document.querySelectorAll('input')].filter(vis); const idx = all.indexOf(pw);
    const u = all.slice(0, idx).reverse().find((i) => ['text', 'email', 'tel', ''].includes(i.type));
    if (pw.value) return 'pw-filled';
    if (u && !u.value) setV(u, d.user); pw.focus(); setV(pw, d.pass); setTimeout(() => submit(pw), 250); return 'login';
  }
  if (!pw && d.user) { const u = inputs.find((i) => ['text', 'email', ''].includes(i.type) && /user|login|meno|mail|account/i.test([i.name, i.id, i.placeholder, i.autocomplete].join(' '))); if (u && !u.value) { setV(u, d.user); setTimeout(() => submit(u), 250); return 'user'; } }
  return '';
})()`;
const OTP_SEL = `input[autocomplete=one-time-code],input[name*=otp i],input[name*=code i],input[id*=otp i],input[id*=code i],input[name*=token i]`;
const OTP_LEFT_JS = `(() => { const i = document.querySelector(${JSON.stringify(OTP_SEL)}); return !!i && i.getBoundingClientRect().width > 4; })()`;
const OTP_FOCUS_JS = `(() => { const i = document.querySelector(${JSON.stringify(OTP_SEL)}); if (!i) return false; i.focus(); i.value = ''; i.select(); return document.activeElement === i; })()`;
let autoRun = false; const autoLog = [];      // posledné kroky automatického prihlásenia (do diagnostiky)
const alog = (x) => { autoLog.push(x); if (autoLog.length > 12) autoLog.shift(); };
async function talentAuto(wc) {
  const c = credRead(); if (!c.user && !c.totp) return;
  if (autoRun) return; autoRun = true;
  try {
    let did = false, clipDone = false;
    for (let i = 0; i < 45; i++) {                 // ~40 s: prihlásenie aj kód môžu prísť ako ďalší krok bez načítania novej stránky
      await new Promise((r) => setTimeout(r, 900));
      if (wc.isDestroyed()) return;
      const otp = c.totp && canTry('otp') ? totpCode(c.totp) : '', ok = canTry('user');
      if (!otp && i === 3) alog(!c.totp ? 'kľúč-2FA-nie-je-uložený' : (!canTry('otp') ? 'limit-pokusov' : 'kľúč-2FA-neplatný'));
      let st = '';
      try { st = await wc.executeJavaScript(FILL_JS({ user: ok && !did ? c.user : '', pass: ok && !did ? c.pass : '', otp: '' })); } catch (_) { continue; }
      if (st) alog(st);
      if (st === 'login' || st === 'user') { markTry('user'); did = true; if (!c.totp) return; continue; }
      if (!otp) continue;
      try { st = await wc.executeJavaScript(FILL_JS({ user: '', pass: '', otp })); } catch (_) { continue; }
      alog(st || 'otp-nič' + (otp ? '' : '-bez-kódu'));
      if (st === 'otp') {
        markTry('otp');
        // niektoré stránky reagujú iba na skutočné stlačenia kláves – ak po 4 s ostalo pole na kód, napíšeme ho „ako človek“ (trusted vstup) a potvrdíme Enterom
        await new Promise((r) => setTimeout(r, 4000)); if (wc.isDestroyed()) return;
        let left = false; try { left = await wc.executeJavaScript(OTP_LEFT_JS); } catch (_) { return; }
        if (left) {
          const code2 = totpCode(c.totp);
          try {
            const ok2 = await wc.executeJavaScript(OTP_FOCUS_JS);
            if (ok2) { try { wc.focus(); } catch (_) {} await new Promise((r) => setTimeout(r, 150)); wc.insertText(code2); await new Promise((r) => setTimeout(r, 250));
              for (const t of ['keyDown', 'char', 'keyUp']) wc.sendInputEvent({ type: t, keyCode: 'Return' }); alog('otp-trusted'); }
          } catch (_) {}
        }
        return;
      }
      if (i >= 6 && !clipDone && otp) { clipDone = true; try { clipboard.writeText(otp); if (talentWin && !talentWin.isDestroyed() && talentWin.webContents === wc) talentWin.setTitle('Prihlášky – kód 2FA je v schránke, vložte ho (⌘V / Ctrl+V)'); } catch (_) {} alog('kód-do-schránky'); }
    }
  } finally { autoRun = false; }
}
// prihlásenie sa pamätá: cookies bez dátumu platnosti (relácia) Chromium po ukončení appky zahodí → predĺžime ich na 60 dní
let cookieHook = false;
function talentKeepCookies() {
  if (cookieHook) return; cookieHook = true;
  const ses = talentSes(), ck = ses.cookies;
  // 1.5.4 vyrábala duplicitné cookies (pôvodná „iba pre tento server“ + nová pre doménu) → server vracal „Bad Gateway“; raz ich zmažeme
  if (prefs.talentCookiesFix !== 2) { prefs.talentCookiesFix = 2; savePrefs(); ses.clearStorageData({ storages: ['cookies'] }).catch(() => {}); }
  ck.on('changed', (e, c, cause, removed) => {
    if (removed || !c || !c.session || !c.domain) return;
    const host = c.domain.replace(/^\./, ''), o = { url: (c.secure ? 'https://' : 'http://') + host + (c.path || '/'), name: c.name, value: c.value, path: c.path || '/', secure: c.secure, httpOnly: c.httpOnly,
      sameSite: c.sameSite, expirationDate: Math.floor(Date.now() / 1000) + 60 * 86400 };
    if (!c.hostOnly) o.domain = c.domain;                  // cookie iba pre server sa nesmie zmeniť na doménovú (vznikli by dve rovnaké)
    ck.set(o).catch(() => {});
  });
}
// zoznam uchádzačov na stránke nie je tabuľka, ale bloky s odkazmi viewcontester.php?app=<id> (12 na stranu, v pageri odkaz „Všetko“)
const APPS_JS = `new Set([...document.querySelectorAll('a[href*="viewcontester"]')].map((a) => (/app=(\\d+)/.exec(a.getAttribute('href')) || [])[1]).filter(Boolean)).size`;
const MORE_JS = `(() => { for (const p of document.querySelectorAll('[class*=pagin i],[class*=page i],[id*=pagin i]')) { if (!/Ďalej|\\[2\\]|Next/i.test(p.textContent)) continue;
  const e = [...p.querySelectorAll('a,span,li,button,input,div')].find((x) => /^všetko$/i.test((x.value || x.textContent || '').trim()) && !x.querySelector('a,span,li,button,div')); if (e) { e.click(); return true; } } return false; })()`;
let talentExpandAt = 0;
async function expandAll(fr) {      // klikne na „Všetko“ v pageri a počká, kým sa zoznam doplní
  if (Date.now() - talentExpandAt < 30000) return; 
  try {
    const n0 = await fr.executeJavaScript(APPS_JS); if (!n0 || !(await fr.executeJavaScript(MORE_JS))) return;
    talentExpandAt = Date.now(); let last = n0, stable = 0;
    for (let i = 0; i < 40 && stable < 3; i++) { await new Promise((r) => setTimeout(r, 500)); let n; try { n = await fr.executeJavaScript(APPS_JS); } catch (_) { continue; } if (n > last) { last = n; stable = 0; } else stable++; }
  } catch (_) {}
}
ipcMain.handle('rd:talentOpen', (e, { url, autoClose }) => {
  const u = /^https?:\/\//i.test(String(url || '')) ? url : '';
  talentAutoClose = !!autoClose;      // otvorené kvôli jednorazovému prihláseniu → po načítaní zoznamu sa okno samo zavrie
  autoTries.user = []; autoTries.otp = [];
  if (talentWin && !talentWin.isDestroyed()) { if (u) { talentTarget = u; talentGoes = 0; talentWin.loadURL(u); } talentWin.show(); talentWin.focus(); return true; }
  talentWin = new BrowserWindow({ width: 1240, height: 880, title: 'Prihlášky', autoHideMenuBar: true, backgroundColor: '#ffffff',
    webPreferences: { partition: 'persist:talent', contextIsolation: true, nodeIntegration: false, sandbox: true } });
  talentKeepCookies();
  const wc = talentWin.webContents;
  wc.on('did-navigate-in-page', () => { talentAuto(wc).catch(() => {}); });
  talentTarget = u; talentGoes = 0;
  wc.on('did-finish-load', async () => {
    talentAuto(wc).catch(() => {});
    try {
      const st = await wc.executeJavaScript(`(() => ({ rows: Math.max(0, ...[...document.querySelectorAll('table')].map((x) => x.querySelectorAll('tr').length), (`+APPS_JS+`)), pw: !!document.querySelector('input[type=password]'), otp: !!document.querySelector('input[autocomplete=one-time-code],input[name*=otp i],input[name*=code i],input[id*=otp i],input[id*=code i],input[name*=token i]'), url: location.href }))()`);
      if (st.rows >= 3 && !st.pw && !st.otp) await expandAll(wc.mainFrame);
      const html = await wc.executeJavaScript('document.documentElement.outerHTML'); talentSend({ html, url: wc.getURL() });
      if (talentAutoClose && st.rows >= 3 && !st.pw && !st.otp) { talentAutoClose = false; setTimeout(() => { if (talentWin && !talentWin.isDestroyed()) talentWin.close(); }, 1500); }
      // po prihlásení (a kóde 2FA) stránka pristane na úvode administrácie – raz prejdeme na zoznam prihlášok
      if (talentTarget && st.rows < 3 && !st.pw && !st.otp && talentGoes < 2 && wc.getURL().split('#')[0] !== talentTarget.split('#')[0]) { talentGoes++; setTimeout(() => { if (!wc.isDestroyed()) wc.loadURL(talentTarget).catch(() => {}); }, 600); }
    } catch (_) {}
  });
  talentWin.on('closed', () => { talentWin = null; });
  talentWin.loadURL(u || 'about:blank');
  return true;
});
ipcMain.handle('rd:talentFetch', async (e, { url }) => {
  talentKeepCookies();
  const r = await talentSes().fetch(url, { headers: { Accept: 'text/html,*/*' } });
  return { status: r.status, text: await r.text(), url: r.url || url };
});
// „Načítať prihlášky“ bez otvárania okna: stránka sa vykreslí v skrytom okne (JavaScript, automatické prihlásenie vrátane 2FA) a vráti sa jej HTML s tabuľkou
ipcMain.handle('rd:talentRender', async (e, { url, min }) => {
  const need = Math.max(1, Math.min(3, +min || 3));      // štádium s 1–2 prihláškami má menej riadkov než 3
  talentKeepCookies();
  const u = /^https?:\/\//i.test(String(url || '')) ? url : ''; if (!u) return { ok: false, url: '' };
  talentExpandAt = 0;
  autoTries.user = []; autoTries.otp = []; autoLog.length = 0;      // nový pokus vyvolaný používateľom – limit pokusov sa obnoví
  const w = new BrowserWindow({ show: false, width: 1200, height: 900, webPreferences: { partition: 'persist:talent', contextIsolation: true, nodeIntegration: false, sandbox: true } });
  const wc = w.webContents;
  // v každom ráme (aj vnorenom) nájde najväčšiu tabuľku; heslo = prihlasovacia stránka
  const PROBE = `(() => { const ts = [...document.querySelectorAll('table')].map((x) => x.querySelectorAll('tr').length); const ap = new Set([...document.querySelectorAll('a[href*="viewcontester"]')].map((a) => (/app=(\\d+)/.exec(a.getAttribute('href')) || [])[1]).filter(Boolean)).size; const t = Math.max(ts.length ? Math.max(...ts) : 0, ap);
    const ins = [...document.querySelectorAll('input')].filter((i) => i.type !== 'hidden').map((i) => i.type + ':' + (i.name || i.id || '')).slice(0, 8);
    const otp = !!document.querySelector('input[autocomplete=one-time-code],input[name*=otp i],input[name*=code i],input[id*=otp i],input[id*=code i],input[name*=token i]');
    return { otp, rows: t, tables: ts.length, pw: !!document.querySelector('input[type=password]'), url: location.href, title: document.title, inputs: ins, text: (document.body ? document.body.innerText : '').replace(/\\s+/g, ' ').trim().slice(0, 160) }; })()`;
  let last = null, needCode = false, goes = 0;
  try {
    wc.on('did-finish-load', () => { talentAuto(wc).catch(() => {}); });
    wc.on('did-navigate-in-page', () => { talentAuto(wc).catch(() => {}); });
    w.loadURL(u).catch(() => {});
    for (let i = 0; i < 55 && !needCode; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      if (wc.isDestroyed()) break;
      for (const fr of wc.mainFrame.framesInSubtree) {
        let st = null; try { st = await fr.executeJavaScript(PROBE); } catch (_) { continue; }
        if (fr === wc.mainFrame) last = st;
        if (fr === wc.mainFrame && st.otp && !st.pw && (!credRead().totp || i >= 9)) { needCode = true; break; }      // stránka 2FA (s reCAPTCHA) sa v skrytom okne nedá potvrdiť → ručne v okne, raz
        if (fr === wc.mainFrame && st.rows < need && !st.pw && !st.otp && i >= 3 && goes < 2 && st.url.split('#')[0] !== u.split('#')[0]) { goes++; wc.loadURL(u).catch(() => {}); break; }      // po prihlásení pristane na úvode → prejdi na zoznam
        if (st.rows >= need && !st.pw && !(fr === wc.mainFrame && wc.mainFrame.frames.length && false)) {
          await new Promise((r) => setTimeout(r, 800)); await expandAll(fr);
          try { const html = await fr.executeJavaScript('document.documentElement.outerHTML'); return { ok: true, html, url: st.url }; } catch (_) {}
        }
      }
    }
    const c = credRead();
    const diag = last ? { url: last.url, title: last.title, tables: last.tables, rows: last.rows, pw: last.pw, inputs: last.inputs, text: last.text, frames: wc.isDestroyed() ? 0 : wc.mainFrame.framesInSubtree.length - 1, creds: !!(c.user && c.pass), totp: !!c.totp, auto: autoLog.join(',') } : null;
    log.warn('talent', 'render zlyhalo: ' + JSON.stringify(diag));
    return { ok: false, needCode, url: wc.isDestroyed() ? u : wc.getURL(), diag };
  } finally { try { if (!w.isDestroyed()) w.destroy(); } catch (_) {} }
});
// HTML stránky vykreslenej v skrytom okne (JavaScript) – podrobnosti uchádzača, ak ich obyčajné stiahnutie neobsahuje
ipcMain.handle('rd:talentPageHtml', async (e, { url }) => {
  talentKeepCookies();
  const u = /^https?:\/\//i.test(String(url || '')) ? url : ''; if (!u) return { ok: false };
  const w = new BrowserWindow({ show: false, width: 1100, height: 900, webPreferences: { partition: 'persist:talent', contextIsolation: true, nodeIntegration: false, sandbox: true } });
  const wc = w.webContents;
  try {
    wc.on('did-finish-load', () => { talentAuto(wc).catch(() => {}); });
    w.loadURL(u).catch(() => {});
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 1000)); if (wc.isDestroyed()) break;
      let st = null; try { st = await wc.executeJavaScript(`(() => ({ pw: !!document.querySelector('input[type=password]'), otp: !!document.querySelector(${JSON.stringify(OTP_SEL)}), n: document.querySelectorAll('tr,dt,label').length, url: location.href }))()`); } catch (_) { continue; }
      if (st.pw || st.otp) continue;
      if (i >= 2 && st.n > 3) { await new Promise((r) => setTimeout(r, 1200)); return { ok: true, html: await wc.executeJavaScript('document.documentElement.outerHTML'), url: st.url }; }
    }
    return { ok: false };
  } finally { try { if (!w.isDestroyed()) w.destroy(); } catch (_) {} }
});
// Štruktúra stránky bez osobných údajov (názvy stĺpcov, značky, triedy, odkazy menu) – na nastavenie načítania prihlášok pre konkrétnu stránku
const STRUCT_JS = `(() => { const cut = (x, n) => String(x || '').replace(/\\s+/g, ' ').trim().slice(0, n || 60);
  const tables = [...document.querySelectorAll('table')].slice(0, 8).map((t) => { const rows = t.querySelectorAll('tr'); const head = [...(t.querySelector('thead tr') || t.querySelector('tr') || { children: [] }).children].map((c) => cut(c.textContent, 40)).slice(0, 30);
    return { rows: rows.length, cls: cut(t.className, 60), id: t.id || '', head, cellsPerRow: rows[1] ? rows[1].children.length : 0, hasLinks: !!t.querySelector('a[href]'), hasImg: !!t.querySelector('img') }; });
  const rep = []; for (const el of document.querySelectorAll('div,ul,section,tbody')) { const kids = [...el.children]; if (kids.length >= 8) { const sig = kids[0].tagName + '.' + cut(kids[0].className, 40); if (kids.filter((k) => k.tagName + '.' + cut(k.className, 40) === sig).length >= 8) rep.push({ parent: el.tagName + '.' + cut(el.className, 40) + (el.id ? '#' + el.id : ''), child: sig, count: kids.length }); } }
  const nav = [...document.querySelectorAll('a[href]')].filter((a) => cut(a.textContent, 40) && cut(a.textContent, 40).length < 40).slice(0, 60).map((a) => cut(a.textContent, 30) + ' → ' + (() => { try { const u = new URL(a.href); return u.pathname + (u.search ? u.search.slice(0, 40) : ''); } catch (_) { return ''; } })());
  const inputs = [...document.querySelectorAll('input,select,textarea,button')].filter((i) => i.type !== 'hidden').slice(0, 25).map((i) => i.tagName.toLowerCase() + ':' + (i.type || '') + ':' + (i.name || i.id || cut(i.value || i.textContent, 20)));
  const pag = [...document.querySelectorAll('[class*=pagin i],[class*=page i],[id*=pagin i]')].slice(0, 5).map((e) => cut(e.className, 40) + ' = ' + cut(e.textContent, 60));
  return { url: location.pathname + location.search.slice(0, 60), host: location.host, title: cut(document.title, 80), tables, repeated: rep.slice(0, 6), roleGrid: !!document.querySelector('[role=grid],[role=table]'), iframes: [...document.querySelectorAll('iframe')].map((f) => { try { return new URL(f.src, location.href).pathname; } catch (_) { return ''; } }), nav, inputs, pagination: pag,
    libs: { jquery: !!window.jQuery, dataTables: !!(window.jQuery && window.jQuery.fn && window.jQuery.fn.dataTable), react: !!document.querySelector('[data-reactroot],#root'), vue: !!document.querySelector('[data-v-app],#app') }, textLen: (document.body ? document.body.innerText.length : 0) }; })()`;
ipcMain.handle('rd:talentProbe', async (e, { url }) => {
  talentKeepCookies();
  autoTries.user = []; autoTries.otp = []; autoLog.length = 0;
  const u = /^https?:\/\//i.test(String(url || '')) ? url : ''; if (!u) return { ok: false };
  const w = new BrowserWindow({ show: false, width: 1300, height: 900, webPreferences: { partition: 'persist:talent', contextIsolation: true, nodeIntegration: false, sandbox: true } });
  const wc = w.webContents, out = { steps: [] };
  try {
    wc.on('did-finish-load', () => { talentAuto(wc).catch(() => {}); });
    wc.on('did-navigate-in-page', () => { talentAuto(wc).catch(() => {}); });
    w.loadURL(u).catch(() => {});
    let goes = 0;
    for (let i = 0; i < 50; i++) {
      await new Promise((r) => setTimeout(r, 1000)); if (wc.isDestroyed()) break;
      let st = null; try { st = await wc.executeJavaScript(`(() => ({ pw: !!document.querySelector('input[type=password]'), otp: !!document.querySelector(${JSON.stringify(OTP_SEL)}), url: location.href }))()`); } catch (_) { continue; }
      if (st.pw || st.otp) { if (i % 5 === 0) out.steps.push(i + 's: ' + (st.pw ? 'prihlásenie' : 'kód 2FA')); if (st.otp && i >= 12) { out.stuckOn2fa = true; out.struct = await wc.executeJavaScript(STRUCT_JS).catch(() => null); out.auto = autoLog.join(','); break; } continue; }
      if (st.url.split('#')[0] !== u.split('#')[0] && goes < 2 && i >= 3) { goes++; out.steps.push(i + 's: prechod na zoznam'); wc.loadURL(u).catch(() => {}); continue; }
      if (i >= 4) { await new Promise((r) => setTimeout(r, 2500)); out.struct = await wc.executeJavaScript(STRUCT_JS); out.ok = true; break; }
    }
    if (!out.ok && !wc.isDestroyed()) { try { out.struct = await wc.executeJavaScript(STRUCT_JS); } catch (_) {} out.auto = autoLog.join(','); }
    return out;
  } finally { try { if (!w.isDestroyed()) w.destroy(); } catch (_) {} }
});
// štruktúra stránky v už otvorenom okne Prihlášok (po ručnom prihlásení a kóde 2FA) – všetky rámy, bez osobných údajov
ipcMain.handle('rd:talentProbeWin', async () => {
  if (!talentWin || talentWin.isDestroyed()) throw new Error('Okno stránky prihlášok nie je otvorené – najprv stlačte „Otvoriť stránku“, prihláste sa a prejdite na zoznam prihlásených.');
  const wc = talentWin.webContents, frames = [];
  for (const fr of wc.mainFrame.framesInSubtree) { try { const st = await fr.executeJavaScript(STRUCT_JS); if (fr === wc.mainFrame || st.tables.length || st.repeated.length) frames.push(Object.assign({ frame: fr === wc.mainFrame ? 'hlavný' : 'vnorený' }, st)); } catch (_) {} }
  const c = credRead(), code = c.totp ? totpCode(c.totp) : '';
  return { url: wc.getURL().replace(/^(https?:\/\/[^/]+)(\/[^?#]*).*$/, '$1$2'), frames, auto: autoLog.join(','), key2fa: !c.totp ? 'nie je uložený' : (code ? 'platný (' + code.length + ' číslic)' : 'NEPLATNÝ'), creds: !!(c.user && c.pass) };
});
ipcMain.handle('rd:talentLogout', async () => {
  if (talentWin && !talentWin.isDestroyed()) talentWin.close();
  await talentSes().clearStorageData(); return true;
});
// ---- WhatsApp Web do konceptu (neoficiálne): vlastné okno, prihlásenie ostáva; appka chat iba číta (web/wacollect.js) ----
let waWin = null, waBusy = false;
const WA_URL = process.env.RDC_WA_URL || 'https://web.whatsapp.com/';
// WhatsApp pustí iba známy prehliadač: v popise smie byť len Chrome (jadro appky), nie „RundownCompanion/…“ ani „Electron/…“.
// Čistí sa hneď pri štarte (`app.userAgentFallback`) – service worker stránky popis nastavený oknu ani session neberie. Uložené časti stránky (nie prihlásenie) sa pri chybe zmažú.
// Na Macu presne ten istý popis ako v appke WhatsApp Big Sur (rovnaký Electron, rovnaké prihlásenie QR kódom).
const WA_UA = process.platform === 'darwin' ? `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36` : app.userAgentFallback;
const waSes = () => { const s = session.fromPartition('persist:whatsapp'); if (s.getUserAgent() !== WA_UA) s.setUserAgent(WA_UA); return s; };
const waFresh = async () => { const s = waSes(); await s.clearStorageData({ storages: ['serviceworkers', 'cachestorage'] }); await s.clearCache(); };
function waWindow() {
  if (waWin && !waWin.isDestroyed()) { waWin.show(); return waWin; }
  waSes();
  waWin = new BrowserWindow({ width: 1100, height: 820, title: 'WhatsApp', autoHideMenuBar: true,
    webPreferences: { partition: 'persist:whatsapp', contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } });
  const wc = waWin.webContents;
  let retried = false;      // stránka „aktualizujte Google Chrome“ uložená zo staršej verzie appky → raz načítať nanovo
  wc.on('did-finish-load', async () => {
    try {
      if (!await wc.executeJavaScript(`!document.querySelector('#pane-side, canvas') && /Google Chrome \\d+/.test(document.body.innerText)`)) return;
      log.warn('wa', 'WhatsApp odmietol prehliadač: ' + wc.getUserAgent()); if (retried) return; retried = true;
      await waFresh(); if (!wc.isDestroyed()) wc.reloadIgnoringCache();
    } catch (_) {}
  });
  // v okne ostáva iba WhatsApp; odkazy z chatu sa otvoria v prehliadači
  const inside = (u) => { try { return new URL(u).host === new URL(WA_URL).host || /(^|\.)whatsapp\.com$/.test(new URL(u).hostname); } catch (_) { return false; } };
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (ev, url) => { if (!inside(url)) { ev.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  waWin.on('closed', () => { waWin = null; });
  const w0 = waWin, go = () => { clearTimeout(again); if (!w0.isDestroyed()) w0.loadURL(WA_URL, { userAgent: WA_UA }).catch(() => {}); };
  let again = null, crashes = 0;
  // výpadok siete → oznam a nový pokus; pád stránky → načítať znova
  wc.on('did-fail-load', (ev, code, desc, url, isMain) => {
    if (!isMain || code === -3 || /^data:/.test(url)) return;
    log.warn('wa', `stránka sa nenačítala: ${code} ${desc}`);
    wc.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<!doctype html><meta charset=utf-8><body style="font:15px -apple-system,Segoe UI,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f0f2f5;color:#444"><div style="text-align:center"><h2>WhatsApp sa nepodarilo načítať</h2><p>Skontrolujte internet. O 5 sekúnd to skúsim znova…</p></div>')).catch(() => {});
    clearTimeout(again); again = setTimeout(go, 5000);
  });
  wc.on('render-process-gone', (ev, d) => { log.warn('wa', 'pád stránky: ' + d.reason); if (d.reason !== 'clean-exit' && crashes++ < 3) { clearTimeout(again); again = setTimeout(go, 1000); } });
  if (prefs.waUa === 1) go(); else { prefs.waUa = 1; savePrefs(); waFresh().catch(() => {}).then(go); }      // raz po oprave popisu prehliadača
  return waWin;
}
ipcMain.handle('rd:waOpen', () => { waWindow(); return true; });
// pri čítaní sa stránka zmenší: na obrazovku sa zmestí viac správ a konverzácií, čítanie je kratšie
const WA_ZOOM = 0.6;
const waZoom = (wc, z) => { try { if (!wc.isDestroyed()) wc.setZoomFactor(z); } catch (_) {} };
ipcMain.handle('rd:waForget', async () => { if (waWin && !waWin.isDestroyed()) waWin.close(); await session.fromPartition('persist:whatsapp').clearStorageData(); return true; });
// názvy všetkých konverzácií (zoznam vľavo sa celý prejde); číta iba názvy
ipcMain.handle('rd:waChats', async () => {
  if (waBusy) return { error: 'Počkajte, kým sa dočíta WhatsApp.' };
  waBusy = true;
  const w = waWindow(), wc = w.webContents, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    const code = fs.readFileSync(path.join(__dirname, 'web', 'wacollect.js'), 'utf8');
    const run = async (expr) => { if (w.isDestroyed()) throw new Error('Okno WhatsAppu ste zavreli.'); await wc.executeJavaScript(code); return wc.executeJavaScript(expr); };
    let r = { names: [], end: false }, empty = 0, blind = 0;
    const t0 = Date.now();
    waZoom(wc, WA_ZOOM);
    await run('window.rdwa.chats(true)');
    while (!r.end && empty < 180 && blind < 45) {          // na prihlásenie sú tri minúty; po prihlásení sa zoznam musí ukázať do 45 s
      await sleep(r.names.length ? 300 : 1000);
      r = JSON.parse(await run('window.rdwa.chats()'));
      if (!r.names.length) { empty++; if (await run('window.rdwa.loggedIn()')) blind++; }
      else w.setTitle(`WhatsApp – konverzácie: ${r.names.length}`);
    }
    w.setTitle('WhatsApp');
    log.info('wa', `zoznam konverzácií: ${r.names.length} za ${Math.round((Date.now() - t0) / 1000)} s`);
    if (r.names.length) return { names: r.names };
    log.warn('wa', 'zoznam sa neprečítal ' + await run('window.rdwa.diag()') + ' ' + await run('window.rdwa.shape()'));
    return { error: blind ? 'Ste prihlásený, ale zoznam konverzácií sa nedá prečítať. Pošlite diagnostiku: Nastavenia › Pomoc › Diagnostika.' : 'V okne WhatsAppu sa prihláste a skúste znova.' };
  } catch (err) { log.warn('wa', err.message); return { error: err.message }; } finally { waZoom(wc, 1); waBusy = false; }
});
// otvorí skupinu (alebo nechá otvorený chat), ide od konca hore, čaká na fotky a dlhé texty; vracia správy tak, ako sú na stránke
ipcMain.handle('rd:waRead', async (e, { group, days }) => {
  if (waBusy) return { error: 'Čítanie už beží.' };
  waBusy = true;
  const w = waWindow(), wc = w.webContents, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    const code = fs.readFileSync(path.join(__dirname, 'web', 'wacollect.js'), 'utf8');
    const run = async (expr) => { if (w.isDestroyed()) throw new Error('Okno WhatsAppu ste zavreli.'); await wc.executeJavaScript(code); return wc.executeJavaScript(expr); };
    let opened = false;
    const t0 = Date.now();
    waZoom(wc, WA_ZOOM);
    for (let i = 0; i < 90 && !opened; i++) { opened = await run(`window.rdwa.open(${JSON.stringify(String(group || ''))})`); if (!opened) await sleep(1000); }
    if (!opened) log.warn('wa', 'chat sa neotvoril ' + await run('window.rdwa.diag()') + ' ' + await run('window.rdwa.shape()'));
    if (!opened) return { error: group ? `Skupinu „${group}“ sa nepodarilo otvoriť. Prihláste sa v okne WhatsAppu, kliknite na skupinu a skúste znova.` : 'V okne WhatsAppu sa prihláste, otvorte chat a skúste znova.' };
    await sleep(1200); await run('window.rdwa.down()'); await sleep(800);
    let stuck = 0, waited = 0, count = 0;
    const { parsePre: olderThan, startOf } = require('./web/wa.js');
    const newest = JSON.parse(await run('window.rdwa.take(true)')).map((m) => olderThan(m.pre).date);
    const since = startOf(newest, days);
    for (let i = 0; i < 4000; i++) {
      const loading = await run('window.rdwa.pending()');
      if (loading > 0 && waited < 12) { waited++; await sleep(600); continue; }
      waited = 0;
      count = await run('window.rdwa.scan()');
      w.setTitle(`WhatsApp – čítam… ${count} správ`);
      const oldest = olderThan(await run('window.rdwa.oldest()')).date;
      if ((since && oldest && oldest < since) || stuck >= 12 || count > 5000 || (i >= 40 && !oldest)) break;      // bez dátumov sa nehľadá donekonečna
      stuck = (await run('window.rdwa.up()')) ? 0 : stuck + 1;
      await sleep(stuck ? 1500 : 450);
    }
    const chat = await run('window.rdwa.title()');
    const messages = JSON.parse(await run('window.rdwa.take(true)'));
    for (const m of messages) { m.img = +m.n ? await run(`window.rdwa.image(${JSON.stringify(m.id)})`) : ''; m.more = +m.more || 0; }
    w.setTitle('WhatsApp');
    const dated = messages.filter((m) => olderThan(m.pre).date), sample = dated.length ? dated[dated.length - 1].pre.split(']')[0].slice(0, 30) : '-';      // iba dátum a čas, bez mien
    log.info('wa', `prečítané správy: ${messages.length} (s dátumom ${dated.length}), fotky chýbajú ${messages.filter((m) => m.miss === '1').length}, ${Math.round((Date.now() - t0) / 1000)} s, zápis „${sample}“`);
    if (!messages.length || !dated.length) log.warn('wa', 'správy sa neprečítali správne ' + await run('window.rdwa.diag()') + ' ' + await run('window.rdwa.shape()'));
    return { chat, messages, since };
  } catch (err) { log.warn('wa', err.message); return { error: err.message }; } finally { waZoom(wc, 1); waBusy = false; }
});
// text do poľa na písanie v skupine; správu odošle až používateľ tlačidlom vo WhatsAppe
ipcMain.handle('rd:waCompose', async (e, { group, text }) => {
  if (waBusy) return { error: 'Počkajte, kým sa dočíta WhatsApp.' };
  waBusy = true;
  const w = waWindow(), wc = w.webContents, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    const code = fs.readFileSync(path.join(__dirname, 'web', 'wacollect.js'), 'utf8');
    const run = async (expr) => { if (w.isDestroyed()) throw new Error('Okno WhatsAppu ste zavreli.'); await wc.executeJavaScript(code); return wc.executeJavaScript(expr); };
    let opened = false;
    for (let i = 0; i < 60 && !opened; i++) { opened = await run(`window.rdwa.open(${JSON.stringify(String(group || ''))})`); if (!opened) await sleep(1000); }
    const manual = () => { clipboard.writeText(String(text)); return { error: 'Text sa nepodarilo vložiť sám. Je v schránke – vo WhatsAppe otvorte skupinu a stlačte ⌘V.' }; };
    if (!opened) return manual();
    await sleep(600); w.show(); w.focus(); wc.focus();
    await run(`window.rdwa.paste(${JSON.stringify(String(text))})`);
    await sleep(600);
    if (!(await run(`window.rdwa.composed(${JSON.stringify(String(text))})`))) return manual();
    return { chat: await run('window.rdwa.scan(), window.rdwa.title()') };
  } catch (err) { log.warn('wa', err.message); return { error: err.message }; } finally { waBusy = false; }
});
ipcMain.handle('rd:openUrl', (e, { url }) => {
  if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
  else if (/^file:\/\//i.test(url)) { let f = ''; try { f = fileURLToPath(url); } catch (_) { f = decodeURIComponent(url.replace(/^file:\/\//i, '')); } if (fs.existsSync(f)) shell.openPath(f); }
});
// e-mail štábu: PDF sa uloží do dočasného súboru; na Macu sa pokúsi vytvoriť správu v Mail.app aj s prílohou (Bcc), inak mailto + ukáže súbor
ipcMain.handle('rd:mailCompose', async (e, { to, subject, body, base64, name }) => {
  const list = (to || []).filter((x) => /^[^\s@,;<>]+@[^\s@,;<>]+$/.test(String(x)));
  if (!list.length) throw new Error('Žiadny platný e-mail.');
  let file = '';
  if (base64) { const dirT = fs.mkdtempSync(path.join(os.tmpdir(), 'rdmail-')); file = path.join(dirT, String(name || 'Dispozicie.pdf').replace(/[\\/:*?"<>|]/g, '_')); fs.writeFileSync(file, Buffer.from(base64, 'base64')); }
  if (process.platform === 'darwin') {
    const script = 'on run argv\n set subj to item 1 of argv\n set bod to item 2 of argv\n set fp to item 3 of argv\n tell application "Mail"\n set m to make new outgoing message with properties {subject:subj, content:bod, visible:true}\n tell m\n repeat with i from 4 to (count of argv)\n make new bcc recipient at end of bcc recipients with properties {address:(item i of argv)}\n end repeat\n if fp is not "" then make new attachment with properties {file name:(POSIX file fp)} at after the last paragraph of content\n end tell\n activate\n end tell\nend run';
    try {
      await new Promise((ok, no) => require('child_process').execFile('osascript', ['-e', script, String(subject || ''), String(body || ''), file].concat(list), { timeout: 60000 }, (er, so, se) => er ? no(new Error(String(se || er.message).slice(0, 300))) : ok()));
      return { how: 'mail', file };
    } catch (er) { log.error('mail', 'osascript: ' + er.message); }
  }
  const url = 'mailto:?bcc=' + list.map(encodeURIComponent).join(',') + '&subject=' + encodeURIComponent(subject || '') + '&body=' + encodeURIComponent(body || '');
  await shell.openExternal(url);
  if (file) shell.showItemInFolder(file);
  return { how: 'mailto', file };
});
ipcMain.handle('rd:prefGet', (e, { key: k }) => { const v = (prefs.web || {})[k]; if (v && typeof v === 'object' && typeof v.key === 'string' && v.key.startsWith('k:')) return Object.assign({}, v, { key: dec(v.key) }); return v == null ? null : v; });
ipcMain.handle('rd:prefSet', (e, { key: k, value }) => { prefs.web = prefs.web || {}; const v = value && typeof value === 'object' && typeof value.key === 'string' && value.key ? Object.assign({}, value, { key: enc(value.key) }) : value; prefs.web[k] = v; savePrefs(); if (k === 'theme') applyNativeTheme(); if (k === 'ncSync' || k === 'nc') getSync().now(); });
function applyNativeTheme() { const t = (prefs.web || {}).theme; nativeTheme.themeSource = t === 'light' || t === 'dark' ? t : 'system'; }
ipcMain.handle('rd:copy', (e, { text }) => { clipboard.writeText(text); });
ipcMain.handle('rd:paste', () => clipboard.readText());

// ---------- libraries: a folder per show (NA NOŽE, HOTEL SK…) in the iCloud folder, scenarios (episodes) inside ----------
// NFC: macOS / the Nextcloud app write folder names with letters like „Ž“ decomposed (Z + ˇ) – compared as text it was another library
const safeName = (n) => String(n || '').normalize('NFC').replace(/[\/\\:*?"<>|]+/g, '-').replace(/^\.+/, '').trim().slice(0, 80);
function libDir(show) { const n = safeName(show); return n ? path.join(projectsDir(), n) : projectsDir(); }
function scenarioInfo(f, st) {
  try {
    const p = RD.normalize(fs.readFileSync(f, 'utf8'));
    return { path: f, name: path.basename(f, '.rundown'), mtime: fs.statSync(f).mtimeMs, m: p.m || 0, id: p.id, kind: p.kind || '', work: !!p.work, final: !!p.final, workAt: p.workAt || 0, link: (p.link && p.link.id) || '', show: p.show, title: p.title, season: p.season, episode: p.episode, ep: RD.epCode(p),
      // iba koncept (napr. z iPhonu): zatiaľ žiadny blok a najviac jeden deň
      written: p.days.some((d) => !d.unassigned && d.blocks.length > 0),
      concept: !!p.concept && (!p.kind || p.kind === 'scen') && p.days.length <= 1 && !p.days.some((d) => d.blocks.length),
      current: !!(st && st.file === f), logs: p.days.some((d) => d.blocks.some((b) => b.log && b.log.length)), days: p.days.filter((d) => d.blocks.length).length,
      scenes: p.days.reduce((a, d) => a + d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz').length, 0) };
  } catch (_) { return null; }
}
ipcMain.handle('rd:libTree', (e) => {
  // a library (relácia) = folder in 01 LIBRARY (+ the show of scenarios found elsewhere, + libraries created empty, prefs.web.libs)
  const st = stOf(e), root = projectsDir();
  const libs = new Map();
  const add = (n, p) => { n = String(n).normalize('NFC'); const k = n.toLowerCase(); if (!libs.has(k)) libs.set(k, { name: n, path: p || libDirOf(n), files: [], meta: libMeta(n) }); return libs.get(k); };
  try { for (const x of fs.readdirSync(libRoot(), { withFileTypes: true })) if (x.isDirectory() && !x.name.startsWith('.')) add(x.name, path.join(libRoot(), x.name)); } catch (_) {}
  for (const n of (prefs.web && prefs.web.libs) || []) if (fs.existsSync(libDirOf(n))) add(n);   // záznam bez priečinka = duch (napr. zmazaná knižnica)
  // a scenario in 01 LIBRARY/<knižnica>/… belongs to that folder (not to the show written inside the file – old files would create extra libraries); elsewhere by its show
  for (const f of rundownFiles(root, 0).filter((x) => !isArchived(x) && !isSystem(x)).map((x) => scenarioInfo(x, st)).filter(Boolean)) { const rp = relParts(f.path); add(rp[0] === L_LIB && rp.length >= 3 ? rp[1] : (safeName(f.show) || 'Bez relácie')).files.push(f); }
  const out = [...libs.values()];
  for (const l of out) l.files.sort((a, b) => b.mtime - a.mtime);
  out.sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  const arcFiles = rundownFiles(root, 0).filter((x) => isArchived(x) && !isSystem(x));
  out.push({ name: 'Archív', path: libRoot(), archive: true, files: arcFiles.map((f) => scenarioInfo(f, st)).filter(Boolean).sort((a, b) => b.mtime - a.mtime) });
  return out;
});
// library.json v priečinku knižnice: {color, logo (názov súboru), stars, crew}; logo = data URL pre web
function libMeta(name) {
  const d = libDirOf(name); let m = {};
  try { m = JSON.parse(fs.readFileSync(path.join(d, 'library.json'), 'utf8')) || {}; } catch (_) {}
  let logo = ''; try { const lf = m.logo && path.join(d, m.logo); if (lf && fs.existsSync(lf)) logo = 'data:image/' + (/\.png$/i.test(lf) ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(lf).toString('base64'); } catch (_) {}
  return { color: m.color || '', logo, stars: m.stars || '', crew: !!m.crew };
}
// shared lists of a library: 03 CREW/<knižnica>/crew.json, 04 STARS/<knižnica>/stars.json ('' = all libraries: 03 CREW/crew.json…)
const crewFile = (lib) => path.join(projectsDir(), L_CREW, ...(lib ? [safeName(lib)] : []), 'crew.json');
const starsFile = (lib) => path.join(projectsDir(), L_STARS, ...(lib ? [safeName(lib)] : []), 'stars.json');
const locFile = () => path.join(projectsDir(), L_LOC, 'locations.json');
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) || {}; } catch (_) { return {}; } };
function writeJson(f, o) { fs.mkdirSync(path.dirname(f), { recursive: true }); writeAtomic(f, JSON.stringify(o, null, 1)); }
ipcMain.handle('rd:libCreate', (e, { name, color, logo, stars, crew }) => {
  const n = safeName(name); if (!n) throw new Error('Zadajte názov knižnice.');
  const d = libDirOf(n);
  if (fs.existsSync(path.join(d, 'library.json'))) throw new Error('Knižnica s týmto názvom už existuje.');
  for (const sub of ['', 'ARCHIVE', 'CASTING']) fs.mkdirSync(path.join(d, sub), { recursive: true });
  const meta = { format: 'rundown-companion-library', version: 1, name: n, color: /^#[0-9a-f]{6}$/i.test(color || '') ? color : '', logo: '', stars: stars || '', crew: !!crew, m: Date.now() };
  const mm = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(String(logo || ''));
  if (mm) { meta.logo = 'logo.' + (mm[1].toLowerCase() === 'png' ? 'png' : 'jpg'); fs.writeFileSync(path.join(d, meta.logo), Buffer.from(mm[2], 'base64')); }
  // postavy: '' = nenačítať, '*' = zo všetkých knižníc, inak z knižnice s týmto názvom; štáb: z adresára štábu (všeobecný)
  if (stars) {
    const lst = stars === '*' ? (() => { const all = readJson(starsFile('')); let out = all.people || []; try { for (const x of fs.readdirSync(path.join(projectsDir(), L_STARS), { withFileTypes: true })) if (x.isDirectory()) out = out.concat(readJson(starsFile(x.name)).people || []); } catch (_) {} return out; })() : (readJson(starsFile(stars)).people || []);
    const seen = new Set(); writeJson(starsFile(n), { format: 'rundown-companion-stars', version: 1, people: lst.filter((x) => x && x.id && !seen.has(x.id) && seen.add(x.id)), gone: {} });
  }
  if (crew) writeJson(crewFile(n), { format: 'rundown-companion-crew', version: 1, crew: readJson(crewFile('')).crew || [], gone: {} });
  writeJson(path.join(d, 'library.json'), meta);
  prefs.web = prefs.web || {}; prefs.web.libs = [...new Set([...(prefs.web.libs || []), n])]; savePrefs(); backupSoon(); buildMenu();
  return { path: d, name: n };
});
// casting prezentácie: <knižnica>/CASTING/<názov>.presentation.json (snímok projektu: podnik, miesto, postavy, údaje, snímky) – z nich sa dá založiť scenár
ipcMain.handle('rd:castingSave', (e, { show, name, text }) => {
  if (!fs.existsSync(libDirOf(show))) return '';      // prezentácia nezakladá novú knižnicu (napr. nový neuložený scenár s názvom relácie)
  const d = path.join(libDirOf(show), 'CASTING'); fs.mkdirSync(d, { recursive: true });
  const f = path.join(d, (safeName(name) || 'Prezentácia') + '.presentation.json'); writeAtomic(f, String(text || '')); backupSoon(); return f;
});
// presentations are classified separately from the scenarios: library (folder CASTING of the library) + season / episode
ipcMain.handle('rd:castingMeta', (e, { path: f, season, episode }) => {
  if (!inProjects(f) || !/\.presentation\.json$/i.test(f) || !fs.existsSync(f)) throw new Error('Prezentácia sa nenašla.');
  const j = readJson(f); j.season = String(season || ''); j.episode = String(episode || ''); writeJson(f, j); backupSoon(); return true;
});
ipcMain.handle('rd:castingMove', async (e, { path: f, show }) => {
  const n = safeName(show); if (!n) throw new Error('Zadajte knižnicu.');
  if (!inProjects(f) || !/\.presentation\.json$/i.test(f) || !fs.existsSync(f)) throw new Error('Prezentácia sa nenašla.');
  const dir = path.join(libDirOf(n), 'CASTING');
  if (path.resolve(path.dirname(f)) === path.resolve(dir)) return { path: f };
  fs.mkdirSync(dir, { recursive: true });
  let to = path.join(dir, path.basename(f)), k = 2; while (fs.existsSync(to)) to = path.join(dir, path.basename(f).replace(/\.presentation\.json$/i, ` ${k++}.presentation.json`));
  const j = readJson(f); j.show = n;
  await syncSafe([f], async () => { writeJson(to, j); fs.unlinkSync(f); });
  prefs.web = prefs.web || {}; if (!(prefs.web.libs || []).some((x) => x.toLowerCase() === n.toLowerCase())) { prefs.web.libs = [...(prefs.web.libs || []), n]; savePrefs(); }
  backupSoon(); return { path: to };
});
ipcMain.handle('rd:castingDelete', async (e, { path: f }) => {
  if (!inProjects(f) || !/\.presentation\.json$/i.test(f) || !fs.existsSync(f)) throw new Error('Prezentácia sa nenašla.');
  await syncSafe([path.resolve(f)], async () => { try { await shell.trashItem(path.resolve(f)); } catch (_) { fs.unlinkSync(f); } });
  return true;
});
ipcMain.handle('rd:castingList', (e, { show }) => {
  const d = path.join(libDirOf(show), 'CASTING'); let out = [];
  try { out = fs.readdirSync(d).filter((n) => /\.presentation\.json$/i.test(n)).map((n) => { const f = path.join(d, n); const j = readJson(f); return { path: f, name: n.replace(/\.presentation\.json$/i, ''), title: j.title || '', mtime: fs.statSync(f).mtimeMs, slides: ((j.pres && j.pres.slides) || []).length, people: (j.people || []).length, season: j.season || '', episode: j.episode || '', id: j.id || '' }; }); } catch (_) {}
  return out.sort((a, b) => b.mtime - a.mtime);
});
ipcMain.handle('rd:castingRead', (e, { path: f }) => { if (!inProjects(f) || !/\.presentation\.json$/i.test(f)) throw new Error('Prezentácia sa nenašla.'); return fs.readFileSync(f, 'utf8'); });
ipcMain.handle('rd:libMeta', (e, { name }) => libMeta(name));
// a library is the show of its scenarios: rename = new show in every scenario of it; move = new show of one scenario.
// An open scenario is changed in its window (event 'setShow'), the others in the file (atomic, newer m).
function setShowOf(f, show) {
  for (const st of wins.values()) if (st.file && path.resolve(st.file) === path.resolve(f) && st.win && !st.win.isDestroyed()) { st.win.webContents.send('rd:event', 'setShow', show); return; }
  const p = RD.normalize(fs.readFileSync(f, 'utf8')); p.show = show; p.m = Date.now();
  writeAtomic(f, RD.serialize(p));
}
// season / episode typed by hand (SxxExx in the archive or the library browser): an open scenario changes in its window, a closed one in the file
ipcMain.handle('rd:scenarioSetEp', (e, { path: f, season, episode }) => {
  const file = path.resolve(String(f || '')); if (!inProjects(file) || !/\.rundown$/i.test(file) || !fs.existsSync(file)) throw new Error('Scenár sa nenašiel.');
  const se = String(season || '').replace(/\D/g, '').slice(0, 3), ep = String(episode || '').replace(/\D/g, '').slice(0, 3);
  for (const st of wins.values()) if (st.file && path.resolve(st.file) === file && st.win && !st.win.isDestroyed()) { st.win.webContents.send('rd:event', 'setEp', { season: se, episode: ep }); return true; }
  const p = RD.normalize(fs.readFileSync(file, 'utf8')); p.season = se; p.episode = ep; p.m = Date.now();
  writeAtomic(file, RD.serialize(p)); log.info('epizoda', `${path.relative(projectsDir(), file)}: S${se}E${ep}`); backupSoon(); return true;
});
ipcMain.handle('rd:libDelete', async (e, { name }) => {
  // zmaže knižnicu: jej priečinok a všetky jej scenáre idú do Koša (dajú sa vrátiť), zo zoznamu zmizne
  const n = safeName(name); if (!n) throw new Error('Chýba názov knižnice.');
  const root = projectsDir(), st = stOf(e), d = libDirOf(n);
  const mine = rundownFiles(root, 0).filter((f) => !isArchived(f) && !isSystem(f)).filter((f) => { const i = scenarioInfo(f); return i && (safeName(i.show) || 'Bez relácie').toLowerCase() === n.toLowerCase(); });
  if (st && st.file && mine.includes(st.file)) throw new Error('Jeden zo scenárov tejto knižnice je práve otvorený – najprv ho zatvorte alebo otvorte iný.');
  // všetky súbory knižnice si zapamätáme ako zmazané – inak ich Nextcloud / záloha vrátia a knižnica sa objaví znova
  const gone = [], walk = (p) => { try { const s = fs.statSync(p); if (s.isDirectory()) { for (const x of fs.readdirSync(p)) walk(path.join(p, x)); } else gone.push(path.relative(root, p).split(path.sep).join('/')); } catch (_) {} };
  for (const f of mine) walk(path.dirname(f) === root ? f : (f.startsWith(d + path.sep) ? d : path.dirname(f)));
  walk(d);
  const S = syncOn() ? getSync() : null, M = mirrorOn() ? getMirror() : null;
  if (S) await S.pause(); if (M) M.pause();
  try {
    for (const f of mine) { if (f.startsWith(d + path.sep)) continue; const dir = path.dirname(f); try { if (path.dirname(dir) === libRoot() || dir === root) await shell.trashItem(f); else await shell.trashItem(dir); } catch (_) {} }
    if (fs.existsSync(d) && path.dirname(d) === libRoot()) await shell.trashItem(d);
  } finally {
    const uniq = [...new Set(gone)];
    getSync().dropped(uniq); if (S) S.resume();
    getMirror().dropped(uniq); if (M) M.resume();
  }
  prefs.web = prefs.web || {}; prefs.web.libs = (prefs.web.libs || []).filter((x) => x.toLowerCase() !== n.toLowerCase()); savePrefs(); backupSoon(); buildMenu();
  return { ok: true, n: mine.length };
});
// library logo: saved as <knižnica>/logo.png (library.json) and copied into every scenario of the library (open windows get an event, closed files are rewritten)
ipcMain.handle('rd:libLogo', (e, { name, logo, old }) => {
  const n = safeName(name); if (!n) throw new Error('Chýba názov knižnice.');
  const mm = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(String(logo || ''));
  if (logo && !mm) throw new Error('Logo musí byť PNG alebo JPG.');
  const d = libDirOf(n); fs.mkdirSync(d, { recursive: true });
  const jf = path.join(d, 'library.json'), meta = readJson(jf);
  for (const x of ['logo.png', 'logo.jpg']) { try { fs.unlinkSync(path.join(d, x)); } catch (_) {} }
  if (mm) { meta.logo = 'logo.' + (mm[1].toLowerCase() === 'png' ? 'png' : 'jpg'); fs.writeFileSync(path.join(d, meta.logo), Buffer.from(mm[2], 'base64')); } else meta.logo = '';
  if (!meta.format) Object.assign(meta, { format: 'rundown-companion-library', version: 1, name: n });
  meta.m = Date.now(); writeJson(jf, meta);
  let count = 0;
  for (const it of showFiles(n)) {
    try {
      const open = [...wins.values()].find((st) => st.file && path.resolve(st.file) === path.resolve(it.file) && st.win && !st.win.isDestroyed());
      if (open) { open.win.webContents.send('rd:event', 'libLogo', { show: n, logo: logo || '', old: old || '' }); count++; continue; }
      const p = RD.normalize(fs.readFileSync(it.file, 'utf8'));
      if (logo ? p.logo === logo : (!old || p.logo !== old)) continue;
      p.logo = logo || ''; p.m = Date.now(); writeAtomic(it.file, RD.serialize(p)); count++;
    } catch (_) {}
  }
  backupSoon(); buildMenu();
  return { count };
});
ipcMain.handle('rd:libRename', (e, { from, to }) => {
  const a = safeName(from), b = safeName(to); if (!a || !b) throw new Error('Zadajte názov knižnice.');
  const root = projectsDir(); let n = 0;
  for (const f of rundownFiles(root, 0).filter((x) => !isArchived(x) && !isSystem(x))) {
    const i = scenarioInfo(f); if (!i || (safeName(i.show) || 'Bez relácie').toLowerCase() !== a.toLowerCase()) continue;
    setShowOf(f, b); n++;
  }
  prefs.web = prefs.web || {}; prefs.web.libs = [...new Set((prefs.web.libs || []).map((x) => x.toLowerCase() === a.toLowerCase() ? b : x))]; savePrefs();
  if (a.toLowerCase() !== b.toLowerCase()) for (const base of [libRoot(), path.join(root, L_CREW), path.join(root, L_STARS)]) { try { const s1 = path.join(base, a), s2 = path.join(base, b); if (fs.existsSync(s1) && !fs.existsSync(s2)) { const g = goneOf([s1]); fs.renameSync(s1, s2); told(g); } } catch (_) {} }
  // the address book of the show goes along (only when the new name is free)
  for (const base of [path.join(root, ADDRD), root]) { const s1 = path.join(base, a), s2 = path.join(base, b); try { if (a.toLowerCase() !== b.toLowerCase() && fs.existsSync(path.join(s1, 'adresar.json')) && !fs.existsSync(s2)) fs.renameSync(s1, s2); } catch (_) {} }
  buildMenu(); return { count: n };
});
ipcMain.handle('rd:scenarioSetShow', async (e, { path: f, show }) => {
  const b = safeName(show); if (!b) throw new Error('Zadajte názov knižnice.');
  const file = path.resolve(String(f || '')); if (path.relative(projectsDir(), file).startsWith('..') || !/\.rundown$/i.test(file)) throw new Error('Scenár nie je v priečinku projektov.');
  // the library it leaves stays in the browser even when it is empty now
  try { const i = scenarioInfo(file); const a = i && safeName(i.show); if (a) { prefs.web = prefs.web || {}; if (!(prefs.web.libs || []).some((x) => x.toLowerCase() === a.toLowerCase())) { prefs.web.libs = [...(prefs.web.libs || []), a]; savePrefs(); } } } catch (_) {}
  setShowOf(file, b);
  // the library is the folder 01 LIBRARY/<knižnica> → the scenario (its folder, when it is alone in it) moves there; open windows follow
  const lib = libDirOf(b); fs.mkdirSync(lib, { recursive: true });
  let to = file;
  const inLib = path.dirname(path.dirname(file)) === lib || path.dirname(file) === lib;
  if (!inLib) {
    const single = fs.readdirSync(path.dirname(file)).filter((n) => /\.rundown$/i.test(n)).length === 1;
    const whole = inScenarioFolder(file) && single;
    to = await syncSafe([whole ? path.dirname(file) : file], async () => whole ? path.join(moveFolder(path.dirname(file), lib), path.basename(file)) : moveScenario(file, uniqueDir(path.join(lib, folderName(titleOf(file), file)))));
  }
  prefs.web = prefs.web || {}; if (!(prefs.web.libs || []).some((x) => x.toLowerCase() === b.toLowerCase())) { prefs.web.libs = [...(prefs.web.libs || []), b]; savePrefs(); }
  log.info('presun', `${path.relative(projectsDir(), file)} → ${path.relative(projectsDir(), to)}`);
  buildMenu(); backupSoon();
  return { ok: true, path: to };
});
// delete a scenario from the projects browser = move it to the Trash / Recycle Bin (it can be put back from there)
ipcMain.handle('rd:trashScenario', async (e, { path: f, force }) => {
  const t = path.resolve(String(f || ''));
  if (!inProjects(t) || !/\.rundown$/i.test(t) || !fs.existsSync(t)) throw new Error('Scenár sa nenašiel.');
  const me = stOf(e);
  for (const st of [...wins.values()]) if (st.file && path.resolve(st.file) === t) {
    if (!force) throw new Error('Scenár je otvorený – najprv ho zatvorte.');
    unwatch(st); st.file = null; st.isNew = true; st.touched = false;       // the open window lets go of the file (nothing is written back)
    if (st === me) { setRep(st.win, ''); st.win.setTitle('Rundown Companion'); } else { try { st.win.close(); } catch (_) {} }
  }
  // a scenario folder that holds only this scenario goes to the Trash as a whole (with its attachments), otherwise only the file
  log.info('kos', path.relative(projectsDir(), t) + (force ? ' (otvorený)' : ''));
  let target = t;
  try { if (inScenarioFolder(t) && fs.readdirSync(path.dirname(t)).filter((n) => /\.rundown$/i.test(n)).length === 1) target = path.dirname(t); } catch (_) {}
  try { await syncSafe([target], () => shell.trashItem(target)); }
  catch (err) {            // Trash not available (e.g. a synced / network folder) → our own recoverable folder, nothing is lost
    const keep = path.join(projectsDir(), L_SYS, 'KOS', vstamp(Date.now())); fs.mkdirSync(keep, { recursive: true });
    fs.renameSync(target, path.join(keep, path.basename(target)));
  }
  buildMenu(); backupSoon();
  return true;
});
// archive a scenario = move it to <projects>/Archív/<RELÁCIA>/ (leaves the library, stays in the archive); restore = back to its library
function moveScenario(f, dir) {
  const t = path.resolve(String(f || ''));
  if (!inProjects(t) || !/\.rundown$/i.test(t) || !fs.existsSync(t)) throw new Error('Scenár sa nenašiel.');
  fs.mkdirSync(dir, { recursive: true });
  if (path.dirname(t) === path.resolve(dir)) return t;
  const to = uniqueFile(dir, path.basename(t, '.rundown'), '.rundown');
  const open = [...wins.values()].find((st) => st.file && path.resolve(st.file) === t);
  if (open) unwatch(open);
  fs.renameSync(t, to);
  if (open) { open.file = to; watch(open); setRep(open.win, to); addRecent(to); }
  if (shareSrv) shareSrv.moved(t, to);
  buildMenu(); return to;
}
const showOf = (f) => { try { return RD.normalize(fs.readFileSync(f, 'utf8')).show; } catch (_) { return ''; } };
// the library of a scenario = the folder of 01 LIBRARY it is in (as the browser shows it); outside 01 LIBRARY its show
const libNameOf = (f) => { const r = relParts(f); return r[0] === L_LIB && r.length >= 3 && !ARC_SEG.test(r[1]) ? r[1] : showOf(f); };
ipcMain.handle('rd:archiveMove', (e, { path: f }) => {
  const arc = path.join(libDirOf(libNameOf(f)), 'ARCHIVE');          // <knižnica>/ARCHIVE/<scenár>/
  const whole = inScenarioFolder(f) && fs.readdirSync(path.dirname(f)).filter((n) => /\.rundown$/i.test(n)).length === 1;
  log.info('archiv', 'archivovať ' + path.relative(projectsDir(), path.resolve(String(f || ''))));
  return syncSafe([whole ? path.dirname(f) : f], async () => {
    if (whole) { const to = moveFolder(path.dirname(f), arc); return { path: path.join(to, path.basename(f)) }; }
    return { path: moveScenario(f, uniqueDir(path.join(arc, folderName(titleOf(f), f)))) };
  });
});
ipcMain.handle('rd:archiveRestore', (e, { path: f }) => {
  const dir = path.dirname(path.resolve(String(f || ''))), lib = libDirOf(libNameOf(f));
  const single = fs.readdirSync(dir).filter((n) => /\.rundown$/i.test(n)).length === 1;
  const whole = single && [path.join(projectsDir(), ARCHIVE), path.join(lib, 'ARCHIVE')].includes(path.dirname(dir));
  log.info('archiv', 'vrátiť ' + path.relative(projectsDir(), path.resolve(String(f || ''))));
  return syncSafe([whole ? dir : path.resolve(String(f || ''))], async () => {
    if (whole) { const to = moveFolder(dir, lib); return { path: path.join(to, path.basename(f)) }; }
    return { path: moveScenario(f, uniqueDir(path.join(lib, folderName(titleOf(f), f)))) };
  });
});
ipcMain.handle('rd:libReveal', (e, { path: f }) => { const t = f ? path.resolve(f) : projectsDir(); if (t === projectsDir() || inProjects(t)) shell.showItemInFolder(t); });
// open a scenario in this window (project browser)
ipcMain.handle('rd:openHere', (e, { path: f }) => {
  const st = stOf(e); if (!st || !inProjects(f)) throw new Error('Súbor nie je v priečinku projektov.');
  for (const o of wins.values()) if (o !== st && o.file === f) { if (o.win.isMinimized()) o.win.restore(); o.win.show(); o.win.focus(); o.win.webContents.send('rd:event', 'showDoc'); return { other: true }; }
  const text = fs.readFileSync(f, 'utf8'); RD.normalize(text);
  unwatch(st); st.file = f; st.isNew = false; watch(st); setRep(st.win, f); addRecent(f);
  st.win.setTitle(path.basename(f, '.rundown') + ' — Rundown Companion');
  return { text, name: path.basename(f), path: f };
});
// new empty scenario in this window, saved into the library on the first edit
ipcMain.handle('rd:newHere', (e) => { const st = stOf(e); if (!st) return false; unwatch(st); st.file = null; st.isNew = true; setRep(st.win, ''); st.win.setTitle('Rundown Companion'); return true; });
// move the open scenario into the library of its show (after the show name changed)
ipcMain.handle('rd:moveToLibrary', (e, { show }) => {
  const st = stOf(e); if (!st || !st.file) return null;
  if (st.file) return st.file;   // libraries are the show of the scenario now – the file stays in its folder
  const dir = libDir(show); if (path.dirname(st.file) === dir) return st.file;
  fs.mkdirSync(dir, { recursive: true });
  const to = uniqueFile(dir, path.basename(st.file, '.rundown'), '.rundown');
  const from = st.file;
  unwatch(st); fs.renameSync(st.file, to); st.file = to; watch(st); setRep(st.win, to); addRecent(to);
  if (shareSrv) shareSrv.moved(from, to);
  return to;
});
ipcMain.handle('rd:pickFile', async (e, { title }) => {
  const st = stOf(e);
  const r = await dialog.showOpenDialog(st.win, { title: title || 'Vybrať súbor', properties: ['openFile'] });
  return r.canceled || !r.filePaths[0] ? '' : pathToFileURL(r.filePaths[0]).href;
});

// ---------- Videos: upload of big files (streamed from disk, never whole in memory) to Vimeo (tus, into a chosen folder) or Nextcloud (WebDAV) ----------
const upEmit = (st, data) => { try { if (st && st.win && !st.win.isDestroyed()) st.win.webContents.send('rd:event', 'upProg', data); } catch (_) {} };
ipcMain.handle('rd:videoPick', async (e) => {
  const st = stOf(e);
  const r = await dialog.showOpenDialog(st.win, { title: 'Vyberte video', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Video', extensions: ['mp4', 'mov', 'm4v', 'mkv', 'avi', 'webm', 'mts', 'mxf'] }, { name: 'Všetky súbory', extensions: ['*'] }] });
  if (r.canceled) return [];
  return r.filePaths.map((f) => ({ path: f, name: path.basename(f), size: fs.statSync(f).size }));
});
const readChunk = async (file, pos, len) => { const fh = await fs.promises.open(file, 'r'); try { const b = Buffer.alloc(len); const { bytesRead } = await fh.read(b, 0, len, pos); return b.subarray(0, bytesRead); } finally { await fh.close(); } };
const vimeoApi = async (token, method, url, body) => {
  const r = await net.fetch(url.startsWith('http') ? url : (process.env.RDC_VIMEO_BASE || 'https://api.vimeo.com') + url, { method, headers: { Authorization: 'bearer ' + token, Accept: 'application/vnd.vimeo.*+json;version=3.4', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
  if (r.status === 401 || r.status === 403) throw new Error('Vimeo odmietol token – potrebuje práva Upload, Edit, Create (a Private). Vytvorte nový token vo Vimeo › Developer › My apps.');
  if (r.status >= 400) throw new Error((j && (j.developer_message || j.error)) || 'Vimeo HTTP ' + r.status);
  return j || {};
};
ipcMain.handle('rd:vimeoUpload', async (e, { path: file, name, token, folder, newFolder, privacy, id }) => {
  const st = stOf(e), size = fs.statSync(file).size, emit = (p, msg) => upEmit(st, { id, p, msg });
  emit(0, 'Vimeo: zakladám nahrávanie…');
  const v = await vimeoApi(token, 'POST', '/me/videos', { upload: { approach: 'tus', size }, name: name || path.basename(file), privacy: { view: privacy || 'unlisted' } });
  const link = v.upload && v.upload.upload_link; if (!link) throw new Error('Vimeo nevrátil adresu na nahrávanie.');
  const CH = 16 * 1024 * 1024; let off = 0, fails = 0;
  while (off < size) {
    const buf = await readChunk(file, off, Math.min(CH, size - off));
    try {
      const r = await net.fetch(link, { method: 'PATCH', headers: { 'Tus-Resumable': '1.0.0', 'Upload-Offset': String(off), 'Content-Type': 'application/offset+octet-stream' }, body: buf });
      if (r.status >= 300) throw new Error('HTTP ' + r.status);
      off = parseInt(r.headers.get('upload-offset'), 10) || off + buf.length; fails = 0;
    } catch (err) {
      if (++fails > 4) throw new Error('Nahrávanie na Vimeo zlyhalo: ' + err.message);
      try { const h = await net.fetch(link, { method: 'HEAD', headers: { 'Tus-Resumable': '1.0.0' } }); off = parseInt(h.headers.get('upload-offset'), 10) || off; } catch (_) {}
      await new Promise((r) => setTimeout(r, 1500 * fails));
    }
    emit(off / size, `Vimeo: ${Math.round(off / size * 100)} % (${Math.round(off / 1048576)} z ${Math.round(size / 1048576)} MB)`);
  }
  const vid = String(v.uri || '').split('/').pop();
  let fid = folder;
  if (!fid && newFolder) { const c = await vimeoApi(token, 'POST', '/me/projects', { name: newFolder }); fid = String(c.uri || '').split('/').pop(); }
  if (fid && vid) { emit(1, 'Vimeo: presúvam do zložky…'); await vimeoApi(token, 'PUT', `/me/projects/${fid}/videos/${vid}`); }
  emit(1, 'Hotovo');
  return { url: v.link || 'https://vimeo.com/' + vid, uri: v.uri, folder: fid || '' };
});
ipcMain.handle('rd:ncUploadFile', async (e, { path: file, remote, id }) => {
  const st = stOf(e);
  const n = prefs.web && prefs.web.nc; if (!n || !n.server || !n.user || !n.key) throw new Error('Najprv sa prihláste do Nextcloudu.');
  const pass = typeof n.key === 'string' && n.key.startsWith('k:') ? dec(n.key) : n.key;
  const base = String(n.server).trim().replace(/\/+$/, '').replace(/\/index\.php$/, '') + '/remote.php/dav/files/' + encodeURIComponent(n.user);
  const enc = (p) => p.split('/').map(encodeURIComponent).join('/'), auth = 'Basic ' + Buffer.from(n.user + ':' + pass).toString('base64');
  const size = fs.statSync(file).size, dir = '/' + String(remote).split('/').filter(Boolean).slice(0, -1).join('/');
  let acc = ''; for (const seg of dir.split('/').filter(Boolean)) { acc += '/' + seg; await net.fetch(base + enc(acc), { method: 'MKCOL', headers: { Authorization: auth } }).catch(() => {}); }
  upEmit(st, { id, p: 0, msg: 'Nextcloud: nahrávam…' });
  // chunked upload (Nextcloud „chunking v2“): works for any size and survives a restart of the connection
  const up = `${new URL(base).origin}${new URL(base).pathname.replace(/files\/.*$/, '')}uploads/${encodeURIComponent(n.user)}/rd-${Date.now()}`;
  const hdr = { Authorization: auth }, dest = base + enc(remote);
  let ok = (await net.fetch(up, { method: 'MKCOL', headers: Object.assign({ Destination: dest }, hdr) })).status < 300;
  if (!ok) {   // no chunking support → one streamed PUT
    const r = await net.fetch(dest, { method: 'PUT', headers: Object.assign({ 'Content-Length': String(size) }, hdr), body: require('stream').Readable.toWeb(fs.createReadStream(file)), duplex: 'half' });
    if (r.status >= 300) throw new Error('Nextcloud HTTP ' + r.status);
    upEmit(st, { id, p: 1, msg: 'Hotovo' }); return { path: remote };
  }
  const CH = 20 * 1024 * 1024; let off = 0, k = 1;
  while (off < size) {
    const buf = await readChunk(file, off, Math.min(CH, size - off));
    let tries = 0;
    for (;;) { try { const r = await net.fetch(`${up}/${String(k).padStart(5, '0')}`, { method: 'PUT', headers: Object.assign({ Destination: dest }, hdr), body: buf }); if (r.status >= 300) throw new Error('HTTP ' + r.status); break; } catch (err) { if (++tries > 3) throw new Error('Nextcloud: ' + err.message); await new Promise((r) => setTimeout(r, 1500 * tries)); } }
    off += buf.length; k++; upEmit(st, { id, p: off / size, msg: `Nextcloud: ${Math.round(off / size * 100)} % (${Math.round(off / 1048576)} z ${Math.round(size / 1048576)} MB)` });
  }
  const r = await net.fetch(`${up}/.file`, { method: 'MOVE', headers: Object.assign({ Destination: dest }, hdr) });
  if (r.status >= 300) throw new Error('Nextcloud nezložil súbor (HTTP ' + r.status + ').');
  upEmit(st, { id, p: 1, msg: 'Hotovo' }); return { path: remote };
});
// ---------- archive: every scenario in the iCloud folder (and its subfolders, e.g. „Archív“) ----------
// folders in the projects folder (Rundown Companion): 01 Rundown/<scenár>/ (scenár + PDF dispozícií), 02 Addressbook (adresáre štábu a účinkujúcich),
// 03 Archive (archivované a importované), 04 System (série, archív dispozícií, verzie a ostatné).
// Existing files are never moved (the user reorganises them by hand) – every list reads both layouts: old <RELÁCIA>/, Archív/ and loose files still work.
const RUN = '01 Rundown', ADDRD = '02 Addressbook', ARCHIVE = '03 Archive', SYSD = '04 System', OLD_ARCHIVE = 'Archív';
const libRoot = () => path.join(projectsDir(), L_LIB);
const libDirOf = (show) => path.join(libRoot(), safeName(show) || 'Bez relácie');
const runDir = (show) => (show === undefined ? path.join(projectsDir(), RUN) : libDirOf(show));   // bez parametra = staré 01 Rundown
const showOfText = (t) => { try { return JSON.parse(t).show || ''; } catch (_) { return ''; } };
const ARCHIVES = [ARCHIVE, OLD_ARCHIVE];
const topOf = (f) => path.relative(projectsDir(), path.resolve(String(f || ''))).split(path.sep)[0];
const relParts = (f) => path.relative(projectsDir(), path.resolve(String(f || ''))).split(path.sep);
const ARC_SEG = /^(archive|archív|archiv|03 archive)$/i;
const isArchived = (f) => relParts(f).slice(0, -1).some((x) => ARC_SEG.test(x));
const isSystem = (f) => topOf(f) === SYSD || topOf(f) === L_SYS;
function uniqueDir(base) { let d = base, n = 2; while (fs.existsSync(d)) d = `${base} ${n++}`; return d; }
const titleOf = (f) => { try { return RD.normalize(fs.readFileSync(f, 'utf8')).title; } catch (_) { return ''; } };
const folderName = (title, file) => safeName(title) || safeName(String(path.basename(file || '', '.rundown')).replace(/^NANOZE[_\s-]*/i, '').replace(/[_\s-]*\d{8}([_\s-]*\d{4})?$/, '').replace(/_+/g, ' ')) || 'Bez názvu';
const inScenarioFolder = (f) => { if (!f) return false; const d = path.dirname(path.dirname(f)); return d === runDir() || path.dirname(d) === libRoot(); };
function moveFolder(src, parent) {              // a scenario folder with everything in it; open windows follow
  fs.mkdirSync(parent, { recursive: true });
  const to = uniqueDir(path.join(parent, path.basename(src)));
  const open = [...wins.values()].filter((st) => st.file && path.dirname(st.file) === src);
  for (const st of open) unwatch(st);
  fs.renameSync(src, to);
  for (const st of open) { const from = st.file; st.file = path.join(to, path.basename(st.file)); watch(st); setRep(st.win, st.file); addRecent(st.file); if (shareSrv) shareSrv.moved(from, st.file); }
  buildMenu(); return to;
}
// the scenario folder follows the title (8 s after the last change, only a folder of its own)
function renameScenarioFolder(st, title) {
  try {
    if (!st.file || !inScenarioFolder(st.file)) return;
    const dir = path.dirname(st.file), want = safeName(title);
    if (!want || path.basename(dir) === want) return;
    if (fs.readdirSync(dir).some((n) => /\.rundown$/i.test(n) && path.join(dir, n) !== st.file)) return;
    const to = path.join(path.dirname(dir), want); if (fs.existsSync(to)) return;
    const from = st.file, gone = goneOf([dir]);
    unwatch(st); fs.renameSync(dir, to); told(gone);
    let f = path.join(to, path.basename(from));
    try { const base = RD.fileBase(RD.normalize(fs.readFileSync(f, 'utf8'))).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, ''); if (base && base + '.rundown' !== path.basename(f)) { const nf = uniqueFile(to, base, '.rundown'); fs.renameSync(f, nf); try { fs.renameSync(f + '.bak', nf + '.bak'); } catch (_) {} f = nf; } } catch (_) {}
    st.file = f; st.lastWrite = Date.now(); watch(st); setRep(st.win, f); addRecent(f); if (shareSrv) shareSrv.moved(from, f);
    st.win.setTitle(path.basename(f, '.rundown') + ' — Rundown Companion'); buildMenu(); backupSoon();
  } catch (_) {}
}
function rundownFiles(dir, depth) {
  let out = [];
  let list = []; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return out; }
  for (const x of list) {
    if (x.isFile() && /\.rundown$/i.test(cloudph.ph(x.name))) { cloudph.fetch(path.join(dir, cloudph.ph(x.name))); continue; }   // only in iCloud → ask macOS to download it
    if (x.name.startsWith('.')) continue;
    const f = path.join(dir, x.name);
    if (x.isDirectory() && depth < 6) out = out.concat(rundownFiles(f, depth + 1));
    else if (x.isFile() && /\.rundown$/i.test(x.name)) out.push(f);
  }
  return out;
}
const inProjects = (f) => { const r = path.relative(projectsDir(), path.resolve(String(f || ''))); return !!r && !r.startsWith('..') && !path.isAbsolute(r); };
ipcMain.handle('rd:archiveList', (e) => {
  const st = stOf(e);
  return rundownFiles(projectsDir(), 0).map((f) => {
    try {
      const p = RD.normalize(fs.readFileSync(f, 'utf8'));
      return { path: f, name: path.basename(f, '.rundown'), folder: path.relative(projectsDir(), path.dirname(f)), mtime: fs.statSync(f).mtimeMs, id: p.id, show: p.show, title: p.title, season: p.season, episode: p.episode,
        archived: isArchived(f),
        current: !!(st && st.file === f), logs: p.days.some((d) => d.blocks.some((b) => b.log && b.log.length)),
        days: p.days.map((d) => ({ id: d.id, label: d.label, title: d.title, date: d.date, scenes: d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz').length })) };
    } catch (_) { return null; }
  }).filter(Boolean).sort((a, b) => b.mtime - a.mtime);
});
ipcMain.handle('rd:archiveRead', (e, { path: f }) => { if (!inProjects(f)) throw new Error('Súbor nie je v priečinku projektov.'); return fs.readFileSync(f, 'utf8'); });
ipcMain.handle('rd:archiveSave', (e, { name, text, replace, show }) => {
  // nová štruktúra: <knižnica>/ARCHIVE/<scenár>/ (bez relácie: Bez relácie), nikdy staré 03 Archive
  const clean = String(name || 'Scenar').replace(/[\/\\:*?"<>|]/g, '-');
  const dir = path.join(libDirOf(show), 'ARCHIVE', clean); fs.mkdirSync(dir, { recursive: true });
  const f = replace ? path.join(dir, clean + '.rundown') : uniqueFile(dir, clean, '.rundown');   // replace = always only the newest version
  writeAtomic(f, text); buildMenu(); return { path: f };
});
// shared small files in the iCloud folder (adresár štábu a lokácií): name = "adresar.json" or "<RELÁCIA>/adresar.json"
const sharedPath = (name) => { const parts = String(name || '').split('/').map(safeName).filter(Boolean); return parts.length ? path.join(projectsDir(), ...parts) : null; };
// adresár (adresar.json): lokácie sú spoločné (02 LOCATIONS/locations.json), štáb 03 CREW/<knižnica>/crew.json, stále postavy 04 STARS/<knižnica>/stars.json;
// web číta/zapisuje celý objekt {crew, places, people, gone} pod menom „02 Addressbook/[<RELÁCIA>/]adresar.json“ – tu sa rozdelí / poskladá (+ staré súbory ako záloha)
const ADDR_RE = /^02 Addressbook\/(?:(.+)\/)?adresar\.json$/;
function addrCompose(lib) {
  const files = [locFile(), crewFile(lib), starsFile(lib)], legacy = lib ? [path.join(projectsDir(), ADDRD, safeName(lib), 'adresar.json'), path.join(projectsDir(), safeName(lib), 'adresar.json')] : [path.join(projectsDir(), ADDRD, 'adresar.json'), path.join(projectsDir(), 'adresar.json')];
  if (![...files, ...legacy].some((f) => fs.existsSync(f))) return null;
  let out = { crew: [], places: [], people: [], gone: {} };
  for (const f of [...legacy, ...files]) { if (fs.existsSync(f)) out = mergeDir(out, Object.assign({ crew: [], places: [], people: [] }, readJson(f))); }
  return JSON.stringify(Object.assign({ format: 'rundown-companion-adresar', version: 1 }, out), null, 1);
}
function addrSplit(lib, text) {
  const d = JSON.parse(text), gone = d.gone && typeof d.gone === 'object' ? d.gone : {};
  const put = (f, key, fmt) => { const old = readJson(f); const m = mergeDir({ crew: [], places: [], people: [], gone: {} }, { crew: [], places: [], people: [], [key]: old[key] || [], gone: old.gone || {} });
    const o = mergeDir(m, { crew: [], places: [], people: [], [key]: d[key] || [], gone }); writeJson(f, { format: fmt, version: 1, [key]: o[key], gone: o.gone }); };
  put(locFile(), 'places', 'rundown-companion-locations'); put(crewFile(lib), 'crew', 'rundown-companion-crew'); put(starsFile(lib), 'people', 'rundown-companion-stars');
}
const SYS_OLD = (name) => String(name || '').replace(/^00 SYSTEM\//, SYSD + '/');
ipcMain.handle('rd:sharedRead', (e, { name }) => {
  try {
    const m = ADDR_RE.exec(String(name || '')); if (m) return addrCompose(m[1] ? safeName(m[1]) : '');
    let f = sharedPath(name); if (f && !fs.existsSync(f) && /^00 SYSTEM\//.test(String(name))) f = sharedPath(SYS_OLD(name));
    return f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  } catch (_) { return null; }
});
ipcMain.handle('rd:sharedWrite', (e, { name, text }) => {
  const m = ADDR_RE.exec(String(name || '')); if (m) { addrSplit(m[1] ? safeName(m[1]) : '', String(text || '{}')); backupSoon(); return true; }
  const f = sharedPath(name); if (!f) return false; fs.mkdirSync(path.dirname(f), { recursive: true }); writeAtomic(f, String(text || '')); return true;
});
ipcMain.handle('rd:archiveOpen', (e, { path: f }) => { if (inProjects(f)) openFile(f); });

// ---------- files ----------
async function openDialog(win) {
  const r = await dialog.showOpenDialog(win, { defaultPath: projectsDir(), properties: ['openFile', 'multiSelections'], filters: [{ name: 'Scenár alebo knižnica', extensions: ['rundown', 'rundownlog', 'rundownlib', 'json', 'txt', 'bak'] }] });
  if (!r.canceled) for (const f of r.filePaths) openFile(f);
}
// .rundownlog = scenár s logmi z výroby (TC Logger) – nikdy sa nemieša so scenármi: vznikne samostatný dokument druhu 'log' prepojený s pôvodným scenárom
function importLogFile(f) {
  const p = RD.normalize(fs.readFileSync(f, 'utf8'));
  const origId = p.id; p.id = RD.newProject().id; p.kind = 'log'; p.link = { id: origId, title: p.title || '' }; p.m = Date.now(); delete p.work; p.workAt = 0;
  const n = safeName((p.title || 'Scenár') + ' – log') || 'Scenár – log', dir = path.join(runDir(p.show || 'Bez relácie'), n); fs.mkdirSync(dir, { recursive: true });
  const out = uniqueFile(dir, n, '.rundown'); writeAtomic(out, RD.serialize(p)); buildMenu();
  return out;
}
function openFile(f) {
  if (/\.rundownlog$/i.test(f)) { try { const out = importLogFile(f); log.info('logger', 'import .rundownlog: ' + f); openFile(out); } catch (e) { dialog.showErrorBox('Súbor .rundownlog sa nedá otvoriť', e.message); } return; }
  if (new RegExp('\\.' + LIBEXT + '$', 'i').test(f)) { if (!BrowserWindow.getAllWindows().length) newWindow(); openLibFile(f); return; }
  for (const st of wins.values()) if (st.file === f) { if (st.win.isMinimized()) st.win.restore(); st.win.show(); st.win.focus(); st.win.webContents.send('rd:event', 'showDoc'); return; }
  if (/\.bak$/i.test(f)) {               // záloha (.rundown.bak) → obnoví sa ako scenár v knižnici (originál ostáva)
    try {
      const p = RD.normalize(fs.readFileSync(f, 'utf8'));
      const known = rundownFiles(projectsDir(), 0).find((q) => { try { return RD.normalize(fs.readFileSync(q, 'utf8')).id === p.id; } catch (_) { return false; } });
      if (known) { f = known; }
      else { const out = path.join(uniqueDir(path.join(runDir(p.show || 'Bez relácie'), folderName(p.title, f))), RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '.rundown'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, RD.serialize(p)); f = out; }
    } catch (e) { dialog.showErrorBox('Súbor sa nedá otvoriť', e.message); return; }
  }
  if (/\.txt$/i.test(f)) {                // text from Claude → new scenario
    try {
      const p = RD.fromText(fs.readFileSync(f, 'utf8')).project;
      const out = path.join(uniqueDir(path.join(runDir(p.show), folderName(p.title, f))), RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '.rundown'); fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, RD.serialize(p)); f = out;
    } catch (e) { dialog.showErrorBox('Súbor sa nedá otvoriť', e.message); return; }
  } else {
    try { RD.normalize(fs.readFileSync(f, 'utf8')); } catch (e) { dialog.showErrorBox('Súbor sa nedá otvoriť', e.message); return; }
  }
  // replace an empty, never-saved window
  for (const st of wins.values()) if (!st.file && st.isNew && !st.touched) { st.win.close(); break; }
  addRecent(f);
  createWindow(f);
}
function newWindow() { createWindow(null, { isNew: true }); }
async function saveAs(win) {
  const st = wins.get(win.webContents.id); if (!st) return;
  const r = await dialog.showSaveDialog(win, { defaultPath: st.file || path.join(projectsDir(), 'Scenar.rundown'), filters: [{ name: 'Scenár', extensions: ['rundown'] }] });
  if (r.canceled || !r.filePath) return;
  if (st.file) { unwatch(st); fs.copyFileSync(st.file, r.filePath); }
  st.file = r.filePath; setRep(win, st.file); watch(st); addRecent(st.file);
  win.webContents.send('rd:event', 'menu', 'save');
}
const projects = () => { try { return rundownFiles(projectsDir(), 0).filter((f) => !isArchived(f) && !isSystem(f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs).slice(0, 30); } catch (_) { return []; } };

// ---------- menu ----------
function send(cmd) { const w = BrowserWindow.getFocusedWindow(); if (w) w.webContents.send('rd:event', 'menu', cmd); }
// jazyk rozhrania (Nastavenia › Všeobecné › Jazyk): sk (predvolené) | en | cs | de – menu a dialógy hlavného procesu sa prekladajú slovníkom web/i18n-dict.js
const T = (s) => (['en', 'cs', 'de', 'hu', 'pl'].includes(prefs.lang) && typeof s === 'string' ? I18N_DICT.tr(s, prefs.lang) : s);
for (const fn of ['showMessageBox', 'showOpenDialog', 'showSaveDialog']) {
  const orig = dialog[fn].bind(dialog);
  dialog[fn] = (...a) => { const i = a.length > 1 ? 1 : 0, o = a[i]; if (['en', 'cs', 'de', 'hu', 'pl'].includes(prefs.lang) && o && typeof o === 'object') { a[i] = Object.assign({}, o); for (const k of ['message', 'detail', 'title', 'buttonLabel']) if (o[k]) a[i][k] = T(o[k]); if (Array.isArray(o.buttons)) a[i].buttons = o.buttons.map(T); } return orig(...a); };
}
ipcMain.handle('rd:langSet', (e, { lang }) => { const l = ['en', 'cs', 'de', 'hu', 'pl'].includes(lang) ? lang : 'sk'; if (prefs.lang !== l) { prefs.lang = l; savePrefs(); buildMenu(); } return true; });
function buildMenu() {
  const recent = (prefs.recent || []).filter((f) => fs.existsSync(f));
  const tpl = [
    { label: 'Rundown Companion', submenu: [
      { label: 'O aplikácii Rundown Companion', click: about }, { label: 'Skontrolovať aktualizácie…', click: () => checkUpdate(true) },
      { label: 'Automatické aktualizácie', type: 'checkbox', checked: autoUpdate(), click: (it) => { prefs.autoUpdate = it.checked; savePrefs(); if (it.checked) { updateAsked = ''; checkUpdate(false); } } },
      { type: 'separator' }, { label: 'Nastavenia…', accelerator: 'CmdOrCtrl+,', click: () => send('settings') },
      { type: 'separator' }, { role: 'hide', label: 'Skryť Rundown Companion' }, { role: 'hideOthers', label: 'Skryť ostatné' }, { role: 'unhide', label: 'Zobraziť všetko' },
      { type: 'separator' }, { role: 'quit', label: 'Ukončiť Rundown Companion' }] },
    { label: 'Súbor', submenu: [
      { label: 'Nový scenár', accelerator: 'CmdOrCtrl+N', click: newWindow },
      { label: 'Otvoriť…', accelerator: 'CmdOrCtrl+O', click: () => openDialog(BrowserWindow.getFocusedWindow()) },
      { label: 'Prehliadač projektov', accelerator: 'Shift+CmdOrCtrl+O', click: () => send('projects') },
      { label: projDirKind() === 'icloud' ? 'Projekty v iCloude' : 'Projekty', submenu: projects().length ? projects().map((f) => ({ label: path.basename(f, '.rundown'), click: () => openFile(f) })) : [{ label: '(zatiaľ žiadne)', enabled: false }] },
      { label: 'Otvoriť nedávne', submenu: recent.length ? recent.map((f) => ({ label: path.basename(f, '.rundown'), click: () => openFile(f) })) : [{ label: '(prázdne)', enabled: false }] },
      { type: 'separator' },
      { label: 'Uložiť', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
      { label: 'Uložiť ako…', accelerator: 'Shift+CmdOrCtrl+S', click: () => { const w = BrowserWindow.getFocusedWindow(); if (w) saveAs(w); } },
      { type: 'separator' },
      { label: 'Export PDF…', accelerator: 'CmdOrCtrl+P', click: () => send('pdf') },
      { label: 'Export Word / Pages (.docx)…', accelerator: 'Shift+CmdOrCtrl+E', click: () => send('docx') },
      { label: 'Export…', accelerator: 'CmdOrCtrl+E', click: () => send('export') },
      { type: 'separator' },
      { label: 'Zobraziť vo Finderi', click: () => { const w = BrowserWindow.getFocusedWindow(); const st = w && wins.get(w.webContents.id); if (st && st.file) shell.showItemInFolder(st.file); } },
      { label: 'Otvoriť priečinok projektov' + (projDirKind() === 'icloud' ? ' (iCloud)' : ''), click: () => shell.openPath(projectsDir()) },
      { type: 'separator' },
      { label: 'Importovať dokument (PDF, Word, Pages)…', accelerator: 'Shift+CmdOrCtrl+I', click: () => send('import') },
      { label: 'Archív relácií', accelerator: 'CmdOrCtrl+3', click: () => send('archive') },
      { type: 'separator' }, { role: 'close', label: 'Zavrieť okno' }] },
    { label: 'Upraviť', submenu: [
      { label: 'Späť', accelerator: 'CmdOrCtrl+Z', click: () => send('undoSmart') }, { label: 'Znova', accelerator: 'Shift+CmdOrCtrl+Z', click: () => send('redoSmart') }, { type: 'separator' },
      { role: 'cut', label: 'Vystrihnúť' }, { role: 'copy', label: 'Kopírovať' }, { role: 'paste', label: 'Vložiť' }, { role: 'pasteAndMatchStyle', label: 'Vložiť ako čistý text' },
      { role: 'selectAll', label: 'Vybrať všetko' }, { type: 'separator' }, { label: 'Hľadať v scenári…', accelerator: 'CmdOrCtrl+F', click: () => send('find') }] },
    { label: 'Scenár', submenu: [
      { label: 'Úvod a hlavička', accelerator: 'CmdOrCtrl+1', click: () => send('head') }, { label: 'Postavy', accelerator: 'CmdOrCtrl+2', click: () => send('people') },
      { type: 'separator' }, { label: 'Pridať scénu', accelerator: 'CmdOrCtrl+Enter', click: () => send('addScene') }, { label: 'Pridať deň', click: () => send('addDay') },
      { type: 'separator' }, { label: 'Kontrola scenára…', accelerator: 'CmdOrCtrl+K', click: () => send('check') }, { label: 'Claude – poslať / vložiť…', accelerator: 'CmdOrCtrl+J', click: () => send('claude') }] },
    { label: 'Zobraziť', submenu: [{ role: 'zoomIn', label: 'Zväčšiť' }, { role: 'zoomOut', label: 'Zmenšiť' }, { role: 'resetZoom', label: 'Skutočná veľkosť' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Celá obrazovka' }, { role: 'toggleDevTools', label: 'Vývojárske nástroje' }] },
    { role: 'windowMenu', label: 'Okno' },
    { role: 'help', label: 'Pomoc', submenu: [{ label: 'Pomoc – popis funkcií', click: () => send('help') }, { label: 'Klávesové skratky', accelerator: 'CmdOrCtrl+/', click: () => send('keys') }, { label: 'Diagnostika…', click: () => send('diag') }, { label: 'Zobraziť logy', click: () => shell.openPath(log.dir) }, { type: 'separator' }, { label: 'Stránka aplikácie (GitHub)', click: () => shell.openExternal('https://github.com/s6f8ws6nmf-wq/Rundown-Companion') }] },
  ];
  if (!MAC) {        // Windows: no app menu – its items go to Súbor and Pomoc, labels for Explorer
    const appMenu = tpl.shift().submenu;
    const file = tpl[0].submenu, help = tpl[tpl.length - 1].submenu;
    const fix = (it) => { if (it.label) it.label = it.label.replace('vo Finderi', 'v Prieskumníkovi'); return it; };
    file.forEach(fix);
    file.splice(file.length - 1, 1, { label: 'Nastavenia…', accelerator: 'Ctrl+,', click: () => send('settings') }, { type: 'separator' }, { role: 'close', label: 'Zavrieť okno' }, { role: 'quit', label: 'Ukončiť' });
    help.push({ type: 'separator' }, appMenu[1], appMenu[2], { type: 'separator' }, appMenu[0]);
    const wi = tpl.findIndex((m) => m.role === 'windowMenu'); if (wi >= 0) tpl[wi] = { label: 'Okno', submenu: [{ role: 'minimize', label: 'Minimalizovať' }, { role: 'close', label: 'Zavrieť' }] };
  }
  const loc = (items) => items.map((it) => Object.assign({}, it, it.label ? { label: T(it.label) } : {}, Array.isArray(it.submenu) ? { submenu: loc(it.submenu) } : {}));
  Menu.setApplicationMenu(Menu.buildFromTemplate(loc(tpl)));
}
function about() {
  dialog.showMessageBox({ message: 'Rundown Companion', buttons: ['OK', 'Napísať vývojárovi'], defaultId: 0, cancelId: 0,
    detail: `Verzia ${PKG.version}\nPísanie scenárov pre reality TV – spolupracuje s Timecode Loggerom.\n\nVývojár: CREATIVISION s.r.o.\nKontakt: domansky@creativision.sk\n\nProjekty: ${projectsDir()}\n© 2026 CREATIVISION s.r.o.` })
    .then((r) => { if (r.response === 1) shell.openExternal('mailto:domansky@creativision.sk?subject=' + encodeURIComponent('Rundown Companion ' + PKG.version)); });
}
// ---------- updates (like TC Logger): check at start and every 6 h → ask → download with progress inside the app → restart ----------
// the ZIP is downloaded by the app itself (no quarantine flag → no Gatekeeper warning), nothing opens in the browser
let updating = false, updateAsked = '';
// stav aktualizácie ukazuje stavový riadok okna (ponuka → sťahovanie → „Reštartovať“ / chyba), žiadne vyskakovacie okná
let updState = null, updPending = null, updFinish = null;
let updStaged = '', restartWhenReady = false;      // stiahnutá verzia čakajúca na reštart
const autoUpdate = () => prefs.autoUpdate !== false;
const mainWin = () => BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows().find((w) => !w.isDestroyed()) || null;
// „Automatické aktualizácie“: po chvíli sa verzia stiahne sama a po chvíli nečinnosti sa appka sama reštartuje; „Neskôr“ to zastaví
const UPD_WAIT = Number(process.env.RDC_UPD_WAIT) || 60;      // sekundy
let updTimer = null, updBusy = false;      // updBusy = v okne beží export
const autoStop = () => { clearTimeout(updTimer); clearInterval(updTimer); updTimer = null; };
function setUpd(s) {
  updState = s;
  const pct = s && s.state === 'dl' ? s.pct : -1;
  for (const w of BrowserWindow.getAllWindows()) {
    if (w.isDestroyed()) continue;
    try { w.setProgressBar(pct >= 0 && pct <= 100 ? pct / 100 : -1); w.webContents.send('rd:event', 'update', s || {}); } catch (_) {}
  }
}
const sendStatus = (text, pct) => setUpd({ state: 'dl', text, pct });
function updAct(act) {
  if (act === 'busy' || act === 'free') { updBusy = act === 'busy'; return null; }
  autoStop();
  if (act === 'wait') return updState && setUpd({ ...updState, auto: 0 });
  if (act === 'later') return setUpd(null);
  if (act === 'retry') { updateAsked = ''; setUpd(null); return checkUpdate(true); }
  if (act === 'restart') return restartNewest();
  if (act !== 'now' || updating || !updPending) return;
  updating = true; sendStatus(`Sťahujem verziu ${updPending.version}…`, 0);
  startInstall();
}
// sťahuje sa vždy tá najnovšia, aj keď medzi ponukou a stiahnutím vyšla ďalšia – medziverzie sa preskočia
async function startInstall() {
  try {
    const v = await latestRelease().catch(() => null);
    if (v && isNewer(v.version, updPending.version)) { v.log = await changesOf(v); updPending = v; updateAsked = v.version; sendStatus(`Sťahujem verziu ${v.version}…`, 0); }
    await installUpdate(updPending);
  } catch (e) { updating = false; restartWhenReady = false; log.warn('update', String(e && e.message || e)); setUpd({ state: 'error', text: String(e && e.message || e) }); }
}
// pred reštartom: ak medzitým vyšla novšia než stiahnutá, stiahne sa rovno tá
let restarting = false;
async function restartNewest() {
  if (restarting || !updFinish) return;
  restarting = true;
  try {
    const v = await latestRelease().catch(() => null);
    if (v && isNewer(v.version, updStaged)) {
      updFinish = null; v.log = await changesOf(v); updPending = v; updateAsked = v.version; restartWhenReady = true;
      sendStatus(`Vyšla novšia verzia, sťahujem ${v.version}…`, 0); startInstall(); return;
    }
    const f = updFinish; updFinish = null; if (f) await f();
  } finally { restarting = false; }
}
ipcMain.handle('rd:updState', () => updState);
ipcMain.handle('rd:updAct', (e, { act }) => { updAct(act); return true; });
// po „Reštartovať“: uložiť scenáre, spustiť inštalačný skript a ukončiť appku
async function restartInto(to, run) {
  prefs.updateTo = to; savePrefs();
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('rd:event', 'menu', 'save');
  await new Promise((r) => setTimeout(r, 1200));
  run(); app.quit();
}
const isNewer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let k = 0; k < Math.max(x.length, y.length); k++) { if ((x[k] || 0) !== (y[k] || 0)) return (x[k] || 0) > (y[k] || 0); } return false; };
const box = (o) => { const w = mainWin(); return w ? dialog.showMessageBox(w, o) : dialog.showMessageBox(o); };
// najnovšie vydané vydanie (vyhodí chybu, keď sa nedá zistiť)
async function latestRelease() {
  let v;
    // the version offered = the version of the published release (its ZIP exists), not version.json alone:
    // version.json changes on push, the release is built minutes later → otherwise the old ZIP gets installed again
    let rr = null; try { rr = await ghFetch(RELEASE_API + '?t=' + Date.now()); } catch (_) {}
    if (!rr || !rr.ok) {   // API je dočasne nedostupné (limit, vypršaný token) → verejná stránka vydania bez API a bez tokenu
      const tag = await publicLatestTag(); const mm = /^v?(\d+\.\d+\.\d+)/.exec(tag || '');
      if (!mm) throw new Error('HTTP ' + (rr ? rr.status : 'sieť'));
      v = { version: mm[1], url: '', api: '', notes: '' };
      try { const r2 = await net.fetch('https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r2.json(); if (j.version === v.version) v.notes = j.notes || ''; } catch (_) {}
    }
    if (!v) {
    const rel = await rr.json();
    const m = /^v?(\d+\.\d+\.\d+)/.exec(rel.tag_name || ''); if (!m) throw new Error('bez verzie');
    const asset = (rel.assets || []).find((a) => a.name === zipName());
    v = { version: m[1], url: '', api: asset ? asset.url : '', notes: '' };
    try { const r = await ghFetch(UPDATE_URL + '&t=' + Date.now(), 'application/vnd.github.raw+json'); const j = await r.json(); if (j.version === v.version) v.notes = j.notes || ''; } catch (_) {}
    }
  return v;
}
async function checkUpdate(manual) {
  if (updating && !updFinish) { if (manual) setUpd(updState); return; }
  let v;
  try {
    v = await latestRelease();
  } catch (e) {
    try { fs.appendFileSync(path.join(app.getPath('userData'), 'update.log'), `${new Date().toISOString()} kontrola zlyhala: ${e && e.message}\n`); } catch (_) {}
    const RELPAGE = 'https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest';
    const boxR = (o) => box(o).then((r) => { if (r && r.response === 0) shell.openExternal(RELPAGE); });
    if (manual) boxR({ type: 'warning', buttons: ['Otvoriť stránku s vydaniami', 'Zavrieť'], defaultId: 0, cancelId: 1, message: 'Aktualizácie sa nepodarilo skontrolovať.', detail: `Skontrolujte pripojenie na internet a skúste to znova.\n\nPodrobnosti: ${e && e.message}` });
    return;
  }
  // stiahnutá verzia čaká na reštart: novšia ju nahradí, inak sa ukáže tá stiahnutá
  if (updFinish) {
    if (!isNewer(v.version, updStaged)) { if (manual) setUpd({ state: 'ready', version: updStaged, log: (updPending || {}).log, auto: 0 }); return; }
    updFinish = null; updating = false;
  }
  if (!isNewer(v.version, PKG.version)) { if (manual) box({ message: 'Máte najnovšiu verziu.', detail: `Rundown Companion ${PKG.version}` }); return; }
  if (!manual && (!autoUpdate() || updateAsked === v.version)) return;
  updateAsked = v.version; updPending = v;
  v.log = await changesOf(v);
  autoStop();
  const auto = autoUpdate() ? UPD_WAIT : 0;
  setUpd({ state: 'offer', version: v.version, current: PKG.version, notes: v.notes, log: v.log, auto });
  if (auto) updTimer = setTimeout(() => { if (autoUpdate()) updAct('now'); }, auto * 1000);
}
// čo je nové: oddiely CHANGELOG.md medzi nainštalovanou a ponúkanou verziou (inak krátka poznámka z version.json)
async function changesOf(v) {
  try {
    const r = await net.fetch('https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/CHANGELOG.md?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return v.notes;
    const out = (await r.text()).split(/^## /m).slice(1).filter((sec) => { const m = /^(\d+\.\d+\.\d+)/.exec(sec); return m && isNewer(m[1], PKG.version) && !isNewer(m[1], v.version); });
    return out.map((x) => x.trim()).join('\n\n') || v.notes;
  } catch (_) { return v.notes; }
}
// stiahnuté a pripravené: pri automatických aktualizáciách reštart, keď sa chvíľu nič nedeje (klávesnica, myš, export)
function updReady(v) {
  autoStop();
  updStaged = v.version;
  if (restartWhenReady) { restartWhenReady = false; const f = updFinish; updFinish = null; if (f) { f(); return; } }
  const auto = autoUpdate() ? UPD_WAIT : 0;
  setUpd({ state: 'ready', version: v.version, log: v.log, auto });
  if (auto) updTimer = setInterval(() => { if (autoUpdate() && !updBusy && powerMonitor.getSystemIdleTime() >= UPD_WAIT) updAct('restart'); }, Math.min(5, UPD_WAIT) * 1000);
}
const zipName = () => WIN ? 'Rundown-Companion-Windows.zip' : `Rundown-Companion-${process.arch === 'arm64' ? 'AppleSilicon' : 'Intel'}.zip`;
async function installUpdate(v) {
  if (WIN) return installUpdateWin(v);
  const { execFile, spawn } = require('child_process');
  const run = (cmd, args) => new Promise((res, rej) => execFile(cmd, args, (e, so, se) => (e ? rej(new Error(se || e.message)) : res(so))));
  const appPath = path.resolve(app.getPath('exe'), '..', '..', '..');
  if (process.platform !== 'darwin' || !appPath.endsWith('.app')) throw new Error('Aplikácia nebeží z balíka .app.');
  if (appPath.startsWith('/Volumes/')) throw new Error('Aplikácia beží priamo z DMG – najprv ju presuňte do priečinka Aplikácie.');
  try { fs.accessSync(path.dirname(appPath), fs.constants.W_OK); } catch (_) { throw new Error(`Nemám oprávnenie zapisovať do ${path.dirname(appPath)}.`); }
  const url = v.url || `https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest/download/Rundown-Companion-${process.arch === 'arm64' ? 'AppleSilicon' : 'Intel'}.zip`;
  const work = fs.mkdtempSync(path.join(app.getPath('temp'), 'rdc-update-'));
  const zip = path.join(work, 'update.zip');
  const res = await net.fetch(v.api ? await ghSigned(v.api) : url, { cache: 'no-store' });
  if (!res.ok || !res.body) throw new Error('Sťahovanie zlyhalo (HTTP ' + res.status + ').');
  const total = Number(res.headers.get('content-length')) || 0;
  const out = fs.createWriteStream(zip); let got = 0, last = -1;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    got += value.length;
    if (!out.write(Buffer.from(value))) await new Promise((r) => out.once('drain', r));
    if (total) { const pct = Math.floor(got / total * 100); if (pct !== last) { last = pct; sendStatus(`Sťahujem verziu ${v.version}… ${pct} % (${Math.round(got / 1e6)} / ${Math.round(total / 1e6)} MB)`, pct); } }
  }
  await new Promise((r) => out.end(r));
  if (total && got < total) throw new Error('Sťahovanie sa prerušilo.');
  sendStatus('Rozbaľujem a pripravujem novú verziu…', 100);
  const dest = path.join(work, 'new'); fs.mkdirSync(dest);
  try { await run('/usr/bin/ditto', ['-x', '-k', zip, dest]); } catch (_) { await run('/usr/bin/unzip', ['-q', '-o', zip, '-d', dest]); }
  try { fs.unlinkSync(zip); } catch (_) {}
  const newApp = path.join(dest, 'Rundown Companion.app');
  if (!fs.existsSync(path.join(newApp, 'Contents', 'MacOS'))) throw new Error('Stiahnutý balík je neúplný.');
  // never install the same / an older version (would ask again after the restart)
  let got2 = '';
  try { got2 = JSON.parse(fs.readFileSync(path.join(newApp, 'Contents', 'Resources', 'app', 'package.json'), 'utf8')).version; } catch (_) {}
  if (got2 && !isNewer(got2, PKG.version)) throw new Error(`Na stiahnutie je zatiaľ iba verzia ${got2} – nová sa ešte pripravuje. Skúste to o pár minút.`);
  await run('/usr/bin/xattr', ['-cr', newApp]).catch(() => {});
  const q = (p) => "'" + p.replace(/'/g, "'\\''") + "'";
  const script = path.join(work, 'install.sh');
  const logf = path.join(app.getPath('userData'), 'update.log');
  fs.writeFileSync(script, ['#!/bin/sh', `exec >${q(logf)} 2>&1`, 'date', `echo "${PKG.version} -> ${got2 || v.version}: ${appPath}"`,
    `n=0; while kill -0 ${process.pid} 2>/dev/null; do sleep 0.3; n=$((n+1)); [ $n -gt 200 ] && kill -9 ${process.pid}; done`, `rm -rf ${q(appPath + '.old')}`,
    `if mv ${q(appPath)} ${q(appPath + '.old')} && mv ${q(newApp)} ${q(appPath)}; then rm -rf ${q(appPath + '.old')}; echo OK; else echo FAILED; [ -d ${q(appPath)} ] || mv ${q(appPath + '.old')} ${q(appPath)}; fi`,
    `open ${q(appPath)}`, `rm -rf ${q(work)}`].join('\n') + '\n', { mode: 0o755 });
  updFinish = () => restartInto(got2 || v.version, () => spawn('/bin/sh', [script], { detached: true, stdio: 'ignore' }).unref());
  updReady(v);
}

// Windows: ZIP (folder „Rundown Companion“) → after quit a PowerShell script copies it over the app folder and starts it again
async function download(url, file, v) {
  url = v.api ? await ghSigned(v.api) : url;
  const res = await net.fetch(url, { cache: 'no-store' });
  if (!res.ok || !res.body) throw new Error('Sťahovanie zlyhalo (HTTP ' + res.status + ').');
  const total = Number(res.headers.get('content-length')) || 0;
  const out = fs.createWriteStream(file); let got = 0, last = -1;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    got += value.length;
    if (!out.write(Buffer.from(value))) await new Promise((r) => out.once('drain', r));
    if (total) { const pct = Math.floor(got / total * 100); if (pct !== last) { last = pct; sendStatus(`Sťahujem verziu ${v.version}… ${pct} % (${Math.round(got / 1e6)} / ${Math.round(total / 1e6)} MB)`, pct); } }
  }
  await new Promise((r) => out.end(r));
  if (total && got < total) throw new Error('Sťahovanie sa prerušilo.');
}
async function installUpdateWin(v) {
  const { execFile, spawn } = require('child_process');
  const run = (cmd, args) => new Promise((res, rej) => execFile(cmd, args, { windowsHide: true }, (e, so, se) => (e ? rej(new Error(se || e.message)) : res(so))));
  const appDir = path.dirname(app.getPath('exe'));
  if (!app.isPackaged) throw new Error('Aplikácia nebeží z inštalácie.');
  try { fs.accessSync(appDir, fs.constants.W_OK); } catch (_) { throw new Error(`Nemám oprávnenie zapisovať do ${appDir}. Stiahnite inštalátor znova.`); }
  const work = fs.mkdtempSync(path.join(app.getPath('temp'), 'rdc-update-'));
  const zip = path.join(work, 'update.zip');
  await download(v.url || `https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest/download/${zipName()}`, zip, v);
  sendStatus('Rozbaľujem a pripravujem novú verziu…', 100);
  const dest = path.join(work, 'new'); fs.mkdirSync(dest);
  try { await run('tar', ['-xf', zip, '-C', dest]); }
  catch (_) { await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`]); }
  try { fs.unlinkSync(zip); } catch (_) {}
  const src = path.join(dest, 'Rundown Companion');
  if (!fs.existsSync(path.join(src, 'Rundown Companion.exe'))) throw new Error('Stiahnutý balík je neúplný.');
  let got2 = '';
  try { got2 = JSON.parse(fs.readFileSync(path.join(src, 'resources', 'app', 'package.json'), 'utf8')).version; } catch (_) {}
  if (got2 && !isNewer(got2, PKG.version)) throw new Error(`Na stiahnutie je zatiaľ iba verzia ${got2} – nová sa ešte pripravuje. Skúste to o pár minút.`);
  const q = (p) => "'" + p.replace(/'/g, "''") + "'";
  const logf = path.join(app.getPath('userData'), 'update.log');
  const script = path.join(work, 'install.ps1');
  fs.writeFileSync(script, ['$ErrorActionPreference = "Continue"', `Start-Transcript -Path ${q(logf)} -Force | Out-Null`, `"${PKG.version} -> ${got2 || v.version}: " + ${q(appDir)}`,
    `$n = 0; while (Get-Process -Id ${process.pid} -ErrorAction SilentlyContinue) { Start-Sleep -Milliseconds 300; $n++; if ($n -gt 200) { Stop-Process -Id ${process.pid} -Force -ErrorAction SilentlyContinue } }`,
    'Start-Sleep -Milliseconds 500',
    `robocopy ${q(src)} ${q(appDir)} /E /R:10 /W:1 /NFL /NDL /NP`, 'if ($LASTEXITCODE -lt 8) { "OK" } else { "FAILED $LASTEXITCODE" }',
    `Start-Process -FilePath ${q(path.join(appDir, 'Rundown Companion.exe'))}`, 'Stop-Transcript | Out-Null', `Remove-Item -Recurse -Force ${q(work)} -ErrorAction SilentlyContinue`].join('\r\n') + '\r\n');
  updFinish = () => restartInto(got2 || v.version, () => spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', script], { detached: true, stdio: 'ignore', windowsHide: true }).unref());
  updReady(v);
}

// ---------- app ----------
// ---------- sharing (Wi‑Fi + Cloudflare quick tunnel), see share.js ----------
let shareSrv = null;
function getShare() {
  if (!shareSrv) shareSrv = require('./share.js').createShare({
    webDir: path.join(__dirname, 'web'), dataFile: path.join(app.getPath('userData'), 'shares.json'),
    resourcesPath: process.resourcesPath, devVendorDir: path.join(__dirname, 'vendor', 'cloudflared'), RD, writeAtomic,
    onStatus: (s) => { for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('rd:event', 'share', s); },
  });
  return shareSrv;
}
ipcMain.handle('rd:shareStatus', (e) => { const st = stOf(e); const sh = getShare(); return Object.assign(sh.status(), { shares: st && st.file ? sh.list(st.file) : [], saved: !!(st && st.file) }); });
ipcMain.handle('rd:shareCreate', async (e, a) => {
  const st = stOf(e); if (!st || !st.file) throw new Error('Scenár ešte nie je uložený – urobte v ňom zmenu a skúste znova.');
  return getShare().create(Object.assign({}, a, { file: st.file }));
});
ipcMain.handle('rd:shareRevoke', (e, { token }) => getShare().revoke(token));
ipcMain.handle('rd:shareTunnel', async (e, { on }) => { const sh = getShare(); await sh.start(); return on ? sh.tunnelStart() : sh.tunnelStop(); });
app.on('will-quit', () => { if (shareSrv) shareSrv.stop(); });

const argFilesOf = (argv) => argv.slice(1).filter((a) => /\.(rundown|rundownlog|rundownlib|txt)$/i.test(a) && fs.existsSync(a));
if (WIN) {
  if (!app.requestSingleInstanceLock()) app.quit();
  app.on('second-instance', (e, argv) => {
    const f = argFilesOf(argv);
    if (f.length) f.forEach(openFile);
    else { const w = mainWin(); if (w) { if (w.isMinimized()) w.restore(); w.focus(); } else newWindow(); }
  });
}
let pending = [];
app.on('open-file', (e, f) => { e.preventDefault(); if (app.isReady()) openFile(f); else pending.push(f); });
app.whenReady().then(() => {
  log.info('app', `štart ${PKG.version} · ${MAC ? 'macOS' : WIN ? 'Windows' : 'OS'} ${process.getSystemVersion ? process.getSystemVersion() : os.release()} · ${process.arch} · úložisko ${storage() || '-'} · ${projectsDir()} · sync ${syncOn() ? 'áno' : 'nie'} · záloha ${mirrorOn() ? 'áno' : 'nie'}`);
  applyNativeTheme();
  buildMenu();
  const argFiles = argFilesOf(process.argv);
  const files = pending.concat(argFiles);
  if (files.length) files.forEach(openFile);
  // start: the library browser (Knižnice a projekty), or the last scenario when chosen in Nastavenia › Všeobecné › Po spustení
  else if ((prefs.web || {}).start === 'last' && prefs.last && fs.existsSync(prefs.last)) createWindow(prefs.last);
  else createWindow(null, { isNew: true, browse: true });
  app.on('browser-window-focus', buildMenu);
  // the previous update did not replace the app → say why instead of asking again and again
  if (prefs.updateTo) {
    const to = prefs.updateTo; delete prefs.updateTo; savePrefs();
    if (isNewer(to, PKG.version)) {
      let tail = ''; try { tail = fs.readFileSync(path.join(app.getPath('userData'), 'update.log'), 'utf8').trim().split('\n').slice(-4).join('\n'); } catch (_) {}
      updateAsked = to;
      setTimeout(() => box({ type: 'warning', message: `Aktualizácia na verziu ${to} sa nedokončila.`, buttons: [WIN ? 'Stiahnuť inštalátor' : 'Stiahnuť DMG', 'Zavrieť'], defaultId: 0, cancelId: 1,
        detail: `Stále beží verzia ${PKG.version}. ` + (WIN ? 'Stiahnite inštalátor a spustite ho (nainštaluje sa cez starú verziu).' : 'Stiahnite DMG a appku presuňte do priečinka Aplikácie (nahraďte starú).') + (tail ? '\n\n' + tail : '') })
        .then((r) => { if (r.response === 0) ghAssetUrl(WIN ? 'Rundown-Companion-Windows-Setup.exe' : `Rundown-Companion-${process.arch === 'arm64' ? 'AppleSilicon' : 'Intel'}.dmg`).then((u) => shell.openExternal(u)).catch((e) => box({ type: 'warning', message: 'Stiahnutie zlyhalo: ' + e.message })); }), 2500);
    }
  }
  setTimeout(() => checkUpdate(false), 5000);
  // links shared earlier keep working on Wi‑Fi after a restart
  try { if (JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'shares.json'), 'utf8')).length) getShare().start(); } catch (_) {}
  setInterval(() => checkUpdate(false), 6 * 3600 * 1000);
  // Nextcloud sync: at start, every minute and a few seconds after each save
  if (syncOn()) setTimeout(() => getSync().now(), 3000);
  if (mirrorOn()) setTimeout(() => getMirror().now(), 2000);
  setTimeout(ncClientCheck, 4000);
  setInterval(() => { if (syncOn()) getSync().now(); if (mirrorOn() && !mirAt && Date.now() - mirRun > 170 * 1000) mirrorGo(); }, 60 * 1000);
});
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) newWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
const projInfo = () => ({ storage: storage(), path: projectsDir(), kind: projDirKind(), custom: !!customDir(), icloud: projectsDir().startsWith(ICLOUD), def: defaultDir(), icloudAvail: fs.existsSync(ICLOUD) });
ipcMain.on('rd:info', (e) => { e.returnValue = { platform: process.platform, icloud: projInfo().icloud }; });
ipcMain.handle('rd:projDir', () => projInfo());
// copy the scenarios (and adresar.json files) of the old folder into the new one – never overwrites, never deletes
function copyMissing(from, to) {
  let n = 0;
  const walk = (a, b, depth) => {
    let list = []; try { list = fs.readdirSync(a, { withFileTypes: true }); } catch (_) { return; }
    for (const x of list) {
      if (x.name.startsWith('.')) continue;
      const fa = path.join(a, x.name), fb = path.join(b, x.name);
      if (x.isDirectory() && depth < 6) walk(fa, fb, depth + 1);
      else if (x.isFile() && /\.(rundown|json|pdf|png|jpe?g|xlsx|docx)$/i.test(x.name) && !fs.existsSync(fb)) { fs.mkdirSync(b, { recursive: true }); fs.copyFileSync(fa, fb); n++; }
    }
  };
  walk(from, to, 0); return n;
}
async function setProjDir(e, dir) {
  const w = BrowserWindow.fromWebContents(e.sender);
  const old = projectsDir();
  if (path.resolve(dir || defaultDir()) === path.resolve(old)) return projInfo();
  if (dir) { try { fs.mkdirSync(dir, { recursive: true }); fs.accessSync(dir, fs.constants.W_OK); } catch (_) { throw new Error('Do tohto priečinka sa nedá zapisovať.'); } }
  let copied = 0;
  const hasOld = rundownFiles(old, 0).length;
  if (hasOld) {
    const r = process.env.RDC_PICK_DIR ? { response: 0 } : await dialog.showMessageBox(w, { type: 'question', message: 'Skopírovať doterajšie scenáre do nového priečinka?', buttons: ['Skopírovať', 'Nekopírovať', 'Zrušiť'], defaultId: 0, cancelId: 2,
      detail: `V doterajšom priečinku je ${hasOld} scenárov (aj s knižnicami a adresármi):\n${old}\n\nKopírujú sa iba tie, ktoré v novom priečinku ešte nie sú. Nič sa nemaže – staré súbory ostanú na pôvodnom mieste.` });
    if (r.response === 2) return projInfo();
    if (r.response === 0) copied = copyMissing(old, dir || defaultDir());
  }
  prefs.projectsDir = dir || ''; savePrefs(); buildMenu();
  log.info('ulozisko', `priečinok projektov: ${old} → ${dir || defaultDir()} (skopírované ${copied})`);
  if (syncSrv) { syncSrv.reset(); if (syncOn()) syncSrv.now(); }
  for (const x of BrowserWindow.getAllWindows()) if (!x.isDestroyed()) x.webContents.send('rd:event', 'projdir', projInfo());
  return Object.assign(projInfo(), { copied });
}
ipcMain.handle('rd:projDirPick', async (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  const r = process.env.RDC_PICK_DIR ? { filePaths: [process.env.RDC_PICK_DIR] } : await dialog.showOpenDialog(w, { title: 'Priečinok projektov', buttonLabel: 'Vybrať', defaultPath: projectsDir(), properties: ['openDirectory', 'createDirectory'],
    message: 'Vyberte priečinok, ktorý synchronizuje váš cloud (Nextcloud, OneDrive, Dropbox, Google Drive…)' });
  if (r.canceled || !r.filePaths[0]) return null;
  // a cloud root (e.g. „Nextcloud“) gets its own subfolder „Rundown Companion“, unless it already holds scenarios
  let dir = r.filePaths[0];
  if (!['Rundown Companion', ROOT_NAME].includes(path.basename(dir)) && !rundownFiles(dir, 1).length) dir = path.join(dir, ROOT_NAME);
  return setProjDir(e, dir);
});
// ---------- tidy the libraries: one copy of every scenario, each in its own folder ----------
// the only layout:  01 LIBRARY/<knižnica>/<scenár>/<scenár>.rundown   and archived   01 LIBRARY/<knižnica>/ARCHIVE/<scenár>/<scenár>.rundown
// dry = only the list. Same scenario (id) several times → merged into the newest copy (RD.merge, nothing is lost), the other copies to the Trash.
// A scenario anywhere else (01 Rundown, 03 Archive, Archív, a folder inside a folder, loose in a library…) moves into its own folder:
// the library = the folder of 01 LIBRARY it is in (as the browser shows it), outside 01 LIBRARY its show; archived stays archived.
// .bak copies next to the files go to the hidden 00 SYSTEM/.zalohy (not deleted). Folders left empty are removed. The sync / backup is told
// about every path that disappears (otherwise it brings the old copy back). Shared libraries of colleagues, 00 SYSTEM, CASTING are not touched.
async function tidyProjects(dry) {
  const root = projectsDir(), lr = libRoot(), acts = [];
  const shared = new Set((((prefs.web || {}).ncSync || {}).libs || []).map((l) => String(l.name || '').toLowerCase()).filter(Boolean));
  const mine = (f) => { const r = relParts(f); return !shared.has(String(r[0] === L_LIB ? r[1] : r[0]).toLowerCase()); };
  const read = (f) => { try { return RD.normalize(fs.readFileSync(f, 'utf8')); } catch (_) { return null; } };
  const rel = (f) => path.relative(root, f).split(path.sep).join('/');
  const gone = [], away = (f) => gone.push(rel(f));
  const libOfPath = (f) => { const r = relParts(f); return r[0] === L_LIB && r.length >= 3 ? r[1] : ''; };
  const canonical = (f, arc) => { const r = relParts(f); return r[0] === L_LIB && (arc ? r.length === 5 && r[2] === 'ARCHIVE' && !ARC_SEG.test(r[3]) && r[3] !== 'CASTING' : r.length === 4 && !ARC_SEG.test(r[2]) && r[2] !== 'CASTING'); };
  // folders that hold other things (never moved as a whole, never removed even when empty)
  // old top folders (01 Rundown, 03 Archive, Archív, 02 Addressbook, 04 System) and old show folders go away once empty; your own other folders stay
  const OLD = new Set([RUN, ARCHIVE, OLD_ARCHIVE, ADDRD, SYSD].map((x) => x.toLowerCase())), touched = new Set();
  const keepDir = (d) => { const r = path.relative(root, d).split(path.sep); return d === root || (r.length === 1 && ([L_SYS, L_LIB, L_LOC, L_CREW, L_STARS].includes(r[0]) || !(OLD.has(r[0].toLowerCase()) || touched.has(r[0].toLowerCase())))) || (r[0] === L_LIB && (r.length === 2 || (r.length === 3 && ['ARCHIVE', 'CASTING'].includes(r[2])))); };
  const trash = async (f) => {
    away(f);
    try { await shell.trashItem(f); } catch (_) { const keep = path.join(root, L_SYS, 'KOS', vstamp(Date.now())); fs.mkdirSync(keep, { recursive: true }); fs.renameSync(f, uniqueFile(keep, path.basename(f), '')); }
  };
  const all = [];
  for (const f of rundownFiles(root, 0).filter((x) => !isSystem(x) && mine(x))) { const p = read(f); if (p) all.push({ f, p, mt: fs.statSync(f).mtimeMs, arc: isArchived(f) }); }
  const byId = new Map(); for (const x of all) { const k = x.p.id || x.f; if (!byId.has(k)) byId.set(k, []); byId.get(k).push(x); }
  // 1) duplicates: the newest copy (content m, then the file time) stays where it is, the others are merged into it
  const keepers = [];
  for (const l of byId.values()) {
    l.sort((a, b) => ((b.p.m || 0) - (a.p.m || 0)) || (canonical(b.f, b.arc) - canonical(a.f, a.arc)) || (a.arc - b.arc) || (b.mt - a.mt));
    const k = l[0]; keepers.push(k);
    for (const d of l.slice(1)) acts.push({ kind: 'dup', text: `Duplicita: ${rel(d.f)} → zlúčiť do ${rel(k.f)}`, run: async () => { const a = read(k.f), b = read(d.f); if (a && b) writeAtomic(k.f, RD.serialize(RD.merge(a, b))); await trash(d.f); } });
  }
  // 2) every scenario in its own folder; two scenarios in one folder → the one whose folder has its name stays, the other moves
  const inDir = new Map(); for (const k of keepers) { const d = path.dirname(k.f).toLowerCase(); inDir.set(d, (inDir.get(d) || []).concat(k)); }
  const stays = new Set();
  for (const l of inDir.values()) { const ok = l.filter((k) => canonical(k.f, k.arc)); if (!ok.length) continue; const pick = ok.find((k) => path.basename(path.dirname(k.f)).toLowerCase() === (safeName(k.p.title) || '').toLowerCase()) || ok[0]; stays.add(pick); }
  const taken = new Set(keepers.filter((k) => stays.has(k)).map((k) => path.dirname(k.f).toLowerCase()));
  for (const k of keepers) {
    if (stays.has(k)) continue;
    const lib = libOfPath(k.f) && !ARC_SEG.test(libOfPath(k.f)) ? libOfPath(k.f) : safeName(k.p.show) || 'Bez relácie';
    const parent = k.arc ? path.join(lr, lib, 'ARCHIVE') : path.join(lr, lib);
    const base = folderName(k.p.title, k.f); let dir = path.join(parent, base), n = 2;
    while (taken.has(dir.toLowerCase()) || (fs.existsSync(dir) && rundownFiles(dir, 0).length)) dir = path.join(parent, `${base} (${n++})`);
    taken.add(dir.toLowerCase());
    acts.push({ kind: k.arc ? 'arc' : 'move', text: `${k.arc ? 'Do archívu knižnice' : 'Presunúť'}: ${rel(k.f)} → ${rel(dir)}/`, run: async () => {
      if (!fs.existsSync(k.f)) return;
      const from = path.dirname(k.f), alone = !keepDir(from) && fs.readdirSync(from).filter((x) => /\.rundown$/i.test(x)).length === 1;
      moveScenario(k.f, dir); away(k.f); touched.add(relParts(k.f)[0].toLowerCase());
      if (!alone) return;
      // its attachments go along: EXPORT, the PDF of the dispozície
      for (const x of fs.readdirSync(from)) {
        if (!(x === 'EXPORT' || / – dispozície\.pdf$/i.test(x))) continue;
        const a = path.join(from, x), b = path.join(dir, x);
        try { if (fs.existsSync(b)) continue; (function walk(p) { const s1 = fs.statSync(p); if (s1.isDirectory()) for (const y of fs.readdirSync(p)) walk(path.join(p, y)); else away(p); })(a); fs.renameSync(a, b); } catch (_) {}
      }
    } });
  }
  // 3) .bak copies next to the files → hidden 00 SYSTEM/.zalohy (the app keeps its backups there now)
  const baks = () => { const out = []; (function walk(d, depth) { let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; } for (const x of l) { if (x.name.startsWith('.')) continue; const p = path.join(d, x.name); if (x.isDirectory()) { if (depth < 7 && !(depth === 0 && x.name === L_SYS)) walk(p, depth + 1); } else if (/\.bak$/i.test(x.name) || /\.tmp-\d+$/.test(x.name)) out.push(p); } })(root, 0); return out.filter(mine); };
  const nb = baks().length;
  if (nb) acts.push({ kind: 'bak', text: `Zálohy .bak vedľa súborov: ${nb} → skrytý priečinok 00 SYSTEM/${BAKD} (nemažú sa)`, run: async () => {
    for (const f of baks()) { try { if (/\.tmp-\d+$/.test(f)) { fs.unlinkSync(f); continue; } const to = path.join(root, L_SYS, BAKD, path.relative(root, f)); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(f, to); } catch (_) {} }
  } });
  // 4) old address books (adresar.json in 02 Addressbook, in old show folders, loose) → their contents into 02 LOCATIONS / 03 CREW / 04 STARS
  //    (the app merged them on every read anyway), the old file to the hidden 00 SYSTEM/.zalohy
  const oldAddr = [path.join(root, 'adresar.json'), path.join(root, ADDRD, 'adresar.json')].filter((f) => fs.existsSync(f)).map((f) => ({ f, lib: '' }));
  for (const base of [root, path.join(root, ADDRD)]) { let l = []; try { l = fs.readdirSync(base, { withFileTypes: true }); } catch (_) {} for (const x of l) { if (!x.isDirectory() || x.name.startsWith('.') || /^0\d /.test(x.name) || ARC_SEG.test(x.name) || !mine(path.join(base, x.name, 'x'))) continue; const f = path.join(base, x.name, 'adresar.json'); if (fs.existsSync(f)) oldAddr.push({ f, lib: x.name }); } }
  if (oldAddr.length) acts.push({ kind: 'bak', text: `Staré adresáre (adresar.json): ${oldAddr.length} → zlúčiť do 02 LOCATIONS / 03 CREW / 04 STARS, starý súbor do 00 SYSTEM/${BAKD}`, run: async () => {
    for (const { f, lib } of oldAddr) { const t = addrCompose(lib); if (t) addrSplit(lib, t); const to = path.join(root, L_SYS, BAKD, path.relative(root, f)); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(f, to); touched.add(path.relative(root, f).split(path.sep)[0].toLowerCase()); }
  } });
  if (dry) return { items: acts.map((a) => ({ kind: a.kind, text: a.text })) };
  log.info('upratat', `spustené: ${acts.length} krokov`); for (const a of acts) log.info('upratat', a.text);
  let done = 0; const errors = [];
  const S = syncOn() ? getSync() : null, M = mirrorOn() ? getMirror() : null;
  if (S) await S.pause(); if (M) M.pause();
  try {
    for (const a of acts) { try { await a.run(); done++; } catch (err) { errors.push(a.text + ': ' + err.message); } }
    // 5) folders left empty (only .DS_Store) – from the bottom up; 00–04, the libraries, ARCHIVE and CASTING stay
    (function prune(d, depth) {
      let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
      for (const x of l) if (x.isDirectory() && !x.name.startsWith('.') && !(depth === 0 && x.name === L_SYS) && depth < 7) prune(path.join(d, x.name), depth + 1);
      if (keepDir(d) || !mine(path.join(d, 'x'))) return;
      try { const rest = fs.readdirSync(d); if (rest.every((x) => x === '.DS_Store')) fs.rmSync(d, { recursive: true }); } catch (_) {}
    })(root, 0);
  } finally {
    getSync().dropped(gone); if (S) S.resume();
    getMirror().dropped(gone); if (M) M.resume();
  }
  buildMenu();
  log.info('upratat', `hotovo ${done}` + (errors.length ? `, chyby: ${errors.join(' | ')}` : ''));
  if (M) M.now();
  if (S) S.now();
  return { done, errors };
}
// the files under these paths (relative to the projects folder) – taken BEFORE a rename, then told to the sync and the backup with `told`
function goneOf(paths) {
  const root = projectsDir(), gone = [];
  const walk = (p) => { try { const st = fs.statSync(p); if (st.isDirectory()) { for (const n of fs.readdirSync(p)) walk(path.join(p, n)); } else gone.push(path.relative(root, p).split(path.sep).join('/')); } catch (_) {} };
  for (const p of paths) walk(p);
  return gone;
}
function told(gone) { if (!gone.length) return; try { getSync().dropped(gone); getMirror().dropped(gone); } catch (_) {} backupSoon(); }
// a move / delete of scenarios: the sync and the backup are paused and told the old paths (they would bring the old copies back)
async function syncSafe(paths, fn) {
  const root = projectsDir(), gone = [];
  const walk = (p) => { try { const st = fs.statSync(p); if (st.isDirectory()) { for (const n of fs.readdirSync(p)) walk(path.join(p, n)); } else gone.push(path.relative(root, p).split(path.sep).join('/')); } catch (_) {} };
  for (const p of paths) walk(p);
  const S = syncOn() ? getSync() : null, M = mirrorOn() ? getMirror() : null;
  if (S) await S.pause(); if (M) M.pause();
  try { return await fn(); }
  finally { try { getSync().dropped(gone); getMirror().dropped(gone); } catch (_) {} if (S) S.resume(); if (M) M.resume(); if (M) M.now(); if (S) S.now(); }
}
// a source file (e.g. the imported presentation PDF) → <scenár>/PODKLADY next to the scenario file
ipcMain.handle('rd:attachFile', (e, { name, base64 }) => {
  const st = stOf(e); if (!st || !st.file) throw new Error('Scenár ešte nie je uložený.');
  const dir = path.join(path.dirname(st.file), 'PODKLADY'); fs.mkdirSync(dir, { recursive: true });
  const n = safeName(name) || 'podklad.pdf', ext = path.extname(n), f = uniqueFile(dir, path.basename(n, ext), ext);
  fs.writeFileSync(f, Buffer.from(String(base64 || ''), 'base64')); return f;
});
// a derived scenario (Scenár lite) → its own folder in 01 Rundown
ipcMain.handle('rd:saveBeside', (e, { name, text }) => {
  RD.normalize(String(text || ''));
  const n = safeName(name) || 'Scenár', dir = path.join(runDir(showOfText(text)), n); fs.mkdirSync(dir, { recursive: true });
  const f = uniqueFile(dir, n, '.rundown'); writeAtomic(f, String(text)); buildMenu(); return f;
});
// ---------- rozdelenie starých spoločných súborov na scenár / prezentáciu / dispozície ----------
function migrateKinds(dry) {
  const openFiles = new Set([...wins.values()].map((x) => x.file).filter(Boolean));
  const res = { scenarios: 0, pres: 0, dispo: 0, skipped: 0, errors: [], list: [] };
  const hasD = (p) => !!(p.dispo && ((p.dispo.days || []).length || (p.dispo.crew || []).length || (p.dispo.contacts || []).length || (p.dispo.cars || []).length));
  const hasP = (p) => !!(p.pres && (p.pres.slides || []).length);
  for (const f of rundownFiles(projectsDir(), 0)) {
    if (isSystem(f) || isArchived(f)) continue;
    let p; try { p = RD.normalize(fs.readFileSync(f, 'utf8')); } catch (_) { continue; }
    if (p.kind) continue;
    const dP = hasP(p), dD = hasD(p);
    if (!dP && !dD) continue;
    if (openFiles.has(f)) { res.skipped++; continue; }
    res.scenarios++; if (dP) res.pres++; if (dD) res.dispo++;
    res.list.push({ title: p.title || path.basename(f, '.rundown'), show: p.show || '', file: path.basename(f), path: f, pres: dP, dispo: dD });
    if (dry) continue;
    try {
      const base = JSON.parse(RD.serialize(p)), now = Date.now(), link = { id: p.id, title: p.title || '' };
      const made = [];
      const place = (title, doc) => { const n = safeName(title) || 'Dokument', dir = path.join(runDir(doc.show || p.show), n); fs.mkdirSync(dir, { recursive: true }); const nf = uniqueFile(dir, n, '.rundown'); writeAtomic(nf, RD.serialize(RD.normalize(JSON.stringify(doc)))); made.push(nf); };
      if (dP) {
        const n = RD.newProject();
        for (const k of ['show', 'title', 'season', 'episode', 'place', 'people', 'venue', 'menu', 'pres', 'presColor', 'color', 'logo', 'nextcloud']) if (base[k] !== undefined) n[k] = JSON.parse(JSON.stringify(base[k]));
        n.kind = 'pres'; n.link = link; n.m = now; n.days = []; n.title = (p.title || 'Prezentácia'); n.dispo = undefined;
        place(n.title + ' – prezentácia', n);
      }
      if (dD) {
        const keep = (b) => ({ id: b.id, type: b.type, m: b.m, time: b.time, title: b.title, location: b.location, crew: b.crew, color: b.color, props: b.props, pp: b.pp, people: b.people, cams: b.cams, sound: b.sound, camCount: b.camCount,
          crews: (b.crews || []).map((c) => ({ id: c.id, name: c.name, who: c.who, people: c.people, cams: c.cams, sound: c.sound })), items: (b.items || []).map((x) => ({ id: x.id, name: x.name, person: x.person })) });
        const n = Object.assign({}, base, { id: RD.newProject().id, intro: '', logo: '', themes: [], header: [], place: { text: '', photos: [] }, pres: undefined, venue: undefined, menu: undefined, concept: undefined,
          days: base.days.map((d) => Object.assign({}, d, { blocks: (d.blocks || []).map(keep) })), people: base.people.map((q) => ({ id: q.id, name: q.name, role: q.role, minor: q.minor, host: q.host })) });
        n.dispo = Object.assign({}, base.dispo, { online: null, imported: null });
        n.kind = 'dispo'; n.link = link; n.m = now; n.title = p.title || 'Scenár'; n.episode = p.episode;
        place(n.title + ' – dispozícia', n);
      }
      // pôvodný súbor sa prepíše až po úspešnom zápise nových (stará verzia ostáva v 00 SYSTEM/.zalohy)
      const o = JSON.parse(RD.serialize(p)); delete o.pres; delete o.venue; delete o.menu; delete o.dispo; o.kind = 'scen'; o.m = now;
      writeAtomic(f, RD.serialize(RD.normalize(JSON.stringify(o))));
    } catch (e) { res.errors.push(path.basename(f) + ': ' + e.message); }
  }
  if (!dry && res.scenarios) backupSoon();
  return res;
}
ipcMain.handle('rd:migrateKinds', (e, { dry }) => migrateKinds(!!dry));
ipcMain.handle('rd:loggerInstalled', () => {
  if (process.env.RDC_LOGGER) return process.env.RDC_LOGGER === '1';
  const names = ['Timecode Logger', 'TC Logger'], os = require('os'), dirs = [];
  if (process.platform === 'darwin') { for (const n of names) { dirs.push(`/Applications/${n}.app`, path.join(os.homedir(), 'Applications', n + '.app')); } }
  else if (process.platform === 'win32') { for (const n of names) for (const b of [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs'), process.env.ProgramFiles, process.env['ProgramFiles(x86)']]) if (b) dirs.push(path.join(b, n)); }
  return dirs.some((d) => { try { return fs.existsSync(d); } catch (_) { return false; } });
});
ipcMain.handle('rd:openApp', async (e, { names }) => {
  const { execFile } = require('child_process');
  for (const n of (names || []).map(String).filter((x) => /^[\w .-]+$/.test(x))) {
    const ok = await new Promise((res) => (process.platform === 'darwin' ? execFile('open', ['-a', n], (er) => res(!er)) : process.platform === 'win32' ? execFile('cmd', ['/c', 'start', '""', n], (er) => res(!er)) : res(false)));
    if (ok) return true;
  }
  return false;
});
ipcMain.handle('rd:setFinal', (e, { path: f, final }) => {
  const file = path.resolve(String(f || '')); if (!inProjects(file) || !/\.rundown$/i.test(file) || !fs.existsSync(file)) throw new Error('Dokument sa nenašiel.');
  for (const st of wins.values()) if (st.file && path.resolve(st.file) === file) throw new Error('Dokument je otvorený – stav zmeníte v ňom.');
  const p = RD.normalize(fs.readFileSync(file, 'utf8')); p.final = !!final; if (final) delete p.finalOff; else p.finalOff = true; p.m = Date.now(); writeAtomic(file, RD.serialize(p)); backupSoon(); return true;
});
ipcMain.handle('rd:setWork', (e, { path: f, work }) => {
  const file = path.resolve(String(f || '')); if (!inProjects(file) || !/\.rundown$/i.test(file) || !fs.existsSync(file)) throw new Error('Dokument sa nenašiel.');
  for (const st of wins.values()) if (st.file && path.resolve(st.file) === file) throw new Error('Dokument je otvorený – pripnete ho v ňom.');
  const p = RD.normalize(fs.readFileSync(file, 'utf8')); p.work = !!work; p.workAt = work ? Date.now() : 0; p.m = Date.now(); writeAtomic(file, RD.serialize(p)); backupSoon(); return true;
});
ipcMain.handle('rd:setLink', (e, { path: f, link }) => {
  const file = path.resolve(String(f || '')); if (!inProjects(file) || !/\.rundown$/i.test(file) || !fs.existsSync(file)) throw new Error('Dokument sa nenašiel.');
  for (const st of wins.values()) if (st.file && path.resolve(st.file) === file) throw new Error('Dokument je otvorený – najprv ho zatvorte.');
  const p = RD.normalize(fs.readFileSync(file, 'utf8'));
  if (link && link.id) p.link = { id: String(link.id).slice(0, 64), title: String(link.title || '').slice(0, 200) }; else delete p.link;
  p.m = Date.now(); writeAtomic(file, RD.serialize(p)); backupSoon(); return true;
});
ipcMain.handle('rd:tidyProjects', (e, { dry }) => tidyProjects(!!dry));
ipcMain.handle('rd:projDirReset', (e) => setProjDir(e, ''));
// preferred storage: iCloud or Nextcloud – then only that one is used
ipcMain.handle('rd:storageSet', async (e, { value }) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (value === 'ncapp') { const r = await useNcApp(w, true); for (const x of BrowserWindow.getAllWindows()) if (!x.isDestroyed()) x.webContents.send('rd:event', 'projdir', projInfo()); return r; }
  const v = value === 'icloud' || value === 'nextcloud' ? value : '';
  if (v === 'nextcloud' && !(prefs.web && prefs.web.nc && prefs.web.nc.user)) throw new Error('Najprv sa prihláste do Nextcloudu (nižšie: server, meno, heslo aplikácie).');
  if (v === 'icloud' && !fs.existsSync(ICLOUD)) throw new Error(WIN ? 'iCloud pre Windows nie je nainštalovaný.' : 'iCloud Drive nie je zapnutý.');
  const old = projectsDir(), prev = storage();
  prefs.web = prefs.web || {}; prefs.web.storage = v;
  const now = projectsDir();
  let copied = 0;
  if (path.resolve(old) !== path.resolve(now)) {
    const hasOld = rundownFiles(old, 0).length;
    if (hasOld) {
      const r = process.env.RDC_PICK_DIR ? { response: 0 } : await dialog.showMessageBox(w, { type: 'question', message: 'Skopírovať doterajšie scenáre do nového úložiska?', buttons: ['Skopírovať', 'Nekopírovať', 'Zrušiť'], defaultId: 0, cancelId: 2,
        detail: `V doterajšom priečinku je ${hasOld} scenárov (aj s knižnicami, archívom a adresármi):\n${old}\n\nNový priečinok:\n${now}\n\nKopírujú sa iba tie, ktoré tam ešte nie sú. Nič sa nemaže.` });
      if (r.response === 2) { prefs.web.storage = prev; return projInfo(); }
      if (r.response === 0) copied = copyMissing(old, now);
    }
  }
  savePrefs(); buildMenu();
  log.info('ulozisko', `${prev || '-'} → ${v || '-'}: ${now} (skopírované ${copied})`);
  if (syncSrv) { syncSrv.reset(); if (syncOn()) syncSrv.now(); } else if (syncOn()) getSync().now();
  if (mirrorOn()) getMirror().now();
  for (const x of BrowserWindow.getAllWindows()) if (!x.isDestroyed()) x.webContents.send('rd:event', 'projdir', projInfo());
  return Object.assign(projInfo(), { copied });
});

// ---------- Nextcloud sync of the projects folder (sync.js) ----------
let syncSrv = null;
// with a preferred storage the other cloud is the backup: iCloud primary → Nextcloud sync on (when logged in); Nextcloud primary → sync on + mirror to iCloud
const syncOn = () => { const st = storage(), w = prefs.web || {}; if (st === 'ncapp') return false; if (st) return !!(w.nc && w.nc.user); return !!(w.ncSync && w.ncSync.on && w.nc && w.nc.user); };
let mirrorSrv = null;
const icloudLib = () => path.join(ICLOUD, ROOT_NAME);
// kam sa zálohuje, keď je hlavné úložisko Nextcloud: prefs.web.backup {kind: 'icloud' (predvolené) | 'local' | 'off', dir}
const backupConf = () => Object.assign({ kind: 'icloud', dir: '' }, (prefs.web && prefs.web.backup) || {});
function backupDir() {
  const b = backupConf();
  if (b.kind === 'off') return '';
  if (b.kind === 'local') return b.dir && fs.existsSync(path.dirname(b.dir)) ? (path.basename(b.dir) === ROOT_NAME ? b.dir : path.join(b.dir, ROOT_NAME)) : '';
  return fs.existsSync(ICLOUD) ? icloudLib() : '';
}
const mirrorOn = () => { const d = backupDir(); return (storage() === 'nextcloud' || storage() === 'ncapp') && !!d && path.resolve(projectsDir()) !== path.resolve(d); };
function getMirror() {
  if (!mirrorSrv) mirrorSrv = require('./mirror.js').createMirror({
    getDirs: () => (mirrorOn() ? { a: projectsDir(), b: backupDir() } : null),
    stateFile: path.join(app.getPath('userData'), 'icloud-mirror-state.json'), trashDir: path.join(app.getPath('userData'), 'iCloud-kos'), writeAtomic,
    mergeText: (rel, a, b) => getSync().mergeText(rel, a, b),
    onWrite: (f) => { for (const st of wins.values()) if (st.file === f) st.lastWrite = 0; },
    onStatus: (s) => { if (s.state === 'error') log.warn('zaloha', s.msg); else if (s.state === 'ok' && (s.copied || s.merged || s.del)) log.info('zaloha', `skopírované ${s.copied}, zlúčené ${s.merged}, odstránené ${s.del}`); for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('rd:event', 'backup', s); },
  });
  return mirrorSrv;
}
// po uložení pri písaní: záloha (iCloud) až keď sa chvíľu nepíše, najneskôr po 4 minútach – inak iCloud stále nahráva celý scenár a spomaľuje počítač
let mirT = null, mirAt = 0, mirRun = 0;
const mirrorGo = () => { clearTimeout(mirT); mirAt = 0; mirRun = Date.now(); if (mirrorOn()) getMirror().now(); };
const backupLater = () => {
  if (syncOn()) getSync().soon(); if (!mirrorOn()) return;
  if (!mirAt) mirAt = Date.now(); clearTimeout(mirT);
  mirT = setTimeout(mirrorGo, process.env.RDC_MIRROR_MS ? Number(process.env.RDC_MIRROR_MS) : Math.max(1000, Math.min(45000, mirAt + 240000 - Date.now())));
};
app.on('browser-window-blur', () => { if (mirAt) { clearTimeout(mirT); mirT = setTimeout(mirrorGo, 4000); } });      // prepnutie do inej appky
app.on('will-quit', () => { if (mirAt) mirrorGo(); });
const backupSoon = () => { if (syncOn()) getSync().soon(); if (mirrorOn()) getMirror().soon(); };
function getSync() {
  if (!syncSrv) syncSrv = require('./sync.js').createSync({
    RD, fetch: (u, o) => net.fetch(u, o), writeAtomic,
    getConf: () => (syncOn() ? Object.assign({ root: '/' + ROOT_NAME, libs: [] }, prefs.web.ncSync, { on: true }) : null),
    getCreds: () => { const n = prefs.web && prefs.web.nc; if (!n || !n.server || !n.user || !n.key) return null; const pass = typeof n.key === 'string' && n.key.startsWith('k:') ? dec(n.key) : n.key; return pass ? { server: n.server, user: n.user, pass } : null; },
    localRoot: projectsDir, stateFile: path.join(app.getPath('userData'), 'ncsync-state.json'), trashDir: path.join(app.getPath('userData'), 'Nextcloud-kos'),
    onLocalWrite: (f) => { for (const st of wins.values()) if (st.file === f) st.lastWrite = 0; },
    onStatus: (s) => { if (s.state === 'error') log.warn('sync', s.msg); else if (s.state === 'ok' && (s.up || s.down || s.merged || s.del)) log.info('sync', `nahraté ${s.up}, stiahnuté ${s.down}, zlúčené ${s.merged}, zmazané ${s.del}`); if (s.state !== 'syncing' && (s.down || s.del)) { buildMenu(); if (mirrorOn()) getMirror().soon(500); } for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('rd:event', 'ncsync', s); },
  });
  return syncSrv;
}
// ---------- the Nextcloud desktop app: when it syncs RUNDOWN APPS, it must be the only one syncing it ----------
// (the app's own WebDAV sync + the Nextcloud app on the same server folder = two syncs fighting: copies coming back, conflicts, slow moves).
// storage 'ncapp' = the folder of the Nextcloud app is the projects folder, the app's own sync is off (moves are fast: the Nextcloud app sends them as moves).
function ncClientCfg() {
  const f = MAC ? path.join(os.homedir(), 'Library', 'Preferences', 'Nextcloud', 'nextcloud.cfg') : WIN ? path.join(process.env.APPDATA || '', 'Nextcloud', 'nextcloud.cfg') : path.join(os.homedir(), '.config', 'Nextcloud', 'nextcloud.cfg');
  let t = ''; try { t = fs.readFileSync(process.env.RDC_NCCFG || f, 'utf8'); } catch (_) { return null; }
  const unq = (v) => { v = String(v).trim(); if (/^".*"$/.test(v)) v = v.slice(1, -1); return v.replace(/\\x([0-9a-fA-F]{1,4})/g, (m, x) => String.fromCharCode(parseInt(x, 16))).replace(/\\\\/g, '\\'); };
  const acc = {}, folders = {};
  for (const line of t.split(/\r?\n/)) {
    let m = /^(\d+)\\(Folders|FoldersWithPlaceholders|Multifolders)\\(\d+)\\(localPath|targetPath|paused|virtualFilesMode)=(.*)$/.exec(line);
    if (m) { const k = m[1] + '/' + m[2] + '/' + m[3]; (folders[k] = folders[k] || { acc: m[1], vfs: m[2] === 'FoldersWithPlaceholders' })[m[4]] = unq(m[5]); continue; }
    m = /^(\d+)\\(url|dav_user)=(.*)$/.exec(line); if (m) (acc[m[1]] = acc[m[1]] || {})[m[2]] = unq(m[3]);
  }
  return Object.values(folders).filter((x) => x.localPath).map((x) => Object.assign(x, (acc[x.acc] || {})));
}
const ncRemoteRoot = () => { const r0 = String((((prefs.web || {}).ncSync || {}).root) || '').trim(); return '/' + (!r0 || /^\/?Rundown Companion\/?$/i.test(r0) ? ROOT_NAME : r0).split('/').filter(Boolean).join('/'); };
function ncClient() {
  const list = ncClientCfg(); if (!list) return { found: false };
  const root = ncRemoteRoot(), host = (() => { try { return new URL(((prefs.web || {}).nc || {}).server || '').host.toLowerCase(); } catch (_) { return ''; } })();
  let hit = null, badLocal = '';
  for (const x of list) {
    if (String(x.paused) === 'true') continue;
    let h2 = ''; try { h2 = new URL(x.url || '').host.toLowerCase(); } catch (_) {}
    if (host && h2 && host !== h2) continue;                        // another Nextcloud server
    const tp = '/' + String(x.targetPath || '/').split('/').filter(Boolean).join('/');
    if (!(root === tp || tp === '/' || root.startsWith(tp + '/'))) continue;
    const local = path.join(x.localPath, ...root.slice(tp === '/' ? 0 : tp.length).split('/').filter(Boolean));
    // the folder of another macOS / Windows account (or a disk that is gone) cannot be written from here → not usable, say so instead of offering it
    let up = local; while (up && !fs.existsSync(up) && path.dirname(up) !== up) up = path.dirname(up);
    try { fs.accessSync(up, fs.constants.W_OK); } catch (_) { badLocal = badLocal || local; continue; }
    hit = { local, vfs: !!x.vfs || (!!x.virtualFilesMode && x.virtualFilesMode !== 'off') }; break;
  }
  if (!hit) return { found: true, local: '', bad: badLocal };
  return { found: true, local: hit.local, exists: fs.existsSync(hit.local), vfs: hit.vfs, using: storage() === 'ncapp', same: path.resolve(projectsDir()) === path.resolve(hit.local), appSync: syncOn() };
}
ipcMain.handle('rd:ncClient', () => ncClient());
// a second sync of the same folder: asked once at start (Nastavenia › Súbory a cloud › Úložisko has the same choice)
function ncClientCheck() {
  try {
    const c = ncClient(); if (!c.local || !c.exists || c.using || !c.appSync || (prefs.web || {}).ncAppAsked) return;
    prefs.web.ncAppAsked = Date.now(); savePrefs();
    const w = BrowserWindow.getAllWindows()[0];
    dialog.showMessageBox(w, { type: 'warning', message: 'Priečinok RUNDOWN APPS synchronizujú naraz dve aplikácie', buttons: ['Nechať synchronizovať iba aplikáciu Nextcloud', 'Neskôr'], defaultId: 0, cancelId: 1,
      detail: `Aplikácia Nextcloud v tomto počítači synchronizuje priečinok:\n${c.local}\n\nRundown Companion ho synchronizuje s tým istým priečinkom v Nextcloude sám. Dve synchronizácie naraz si prekážajú – vracajú staré kópie, robia duplicity a presuny trvajú dlho.\n\nOdporúčanie: Rundown Companion bude pracovať priamo v priečinku aplikácie Nextcloud a sám synchronizovať prestane. Súbory, ktoré tam ešte nie sú, sa skopírujú; nič sa nemaže ani nepresúva.` })
      .then((r) => { if (r.response === 0) useNcApp(w).then((x) => { for (const ww of BrowserWindow.getAllWindows()) if (!ww.isDestroyed()) ww.webContents.send('rd:event', 'projdir', x); }).catch((e) => dialog.showErrorBox('Nepodarilo sa', e.message)); });
  } catch (_) {}
}
async function useNcApp(w, ask) {
  const c = ncClient(); if (!c.local) throw new Error('Aplikácia Nextcloud v tomto počítači nesynchronizuje priečinok ' + ncRemoteRoot() + '.');
  const old = projectsDir();
  try { fs.mkdirSync(c.local, { recursive: true }); fs.accessSync(c.local, fs.constants.W_OK); } catch (_) { throw new Error('Do priečinka aplikácie Nextcloud sa nedá zapisovať: ' + c.local); }
  let copied = 0;
  if (path.resolve(old) !== path.resolve(c.local) && rundownFiles(old, 0).length) {
    const r = !ask || process.env.RDC_PICK_DIR ? { response: 0 } : await dialog.showMessageBox(w, { type: 'question', message: 'Skopírovať doterajšie scenáre do priečinka aplikácie Nextcloud?', buttons: ['Skopírovať', 'Nekopírovať', 'Zrušiť'], defaultId: 0, cancelId: 2,
      detail: `Doterajší priečinok:\n${old}\n\nPriečinok aplikácie Nextcloud:\n${c.local}\n\nKopírujú sa iba súbory, ktoré tam ešte nie sú. Nič sa nemaže – doterajší priečinok ostane, kým ho nezmažete sami.` });
    if (r.response === 2) return projInfo();
    if (r.response === 0) copied = copyMissing(old, c.local);
  }
  prefs.web = prefs.web || {}; prefs.web.storage = 'ncapp'; prefs.web.ncAppDir = c.local; savePrefs(); buildMenu();
  log.info('ulozisko', `aplikácia Nextcloud: ${c.local} (skopírované ${copied})`);
  mirrorSrv = null; if (mirrorOn()) getMirror().soon(1000);
  return Object.assign(projInfo(), { copied });
}
// ---------- Pomoc: diagnostics file on the Desktop (as in Timecode Logger) – the app log, settings without keys / passwords, the folders of the libraries ----------
async function diagText() {
  const lines = [], add = (k, v) => lines.push(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
  add('Rundown Companion', PKG.version);
  add('Electron', process.versions.electron);
  add(MAC ? 'macOS' : WIN ? 'Windows' : 'OS', (process.getSystemVersion ? process.getSystemVersion() : '') + ` (kernel ${os.release()})`);
  add('CPU', `${os.cpus()[0] ? os.cpus()[0].model : '?'} × ${os.cpus().length}, arch ${process.arch}`);
  add('RAM', `${Math.round(os.totalmem() / 1e9)} GB, voľné ${Math.round(os.freemem() / 1e9)} GB`);
  try { const s = fs.statfsSync ? fs.statfsSync(projectsDir()) : null; if (s) add('Disk (voľné)', `${Math.round(s.bavail * s.bsize / 1e9)} GB`); } catch (_) {}
  const w0 = prefs.web || {};
  add('Úložisko', storage() || '(nevybrané)');
  add('Priečinok projektov', projectsDir());
  add('Druh priečinka', projDirKind());
  add('iCloud Drive', fs.existsSync(ICLOUD) ? ICLOUD : 'nie je');
  add('Nextcloud prihlásenie', w0.nc && w0.nc.user ? 'áno' : 'nie');
  add('Synchronizácia appky (WebDAV)', syncOn() ? 'zapnutá' : 'vypnutá');
  try { add('Stav synchronizácie', syncOn() ? getSync().status() : null); } catch (_) {}
  add('Nastavenie synchronizácie', w0.ncSync ? { on: !!w0.ncSync.on, root: w0.ncSync.root || '', libs: (w0.ncSync.libs || []).map((l) => l.name) } : null);
  add('Záloha (zrkadlo)', mirrorOn() ? Object.assign(backupConf(), { path: backupDir() }) : 'vypnutá');
  try { add('Stav zálohy', mirrorOn() ? getMirror().status() : null); } catch (_) {}
  try { const c = ncClient(); add('Aplikácia Nextcloud', c.found ? { priečinok: c.local || '(RUNDOWN APPS nesynchronizuje)', virtuálneSúbory: !!c.vfs, používa: !!c.using } : 'nenájdená'); } catch (e) { add('Aplikácia Nextcloud', 'chyba: ' + e.message); }
  add('Ďalšie nastavenia', { lang: w0.lang, theme: w0.theme, start: w0.start, startMod: w0.startMod, libs: w0.libs, autoUpdate: prefs.autoUpdate });
  // what „Upratať knižnice“ would do (only reads)
  try { const t = await tidyProjects(true); const n = (k) => t.items.filter((x) => x.kind === k).length; add('Upratať knižnice (náhľad)', { duplicity: n('dup'), presunúť: n('move'), doArchívu: n('arc'), zálohyAiné: n('bak') }); lines.push(...t.items.slice(0, 200).map((x) => '   ' + x.text)); } catch (e) { add('Upratať knižnice', 'chyba: ' + e.message); }
  // the folders of the projects folder: number of scenarios (.rundown), presentations, iCloud placeholders, .bak copies
  lines.push('', '================ PRIEČINKY ================');
  const root = projectsDir();
  const count = (d, depth) => { const c = { r: 0, p: 0, ph: 0, bak: 0 }; let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return c; }
    for (const x of l) { if (x.isDirectory()) { if (x.name.startsWith('.') || depth > 7) continue; const s = count(path.join(d, x.name), depth + 1); c.r += s.r; c.p += s.p; c.ph += s.ph; c.bak += s.bak; }
      else if (/\.rundown$/i.test(x.name)) c.r++; else if (/\.presentation\.json$/i.test(x.name)) c.p++; else if (cloudph.ph(x.name) || /\.nextcloud$/i.test(x.name)) c.ph++; else if (/\.bak$/i.test(x.name)) c.bak++; }
    return c; };
  const tree = (d, depth, pre) => {
    let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory() && !x.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name, 'sk')); } catch (_) { return; }
    for (const x of l) {
      const p = path.join(d, x.name), c = count(p, 0);
      lines.push(`${pre}${x.name}/  ${c.r} scenárov${c.p ? `, ${c.p} prezentácií` : ''}${c.ph ? `, ${c.ph} iba v cloude` : ''}${c.bak ? `, ${c.bak} .bak` : ''}`);
      const r = path.relative(root, p).split(path.sep);
      if (depth < 1 || (r[0] === L_LIB && depth < 3)) tree(p, depth + 1, pre + '   ');
    }
  };
  tree(root, 0, '');
  let upd = ''; try { upd = fs.readFileSync(path.join(app.getPath('userData'), 'update.log'), 'utf8').split('\n').slice(-40).join('\n'); } catch (_) {}
  const body = log.clean(lines.join('\n')) + '\n\n================ AKTUALIZÁCIE ================\n' + upd + '\n\n================ LOG ================\n' + log.tail(3000);
  return body;
}
// diagnostics are NOT written to the Desktop: the dialog (Pomoc › Diagnostika) shows them; „Poslať vývojárovi“ opens an e-mail with the report attached (Mac: Mail via osascript, otherwise mailto + clipboard), „Uložiť do súboru…“ asks where
const diagName = () => { const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); return `RundownCompanion-diagnostika-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}-${p2(d.getMinutes())}.txt`; };
ipcMain.handle('rd:diagGet', () => diagText());
ipcMain.handle('rd:diagSend', async (e, { text }) => {
  const to = 'domansky@creativision.sk', subj = 'Rundown Companion ' + PKG.version + ' – diagnostika', intro = 'Dobrý deň,\n\n(popíšte, čo nefungovalo)\n\n';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdc-diag-')), file = path.join(dir, diagName());
  fs.writeFileSync(file, text, 'utf8');
  if (process.env.RDC_EXPORT_DIR) return { mode: 'test', file };
  if (MAC) {
    const q = (x) => String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '" & linefeed & "');
    const script = `tell application "Mail"\nset m to make new outgoing message with properties {subject:"${q(subj)}", content:"${q(intro + 'Diagnostický záznam je v prílohe.')}", visible:true}\ntell m to make new to recipient with properties {address:"${to}"}\ntell content of m to make new attachment with properties {file name:(POSIX file "${q(file)}")} at after the last paragraph\nactivate\nend tell`;
    try { await new Promise((res, rej) => require('child_process').execFile('osascript', ['-e', script], { timeout: 15000 }, (er) => er ? rej(er) : res())); log.info('diag', 'e-mail s prílohou pripravený'); return { mode: 'mail' }; }
    catch (er) { log.warn('diag', 'Mail s prílohou sa nepodaril, použijem mailto: ' + String(er.message).slice(0, 200)); }
  }
  clipboard.writeText(text);
  await shell.openExternal('mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(intro + 'Diagnostika je skopírovaná v schránke – vložte ju sem (' + (MAC ? '⌘V' : 'Ctrl+V') + ').\n'));
  return { mode: 'mailto' };
});
ipcMain.handle('rd:diagSave', async (e, { text }) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), diagName()), filters: [{ name: 'Text', extensions: ['txt'] }] });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, text, 'utf8'); return r.filePath;
});
ipcMain.on('rd:log', (e, { level, area, msg }) => log.write(['info', 'warn', 'error'].includes(level) ? level : 'info', String(area || 'ui').slice(0, 20), String(msg || '').slice(0, 2000)));
ipcMain.handle('rd:helpAction', (e, { what }) => {
  if (what === 'logs') return shell.openPath(log.dir);
  if (what === 'mail') return shell.openExternal('mailto:domansky@creativision.sk?subject=' + encodeURIComponent('Rundown Companion ' + PKG.version));
  if (what === 'web') return shell.openExternal('https://github.com/s6f8ws6nmf-wq/Rundown-Companion');
  return null;
});
ipcMain.handle('rd:syncNow', () => getSync().now());
ipcMain.handle('rd:ncClean', async (e, { dry }) => { const items = await getSync().clean(Object.assign({ root: '/' + ROOT_NAME }, prefs.web && prefs.web.ncSync), !!dry); return { items }; });
ipcMain.handle('rd:backupNow', async (e, a) => ({ mirror: mirrorOn() ? getMirror().now(!!(a && a.force)) : null, sync: syncOn() ? await getSync().now() : null }));
ipcMain.handle('rd:backupStatus', () => ({ mirror: mirrorOn() ? getMirror().status() : null, sync: syncOn() ? getSync().status() : null, icloud: fs.existsSync(ICLOUD), nc: !!(prefs.web && prefs.web.nc && prefs.web.nc.user), backup: Object.assign(backupConf(), { path: backupDir() }) }));
// miesto zálohy (pri Nextcloude ako hlavnom úložisku): iCloud, lokálny priečinok alebo vypnutá. Stav zrkadla sa vynuluje – nový cieľ sa najprv iba dopĺňa, nič sa nemaže.
ipcMain.handle('rd:backupSet', async (e, { kind }) => {
  const w = BrowserWindow.fromWebContents(e.sender); let dir = backupConf().dir;
  if (kind === 'local') {
    const r = process.env.RDC_PICK_DIR ? { filePaths: [process.env.RDC_PICK_DIR] } : await dialog.showOpenDialog(w, { title: 'Priečinok pre zálohu', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return backupConf();
    dir = r.filePaths[0];
  } else if (kind === 'icloud' && !fs.existsSync(ICLOUD)) throw new Error(WIN ? 'iCloud pre Windows nie je nainštalovaný.' : 'iCloud Drive nie je zapnutý.');
  else if (kind !== 'icloud' && kind !== 'off') throw new Error('Neznáma voľba zálohy.');
  prefs.web = prefs.web || {}; prefs.web.backup = { kind, dir }; savePrefs();
  try { fs.unlinkSync(path.join(app.getPath('userData'), 'icloud-mirror-state.json')); } catch (_) {}
  mirrorSrv = null; if (mirrorOn()) getMirror().soon(300);
  return Object.assign(backupConf(), { path: backupDir() });
});
ipcMain.handle('rd:syncStatus', () => getSync().status());
ipcMain.handle('rd:ncFolders', (e, { path: p }) => getSync().folders(p));

// ---------- a whole library (relácia) in one file: <RELÁCIA>.rundownlib = ZIP with the scenarios and adresar.json ----------
// send it by e-mail / AirDrop / USB; opened on a Mac or PC it is added to the projects (same scenario = merged, newer wins)
const zlib = require('zlib');
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipMake(entries) {            // [{name, data: Buffer}] → Buffer (deflate, UTF-8 names)
  const locals = [], cents = []; let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8'), raw = e.data, comp = zlib.deflateRawSync(raw, { level: 9 }), crc = crc32(raw);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(name.length, 26);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, name, comp); cents.push(ch, name); off += 30 + name.length + comp.length;
  }
  const cd = Buffer.concat(cents), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}
function zipRead(buf) {                // → [{name, data}]
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Súbor nie je knižnica Rundown Companion (poškodený ZIP).');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = [];
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nl).toString('utf8'); p += 46 + nl + xl + cl;
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), comp = buf.subarray(ds, ds + csize);
    if (!name.endsWith('/')) out.push({ name, data: method === 8 ? zlib.inflateRawSync(comp) : Buffer.from(comp) });
  }
  return out;
}
const LIBEXT = 'rundownlib';
function libFiles(dir) {                // scenarios + adresar.json of a library (relative paths)
  const out = [];
  const walk = (d, rel, depth) => {
    let list = []; try { list = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const x of list) {
      if (x.name.startsWith('.')) continue;
      const f = path.join(d, x.name), r = rel ? rel + '/' + x.name : x.name;
      if (x.isDirectory() && depth < 3) walk(f, r, depth + 1);
      else if (x.isFile() && (/\.rundown$/i.test(x.name) || x.name === 'adresar.json')) out.push({ file: f, rel: r });
    }
  };
  walk(dir, '', 0); return out;
}
const stamp = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Bratislava' })); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; };
// a library = the scenarios of one show wherever they are (01 Rundown/<scenár>/ or the old <RELÁCIA>/) + its adresár (02 Addressbook/<RELÁCIA>/ or <RELÁCIA>/)
function showFiles(show) {
  const root = projectsDir(), k = safeName(show).toLowerCase(), out = [];
  for (const f of rundownFiles(root, 0)) {
    if (isArchived(f) || isSystem(f)) continue;
    const i = scenarioInfo(f); if (!i || (safeName(i.show) || 'Bez relácie').toLowerCase() !== k) continue;
    out.push({ file: f, rel: safeName(path.basename(path.dirname(f)) === path.basename(root) ? folderName(i.title, f) : path.basename(path.dirname(f))) + '/' + path.basename(f) });
  }
  const ad = [path.join(root, ADDRD, safeName(show), 'adresar.json'), path.join(root, safeName(show), 'adresar.json')].find((f) => fs.existsSync(f));
  if (ad) out.push({ file: ad, rel: 'adresar.json' });
  return out;
}
ipcMain.handle('rd:libExport', async (e, { path: dir, show }) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!show && (!dir || !inProjects(dir))) throw new Error('Knižnica nie je v priečinku projektov.');
  const name = show ? safeName(show) : path.basename(dir), files = show ? showFiles(show) : libFiles(dir);
  const scen = files.filter((x) => /\.rundown$/i.test(x.rel)).length;
  if (!scen) throw new Error('V knižnici zatiaľ nie sú žiadne scenáre.');
  const manifest = { format: 'rundown-companion-library', version: 1, name, scenarios: scen, created: new Date().toISOString(), app: PKG.version };
  const zip = zipMake([{ name: 'rundown-library.json', data: Buffer.from(JSON.stringify(manifest, null, 1)) }].concat(files.map((x) => ({ name: name + '/' + x.rel, data: fs.readFileSync(x.file) }))));
  const fname = `${safeName(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_')}_${stamp()}.${LIBEXT}`;
  const r = process.env.RDC_EXPORT_DIR ? { filePath: path.join(process.env.RDC_EXPORT_DIR, fname) }
    : await dialog.showSaveDialog(w, { title: 'Poslať knižnicu – uložiť súbor', defaultPath: path.join(app.getPath('desktop'), fname), filters: [{ name: 'Knižnica Rundown Companion', extensions: [LIBEXT] }] });
  if (r.canceled || !r.filePath) return null;
  fs.writeFileSync(r.filePath, zip);
  if (!process.env.RDC_EXPORT_DIR) shell.showItemInFolder(r.filePath);
  return { path: r.filePath, name, scenarios: scen, size: zip.length };
});
// adresar.json of the same library on both sides: union by id, newer m wins, deletions (gone) kept
function mergeDir(a, b) {
  const out = Object.assign({}, a, { gone: Object.assign({}, a.gone || {}, b.gone || {}) });
  for (const k of ['crew', 'places', 'people']) {
    const map = new Map((a[k] || []).map((x) => [x.id, x]));
    for (const x of b[k] || []) { const o = map.get(x.id); if (!o || (x.m || 0) > (o.m || 0)) map.set(x.id, x); }
    out[k] = [...map.values()].filter((x) => !out.gone[x.id]);
  }
  return out;
}
async function importLib(buf, w) {
  const items = zipRead(buf);
  let man = {}; const mi = items.find((x) => x.name === 'rundown-library.json'); if (mi) { try { man = JSON.parse(mi.data.toString('utf8')); } catch (_) {} }
  const files = items.filter((x) => /\.rundown$/i.test(x.name) || /(^|\/)adresar\.json$/.test(x.name));
  const scen = files.filter((x) => /\.rundown$/i.test(x.name));
  if (!scen.length) throw new Error('V súbore nie sú žiadne scenáre.');
  const name = safeName(man.name || files[0].name.split('/')[0]) || 'Knižnica';
  // scenarios → 01 Rundown/<názov scenára>/, adresár → 02 Addressbook/<RELÁCIA>/adresar.json
  const dir = runDir(name), exists = showFiles(name).length > 0;
  const r = process.env.RDC_PICK_DIR ? { response: 0 } : await (w ? dialog.showMessageBox(w, o()) : dialog.showMessageBox(o()));
  function o() { return { type: 'question', buttons: ['Pridať do mojich projektov', 'Zrušiť'], defaultId: 0, cancelId: 1, message: `Knižnica „${name}“ – ${scen.length} ${scen.length === 1 ? 'scenár' : scen.length < 5 ? 'scenáre' : 'scenárov'}`,
    detail: (exists ? `Knižnicu „${name}“ už máte. Scenáre, ktoré už máte, sa zlúčia (novšie zmeny vyhrajú), nové sa pridajú. Nič sa nezmaže.` : 'Pridá sa ako nová knižnica do priečinka projektov.') + `\n\n${dir}` }; }
  if (r.response !== 0) return null;
  fs.mkdirSync(dir, { recursive: true });
  const byId = new Map();
  for (const f of rundownFiles(projectsDir(), 0)) if (!isArchived(f) && !isSystem(f)) { try { byId.set(RD.normalize(fs.readFileSync(f, 'utf8')).id, f); } catch (_) {} }
  let added = 0, merged = 0;
  for (const it of files) {
    const rel = it.name.split('/').slice(1).map(safeName).filter(Boolean);
    if (!rel.length) continue;
    const text = it.data.toString('utf8');
    if (/\.rundown$/i.test(rel[rel.length - 1])) {
      let theirs; try { theirs = RD.normalize(text); } catch (_) { continue; }
      const have = byId.get(theirs.id);
      if (have) { const mine = RD.normalize(fs.readFileSync(have, 'utf8')); writeAtomic(have, RD.serialize(RD.merge(mine, theirs))); merged++; for (const st of wins.values()) if (st.file === have) st.lastWrite = 0; }
      else { const d = uniqueDir(path.join(dir, folderName(theirs.title, rel[rel.length - 1]))); fs.mkdirSync(d, { recursive: true }); const f = path.join(d, rel[rel.length - 1]); fs.writeFileSync(f, RD.serialize(theirs)); byId.set(theirs.id, f); added++; }
    } else {
      const target = path.join(projectsDir(), ADDRD, name, ...rel);
      let b; try { b = JSON.parse(text); } catch (_) { continue; }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      let a = null; try { a = JSON.parse(fs.readFileSync(fs.existsSync(target) ? target : path.join(projectsDir(), name, ...rel), 'utf8')); } catch (_) {}   // the old <RELÁCIA>/adresar.json stays, its entries are taken over
      writeAtomic(target, JSON.stringify(a ? mergeDir(a, b) : b, null, 1));
    }
  }
  buildMenu();
  return { name, path: dir, added, merged };
}
// ---------- import of scenarios from files / a folder (.rundown, .rundown.bak, .bak) – copies only, the originals stay where they are ----------
function collectScen(p, out, depth) {
  let st; try { st = fs.statSync(p); } catch (_) { return; }
  if (st.isDirectory()) { if (depth > 6) return; let l = []; try { l = fs.readdirSync(p); } catch (_) {} for (const n of l) if (!n.startsWith('.')) collectScen(path.join(p, n), out, depth + 1); return; }
  if (st.size > 40 * 1024 * 1024 || !/\.(rundown|bak)$/i.test(p)) return;
  try { out.push({ name: path.basename(p), text: fs.readFileSync(p, 'utf8'), mtime: st.mtimeMs }); } catch (_) {}
}
ipcMain.handle('rd:scenPick', async (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showOpenDialog(w, { title: 'Vyberte scenáre alebo priečinok (.rundown, .rundown.bak, .bak)', properties: ['openFile', 'openDirectory', 'multiSelections'], filters: [{ name: 'Scenáre', extensions: ['rundown', 'bak'] }] });
  if (r.canceled) return null;
  const out = []; for (const p of r.filePaths) collectScen(p, out, 0);
  return out;
});
// same or similar scenario already exists → compare, the newer one stays current and the older one is saved as a version (nothing is lost)
const foldT = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SIMW = new Set('scenar final verzia version v1 v2 v3 na noze nanoze restauracia restaurant penzion hotel'.split(' '));
const simToks = (x) => new Set(foldT(x).split(' ').filter((w) => w.length >= 3 && !SIMW.has(w) && !/^\d+$/.test(w)));
const kindFam = (p) => (['pres', 'dispo', 'plan', 'log'].includes(p && p.kind) ? p.kind : 'scen');
function similarScen(a, b) {
  if (a.id === b.id) return true;
  if ((safeName(a.show) || 'Bez relácie').toLowerCase() !== (safeName(b.show) || 'Bez relácie').toLowerCase()) return false;
  if (a.season && a.episode && String(a.season) === String(b.season) && String(a.episode) === String(b.episode)) return true;
  const ta = foldT(a.title), tb = foldT(b.title);
  if (ta && ta === tb) return true;
  const A = simToks(a.title), B = simToks(b.title); if (!A.size || !B.size) return false;
  let hit = 0; for (const w of A) if (B.has(w)) hit++;
  return hit / Math.min(A.size, B.size) >= 0.8 && hit >= 1 && Math.min(A.size, B.size) >= 1 && hit / Math.max(A.size, B.size) >= 0.5;
}
function saveVersionText(id, text, at) {
  const dir = versionDir(id); fs.mkdirSync(dir, { recursive: true });
  let have = []; try { have = fs.readdirSync(dir).filter((n) => /\.rundown$/.test(n)); } catch (_) {}
  for (const n of have) { try { if (fs.readFileSync(path.join(dir, n), 'utf8') === text) return false; } catch (_) {} }
  let t = Math.floor((at || Date.now()) / 1000) * 1000; while (have.includes(vstamp(t) + '.rundown')) t += 1000;
  writeAtomic(path.join(dir, vstamp(t) + '.rundown'), text); return true;
}
// a scenario with a presentation also appears in the list of presentations of its library (<knižnica>/CASTING), an existing one is not overwritten
function addCastingFrom(p) {
  try {
    if (!p || !p.pres || !Array.isArray(p.pres.slides) || !p.pres.slides.length || !p.title || !p.show) return;
    const d = path.join(libDirOf(p.show), 'CASTING'), f = path.join(d, (safeName(p.title) || 'Prezentácia') + '.presentation.json');
    if (fs.existsSync(f)) return;
    fs.mkdirSync(d, { recursive: true });
    writeAtomic(f, JSON.stringify({ format: 'rundown-companion-presentation', version: 1, id: p.id, title: p.title, show: p.show, season: p.season, episode: p.episode, place: p.place, people: p.people, venue: p.venue || null, pres: p.pres, presColor: p.presColor || '' }));
  } catch (_) {}
}
ipcMain.handle('rd:scenAdd', (e, { items }) => {
  const ex = [];
  for (const f of rundownFiles(projectsDir(), 0)) if (!isArchived(f) && !isSystem(f)) { try { const p = RD.normalize(fs.readFileSync(f, 'utf8')); ex.push({ f, id: p.id, kind: kindFam(p), show: p.show, title: p.title, season: p.season, episode: p.episode }); } catch (_) {} }
  const res = [];
  for (const it of Array.isArray(items) ? items : []) {
    try {
      const p = RD.normalize(String(it.text || ''));
      const at = Number(it.mtime) || Date.now();
      const fam = kindFam(p);
      const have = ex.find((x) => x.id === p.id) || ex.find((x) => x.kind === fam && similarScen(x, p));   // podobný názov sa hľadá iba medzi dokumentmi rovnakého druhu (scenár ≠ prezentácia ≠ dispozícia)
      if (have) {
        const mine = RD.normalize(fs.readFileSync(have.f, 'utf8'));
        const mineText = RD.serialize(mine), mineAt = fs.statSync(have.f).mtimeMs;
        const sameId = mine.id === p.id;
        let cur;
        if (sameId) cur = RD.merge(mine, p);
        else { const q = JSON.parse(JSON.stringify(p)); q.id = mine.id; const newer = (Number(p.m) || at) > (Number(mine.m) || mineAt); cur = newer ? q : mine; }
        const curText = RD.serialize(cur);
        let nv = 0;
        const vp = JSON.parse(JSON.stringify(p)); vp.id = mine.id;
        for (const [txt, when] of [[mineText, mineAt], [RD.serialize(vp), at]]) if (txt !== curText && saveVersionText(mine.id, txt, when)) nv++;
        addCastingFrom(cur);
        if (curText !== mineText) { writeAtomic(have.f, curText); for (const st of wins.values()) if (st.file === have.f) st.lastWrite = 0; }
        res.push({ ok: true, status: curText === mineText && !nv ? 'identical' : nv ? 'version' : 'merged', merged: true, versions: nv, path: have.f, title: mine.title, same: sameId });
        continue;
      }
      const base = safeName(it.base) || 'Scenar';
      const dir = uniqueDir(path.join(runDir(p.show || 'Bez relácie'), safeName(it.folder) || base));
      fs.mkdirSync(dir, { recursive: true });
      const out = path.join(dir, base + '.rundown');
      fs.writeFileSync(out, RD.serialize(p)); ex.push({ f: out, id: p.id, kind: fam, show: p.show, title: p.title, season: p.season, episode: p.episode });
      addCastingFrom(p);
      res.push({ ok: true, status: 'new', merged: false, path: out });
    } catch (err) { res.push({ ok: false, error: err.message }); }
  }
  buildMenu();
  return res;
});
ipcMain.handle('rd:libImport', async (e, { base64 }) => importLib(Buffer.from(base64, 'base64'), BrowserWindow.fromWebContents(e.sender)));
async function openLibFile(f) {
  const w = mainWin();
  try {
    const r = await importLib(fs.readFileSync(f), w);
    const t = r && (w || BrowserWindow.getAllWindows()[0]);
    if (t) { const go = () => setTimeout(() => { if (!t.isDestroyed()) t.webContents.send('rd:event', 'libImported', r); }, 1200); if (t.webContents.isLoading()) t.webContents.once('did-finish-load', go); else go(); }
  } catch (err) { dialog.showErrorBox('Knižnicu sa nepodarilo pridať', err.message); }
}
ipcMain.on('rd:touched', (e) => { const st = stOf(e); if (st) st.touched = true; });
