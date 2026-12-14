// Backup mirror (Mac / Windows): two local folders kept identical in both directions – the primary storage folder
// (Nextcloud, kept in sync by sync.js) ⇄ iCloud Drive › Rundown Companion (backup that the iPhone also sees).
// Same rules as sync.js: changed on one side → copied; both changed → merged (mergeText); deleted on one side and
// unchanged on the other → deleted there too (moved to trashDir, nothing is lost).
'use strict';
const fs = require('fs');
const path = require('path');
const cloudph = require('./cloudph.js');

function createMirror({ getDirs, stateFile, trashDir, writeAtomic, mergeText, onStatus, onWrite }) {
  let state = {}; try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')) || {}; } catch (_) {}
  const saveState = () => { try { writeAtomic(stateFile, JSON.stringify(state)); } catch (_) {} };
  const NEWDIR = /^(00 SYSTEM|01 LIBRARY|02 LOCATIONS|03 CREW|04 STARS)\//;
  const isOurs = (n, rel) => NEWDIR.test(rel || '') && /\.(rundown|json|pdf|xlsx|docx|png|jpe?g)$/i.test(n);   // iba strom 00–04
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
        const real = x.isFile() && cloudph.ph(x.name);
        if (real) { const r = rel ? rel + '/' + real : real; if (isOurs(real, r)) { (out.ph = out.ph || new Set()).add(r); cloudph.fetch(path.join(d, real)); } continue; }
        if (x.name.startsWith('.')) continue;
        const f = path.join(d, x.name), r = rel ? rel + '/' + x.name : x.name;
        if (x.isDirectory()) { if (!rel && !NEWDIR.test(x.name + '/')) continue; if (depth < 6) walk(f, r, depth + 1); }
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
  function run(force) {
    const d = getDirs(); if (!d) { emit({ state: 'off' }); return status; }
    const key = d.a + '|' + d.b, st = state[key] = state[key] || {};
    fs.mkdirSync(d.a, { recursive: true }); fs.mkdirSync(d.b, { recursive: true });
    const A = list(d.a), B = list(d.b), cnt = { copied: 0, merged: 0, del: 0, err: [] };
    const drop = state._drop = state._drop || {};
    const ph = new Set([...(A.ph || []), ...(B.ph || [])]);
    // many files missing on one side at once (iCloud not downloaded, a folder moved by hand…) → nothing is deleted (see sync.js)
    const delCand = [...new Set([...A.keys(), ...B.keys()])].filter((rel) => !drop[rel] && !ph.has(rel) && st[rel] && ((A.has(rel) && !B.has(rel) && A.get(rel).sig === st[rel].a) || (B.has(rel) && !A.has(rel) && B.get(rel).sig === st[rel].b)));
    const noDel = !force && delCand.length > Math.max(5, Math.round(Object.keys(st).length * 0.2));      // force = „zosúladiť zálohu“: hlavné úložisko (A) je pravda – záloha sa mu prispôsobí, v A sa nič nemaže
    let held = 0;
    for (const rel of new Set([...A.keys(), ...B.keys()])) {
      try {
        const a = A.get(rel), b = B.get(rel), S = st[rel];
        if (ph.has(rel)) continue;                                     // only in iCloud for now (placeholder) – wait, never delete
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
          if (S && !ach && force) { st[rel] = { a: a.sig, b: put(path.join(d.b, ...rel.split('/')), read(a.file, rel)) }; cnt.copied++; continue; }      // missing in the backup → backup is filled up again
          if (S && !ach && noDel) { held++; continue; }
          if (S && !ach) { trash(a.file); delete st[rel]; cnt.del++; continue; }        // deleted in the other folder
          st[rel] = { a: a.sig, b: put(path.join(d.b, ...rel.split('/')), read(a.file, rel)) }; cnt.copied++;
        } else if (b) {
          // a file the main folder already knew and no longer has = deleted there. iCloud only touches the modification time (the size is the same) → it is NOT a change, so the file is never copied back
          const bch2 = bch && !(S && S.b && String(S.b).split(':')[1] === String(b.sig).split(':')[1]);
          if (S && !bch2 && noDel) { held++; continue; }
          if (S && !bch2) { trash(b.file); delete st[rel]; cnt.del++; continue; }
          st[rel] = { a: put(path.join(d.a, ...rel.split('/')), read(b.file, rel)), b: b.sig }; cnt.copied++;
        }
      } catch (e) { cnt.err.push(rel + ': ' + e.message); }
    }
    if (held) cnt.err.unshift(`Naraz chýba ${held} súborov v jednom z priečinkov – z bezpečnosti som nič nezmazal.`);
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
  const dropped = (rels) => { const d = state._drop = state._drop || {}; for (const r of rels) d[r] = Date.now(); saveState(); };
  return { now, soon, status: () => status, reset: () => { const d = state._drop; state = d ? { _drop: d } : {}; saveState(); }, pause: () => { paused = true; clearTimeout(timer); }, resume: () => { paused = false; }, dropped };
}
module.exports = { createMirror };
