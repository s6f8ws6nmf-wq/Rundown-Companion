// Host bridge: the same editor runs in the Mac app (Electron, window.rdHost from preload.js),
// in the iPhone/iPad app (WKWebView, window.webkit.messageHandlers.host) and in a plain browser (fallback).
'use strict';
(function () {
  const pending = new Map();
  let seq = 0;
  const ios = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.host);
  const mac = !!window.rdHost;

  function iosCall(cmd, args) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      window.webkit.messageHandlers.host.postMessage({ id, cmd, args: args || {} });
    });
  }
  // called by Swift: Host._reply(id, ok, value)
  function _reply(id, ok, value) {
    const p = pending.get(id); if (!p) return;
    pending.delete(id);
    ok ? p.resolve(value) : p.reject(new Error(value || 'Chyba'));
  }

  const download = (name, data, mime) => {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };

  const browser = {
    kind: 'web',
    async load() { const s = localStorage.getItem('rd.doc'); return s ? { text: s, name: 'scenár' } : null; },
    async save({ text }) { localStorage.setItem('rd.doc', text); return true; },
    async exportFile({ name, base64, text, mime }) {
      if (text != null) download(name, text, mime);
      else download(name, Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)), mime);
      return true;
    },
    async exportPdf({ html, name }) { const w = window.open('', '_blank'); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 600); return true; },
    async http({ url, method, headers, body, base64 }) {
      const r = await fetch(url, { method: method || 'GET', headers: headers || {}, body: base64 ? Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)) : body });
      const buf = new Uint8Array(await r.arrayBuffer());
      return { status: r.status, text: new TextDecoder().decode(buf), base64: b64(buf), type: r.headers.get('content-type') || '' };
    },
    async openUrl({ url }) { window.open(url, '_blank'); },
    async prefGet({ key }) { try { return JSON.parse(localStorage.getItem('rd.pref.' + key)); } catch (_) { return null; } },
    async prefSet({ key, value }) { localStorage.setItem('rd.pref.' + key, JSON.stringify(value)); },
    async copy({ text }) { await navigator.clipboard.writeText(text); },
    async paste() { return navigator.clipboard.readText(); },
    // archive in the browser = localStorage (Mac: iCloud folder, iPhone: chosen folder)
    async archiveList() {
      const a = JSON.parse(localStorage.getItem('rd.archive') || '{}');
      return Object.keys(a).map((k) => ({ path: k, name: a[k].name, mtime: a[k].mtime, needsRead: true }));
    },
    async archiveRead({ path }) { const a = JSON.parse(localStorage.getItem('rd.archive') || '{}'); if (!a[path]) throw new Error('Nenájdené'); return a[path].text; },
    async sharedRead({ name }) { return localStorage.getItem('rd.shared.' + name); },
    async sharedWrite({ name, text }) { localStorage.setItem('rd.shared.' + name, text); return true; },
    async archiveSave({ name, text, replace }) {
      const a = JSON.parse(localStorage.getItem('rd.archive') || '{}'); const k = replace ? 'n' + name : 'a' + Date.now();
      a[k] = { name, text, mtime: Date.now() }; localStorage.setItem('rd.archive', JSON.stringify(a)); return { path: k };
    },
    on() {},
  };

  // a shared link opened in Safari / Chrome (served by the Mac, share.js): the editor works on the Mac's file
  const tok = !mac && !ios && /^https?:$/.test(location.protocol) && new URLSearchParams(location.search).get('t');
  function remote() {
    const listeners = {}; let lastM = 0;
    const api = (q) => '/api/' + q + (q.includes('?') ? '&' : '?') + 't=' + encodeURIComponent(tok);
    const get = async () => { const r = await fetch(api('doc'), { cache: 'no-store' }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Mac neodpovedá'); return j; };
    const es = new EventSource(api('events'));
    es.addEventListener('change', async () => {
      try { const j = await get(); const m = (JSON.parse(j.text).m) || 0; if (m && m === lastM) return; for (const fn of listeners.external || []) fn(j.text); } catch (_) {}
    });
    return Object.assign({}, browser, {
      kind: 'remote',
      async load() { const j = await get(); return { text: j.text, name: j.title || 'scenár', scope: j.scope, id: j.id }; },
      async save({ text }) {
        try { lastM = JSON.parse(text).m || 0; } catch (_) {}
        const r = await fetch(api('doc'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: text });
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'Uloženie na Mac zlyhalo'); }
        return true;
      },
      on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    });
  }

  let Host;
  if (tok) Host = remote();
  else if (mac) Host = Object.assign({}, browser, window.rdHost, { kind: 'mac' });
  else if (ios && window.RD_ONE) {
    // iPhone: editor jedného dokumentu (DocEditor.swift). Pred zápisom sa číta aktuálny súbor – keď ho medzitým zmenil Mac, zlúči sa (RD.merge).
    Host = { kind: 'ios' };
    for (const k of ['http', 'openUrl', 'prefGet', 'prefSet', 'copy', 'paste', 'exportFile', 'exportPdf', 'renderPdf', 'sharedRead', 'sharedWrite', 'owned', 'buy', 'restore']) Host[k] = (a) => iosCall(k, a || {});
    let base = '', chain = Promise.resolve();
    const listeners = {};
    Host.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
    Host._emit = (ev, data) => { for (const fn of listeners[ev] || []) fn(data); };
    const same = (x, y) => window.RD.serialize(window.RD.merge(window.RD.normalize(x), window.RD.normalize(y)));
    Host.load = async () => {
      const r = await iosCall('load');
      base = r.text;
      if (r.draft) {                      // zmeny, ktoré sa minule nepodarilo uložiť (bez internetu)
        try { r.text = same(r.draft, r.text); setTimeout(() => Host.save({ text: r.text }).catch(() => {}), 1500); } catch (_) {}
      }
      return r;
    };
    const write = async (a) => {
      try {
        const cur = await iosCall('read');
        let text = a.text;
        if (cur && cur !== base) text = same(a.text, cur);
        await iosCall('write', { text });
        const changed = cur && cur !== base;
        base = text;
        if (changed) Host._emit('external', cur);
        return true;
      } catch (e) { await iosCall('draft', { text: a.text }).catch(() => {}); throw e; }
    };
    Host.save = (a) => { const p = chain.then(() => write(a)); chain = p.catch(() => {}); return p; };
  } else if (ios) {
    Host = { kind: 'ios' };
    for (const k of ['load', 'save', 'exportFile', 'exportPdf', 'http', 'openUrl', 'prefGet', 'prefSet', 'copy', 'paste', 'close', 'archiveList', 'archiveRead', 'archiveSave', 'archivePick', 'sharedRead', 'sharedWrite', 'renderPdf', 'libTree', 'openHere', 'newHere', 'libCreate', 'owned', 'buy', 'restore']) Host[k] = (a) => iosCall(k, a || {});
    // iOS prints PDFs with UIPrintPageRenderer, which drops links: every <a href> gets two invisible markers,
    // PDFMaker finds them in the finished PDF and puts link annotations there
    const markLinks = (html) => {
      const links = [], stack = []; let n = 0;
      const out = String(html || '').replace(/<a\b[^>]*>|<\/a\s*>/gi, (m) => {
        if (m[1] !== '/') {
          const href = ((/\shref\s*=\s*"([^"]*)"/i.exec(m) || /\shref\s*=\s*'([^']*)'/i.exec(m) || [])[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
          if (!/^(https?:|mailto:|tel:)/i.test(href)) { stack.push(0); return m; }
          const id = ++n; stack.push(id); links.push({ id, url: href });
          return m + `<span class="rdlm">qzS${id}q</span>`;
        }
        const id = stack.pop(); return id ? `<span class="rdlm">qzE${id}q</span>` + m : m;
      });
      const css = '<style>.rdlm{font-size:1px!important;line-height:1px!important;color:rgba(255,255,255,.02)!important;letter-spacing:0!important;word-spacing:0!important;font-weight:normal!important;display:inline!important}</style>';
      return { html: /<\/head>/i.test(out) ? out.replace(/<\/head>/i, css + '</head>') : css + out, links };
    };
    for (const k of ['exportPdf', 'renderPdf']) Host[k] = (a) => { a = a || {}; const r = markLinks(a.html); return iosCall(k, Object.assign({}, a, { html: r.html, links: r.links })); };
    // ---- iPhone/iPad: scenáre priamo v cloude (Nextcloud WebDAV), bez výberu priečinka a bez dokumentového prehliadača ----
    // cesta scenára = cesta od koreňa používateľa, napr. „RUNDOWN APPS/01 LIBRARY/NA NOŽE/Epizóda/scenar.rundown“
    const cloud = { cur: null, cfg: null, at: 0, tree: null, treeAt: 0 };
    const nfc = (x) => String(x || '').normalize('NFC');
    async function cfg() {
      if (cloud.cfg && Date.now() - cloud.at < 30000) return cloud.cfg;
      const nc = await iosCall('prefGet', { key: 'nc' }).catch(() => null), sy = await iosCall('prefGet', { key: 'ncSync' }).catch(() => null);
      if (!nc || !nc.server || !nc.user || !nc.key) { cloud.cfg = null; return null; }
      const server = String(nc.server).trim().replace(/\/+$/, '').replace(/\/index\.php$/, '');
      const root = String((sy && sy.root) || '/RUNDOWN APPS').split('/').filter(Boolean).join('/');
      cloud.cfg = { server, user: nc.user, key: nc.key, webdav: nc.type === 'webdav', root, auth: 'Basic ' + btoa(unescape(encodeURIComponent(nc.user + ':' + nc.key))) };
      cloud.at = Date.now(); return cloud.cfg;
    }
    const need = async () => { const c = await cfg(); if (!c) throw new Error('Najprv sa prihláste do cloudu (tlačidlo „Prihlásiť do cloudu“).'); return c; };
    const davUrl = (c, path) => (c.webdav ? c.server : `${c.server}/remote.php/dav/files/${encodeURIComponent(c.user)}`) + '/' + String(path).split('/').filter(Boolean).map(encodeURIComponent).join('/');
    async function dav(c, method, path, o) {
      o = o || {};
      const r = await iosCall('http', { url: davUrl(c, path), method, headers: Object.assign({ Authorization: c.auth }, o.headers || {}), body: o.body });
      if (r.status === 401) throw new Error('Vlastný cloud odmietol prihlásenie (401). Prihláste sa znova.');
      return r;
    }
    async function davList(c, path) {
      const r = await dav(c, 'PROPFIND', path, { headers: { Depth: '1', 'Content-Type': 'application/xml' }, body: '<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop><d:resourcetype/><d:getlastmodified/></d:prop></d:propfind>' });
      if (r.status === 404) return [];
      if (r.status >= 400) throw new Error('Vlastný cloud odpovedal chybou ' + r.status + '.');
      const x = new DOMParser().parseFromString(r.text, 'application/xml'), out = [];
      let first = true;
      for (const e of x.getElementsByTagNameNS('DAV:', 'response')) {
        if (first) { first = false; continue; }          // prvý záznam je samotný priečinok
        const href = decodeURIComponent((e.getElementsByTagNameNS('DAV:', 'href')[0] || {}).textContent || '');
        const i = href.indexOf('/files/'); let rel = i >= 0 ? href.slice(href.indexOf('/', i + 7) + 1) : href.replace(/^\/+/, '');
        rel = rel.replace(/\/+$/, ''); if (c.webdav) rel = rel;
        const name = rel.split('/').pop(); if (!name) continue;
        out.push({ name, path: rel, dir: !!e.getElementsByTagNameNS('DAV:', 'collection').length, mtime: Date.parse((e.getElementsByTagNameNS('DAV:', 'getlastmodified')[0] || {}).textContent || '') || 0 });
      }
      return out;
    }
    async function davMkdirs(c, path) {
      let cur = '';
      for (const part of String(path).split('/').filter(Boolean)) { cur += (cur ? '/' : '') + part; const r = await dav(c, 'MKCOL', cur); if (r.status >= 400 && r.status !== 405) throw new Error('Priečinok sa nepodarilo vytvoriť (' + r.status + ').'); }
    }
    async function davPut(c, path, text) {
      const r = await dav(c, 'PUT', path, { headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: text });
      if (r.status >= 400) throw new Error('Uloženie do cloudu zlyhalo (' + r.status + ').');
    }
    async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } })); return out; }
    const epOf = (n) => { const m = /S(\d{1,2})\s*E(\d{1,3})/i.exec(n); return m ? { season: String(+m[1]), episode: String(+m[2]), ep: 'S' + String(+m[1]).padStart(2, '0') + 'E' + String(+m[2]).padStart(2, '0') } : { season: '', episode: '', ep: '' }; };

    Host.libTree = async () => {
      const c = await need();
      if (cloud.tree && Date.now() - cloud.treeAt < 20000) return cloud.tree;
      const lib = c.root + '/01 LIBRARY';
      const libs = (await davList(c, lib)).filter((x) => x.dir && !x.name.startsWith('.'));
      const out = await pool(libs, 4, async (l) => {
        const items = await davList(c, l.path);
        const folders = items.filter((x) => x.dir && !/^(ARCHIVE|CASTING|EXPORT)$/i.test(x.name) && !x.name.startsWith('.'));
        const files = (await pool(folders, 6, async (f) => {
          const fl = await davList(c, f.path); const r = fl.find((x) => !x.dir && /\.rundown$/i.test(x.name)); if (!r) return null;
          const t = nfc(f.name);
          return Object.assign({ path: r.path, name: nfc(r.name.replace(/\.rundown$/i, '')), mtime: r.mtime || f.mtime, id: r.path, show: nfc(l.name), title: t, current: !!(cloud.cur && cloud.cur.path === r.path), logs: false, days: 0, scenes: 0 }, epOf(t));
        })).filter(Boolean).sort((a, b) => b.mtime - a.mtime);
        return { name: nfc(l.name), path: l.path, files, meta: { color: '', logo: '', stars: '', crew: false } };
      });
      // druh dokumentu (scenár / prezentácia / dispozícia / harmonogram), WORK a prepojenie: z začiatku súboru (Range), inak celý súbor; výsledok sa pamätá podľa cesty a času úpravy
      const kc = (() => { try { return JSON.parse(localStorage.getItem('rd.iosKinds') || '{}'); } catch (_) { return {}; } })();
      const all = out.flatMap((l) => l.files);
      await pool(all, 4, async (f) => {
        const key = f.path + '|' + f.mtime; let m = kc[key];
        if (!m) {
          m = { kind: '', work: false, workAt: 0, link: null };
          try {
            let r = await dav(c, 'GET', f.path, { headers: { Range: 'bytes=0-65535' } }), t = r.text || '';
            if (!/"kind"\s*:\s*"/.test(t)) { r = await dav(c, 'GET', f.path); t = r.text || ''; }
            let d = null; try { d = JSON.parse(t); } catch (_) {}
            if (d) { m = { kind: d.kind || '', work: !!d.work, workAt: d.workAt || 0, link: d.link && d.link.id ? { id: d.link.id, title: d.link.title || '' } : null, days: (d.days || []).length, scenes: (d.days || []).reduce((n, x) => n + ((x.blocks || []).filter((b) => b.type === 'scene').length), 0) }; }
            else { const k = /"kind"\s*:\s*"(\w*)"/.exec(t), l = /"link"\s*:\s*\{\s*"id"\s*:\s*"([^"]*)"/.exec(t); m = { kind: k ? k[1] : '', work: /"work"\s*:\s*true/.test(t), workAt: 0, link: l ? { id: l[1], title: '' } : null }; }
          } catch (_) { return; }
          kc[key] = m;
        }
        Object.assign(f, m);
      });
      try { const ks = Object.keys(kc); if (ks.length > 1500) for (const k of ks.slice(0, ks.length - 1500)) delete kc[k]; localStorage.setItem('rd.iosKinds', JSON.stringify(kc)); } catch (_) {}
      out.sort((a, b) => a.name.localeCompare(b.name, 'sk'));
      out.push({ name: 'Archív', path: lib, archive: true, files: [] });
      cloud.tree = out; cloud.treeAt = Date.now(); return out;
    };
    Host.openHere = async (a) => {
      const c = await need(); const r = await dav(c, 'GET', a.path);
      if (r.status >= 400 || !r.text) throw new Error('Scenár sa nepodarilo načítať z cloudu (' + r.status + ').');
      cloud.cur = { path: a.path }; return { text: r.text, name: a.path.split('/').pop(), path: a.path };
    };
    Host.newHere = async () => { cloud.cur = null; return true; };
    Host.libCreate = async (a) => {
      const c = await need(); const n = String(a.name || '').replace(/[\/:]/g, '-').trim(); if (!n) throw new Error('Zadajte názov knižnice.');
      const d = c.root + '/01 LIBRARY/' + n;
      for (const sub of ['', '/ARCHIVE', '/CASTING']) await davMkdirs(c, d + sub);
      await davPut(c, d + '/library.json', JSON.stringify({ format: 'rundown-companion-library', version: 1, name: n, color: a.color || '', logo: '', stars: '', crew: false, m: Date.now() }));
      cloud.tree = null; return true;
    };
    const swiftLoad = Host.load, swiftSave = Host.save, swiftShRead = Host.sharedRead, swiftShWrite = Host.sharedWrite;
    Host.load = async () => {
      const r = await swiftLoad();                        // súbor otvorený zo Súborov / AirDropu
      if (r && r.text) { cloud.cur = null; cloud.local = true; return r; }
      return { text: '', isNew: true, browse: true };
    };
    Host.save = async (a) => {
      const c = await cfg();
      if (cloud.local && !cloud.cur) return swiftSave(a);
      if (!c) return swiftSave(a);
      if (cloud.cur) { await davPut(c, cloud.cur.path, a.text); cloud.tree = null; return true; }
      const safe = (x) => String(x || '').replace(/[\/:]/g, '-').trim();
      const lib = c.root + '/01 LIBRARY/' + (safe(a.show) || 'Bez relácie');
      const name = safe(a.title) || 'Bez názvu';
      const exist = (await davList(c, lib)).map((x) => x.name);
      let dir = name, k = 2; while (exist.includes(dir)) dir = `${name} ${k++}`;
      await davMkdirs(c, lib + '/' + dir);
      const path = lib + '/' + dir + '/' + (safe(a.base) || 'Scenar') + '.rundown';
      await davPut(c, path, a.text); cloud.cur = { path }; cloud.tree = null; return true;
    };
    // adresár, série, nastavenia knižníc… = malé súbory v koreňovom priečinku cloudu (rovnako ako na Macu)
    Host.sharedRead = async (a) => {
      const c = await cfg(); if (!c) return swiftShRead(a);
      const r = await dav(c, 'GET', c.root + '/' + String(a.name || '').replace(/^\/+/, ''));
      return r.status === 200 ? r.text : null;
    };
    Host.sharedWrite = async (a) => {
      const c = await cfg(); if (!c) return swiftShWrite(a);
      const p = c.root + '/' + String(a.name || '').replace(/^\/+/, ''); await davMkdirs(c, p.split('/').slice(0, -1).join('/')); await davPut(c, p, a.text); return true;
    };
    Host.cloudReady = async () => !!(await cfg());
    Host._cloudReset = () => { cloud.cfg = null; cloud.tree = null; };
    const listeners = {};
    Host.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
    Host._emit = (ev, data) => { for (const fn of listeners[ev] || []) fn(data); };
  } else Host = browser;
  Host._reply = _reply;
  Host.b64 = b64;
  window.Host = Host;
})();
