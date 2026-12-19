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
  else if (ios) {
    Host = { kind: 'ios' };
    for (const k of ['load', 'save', 'exportFile', 'exportPdf', 'http', 'openUrl', 'prefGet', 'prefSet', 'copy', 'paste', 'close', 'archiveList', 'archiveRead', 'archiveSave', 'archivePick', 'sharedRead', 'sharedWrite', 'renderPdf', 'libTree', 'openHere', 'newHere', 'libCreate']) Host[k] = (a) => iosCall(k, a || {});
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
    const listeners = {};
    Host.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
    Host._emit = (ev, data) => { for (const fn of listeners[ev] || []) fn(data); };
  } else Host = browser;
  Host._reply = _reply;
  Host.b64 = b64;
  window.Host = Host;
})();
