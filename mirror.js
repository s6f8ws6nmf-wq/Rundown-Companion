// Backup mirror (Mac / Windows): two local folders kept identical in both directions – the primary storage folder
// (Nextcloud, kept in sync by sync.js) ⇄ iCloud Drive › Rundown Companion (backup that the iPhone also sees).
// Same rules as sync.js: changed on one side → copied; both changed → merged (mergeText); deleted on one side and
// unchanged on the other → deleted there too (moved to trashDir, nothing is lost).
'use strict';
const fs = require('fs');
const path = require('path');

function createMirror({ getDirs, stateFile, trashDir, writeAtomic, mergeText, onStatus, onWrite }) {
  let state = {}; try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) || {}; } catch (_) {}
  const saveState = () => { try { writeAtomic(stateFile, JSON.stringify(state)); } catch (_) {} };
  const NEWDIR = /^(00 SYSTEM|01 LIBRARY|02 LOCATIONS|03 CREW|04 STARS)\//;
  const isOurs = (n, rel) => (rel && NEWDIR.test(rel) && /\.(rundown|json|pdf|xlsx|docx|png|jpe?g)$/i.test(n)) || /\.rundown$/i.test(n) || / – dispozície\.pdf$/i.test(n) || ['adresar.json', 'serie.json', 'dispozicie-archiv.json', 'archiv-epizody.json', 'kniznice.json'].includes(n);
  const BIN = (rel) => /\.(pdf|xlsx|docx|png|jpe?g)$/i.test(rel);                  // the dispozície PDF next to a scenario: copied as bytes, no merge (newer wins)
  const read = (f, rel) => (BIN(rel) ? fs.readFileSync(f) : fs.readFileSync(f, 'utf8'));
  const same = (x, y) => (Buffer.isBuffer(x) ? x.equals(y) : x === y);
  let status = { state: 'off', at: 0, msg: '', copied: 0, merged: 0, del: 0 };
  const emit = (s) => { status = Object.assign({}, status, s); if (onStatus) onStatus(status); };
  function list(dir) {
    const out = new Map();
    const walk = (d, rel, depth) => {
      let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
      for (const x of l) {
        if (x.name.startsWith('.')) continue;
        const f = path.join(d, x.name), r = rel ? rel + '/' + x.name : x.name;
        if (x.isDirectory()) { if (depth < 6) walk(f, r, depth + 1); }
        else if (x.isFile() && isOurs(x.name, r)) { const s = fs.statSync(f); out.set(r, { file: f, sig: Math.round(s.mtimeMs) + ':' + s.size }); }
      }
    };
    walk(dir, '', 0); return out;
  }
  const sig = (f) => { const s = fs.statSync(f); return Math.round(s.mtimeMs) + ':' + s.size; };
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    if (Buffer.isBuffer(text)) { const t = f + '.tmp-' + process.pid; fs.writeFileSync(t, text); fs.renameSync(t, f); } else writeAtomic(f, text);
    if (onWrite) onWrite(f); return sig(f);
  };
  const trash = (f) => { fs.mkdirSync(trashDir, { recursive: true }); fs.renameSync(f, path.join(trashDir, Date.now() + '_' + path.basename(f))); };
  function run() {
    const d = getDirs(); if (!d) { emit({ state: 'off' }); return status; }
    const key = d.a + '|' + d.b, st = state[key] = state[key] || {};
    fs.mkdirSync(d.a, { recursive: true }); fs.mkdirSync(d.b, { recursive: true });
    const A = list(d.a), B = list(d.b), cnt = { copied: 0, merged: 0, del: 0, err: [] };
    const drop = state._drop = state._drop || {};
    for (const rel of new Set([...A.keys(), ...B.keys()])) {
      try {
        const a = A.get(rel), b = B.get(rel), S = st[rel];
        // removed on purpose in the projects folder (Upratať) → also in the backup, never copied back
        if (drop[rel]) { if (!a && b) { trash(b.file); delete st[rel]; delete drop[rel]; cnt.del++; continue; } delete drop[rel]; }
        const ach = a && (!S || S.a !== a.sig), bch = b && (!S || S.b !== b.sig);
        if (a && b) {
          if (!ach && !bch) continue;
          const ta = read(a.file, rel), tb = read(b.file, rel);
          if (same(ta, tb)) { st[rel] = { a: a.sig, b: b.sig }; continue; }
          if (ach && !bch) { st[rel] = { a: a.sig, b: put(b.file, ta) }; cnt.copied++; continue; }
          if (bch && !ach) { st[rel] = { a: put(a.file, tb), b: b.sig }; cnt.copied++; continue; }
          const m = BIN(rel) ? (fs.statSync(a.file).mtimeMs >= fs.statSync(b.file).mtimeMs ? ta : tb) : mergeText(rel, ta, tb);
          if (m == null) { cnt.err.push(rel + ': dva rôzne scenáre s rovnakým menom'); continue; }
          st[rel] = { a: put(a.file, m), b: put(b.file, m) }; cnt.merged++;
        } else if (a) {
          if (S && !ach) { trash(a.file); delete st[rel]; cnt.del++; continue; }        // deleted in the other folder
          st[rel] = { a: a.sig, b: put(path.join(d.b, ...rel.split('/')), read(a.file, rel)) }; cnt.copied++;
        } else if (b) {
          if (S && !bch) { trash(b.file); delete st[rel]; cnt.del++; continue; }
          st[rel] = { a: put(path.join(d.a, ...rel.split('/')), read(b.file, rel)), b: b.sig }; cnt.copied++;
        }
      } catch (e) { cnt.err.push(rel + ': ' + e.message); }
    }
    for (const rel of Object.keys(st)) if (!A.has(rel) && !B.has(rel)) delete st[rel];
    for (const rel of Object.keys(drop)) if (!B.has(rel)) delete drop[rel];
    saveState();
    emit({ state: cnt.err.length ? 'error' : 'ok', at: Date.now(), msg: cnt.err.slice(0, 3).join('\n'), copied: cnt.copied, merged: cnt.merged, del: cnt.del });
    return status;
  }
  let timer = null;
  let paused = false;
  const now = () => { if (paused) return status; try { return run(); } catch (e) { emit({ state: 'error', at: Date.now(), msg: e.message }); return status; } };
  const soon = (ms) => { clearTimeout(timer); timer = setTimeout(now, ms == null ? 3000 : ms); };
  const dropped = (rels) => { const d = state._drop = state._drop || {}; for (const r of rels) d[r] = Date.now(); saveState(); };
  return { now, soon, status: () => status, reset: () => { const d = state._drop; state = d ? { _drop: d } : {}; saveState(); }, pause: () => { paused = true; clearTimeout(timer); }, resume: () => { paused = false; }, dropped };
}
module.exports = { createMirror };
