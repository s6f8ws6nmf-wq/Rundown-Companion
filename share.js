// Sharing a scenario like in Timecode Logger: a small HTTP server on the Mac (Wi‑Fi) and, on request,
// a free Cloudflare quick tunnel (no account) for the internet. Every link has its own key and scope:
// the whole scenario (read only, or editable – the full editor in Safari / on the iPhone), one day or one scene (read only).
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

function createShare({ webDir, dataFile, resourcesPath, devVendorDir, RD, writeAtomic, onStatus }) {
  let shares = [];
  try { shares = JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch (_) {}
  const persist = () => { try { writeAtomic(dataFile, JSON.stringify(shares, null, 1)); } catch (_) {} };
  let server = null, port = 0;
  const clients = new Map();               // file → Set(res)  (SSE)
  const watched = new Map();               // file → listener

  // ---------- tunnel (cloudflared) ----------
  const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
  const exe = `cloudflared-${arch}` + (process.platform === 'win32' ? '.exe' : '');
  const bins = [process.env.RDC_CLOUDFLARED, resourcesPath && path.join(resourcesPath, exe), devVendorDir && path.join(devVendorDir, exe)].filter(Boolean);
  const bin = () => bins.find((p) => { try { fs.accessSync(p, fs.constants.X_OK); return true; } catch (_) { return false; } });
  let proc = null, tunnel = null, tstate = 'off', terr = '';
  const status = () => ({ running: !!server, port, lan: lanUrls(), tunnel: { state: tstate, url: tunnel, error: terr, available: !!bin() } });
  const emit = () => onStatus && onStatus(status());
  function tunnelStart() {
    if (proc) return status();
    const b = bin(); if (!b) { tstate = 'error'; terr = 'Program na zdieľanie cez internet (cloudflared) v aplikácii chýba.'; emit(); return status(); }
    tunnel = null; tstate = 'starting'; terr = ''; emit();
    let tail = '';
    proc = spawn(b, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${port}`], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    const onData = (d) => {
      const s = d.toString(); tail = (tail + s).slice(-3000);
      const m = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(s);
      if (m && !tunnel) { tunnel = m[0]; tstate = 'connecting'; emit(); }
      if (tunnel && /Registered tunnel connection|Connection [0-9a-f-]+ registered/i.test(s) && tstate !== 'online') { tstate = 'online'; emit(); }
    };
    proc.stdout.on('data', onData); proc.stderr.on('data', onData);
    proc.on('exit', () => {
      const was = tstate; proc = null; tunnel = null;
      if (was === 'stopping' || was === 'off') { tstate = 'off'; emit(); return; }
      const why = tail.split('\n').filter((l) => /ERR|error|failed/i.test(l)).slice(-1).join(' ');
      tstate = 'error'; terr = 'Zdieľanie cez internet sa prerušilo' + (why ? ' – ' + why.slice(0, 160) : ' – skontrolujte internet.'); emit();
    });
    setTimeout(() => { if (proc && tunnel && tstate === 'connecting') { tstate = 'online'; emit(); } }, 12000);
    setTimeout(() => { if (proc && !tunnel) { tstate = 'error'; terr = 'Cloudflare neodpovedá – je Mac pripojený na internet?'; try { proc.kill(); } catch (_) {} } }, 45000);
    return status();
  }
  function tunnelStop() { if (proc) { tstate = 'stopping'; try { proc.kill(); } catch (_) {} } else { tstate = 'off'; tunnel = null; } emit(); return status(); }

  // ---------- data ----------
  function lanUrls() {
    if (!port) return [];
    const out = [];
    for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${port}`);
    return out.sort((a, b) => (/\/\/192\.168\./.test(b) ? 1 : 0) - (/\/\/192\.168\./.test(a) ? 1 : 0));
  }
  const readProject = (file) => RD.normalize(fs.readFileSync(file, 'utf8'));
  // only what the link may see; people stay (names + photos for the chips)
  function scoped(sh, p) {
    if (sh.scope === 'all') return p;
    if (sh.scope === 'dispo') {                       // production sheet: only what the dispozície show (no scene texts, photos)
      const keep = (b) => ({ id: b.id, type: b.type, m: b.m, time: b.time, title: b.title, location: b.location, crew: b.crew, crews: (b.crews || []).map((c) => ({ id: c.id, name: c.name, who: c.who })), items: (b.items || []).map((it) => ({ id: it.id, name: it.name, person: it.person })) });
      return Object.assign({}, p, { lnotes: undefined, intro: '', place: { text: '', photos: [] }, days: p.days.map((d) => Object.assign({}, d, { blocks: d.blocks.map(keep) })),
        people: p.people.map((q) => ({ id: q.id, name: q.name, absent: q.absent, hear: q.hear ? ' ' : '' })) });
    }
    const out = Object.assign({}, p, { intro: '', header: [], place: { text: '', photos: [] } });
    if (sh.scope === 'day') out.days = p.days.filter((d) => d.id === sh.id);
    else {
      out.days = [];
      for (const d of p.days) {
        const i = d.blocks.findIndex((b) => b.id === sh.id); if (i < 0) continue;
        const map = RD.crewMap(d); const info = map.get(sh.id);
        const blocks = [d.blocks[i]];
        if (info && info.inside && info.split) blocks.unshift(info.split);      // keeps the crew colour
        out.days = [Object.assign({}, d, { blocks })];
      }
    }
    const used = new Set(); for (const d of out.days) for (const b of d.blocks) for (const id of [].concat(b.people || [], ...(b.crews || []).map((c) => c.people || []))) used.add(id);
    out.people = p.people.filter((q) => used.has(q.id));
    return out;
  }
  // an editable day / scene / dispozície link writes back only its own part (the rest of the scenario stays untouched)
  function writeBack(sh, mine, theirs) {
    if (sh.scope === 'all') return RD.merge(mine, theirs);
    const merged = RD.merge(scoped(sh, mine), theirs);
    const out = JSON.parse(JSON.stringify(mine));
    if (sh.scope === 'dispo') {                      // + the production days (name, date) edited in the dispozície header
      if (merged.dispo) out.dispo = merged.dispo;
      for (const md of merged.days) { const d = out.days.find((x) => x.id === md.id); if (d) for (const k of ['label', 'title', 'date']) d[k] = md[k]; }
    }
    else {
      out.gone = Object.assign({}, out.gone || {}, merged.gone || {});
      for (const md of merged.days) {
        const i = out.days.findIndex((d) => d.id === md.id); if (i < 0) continue;
        if (sh.scope === 'day') out.days[i] = Object.assign({}, out.days[i], md);
        else { const nb = md.blocks.find((b) => b.id === sh.id), bi = out.days[i].blocks.findIndex((b) => b.id === sh.id); if (nb && bi >= 0) out.days[i].blocks[bi] = nb; }
      }
      for (const q of merged.people) { const i = out.people.findIndex((x) => x.id === q.id); if (i < 0) out.people.push(q); else out.people[i] = Object.assign({}, out.people[i], q); }
    }
    out.m = Math.max(mine.m || 0, merged.m || 0);
    return out;
  }
  const find = (t) => shares.find((s) => s.token === t);

  // ---------- live updates ----------
  function watchFile(file) {
    if (watched.has(file)) return;
    const fn = (cur, prev) => { if (cur.mtimeMs !== prev.mtimeMs) notify(file); };
    watched.set(file, fn); fs.watchFile(file, { interval: 1500 }, fn);
  }
  function notify(file) {
    for (const res of clients.get(file) || []) { try { res.write('event: change\ndata: 1\n\n'); } catch (_) {} }
  }

  // ---------- HTTP ----------
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.mjs': 'text/javascript', '.woff2': 'font/woff2' };
  function sendFile(res, rel) {
    const f = path.normalize(path.join(webDir, rel));
    if (!f.startsWith(webDir + path.sep) || /\.\./.test(rel)) { res.writeHead(404); res.end(); return; }
    fs.readFile(f, (e, buf) => {
      if (e) { res.writeHead(404); res.end('Nenájdené'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(buf);
    });
  }
  const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const deny = (res) => json(res, 403, { error: 'Odkaz už neplatí – požiadajte o nový.' });

  function handle(req, res) {
    const u = new URL(req.url, 'http://x');
    const t = u.searchParams.get('t') || '';
    let m;
    if ((m = /^\/s\/([A-Za-z0-9_-]{10,})$/.exec(u.pathname))) {          // the link people get
      const sh = find(m[1]); if (!sh) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<meta name="viewport" content="width=device-width"><p style="font:16px -apple-system,sans-serif;padding:24px">Odkaz už neplatí – požiadajte o nový.</p>'); return; }
      res.writeHead(302, { Location: sh.edit ? `/app/index.html?t=${sh.token}` : `/app/share.html?t=${sh.token}` }); res.end(); return;
    }
    if (u.pathname.startsWith('/app/')) return sendFile(res, u.pathname.slice(5) || 'index.html');
    if (u.pathname === '/api/doc') {
      const sh = find(t); if (!sh) return deny(res);
      if (req.method === 'GET') {
        let p; try { p = readProject(sh.file); } catch (e) { return json(res, 404, { error: 'Scenár sa nedá otvoriť – možno bol presunutý.' }); }
        return json(res, 200, { scope: sh.scope, id: sh.id, edit: !!sh.edit, title: sh.title, text: RD.serialize(scoped(sh, p)) });
      }
      if (req.method === 'POST') {
        if (!sh.edit) return deny(res);
        let body = ''; req.on('data', (c) => { body += c; if (body.length > 60e6) req.destroy(); });
        req.on('end', () => {
          try {
            const theirs = RD.normalize(body); const mine = readProject(sh.file);
            if (theirs.id !== mine.id) return json(res, 409, { error: 'Iný scenár.' });
            const merged = writeBack(sh, mine, theirs);
            writeAtomic(sh.file, RD.serialize(merged));
            json(res, 200, { ok: true });
          } catch (e) { json(res, 400, { error: e.message }); }
        });
        return;
      }
    }
    if (u.pathname === '/api/events') {
      const sh = find(t); if (!sh) return deny(res);
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 3000\n\n');
      if (!clients.has(sh.file)) clients.set(sh.file, new Set());
      clients.get(sh.file).add(res); watchFile(sh.file);
      const ka = setInterval(() => { try { res.write(': k\n\n'); } catch (_) {} }, 20000);
      req.on('close', () => { clearInterval(ka); const s = clients.get(sh.file); if (s) s.delete(res); });
      return;
    }
    if (u.pathname === '/' || u.pathname === '') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Rundown Companion'); return; }
    res.writeHead(404); res.end();
  }

  function start() {
    if (server) return Promise.resolve(status());
    return new Promise((resolve) => {
      const s = http.createServer(handle);
      const tryPort = (p) => {
        s.once('error', () => { if (p) tryPort(0); else resolve(status()); });
        s.listen(p, '0.0.0.0', () => { server = s; port = s.address().port; emit(); resolve(status()); });
      };
      tryPort(8790);
    });
  }

  return {
    status, start, tunnelStart, tunnelStop,
    list: (file) => shares.filter((s) => !file || s.file === file),
    async create({ file, scope, id, edit, title }) {
      await start();
      const sh = { token: crypto.randomBytes(12).toString('base64url'), file, scope: scope || 'all', id: id || '', edit: !!edit, title: title || '', created: Date.now() };
      shares.push(sh); persist(); return sh;
    },
    revoke(token) { shares = shares.filter((s) => s.token !== token); persist(); return true; },
    moved(from, to) { let ch = false; for (const s of shares) if (s.file === from) { s.file = to; ch = true; } if (ch) persist(); },
    stop() { tunnelStop(); if (server) server.close(); server = null; for (const [f, fn] of watched) fs.unwatchFile(f, fn); watched.clear(); },
  };
}
module.exports = { createShare };
