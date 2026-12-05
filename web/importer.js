// Reading documents into the scenario: PDF (pdf.js), Word .docx, Apple Pages (best effort), TXT / MD / RTF.
// Gives plain text; AI (Groq in the app, or Claude via copy/paste) turns it into the scenario format.
'use strict';
(function (root) {
  // ---------- ZIP reader (stored + deflate via DecompressionStream) ----------
  async function unzip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('súbor nie je ZIP');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const files = {};
    const td = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = td.decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { method, csize, off };
      p += 46 + nl + xl + cl;
    }
    return {
      names: Object.keys(files),
      async get(name) {
        const f = files[name]; if (!f) return null;
        const lnl = dv.getUint16(f.off + 26, true), lxl = dv.getUint16(f.off + 28, true);
        const data = u8.subarray(f.off + 30 + lnl + lxl, f.off + 30 + lnl + lxl + f.csize);
        if (f.method === 0) return data;
        if (f.method !== 8) throw new Error('nepodporovaná kompresia');
        if (typeof DecompressionStream === 'undefined') throw new Error('toto zariadenie nevie rozbaliť ZIP (aktualizujte systém)');
        const ds = new DecompressionStream('deflate-raw');
        const out = new Response(new Blob([data]).stream().pipeThrough(ds));
        return new Uint8Array(await out.arrayBuffer());
      },
    };
  }

  // ---------- DOCX ----------
  async function docx(buf) {
    const z = await unzip(buf);
    const xml = new TextDecoder().decode(await z.get('word/document.xml'));
    const dom = new DOMParser().parseFromString(xml, 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const out = [];
    const paraText = (p) => {
      let t = '';
      for (const n of p.getElementsByTagNameNS(W, '*')) {
        if (n.localName === 't') t += n.textContent;
        else if (n.localName === 'tab') t += '\t';
        else if (n.localName === 'br' || n.localName === 'cr') t += '\n';
      }
      const bold = p.getElementsByTagNameNS(W, 'b').length && t.trim() && t.length < 120;
      return bold ? `**${t.trim()}**` : t;
    };
    const walk = (node) => {
      for (const c of node.childNodes) {
        if (c.nodeType !== 1) continue;
        if (c.localName === 'p') out.push(paraText(c));
        else if (c.localName === 'tbl') {
          for (const tr of [...c.childNodes].filter((x) => x.localName === 'tr')) {
            const cells = [...tr.childNodes].filter((x) => x.localName === 'tc').map((tc) => [...tc.getElementsByTagNameNS(W, 'p')].map(paraText).filter((s) => s.trim()).join(' / '));
            if (cells.some((s) => s.trim())) out.push('| ' + cells.join(' | ') + ' |');
          }
          out.push('');
        } else walk(c);
      }
    };
    walk(dom.getElementsByTagNameNS(W, 'body')[0] || dom.documentElement);
    const images = z.names.filter((n) => /^word\/media\/.+\.(jpe?g|png)$/i.test(n));
    return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), images: images.length };
  }

  // ---------- Apple Pages (.pages = ZIP with IWA = snappy-compressed protobuf) – best effort ----------
  function snappy(src) {
    let p = 0, len = 0, shift = 0;
    for (;;) { const b = src[p++]; len |= (b & 0x7f) << shift; if (b < 0x80) break; shift += 7; }
    const out = new Uint8Array(len); let o = 0;
    while (p < src.length && o < len) {
      const tag = src[p++], t = tag & 3;
      if (t === 0) {
        let l = tag >> 2;
        if (l >= 60) { const nb = l - 59; l = 0; for (let i = 0; i < nb; i++) l |= src[p++] << (8 * i); }
        l += 1; out.set(src.subarray(p, p + l), o); p += l; o += l;
      } else {
        let l, off;
        if (t === 1) { l = ((tag >> 2) & 7) + 4; off = ((tag >> 5) << 8) | src[p++]; }
        else if (t === 2) { l = (tag >> 2) + 1; off = src[p] | (src[p + 1] << 8); p += 2; }
        else { l = (tag >> 2) + 1; off = src[p] | (src[p + 1] << 8) | (src[p + 2] << 16) | (src[p + 3] << 24); p += 4; }
        for (let i = 0; i < l; i++) { out[o] = out[o - off]; o++; }
      }
    }
    return out.subarray(0, o);
  }
  function iwa(u8) {
    const parts = []; let p = 0;
    while (p + 4 <= u8.length) {
      const len = u8[p + 1] | (u8[p + 2] << 8) | (u8[p + 3] << 16); p += 4;
      try { parts.push(snappy(u8.subarray(p, p + len))); } catch (_) {}
      p += len;
    }
    const all = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const x of parts) { all.set(x, o); o += x.length; }
    return all;
  }
  // protobuf strings: field with wire type 2 whose payload is valid, mostly-letter UTF-8
  function protoStrings(u8) {
    const out = []; const td = new TextDecoder('utf-8', { fatal: true });
    for (let i = 0; i < u8.length - 3; i++) {
      if ((u8[i] & 7) !== 2 || u8[i] === 0) continue;
      let p = i + 1, len = 0, shift = 0, ok = true;
      for (let k = 0; k < 4; k++) { const b = u8[p++]; len |= (b & 0x7f) << shift; if (b < 0x80) break; shift += 7; if (k === 3) ok = false; }
      if (!ok || len < 12 || len > 500000 || p + len > u8.length) continue;
      try {
        const s = td.decode(u8.subarray(p, p + len));
        const letters = (s.match(/\p{L}/gu) || []).length;
        if (letters / s.length > 0.55 && /\s/.test(s) && !/[\u0000-\u0008\u000e-\u001f]/.test(s)) { out.push(s); i = p + len - 1; }
      } catch (_) {}
    }
    return out;
  }
  async function pages(buf) {
    const z = await unzip(buf);
    const doc = z.names.find((n) => /Index\/Document\.iwa$/.test(n));
    if (!doc) throw new Error('Pages súbor sa nedá prečítať – v Pages ho uložte cez Súbor › Exportovať do › Word alebo PDF.');
    const strs = protoStrings(iwa(await z.get(doc)));
    const text = strs.sort((a, b) => b.length - a.length)[0] || '';
    if (text.length < 40) throw new Error('V Pages súbore som nenašiel text – exportujte ho do Wordu alebo PDF.');
    return { text: text.replace(/\u2028|\u2029/g, '\n').replace(/\uFFFC/g, '').trim() };
  }

  // ---------- PDF (pdf.js, loaded only when needed) ----------
  let pdfjsReady = null;
  function loadPdfjs() {
    if (pdfjsReady) return pdfjsReady;
    pdfjsReady = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = 'vendor/pdfjs/pdf.min.js';
      s.onload = () => { const lib = window.pdfjsLib || window['pdfjs-dist/build/pdf']; lib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; res(lib); };
      s.onerror = () => rej(new Error('PDF čítačka sa nenačítala'));
      document.head.append(s);
    });
    return pdfjsReady;
  }
  async function pdf(buf, onProgress) {
    const lib = await loadPdfjs();
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i);
      const tc = await pg.getTextContent();
      let line = '', lastY = null, txt = '';
      for (const it of tc.items) {
        const y = it.transform ? Math.round(it.transform[5]) : 0;
        if (lastY !== null && Math.abs(y - lastY) > 2) { txt += line.trimEnd() + '\n'; line = ''; }
        line += it.str;
        lastY = y;
      }
      txt += line;
      pages.push(`--- strana ${i} ---\n` + txt.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim());
      if (onProgress) onProgress(i, doc.numPages);
    }
    const text = pages.join('\n\n');
    if (text.replace(/--- strana \d+ ---|\s/g, '').length < 30) throw new Error('PDF neobsahuje text (je to sken alebo obrázky) – pošlite ho Claudovi, ten prečíta aj obrázky.');
    return { text, pages: doc.numPages };
  }

  function rtf(s) {
    return s.replace(/\\par[d]?/g, '\n').replace(/\\'([0-9a-f]{2})/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\u(-?\d+)\??/g, (m, n) => String.fromCharCode((Number(n) + 65536) % 65536)).replace(/\{\\[^{}]*\}|\\[a-z]+-?\d* ?|[{}]/gi, '').trim();
  }

  async function read(file, onProgress) {
    const name = file.name || 'dokument';
    const ext = (/\.([a-z0-9]+)$/i.exec(name) || [, ''])[1].toLowerCase();
    const buf = await file.arrayBuffer();
    if (ext === 'pdf') return Object.assign({ name, kind: 'PDF' }, await pdf(buf, onProgress));
    if (ext === 'docx') return Object.assign({ name, kind: 'Word' }, await docx(buf));
    if (ext === 'pages') return Object.assign({ name, kind: 'Pages' }, await pages(buf));
    if (ext === 'doc') throw new Error('Starý formát .doc – uložte ho ako .docx alebo PDF.');
    const text = new TextDecoder().decode(buf);
    if (ext === 'rtf') return { name, kind: 'RTF', text: rtf(text) };
    if (ext === 'rundown' || text.trim().startsWith('{')) return { name, kind: 'Scenár', text, json: true };
    return { name, kind: 'Text', text };
  }

  root.RDImport = { read, unzip };
})(typeof self !== 'undefined' ? self : this);
