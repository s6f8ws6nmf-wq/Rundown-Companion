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


  // ---------- PDF → scenario without AI: reads the layout (columns, coloured rows, bold titles) ----------
  // Works for scripts made like ours (two-column day tables, navy day headers, crew colours, red bands).
  async function pdfLayout(buf, onProgress) {
    const lib = await loadPdfjs();
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const OPS = lib.OPS, pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const pg = await doc.getPage(n);
      const vb = pg.getViewport({ scale: 1 }).viewBox, W = vb[2], H = vb[3];
      const ol = await pg.getOperatorList();
      const rects = []; let fill = [0, 0, 0], path = null, ctm = [1, 0, 0, 1, 0, 0]; const stack = [];
      const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
      const tp = (x, y) => [ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]];
      for (let i = 0; i < ol.fnArray.length; i++) {
        const f = ol.fnArray[i], a = ol.argsArray[i];
        if (f === OPS.save) { stack.push([ctm, fill]); continue; }
        if (f === OPS.restore) { const st = stack.pop(); if (st) [ctm, fill] = st; continue; }
        if (f === OPS.transform) { ctm = mul(a, ctm); continue; }
        if (f === OPS.setFillRGBColor) fill = typeof a[0] === 'string' ? [1, 3, 5].map((k) => parseInt(a[0].slice(k, k + 2), 16)) : [a[0], a[1], a[2]];
        else if (f === OPS.setFillGray) fill = [a[0] * 255, a[0] * 255, a[0] * 255];
        else if (f === OPS.constructPath) { const mm = a[2]; if (mm && mm.length === 4) { const p1 = tp(mm[0], mm[2]), p2 = tp(mm[1], mm[3]); path = { x0: Math.min(p1[0], p2[0]), x1: Math.max(p1[0], p2[0]), y0: Math.min(p1[1], p2[1]), y1: Math.max(p1[1], p2[1]) }; } else path = null; }
        else if ((f === OPS.fill || f === OPS.eoFill || f === OPS.fillStroke || f === OPS.eoFillStroke) && path) {
          if (path.x1 - path.x0 < W * 0.97 || path.y1 - path.y0 < H * 0.97) rects.push(Object.assign({ c: fill.map(Math.round) }, path));
          path = null;
        }
      }
      const tc = await pg.getTextContent();
      const fonts = {};
      const fontOf = (fn) => { if (!(fn in fonts)) { let nm = ''; try { nm = pg.commonObjs.get(fn).name || ''; } catch (_) {} fonts[fn] = nm; } return fonts[fn]; };
      const segs = [];
      for (const it of tc.items) {
        if (!it.str) continue;
        const x = it.transform[4], y = it.transform[5], size = Math.abs(it.transform[3]) || Math.abs(it.transform[0]) || 9;
        const fn = fontOf(it.fontName), bold = /bold|black|heavy/i.test(fn), italic = /italic|oblique/i.test(fn);
        const last = segs[segs.length - 1];
        if (last && Math.abs(last.y - y) < 1.5 && x - last.x1 < size * 0.9 && x >= last.x0 - 1 && last.bold === bold && last.italic === italic && Math.abs(last.size - size) < 0.6) {
          last.str += (x - last.x1 > size * 0.15 && !/\s$/.test(last.str) && !/^\s/.test(it.str) ? ' ' : '') + it.str; last.x1 = Math.max(last.x1, x + it.width); continue;
        }
        segs.push({ str: it.str, x0: x, x1: x + it.width, y, size, bold, italic, page: n });
      }
      for (const s of segs) {
        const cx = (s.x0 + Math.min(s.x1, s.x0 + 40)) / 2, cy = s.y + s.size * 0.3;
        let best = null;
        for (const r of rects) if (cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1 && !(r.c[0] > 250 && r.c[1] > 250 && r.c[2] > 250)) { const ar = (r.x1 - r.x0) * (r.y1 - r.y0); if (!best || ar < best.ar) best = { c: r.c, ar, r }; }
        s.bg = best ? best.c : null; s.cell = best ? best.r : null;
        s.str = s.str.replace(/\s+/g, ' ');
      }
      // rows of the day tables: the grey right cell gives the row; the left and right cell of one row stay together
      const bands = rects.filter((r) => r.c[0] > 230 && r.c[0] < 250 && Math.abs(r.c[0] - r.c[2]) < 8 && r.x0 > W * 0.45 && r.x1 - r.x0 < W * 0.45);
      for (const s of segs) {
        const cy = s.y + s.size * 0.3;
        const bd = bands.find((r) => cy >= r.y0 && cy <= r.y1);
        s.key = bd ? bd.y1 : s.y + s.size; s.right = !!bd && s.x0 >= bd.x0 - 1;
      }
      segs.sort((a, b) => (Math.abs(a.key - b.key) > 1 ? b.key - a.key : a.right !== b.right ? a.right - b.right : Math.abs(a.y - b.y) > 1.5 ? b.y - a.y : a.x0 - b.x0));
      // drop overlapping duplicates (fake bold drawn twice) and prefixes like "TÉMA" under "TÉMA 1: …"
      // a heading row next to SYNCHRÓNY (other column, slightly higher) belongs after it
      const sy = segs.find((x) => /^SYNCHR[ÓO]NY$/i.test(x.str.trim()));
      if (sy) { const near = segs.filter((x) => x !== sy && x.y > sy.y && x.y - sy.y < 8 && x.x0 > W / 3); for (const x of near) segs.splice(segs.indexOf(x), 1); segs.splice(segs.indexOf(sy) + 1, 0, ...near); }
      const keep = segs.filter((s) => s.str.trim() && s.y > 32 && s.y < H - 32);
      const out = keep.filter((s, i) => !keep.some((o, j) => j !== i && Math.abs(o.y - s.y) < 1 && Math.abs(o.x0 - s.x0) < 1.5 && o.str.trim().startsWith(s.str.trim()) && (o.str.trim() !== s.str.trim() || j < i)));
      pages.push({ W, H, segs: out, rects });
      if (onProgress) onProgress(n, doc.numPages);
    }
    return pages;
  }
  const near = (c, t, d) => !!c && Math.abs(c[0] - t[0]) <= (d || 26) && Math.abs(c[1] - t[1]) <= (d || 26) && Math.abs(c[2] - t[2]) <= (d || 26);
  let THEME = [59, 77, 107];
  const isNavy = (c) => near(c, [59, 77, 107], 30) || near(c, THEME, 14);
  const isDark = (c) => near(c, [74, 79, 87], 24) || near(c, [51, 65, 85], 20);
  // PDF line wraps → one paragraph: join a line to a long previous line unless it starts a list item
  const unwrap = (txt, min = 60) => txt.split('\n').reduce((out, ln) => {
    const prev = out[out.length - 1];
    if (prev && ln.trim() && prev.replace(/\*+/g, '').length >= min && !/^\s*([-•·▪●]|\d+[.)]\s)/.test(ln) && !/^\*\*[^*]+\*\*$/.test(prev.trim())) out[out.length - 1] = (prev.replace(/\s+$/, '') + ' ' + ln.trim()).replace(/\*\* \*\*/g, ' ');
    else out.push(ln);
    return out;
  }, []).join('\n');
  const isRed = (c) => !!c && c[0] > 150 && c[1] < 90 && c[2] < 90;
  const crewOfColor = (c) => {
    if (!c) return '';
    if (near(c, [165, 212, 227], 40) || near(c, [173, 205, 234], 30) || (c[2] > c[0] + 25 && c[2] > 180 && c[0] < 200)) return 'A';
    if (near(c, [249, 201, 164], 40) || near(c, [246, 190, 152], 30) || (c[0] > 220 && c[1] > 150 && c[2] < 175 && c[0] - c[2] > 50)) return 'B';
    if (c[1] > c[0] + 15 && c[1] > c[2] + 15) return 'C';
    return '';
  };
  const upper = (s) => { const l = (s.match(/\p{L}/gu) || []); return l.length >= 3 && l.filter((ch) => ch === ch.toUpperCase() && ch !== ch.toLowerCase()).length / l.length > 0.75; };
  const md = (s) => (s.bold && !s.italic ? `**${s.str.trim()}**` : s.italic && !s.bold ? `*${s.str.trim()}*` : s.bold && s.italic ? `***${s.str.trim()}***` : s.str);
  const DATE = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/;

  function layoutToProject(pages, RD, name) {
    const p = RD.newProject(); p.days = []; p.title = '';
    THEME = [59, 77, 107];
    const big = pages[0] && pages[0].segs.filter((s) => s.bg).sort((a, b) => b.size - a.size)[0];
    if (big && !near(big.bg, [59, 77, 107], 30) && Math.max(...big.bg) - Math.min(...big.bg) > 25 && Math.max(...big.bg) < 220) {
      THEME = big.bg; p.color = '#' + big.bg.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    }
    let day = null, blk = null, mode = 'head', split = null;
    // the right (grey) column of day tables starts at …
    const lefts = new Map();
    for (const pg of pages) for (const r of pg.rects) if (near(r.c, [241, 242, 244], 6) && r.x1 - r.x0 < pg.W * 0.45 && r.x0 > pg.W * 0.45) { const k = Math.round(r.x0); lefts.set(k, (lefts.get(k) || 0) + 1); }
    const splitX = lefts.size ? [...lefts.entries()].sort((a, b) => b[1] - a[1])[0][0] - 2 : null;
    const W0 = pages[0] ? pages[0].W : 595;
    const isRight = (s) => (splitX ? s.x0 >= splitX : s.x0 > W0 * 0.68) || near(s.bg, [241, 242, 244], 6);
    const lines = { L: [], R: [] };       // text being collected for the current block
    let lastY = { L: null, R: null }, lastSize = 9;
    const push = (col, s) => {
      const ly = lastY[col];
      const arr = lines[col];
      if (ly && ly.page === s.page && Math.abs(ly.y - s.y) < 1.5) arr[arr.length - 1] += ' ' + md(s);
      else { if (ly && ly.page === s.page && ly.y - s.y > s.size * 2.1) arr.push(''); arr.push(md(s).replace(/^\s*[•·▪●◦]\s*/, '- ').replace(/^\s*[-–]\s+/, '- ')); }
      lastY[col] = { y: s.y, page: s.page }; lastSize = s.size;
    };
    const flush = () => {
      if (!blk) { lines.L = []; lines.R = []; return; }
      const left = unwrap(lines.L.join('\n').replace(/\n{3,}/g, '\n\n').trim()), right = lines.R.join('\n').trim();
      if (blk.type === 'sync') { /* items are filled directly */ }
      else if (blk.type === 'split' || blk.type === 'merge' || blk.type === 'band') { if (left) blk.text = RD.mdToHtml(left); }
      else {
        if (left) blk.text = RD.mdToHtml(left);
        const notes = []; let inGoal = false, inLoc = false;
        for (const ln of right.split('\n')) {
          const t = ln.replace(/\*+/g, '').trim(); if (!t) { notes.push(''); inGoal = false; continue; }
          let m;
          if ((m = /^CIE[ĽL]\s*:\s*(.*)$/i.exec(t))) { blk.goal = (blk.goal ? blk.goal + ' ' : '') + m[1]; inGoal = true; continue; }
          if (inGoal && !/^(POZOR|OVERIŤ|PP|CAM|ZVUK)\b/i.test(t)) { blk.goal += ' ' + t; continue; }
          inGoal = false;
          if (t.length < 70 && /\b(CAM\s*[A-D+]|\d\s*[×x+]\s*cam|ZVUK\s*[A-D]|GO ?PRO|PTZ|360°|RIG|PRENOS|MIKROPORT)/i.test(t)) {
            const up = t.toUpperCase();
            const cams = []; const cm = /CAM\s*([A-D](?:\s*[+,]\s*[A-D])*)/.exec(up); if (cm) for (const l of cm[1].split(/\s*[+,]\s*/)) cams.push('CAM ' + l);
            for (const k of ['PTZ', 'GO PRO', '360°', 'PRENOSÁK', 'CUPRA RIG']) if (up.replace('GOPRO', 'GO PRO').includes(k)) cams.push(k);
            const n = /(\d+)\s*[×x+]?\s*CAM/.exec(up); if (n && !cm) blk.camCount = Number(n[1]);
            const snd = []; const sm = /ZVUK\s*([A-D](?:\s*[+,]\s*[A-D])*)/.exec(up); if (sm) for (const l of sm[1].split(/\s*[+,]\s*/)) snd.push('ZVUK ' + l);
            if (/MIKROPORT/.test(up)) snd.push('MIKROPORTY');
            for (const c of cams) if (!blk.cams.includes(c)) blk.cams.push(c);
            for (const c of snd) if (!blk.sound.includes(c)) blk.sound.push(c);
            if (!cams.length && !snd.length) notes.push(ln);
            continue;
          }
          if (!blk.location && notes.length === 0 && upper(t) && t.length < 60 && !blk.cams.length) { blk.location = t; inLoc = true; continue; }
          if (inLoc && upper(t) && !/CAM|ZVUK|GO ?PRO|PTZ|RIG|360/i.test(t)) { blk.location += ' ' + t; continue; }
          inLoc = false;
          notes.push(ln);
        }
        const nt = notes.join('\n').trim(); if (nt) blk.notes = RD.mdToHtml(nt);
      }
      lines.L = []; lines.R = []; lastY = { L: null, R: null };
    };
    const newBlock = (type, extra) => { flush(); if (!day) { day = RD.newDay('DEŇ 1'); p.days.push(day); } blk = RD.newBlock(type, extra); day.blocks.push(blk); return blk; };
    const headRows = new Map(); const intro = []; const people = []; let personCur = { L: null, R: null }, syncCur = { L: null, R: null };
    for (const pg of pages) {
      for (let i = 0; i < pg.segs.length; i++) {
        const s = pg.segs[i], t = s.str.trim();
        if (/^NETLA[ČC]I[ŤT]/i.test(t) || /^STRANA\s+\d+\s+z\s+\d+/i.test(t)) continue;
        // day header
        if (/^DE[ŇN]\s*\d+/i.test(t) && (isNavy(s.bg) || s.size >= 14) && s.bold) {
          flush(); blk = null; split = null; mode = 'day';
          const m = /^(DE[ŇN]\s*\d+)\s*[–-]?\s*(.*)$/i.exec(t);
          day = RD.newDay(m[1].toUpperCase().replace('DEN', 'DEŇ'), { title: m[2].replace(/^[„"]|[“"]$/g, '').trim() });
          p.days.push(day);
          const nx = pg.segs[i + 1]; if (nx && DATE.test(nx.str) && nx.y < s.y && s.y - nx.y < 30) { const d = DATE.exec(nx.str); day.date = `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`; i++; }
          continue;
        }
        if (mode !== 'day') {
          // header page: title / show on navy, label rows, themes, people
          if (isNavy(s.bg) && s.bold && s.size >= 18 && !p.title) { p.title = t; continue; }
          if (isNavy(s.bg) && s.bold && s.size >= 12 && s.size < 18 && !/POSTAVY/i.test(t) && p.show === 'NA NOŽE' && !p.title) { p.show = t; continue; }
          if (/^POSTAVY$/i.test(t)) { mode = 'people'; continue; }
          if (mode === 'people') {
            if (isNavy(s.bg) && s.bold && upper(t)) { const m = /^(.+?)(?:\s*\((\d+)\))?$/.exec(t); people.push({ name: m[1].trim(), age: m[2] || '', role: '', desc: [] }); continue; }
            if (isNavy(s.bg) && !s.bold && people.length && !people[people.length - 1].role) { const q = people[people.length - 1]; if (/NEÚČINKUJE/i.test(t)) q.absent = true; else q.role = t; continue; }
            const col = s.x0 < pg.W / 2 ? 'L' : 'R';
            if (/NEBUDE ÚČINKOVAŤ|NEÚČINKUJE/i.test(t)) { if (personCur[col]) personCur[col].absent = true; continue; }
            const pm = s.bold && /^([A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ ]+?)(?:\s*\((\d+)\))?\s*(?:[–-]\s*(.*))?$/.exec(t);
            if (pm) { let q = people.find((x) => x.name === pm[1].trim() && (!pm[2] || !x.age || x.age === pm[2]) && !x.desc.length); if (!q) { q = { name: pm[1].trim(), age: pm[2] || '', role: '', desc: [] }; people.push(q); } if (pm[3]) q.role = pm[3].trim(); personCur[col] = q; continue; }
            const q = personCur[col];
            if (q) { if (/^(Pozícia v príbehu|POZNÁMKA)\s*:/i.test(t)) q.story = t.replace(/^(Pozícia v príbehu|POZNÁMKA)\s*:\s*/i, '').replace(/^[„"]|[“".]+$/g, ''); else q.desc.push(md(s)); continue; }
            if (!isNavy(s.bg)) p.peopleNote += (p.peopleNote ? '\n' : '') + md(s);
            continue;
          }
          if (s.bold && /^(MIESTO|VÝROBA|PREZENTÁCIA|VŠETKY FOTKY|360° KAMERY|LOKÁCIA|TERMÍN)$/i.test(t)) {
            const vals = pg.segs.filter((x) => x !== s && Math.abs(x.y - s.y) < 18 && x.x0 > s.x1 && x.x0 < pg.W * 0.75 && !/prezentácia$/i.test(x.str.trim()));
            const rows = []; for (const x of vals) { const r = rows.find((q) => Math.abs(q.y - x.y) < 3); if (r) r.parts.push(md(x)); else rows.push({ y: x.y, parts: [md(x)] }); }
            headRows.set(t.toUpperCase(), rows.sort((a, b) => b.y - a.y).map((r) => r.parts.join(' ').replace(/\s+:/g, ':')).join(' / '));
            vals.forEach((x) => { x.str = ''; });
            continue;
          }
          if (!s.str.trim() || /^prezentácia$/i.test(t)) continue;
          if (!p.tagline && s.bold && upper(t) && i < 12 && t.length > 15) { p.tagline = t; continue; }
          const nx = pg.segs[i + 1]; if (nx && s.bold && /^\S+$/.test(t) && nx.str.trim().startsWith(t + ' ')) continue;   // section label "TÉMA" above "TÉMA 1: …"
          intro.push({ s, t });
          continue;
        }
        // ----- inside a day -----
        if (isDark(s.bg) && /^DELENIE\s+ŠTÁBU/i.test(t)) { split = newBlock('split'); split.crews = []; continue; }
        if (isDark(s.bg) && /^ZLÚČENIE\s+ŠTÁBU/i.test(t)) { newBlock('merge'); split = null; continue; }
        if (isRed(s.bg) && s.bold) { newBlock('band', { title: t }); continue; }
        if ((isNavy(s.bg) || (s.bold && s.size >= 11 && /^SYNCHR[ÓO]NY$/i.test(t))) && /^SYNCHR[ÓO]NY/i.test(t)) { newBlock('sync', { title: t.toUpperCase() }); syncCur = { L: null, R: null }; continue; }
        if (blk && blk.type === 'sync') {
          const col = s.x0 < pg.W / 2 ? 'L' : 'R';
          const hm = s.bold && /^([A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ ]+?)(?:\s*\(\d+\))?(?:\s+-\s+(.*))?$/.exec(t);
          if (hm && s.size >= 8.5 && t.length < 30) { syncCur[col] = { id: RD.rid('s'), name: hm[1].trim(), sub: (hm[2] || '').trim(), text: '', md: [], person: '' }; blk.items.push(syncCur[col]); continue; }
          const it = syncCur[col]; if (!it) continue;
          if (/^[•·▪●-]\s*$/.test(t)) { it.md.push('- '); continue; }
          if (/^[•·▪●-]\s*/.test(t) || !it.md.length) it.md.push('- ' + md(s).replace(/^\s*(\*\*)?[•·▪●-]\s*/, '$1'));
          else if (it.md[it.md.length - 1] === '- ') it.md[it.md.length - 1] += md(s);
          else it.md[it.md.length - 1] = (it.md[it.md.length - 1] + ' ' + md(s)).replace(/\*\* \*\*/g, ' ');
          it.text = RD.mdToHtml(it.md.join('\n'));
          continue;
        }
        if (split && blk === split && !isRight(s)) {     // crews under DELENIE ŠTÁBU: "ŠTÁB A: …"
          const cm = /ŠTÁB\s+([A-D])\s*[:–-]?\s*(.*)$/i.exec(t);
          if (cm) { split.crews.push(RD.newCrew(cm[1].toUpperCase(), { who: cm[2] })); continue; }
        }
        const crew = crewOfColor(s.bg);
        const titleLike = !isRight(s) && s.bold && upper(t) && s.size >= 10 && t.length < 90;
        if (titleLike && !(blk && (blk.type === 'scene' || blk.type === 'tmz') && lastY.L === null && lastY.R === null && blk.title && Math.abs((blk._y || 0) - s.y) < s.size * 1.6 && blk._page === s.page)) {
          const tm = /^(\d{1,2}[:.]\d{2})\s*[–-]?\s*(.*)$/.exec(t);
          const isPlay = /^(TMZ|PLAYOUT)\b/.test(t);
          const b = newBlock(isPlay ? 'tmz' : 'scene', { title: (tm ? tm[2] : t).replace(/^(TMZ|PLAYOUT)\s*/, ''), time: tm ? tm[1].replace('.', ':') : '' });
          if (split && crew) b.crew = crew;
          b._y = s.y; b._page = s.page;
          continue;
        }
        if (titleLike && blk && blk._page === s.page && Math.abs(blk._y - s.y) < s.size * 1.6 && lastY.L === null) { blk.title += ' ' + t; blk._y = s.y; continue; }
        if (!blk) newBlock('note');
        push(isRight(s) ? 'R' : 'L', s);
      }
    }
    flush();
    for (const d of p.days) for (const b of d.blocks) { delete b._y; delete b._page; if (b.type === 'split' && !b.crews.length) { const ids = [...new Set(d.blocks.map((x) => x.crew).filter(Boolean))]; b.crews = (ids.length ? ids : ['A', 'B']).map((id) => RD.newCrew(id)); } if (b.type === 'sync') for (const it of b.items) delete it.md; }
    // header rows
    for (const r of p.header) { const v = headRows.get(r.label.toUpperCase()); if (v) r.value = v; }
    for (const [k, v] of headRows) if (!p.header.some((r) => r.label.toUpperCase() === k)) p.header.push({ label: k, value: v });
    if (intro.length) {
      const L = []; let ly = null;
      for (const { s } of intro) { if (ly && ly.page === s.page && Math.abs(ly.y - s.y) < 1.5) L[L.length - 1] += ' ' + md(s); else { if (ly && ly.page === s.page && ly.y - s.y > s.size * 2.1) L.push(''); L.push(md(s)); } ly = s; }
      p.intro = RD.mdToHtml(unwrap(L.join('\n').trim(), 90));
    }
    if (p.peopleNote) p.peopleNote = RD.mdToHtml(p.peopleNote);
    p.people = people.map((q) => ({ id: RD.rid('p'), name: q.name, age: q.age, role: q.role || '', desc: RD.mdToHtml(q.desc.join(' ')), story: q.story || '', photo: '', absent: !!q.absent, host: false, videos: [] }));
    for (const d of p.days) for (const b of d.blocks) if (b.type === 'sync') for (const it of b.items) { const q = p.people.find((x) => x.name.toLowerCase() === it.name.toLowerCase()); if (q) { it.person = q.id; if (!q.hear) q.hear = it.text; } }
    if (!p.title) p.title = String(name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
    if (!p.days.length) p.days.push(RD.newDay('DEŇ 0'));
    return p;
  }

  function rtf(s) {
    return s.replace(/\\par[d]?/g, '\n').replace(/\\'([0-9a-f]{2})/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\u(-?\d+)\??/g, (m, n) => String.fromCharCode((Number(n) + 65536) % 65536)).replace(/\{\\[^{}]*\}|\\[a-z]+-?\d* ?|[{}]/gi, '').trim();
  }

  async function read(file, onProgress) {
    const name = file.name || 'dokument';
    const ext = (/\.([a-z0-9]+)$/i.exec(name) || [, ''])[1].toLowerCase();
    const buf = await file.arrayBuffer();
    if (ext === 'pdf') return Object.assign({ name, kind: 'PDF', buf: buf.slice(0) }, await pdf(buf, onProgress));
    if (ext === 'docx') return Object.assign({ name, kind: 'Word' }, await docx(buf));
    if (ext === 'pages') return Object.assign({ name, kind: 'Pages' }, await pages(buf));
    if (ext === 'doc') throw new Error('Starý formát .doc – uložte ho ako .docx alebo PDF.');
    const text = new TextDecoder().decode(buf);
    if (ext === 'rtf') return { name, kind: 'RTF', text: rtf(text) };
    if (ext === 'rundown' || text.trim().startsWith('{')) return { name, kind: 'Scenár', text, json: true };
    return { name, kind: 'Text', text };
  }

  root.RDImport = { read, unzip, pdfLayout, layoutToProject, loadPdfjs };
})(typeof self !== 'undefined' ? self : this);
