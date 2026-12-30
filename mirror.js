// Backup (Mac / Windows): the primary storage folder A (Nextcloud – kept in sync by the Nextcloud app or sync.js) → backup B
// (iCloud Drive › RUNDOWN APPS, the iPhone works with it, or a local folder).
// A IS THE ONLY SOURCE OF TRUTH for which files exist – the backup never brings anything old back:
//   • new / changed in A → copied to B; missing in B → copied again; deleted / moved / renamed in A → removed from B (to trashDir, nothing is lost)
//   • changed only in B (edited on the iPhone) and still in A → copied to A; changed on both sides → merged (mergeText)
//   • only in B: a scenario whose id is already in A (an old path, a copy) → its newer content is merged into A, the copy is removed from B;
//     a new scenario created in B after this backup started (`since`) → copied to A; anything older (old backup content) → removed from B
//   • an iCloud change of only the modification time (same size) is not a change
// (before 1.5.0 the mirror was symmetric: switching the backup reset its state and the whole old iCloud content – deleted scenarios, old
//  libraries, renamed folders – was copied into Nextcloud again = duplicates and libraries that kept coming back)
'use strict';
const fs = require('fs');
const path = require('path');
const cloudph = require('./cloudph.js');

function createMirror({ getDirs, stateFile, trashDir, writeAtomic, mergeText, onStatus, onWrite }) {
  let state = {}; try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) || {}; } catch (_) {}
  const saveState = () => { try { writeAtomic(stateFile, JSON.stringify(state)); } catch (_) {} };
  const NEWDIR = /^(00 SYSTEM|01 LIBRARY|02 LOCATIONS|03 CREW|04 STARS)\//;
  const isOurs = (n, rel) => NEWDIR.test(rel || '') && !/^00 SYSTEM\/presence\//.test(rel) && /\.(rundown|json|pdf|xlsx|docx|png|jpe?g)$/i.test(n);   // iba strom 00–04
  const BIN = (rel) => /\.(pdf|xlsx|docx|png|jpe?g)$/i.test(rel);                  // the dispozície PDF next to a scenario: copied as bytes, no merge (newer wins)
  const RUN = (rel) => /\.rundown$/i.test(rel);
  const read = (f, rel) => (BIN(rel) ? fs.readFileSync(f) : fs.readFileSync(f, 'utf8'));
  const same = (x, y) => (Buffer.isBuffer(x) ? x.equals(y) : x === y);
  let status = { state: 'off', at: 0, msg: '', copied: 0, merged: 0, del: 0 };
  const emit = (s) => { status = Object.assign({}, status, s); if (onStatus) onStatus(status); };
  function list(dir) {
    const out = new Map();
    const walk = (d, rel, depth) => {
      let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
      for (const x of l) {
        const real = x.isFile() && cloudph.ph(x.name);
        if (real) { const r = rel ? rel + '/' + real : real; if (isOurs(real, r)) { (out.ph = out.ph || new Set()).add(r.normalize('NFC')); cloudph.fetch(path.join(d, real)); } continue; }
        if (x.name.startsWith('.')) continue;
        const f = path.join(d, x.name), r = rel ? rel + '/' + x.name : x.name;      // keys in NFC: Nextcloud and iCloud may write the same name with Ž, Č… composed or decomposed
        if (x.isDirectory()) { if (!rel && !NEWDIR.test(x.name + '/')) continue; if (depth < 6) walk(f, r, depth + 1); }
        else if (x.isFile() && isOurs(x.name, r)) { const s = fs.statSync(f); out.set(r.normalize('NFC'), { file: f, sig: Math.round(s.mtimeMs) + ':' + s.size, mt: s.mtimeMs }); }
      }
    };
    walk(dir, '', 0); return out;
  }
  // id of a scenario from the start of the file (format, version, id are written first) – cached by file + mtime:size
  const idCache = new Map();
  const idOf = (x) => {
    const k = x.file + '|' + x.sig; if (idCache.has(k)) return idCache.get(k);
    let id = '';
    try {
      const fd = fs.openSync(x.file, 'r'), buf = Buffer.alloc(800), n = fs.readSync(fd, buf, 0, 800, 0); fs.closeSync(fd);
      const t = buf.slice(0, n).toString('utf8'), m = /"id"\s*:\s*"([^"]+)"/.exec(t), dd = t.indexOf('"days"');
      if (m && (dd < 0 || m.index < dd)) id = m[1]; else id = String((JSON.parse(fs.readFileSync(x.file, 'utf8')) || {}).id || '');
    } catch (_) {}
    if (idCache.size > 5000) idCache.clear();
    idCache.set(k, id); return id;
  };
  const mOf = (text) => { try { return Number((JSON.parse(text) || {}).m) || 0; } catch (_) { return 0; } };
  const size = (sg) => String(sg || '').split(':')[1];
  const sig = (f) => { const s = fs.statSync(f); return Math.round(s.mtimeMs) + ':' + s.size; };
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const d = getDirs();
    if (d && !path.relative(d.b, f).startsWith('..')) {      // do zálohy: dočasný súbor mimo iCloudu, žiadna kópia .bak (obe by iCloud tiež nahrával)
      const t = path.join(path.dirname(stateFile), 'mirror.tmp-' + process.pid); fs.writeFileSync(t, text);
      try { fs.renameSync(t, f); } catch (_) { const u = f + '.tmp-' + process.pid; fs.copyFileSync(t, u); fs.renameSync(u, f); try { fs.unlinkSync(t); } catch (_) {} }
      if (onWrite) onWrite(f); return sig(f);
    }
    if (Buffer.isBuffer(text)) { const t = f + '.tmp-' + process.pid; fs.writeFileSync(t, text); fs.renameSync(t, f); } else writeAtomic(f, text);
    if (onWrite) onWrite(f); return sig(f);
  };
  let stamp = '';
  const trash = (f, rel) => { const to = path.join(trashDir, stamp, ...String(rel || path.basename(f)).split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(f, to); };
  function run(force) {
    const d = getDirs(); if (!d) { emit({ state: 'off' }); return status; }
    const key = d.a + '|' + d.b, st = state[key] = state[key] || {};
    state._since = state._since || {}; if (!state._since[key]) state._since[key] = Date.now();
    const since = state._since[key];      // from when a file that appears only in the backup is taken as new (older = old backup content)
    if (!fs.existsSync(d.a)) { emit({ state: 'error', at: Date.now(), msg: 'Hlavné úložisko nie je dostupné – záloha čaká.' }); return status; }
    fs.mkdirSync(d.b, { recursive: true });
    const z = (n) => String(n).padStart(2, '0'), t0 = new Date(); stamp = `${t0.getFullYear()}${z(t0.getMonth() + 1)}${z(t0.getDate())}_${z(t0.getHours())}${z(t0.getMinutes())}${z(t0.getSeconds())}`;
    const A = list(d.a), B = list(d.b), cnt = { copied: 0, merged: 0, del: 0, err: [] };
    const drop = state._drop = state._drop || {};
    for (const k of Object.keys(drop)) { const n = k.normalize('NFC'); if (n !== k) { drop[n] = drop[k]; delete drop[k]; } }
    const ph = new Set([...(A.ph || []), ...(B.ph || [])]);
    const nA = [...A.keys()].filter(RUN).length, nB = [...B.keys()].filter(RUN).length;
    // the primary folder empty or much smaller than the backup (the Nextcloud app still downloading, a wrong folder…) → nothing is taken from it, nothing removed
    if (!force && nB >= 5 && nA < nB * 0.5) { emit({ state: 'error', at: Date.now(), msg: `Hlavné úložisko má iba ${nA} scenárov, záloha ${nB} – vyzerá neúplné (sťahuje sa?), záloha čaká. Ak je v poriadku, stlačte „Zosúladiť zálohu“.` }); return status; }
    let aIds = null;
    const inA = (id) => {
      if (!aIds) { aIds = new Map(); for (const [r, x] of A) if (RUN(r)) { const i = idOf(x); if (i && !aIds.has(i)) aIds.set(i, r); } }
      return id ? aIds.get(id) : undefined;
    };
    const toB = (rel, a) => { st[rel] = { a: a.sig, b: put(path.join(d.b, ...rel.split('/')), read(a.file, rel)) }; cnt.copied++; };
    const toA = (rel, b) => { st[rel] = { a: put(path.join(d.a, ...rel.split('/')), read(b.file, rel)), b: b.sig }; cnt.copied++; };
    const away = (rel, b) => { trash(b.file, rel); delete st[rel]; cnt.del++; };
    // a backup copy of a scenario that is in A under another path: its newer content goes into A, the copy goes away
    const fold = (rel, b, relA) => {
      const tb = read(b.file, rel), fa = path.join(d.a, ...relA.split('/')), ta = fs.readFileSync(fa, 'utf8');
      if (mOf(tb) > mOf(ta)) { const m = mergeText(relA, ta, tb); if (m != null && m !== ta) { put(fa, m); cnt.merged++; } }
      away(rel, b);
    };
    const libOk = (rel) => { const r = rel.split('/'); return r[0] !== '01 LIBRARY' || r.length < 3 || fs.existsSync(path.join(d.a, r[0], r[1])); };
    for (const rel of new Set([...A.keys(), ...B.keys()])) {
      try {
        const a = A.get(rel), b = B.get(rel), S = st[rel];
        if (ph.has(rel)) continue;                                     // only in iCloud for now (placeholder) – wait, never delete
        if (drop[rel]) { if (!a && b) { away(rel, b); delete drop[rel]; continue; } delete drop[rel]; }     // removed on purpose in the app (delete, move, Upratať)
        const ach = a && (!S || S.a !== a.sig);
        const bch = b && (!S || S.b !== b.sig);
        const bReal = bch && !(S && size(S.b) === size(b.sig));          // only in the backup: iCloud touching only the time (same size) is no edit
        if (a && b) {
          if (!ach && !bch) continue;
          if (ach && !bch && S && size(a.sig) !== size(b.sig)) { toB(rel, a); continue; }      // zmenené iba v hlavnom úložisku
          const ta = read(a.file, rel), tb = read(b.file, rel);
          if (same(ta, tb)) { st[rel] = { a: a.sig, b: b.sig }; continue; }
          if (ach && !bch) { toB(rel, a); continue; }
          if (bch && !ach) { toA(rel, b); continue; }                    // edited on the iPhone
          let m = BIN(rel) ? (a.mt >= b.mt ? ta : tb) : mergeText(rel, ta, tb);
          if (m == null) { trash(b.file, rel); m = ta; }                 // two different scenarios under one name → A wins, the backup one is kept in the trash
          st[rel] = { a: same(m, ta) ? a.sig : put(a.file, m), b: put(b.file, m) }; cnt.merged++;
        } else if (a) {
          toB(rel, a);                                                   // new in A, or missing in the backup → (again) into the backup
        } else if (b) {
          if (RUN(rel)) {
            const relA = inA(idOf(b));
            if (relA) { fold(rel, b, relA); continue; }                  // the same scenario is in A elsewhere (moved, renamed, a copy)
            if ((S && bReal) || (!S && b.mt > since)) { toA(rel, b); continue; }   // edited / created in the backup (iPhone) – nothing lost
            away(rel, b);                                                // deleted in A, or old backup content
          } else {
            if (((S && bReal) || (!S && b.mt > since)) && libOk(rel)) { toA(rel, b); continue; }
            away(rel, b);
          }
        }
      } catch (e) { cnt.err.push(rel + ': ' + e.message); }
    }
    // folders left empty in the backup (only .DS_Store) that are not in A go away – otherwise the iPhone shows old libraries
    (function prune(dir, rel, depth) {
      let l = []; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
      for (const x of l) if (x.isDirectory() && !x.name.startsWith('.') && depth < 7 && (rel || NEWDIR.test(x.name + '/'))) prune(path.join(dir, x.name), rel ? rel + '/' + x.name : x.name, depth + 1);
      if (depth < 2 || fs.existsSync(path.join(d.a, ...rel.split('/')))) return;
      try { if (fs.readdirSync(dir).every((n) => n === '.DS_Store')) fs.rmSync(dir, { recursive: true }); } catch (_) {}
    })(d.b, '', 0);
    for (const rel of Object.keys(st)) if (!A.has(rel) && !B.has(rel) && !ph.has(rel)) delete st[rel];
    for (const rel of Object.keys(drop)) if (!B.has(rel)) delete drop[rel];
    saveState();
    emit({ state: cnt.err.length ? 'error' : 'ok', at: Date.now(), msg: cnt.err.slice(0, 3).join('\n'), copied: cnt.copied, merged: cnt.merged, del: cnt.del });
    return status;
  }
  let timer = null;
  let paused = false;
  const now = (force) => { if (paused) return status; try { return run(force === true); } catch (e) { emit({ state: 'error', at: Date.now(), msg: e.message }); return status; } };
  const soon = (ms) => { clearTimeout(timer); timer = setTimeout(now, ms == null ? 3000 : ms); };
  const dropped = (rels) => { const d = state._drop = state._drop || {}; for (const r of rels) d[String(r).normalize('NFC')] = Date.now(); saveState(); };
  return { now, soon, status: () => status, reset: () => { const d = state._drop; state = d ? { _drop: d } : {}; saveState(); }, pause: () => { paused = true; clearTimeout(timer); }, resume: () => { paused = false; }, dropped };
}
module.exports = { createMirror };
