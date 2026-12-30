// Word (.docx) export – opens in Apple Pages and Word. Plain OOXML + a store-only ZIP, no libraries.
// Layout follows print.js (header table, themes, KDE SME, POSTAVY, day tables with the grey right column).
'use strict';
(function (root) {
  const RD = root.RD;
  const W = 10772;                    // A4 width minus 2 × 10 mm (twips)
  let NAVY = '3B4D6B', LIGHT = 'C9D3E3';
  const RED = 'B01C1C', GREY = 'F1F2F4', DARK = '4A4E57', LINE = 'CFD3DA';
  const CREW = { A: 'A5D4E3', B: 'F9C9A4', C: 'C6E2B0', D: 'E3C9F0' };
  const x = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

  // ---------- ZIP (store) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + data.length;
    }
    const csize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    const all = parts.concat(central, [new Uint8Array(end.buffer)]);
    const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0;
    for (const a of all) { out.set(a, p); p += a.length; }
    return out;
  }

  // ---------- images ----------
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = src; }); }
  async function srcOf(m) {
    if (!m) return '';
    if (typeof m === 'string') return m;
    if (m.thumb) return m.thumb;
    if (!m.url) return '';
    try { const r = await Host.http({ url: m.url }); if (r.status < 300 && /^image\//.test(r.type || '')) return `data:${r.type.split(';')[0]};base64,${r.base64}`; } catch (_) {}
    return '';
  }
  // → { bytes, w, h } as JPEG/PNG, optionally center-cropped to an aspect ratio (Pages ignores crop attributes)
  // rovnaká fotka (portrét pri každej scéne) sa pripraví a uloží iba raz
  let memo = new Map();
  function prepImage(src, aspect, png, round) {
    if (!src) return Promise.resolve(null);
    if (!memo.has(src)) memo.set(src, new Map());
    const m = memo.get(src), k = JSON.stringify([aspect || 0, !!png, !!round]); if (!m.has(k)) m.set(k, prepImage1(src, aspect, png, round)); return m.get(k);
  }
  async function prepImage1(src, aspect, png, round) {
    if (!src) return null;
    try {
      const img = await loadImg(src);
      let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
      if (aspect && typeof aspect === 'object') ({ sx, sy, sw, sh } = RD.cropRect(sw, sh, aspect));   // the cut chosen in the app
      else if (aspect) { if (sw / sh > aspect) { const nw = sh * aspect; sx = (sw - nw) / 2; sw = nw; } else { const nh = sw / aspect; sy = (sh - nh) / 2; sh = nh; } }
      const s = Math.min(1, (round ? 240 : 1400) / Math.max(sw, sh));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
      const g = c.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      if (round) { g.beginPath(); g.arc(c.width / 2, c.height / 2, Math.min(c.width, c.height) / 2, 0, Math.PI * 2); g.clip(); }
      g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const url = c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85);
      const bin = atob(url.split(',')[1]); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { bytes, w: c.width, h: c.height, ext: png ? 'png' : 'jpeg' };
    } catch (_) { return null; }
  }

  async function build(p, opts) {
    opts = opts || {}; const TL = p.tl || {}, T = (k) => TL[k] || k;
    const TW = (t, ...ks) => { t = String(t || ''); if (TL.STRANA) for (const k of ks) t = t.replace(new RegExp('(?<![\\p{L}])' + k + '(?![\\p{L}])', 'gu'), () => T(k)); return t; };
    const DN = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
    NAVY = RD.themeColor(p).slice(1).toUpperCase(); LIGHT = RD.tint('#' + NAVY, 0.72).slice(1);
    const rels = [], media = [], used = new Map(); memo = new Map();
    let rid = 10, pic = 1;
    const relLink = (url) => { const id = 'rId' + rid++; rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${x(url)}" TargetMode="External"/>`); return id; };
    const relImg = (im) => { if (used.has(im)) return used.get(im); const id = 'rId' + rid++; used.set(im, id); const n = `image${media.length + 1}.${im.ext}`; media.push({ name: 'word/media/' + n, data: im.bytes }); rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${n}"/>`); return id; };
    const EMU = 635;                     // per twip
    function drawing(im, maxW, maxH) {   // max in twips
      const s = Math.min(maxW / im.w, (maxH || 1e9) / im.h);
      const cx = Math.round(im.w * s * EMU), cy = Math.round(im.h * s * EMU), id = relImg(im), n = pic++;
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Obrázok ${n}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="obr${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    }

    // ----- runs and paragraphs -----
    function run(text, f) {
      f = f || {};
      let pr = '';
      if (f.b) pr += '<w:b/>'; if (f.i) pr += '<w:i/>'; if (f.caps) pr += '<w:caps/>'; if (f.s) pr += '<w:strike/>';
      const color = f.red ? RED : f.link ? '1A56C4' : f.color;
      if (color) pr += `<w:color w:val="${color}"/>`;
      if (f.sz) pr += `<w:sz w:val="${f.sz}"/><w:szCs w:val="${f.sz}"/>`;
      if (f.u || f.link) pr += '<w:u w:val="single"/>';
      if (f.hl) pr += '<w:shd w:val="clear" w:color="auto" w:fill="FFD699"/>';
      if (f.chip) pr += '<w:bdr w:val="single" w:sz="4" w:space="0" w:color="B9C0CC"/><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>';
      const pieces = String(text).split('\n');
      return pieces.map((t, k) => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}${k ? '<w:br/>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`).join('');
    }
    function para(inner, o) {
      o = o || {};
      let pr = '';
      if (o.keepNext) pr += '<w:keepNext/>';
      if (o.border) pr += `<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="1" w:color="${o.border}"/></w:pBdr>`;
      if (o.box) pr += `<w:pBdr>${['top', 'left', 'bottom', 'right'].map((k) => `<w:${k} w:val="single" w:sz="8" w:space="1" w:color="${o.box}"/>`).join('')}</w:pBdr>`;      // susedné odseky s rovnakým rámom Word spojí do jedného
      if (o.shd) pr += `<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`;
      pr += `<w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 20 : o.after}" w:line="${o.line || 235}" w:lineRule="auto"/>`;
      if (o.ind) pr += `<w:ind w:left="${o.ind}" w:hanging="${o.hanging || 0}"/>`;
      if (o.align) pr += `<w:jc w:val="${o.align}"/>`;
      return `<w:p><w:pPr>${pr}</w:pPr>${inner}</w:p>`;
    }
    // rich HTML (model subset) → paragraphs
    function rich(html, base) {
      base = base || {};
      if (!html) return '';
      const tpl = document.createElement('template'); tpl.innerHTML = html;
      const out = []; let cur = []; let bullet = false;
      const flush = (force) => { if (force && !cur.filter((c) => c !== '<w:r><w:br/></w:r>').length) { out.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="90" w:lineRule="exact"/></w:pPr></w:p>'); cur = []; return; } if (cur.length || force) out.push(para(cur.join(''), bullet ? { ind: 300, hanging: 200, after: 0 } : { after: 10 })); cur = []; };
      const walk = (node, f) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' '); if (t) cur.push(f.href ? `<w:hyperlink r:id="${relLink(f.href)}">${run(t, Object.assign({}, f, { link: true }))}</w:hyperlink>` : run(t, f)); continue; }
          if (n.nodeType !== 1) continue;
          const tag = n.tagName;
          if (tag === 'BR') { cur.push('<w:r><w:br/></w:r>'); continue; }
          const ins = tag === 'DIV' && Object.keys(RD.INS).find((c) => n.classList.contains(c));
          if (ins) {      // vložený blok: podfarbené odseky s pruhom vľavo
            const [col, bg, tx, lab] = { gfx: ['0E8A8A', 'E3F3F3', ''], prestrih: ['B4B8BF', 'F3F4F6', '', '6B7280'], clif: ['F57C00', 'F57C00', 'FFFFFF'] }[ins];
            if (cur.length) flush();
            const from = out.length; cur.push(run(T(RD.INS[ins]), { b: true, sz: 15, color: tx || lab || col })); flush(); walk(n, tx ? Object.assign({}, f, { color: tx, b: true }) : f); flush();
            for (let i = from; i < out.length; i++) out[i] = out[i].replace(/<w:pPr>(<w:keepNext\/>)?/, (m, k) => `<w:pPr>${k || ''}<w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="${col}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>`);
            continue;
          }
          if (tag === 'DIV' || tag === 'P') { if (cur.length) flush(); walk(n, f); flush(!n.textContent.trim()); continue; }
          if (tag === 'UL' || tag === 'OL') { if (cur.length) flush(); walk(n, f); continue; }
          if (tag === 'LI') { if (cur.length) flush(); bullet = true; cur.push(run('•\t', f)); walk(n, f); flush(); bullet = false; continue; }
          const g = Object.assign({}, f);
          if (tag === 'B' || tag === 'STRONG') g.b = true; else if (tag === 'I' || tag === 'EM') g.i = true; else if (tag === 'U') g.u = true; else if (tag === 'S') g.s = true;
          else if (tag === 'SPAN' && (n.classList.contains('r') || n.classList.contains('hl'))) { if (n.classList.contains('r')) { g.red = true; g.b = true; } if (n.classList.contains('hl') && opts.comments) g.hl = true; } else if (tag === 'A') g.href = n.getAttribute('href');
          walk(n, g);
        }
      };
      walk(tpl.content, base);
      flush();
      return out.join('');
    }

    // ----- tables -----
    const B = `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="${LINE}"/>`).join('')}</w:tblBorders>`;
    function table(cols, rows, o) {
      o = o || {};
      return `<w:tbl><w:tblPr><w:tblW w:w="${cols.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${o.noBorder ? '' : B}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="25" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="25" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000"/></w:tblPr><w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
    }
    const row = (cells, o) => `<w:tr><w:trPr>${o && o.brk ? '' : '<w:cantSplit/>'}${o && o.header ? '<w:tblHeader/>' : ''}</w:trPr>${cells.join('')}</w:tr>`;
    function cell(w, content, o) {
      o = o || {};
      let pr = `<w:tcW w:w="${w}" w:type="dxa"/>`;
      if (o.span) pr += `<w:gridSpan w:val="${o.span}"/>`;
      if (o.vMerge) pr += o.vMerge === 'restart' ? '<w:vMerge w:val="restart"/>' : '<w:vMerge/>';
      if (o.fill) pr += `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>`;
      if (o.vAlign) pr += `<w:vAlign w:val="${o.vAlign}"/>`;
      return `<w:tc><w:tcPr>${pr}</w:tcPr>${content || para('')}</w:tc>`;
    }

    const body = [];
    // ----- header table -----
    const C1 = 2200, C3 = 2400, C2 = W - C1 - C3;
    const logo = p.logo ? await prepImage(p.logo, 0, true) : null;
    const hrows = [];
    hrows.push(row([cell(C1, para(logo ? drawing(logo, C1 - 240, 900) : '', { align: 'center', after: 0 }), { fill: NAVY, vAlign: 'center' }),
      cell(C2 + C3, para(run(p.show, { b: true, color: LIGHT, sz: 24 }) + run('   ' + RD.epCode(p), { b: true, color: LIGHT, sz: 20 }), { align: 'center', after: 0 }) + para(run(p.title, { b: true, color: 'FFFFFF', sz: 36 }), { align: 'center', after: 0, line: 240 }), { span: 2, fill: NAVY, vAlign: 'center' })]));
    if (p.tagline) hrows.push(row([cell(W, para(run(p.tagline, { b: true, sz: 22 }), { align: 'center', after: 0 }), { span: 3 })]));
    const HR = RD.headerRows(p);
    const main = HR.filter((r) => !/360/.test(r.label)), wide = HR.filter((r) => /360/.test(r.label));
    const qrUrl = p.qr || ((p.header.find((r) => /PREZENT/i.test(r.label)) || {}).value || '').trim();
    let qrImg = null;
    if (/^https?:/.test(qrUrl) && typeof qrcode !== 'undefined') { try { const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(qrUrl))); q.make(); qrImg = await prepImage(q.createDataURL(6, 0), 0, true); } catch (_) {} }
    const val = (v) => { const html = /<[a-z]/i.test(v) ? v : RD.mdToHtml(v); return rich(html).replace(/<\/w:pPr>/g, '<w:jc w:val="center"/></w:pPr>'); };
    main.forEach((r, i) => {
      const cells = [cell(C1, para(run(T(r.label), { b: true }), { align: 'right', after: 0 }), { fill: GREY }), cell(qrImg ? C2 : C2 + C3, val(TW(r.value, ...DN)) || para(''), qrImg ? {} : { span: 2 })];
      if (qrImg) cells.push(cell(C3, i === 0 ? para(drawing(qrImg, 1150, 1150), { align: 'center', after: 0 }) + para(run(T('prezentácia'), { sz: 14, color: '666666' }), { align: 'center' }) : para(''), { vMerge: i === 0 ? 'restart' : 'cont', vAlign: 'center' }));
      hrows.push(row(cells));
    });
    for (const r of wide) hrows.push(row([cell(C1, para(run(r.label, { b: true }), { align: 'right', after: 0 }), { fill: GREY }), cell(C2 + C3, val(r.value), { span: 2 })]));
    body.push(table([C1, C2, C3], hrows));
    if (p.intro) { body.push(para('', { after: 0, line: 120 })); body.push(table([W], [row([cell(W, rich(p.intro, { sz: 17 }), { fill: 'F4F5F7' })])])); }
    // ----- KDE SME -----
    const ph = (p.place && p.place.photos) || [];
    if (ph.length || (p.place && p.place.text)) {
      body.push(para(run(T((p.place && p.place.title) || 'DOPLŇUJÚCE INFORMÁCIE'), { b: true, color: NAVY, sz: 20 }), { before: 120, after: 60, border: NAVY, keepNext: true }));
      if (ph.length) {
        const cw = Math.floor(W / 4), rows = [];
        for (let i = 0; i < ph.length; i += 4) {
          const cells = [];
          for (let k = 0; k < 4; k++) {
            const m = ph[i + k];
            const im = m ? await prepImage(await srcOf(m), 3 / 2) : null;
            cells.push(cell(cw, m ? para(im ? drawing(im, cw - 240, 1900) : '', { align: 'center', after: 40 }) + para(run(m.title || '', { sz: 14, color: '555555' }), { align: 'center' }) : para('')));
          }
          rows.push(row(cells));
        }
        body.push(table([cw, cw, cw, cw], rows));
      }
      if (p.place.text) body.push(rich(p.place.text));
    }
    // každý deň začína na novej strane; postavy idú hneď za hlavičkou
    const pageBreak = () => body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:br w:type="page"/></w:r></w:p>');
    const gap = () => body.push(para('', { after: 0, line: 130 }));
    // ----- POSTAVY ----- (vedľajšie postavy without photos in a short list)
    const mainP = p.people.filter((q) => !q.minor && !q.hideOv), minorP = p.people.filter((q) => q.minor && q.name);
    if (mainP.length || p.peopleNote || minorP.length) {
      gap();
      body.push(para(run(T('POSTAVY'), { b: true, color: 'FFFFFF', sz: 20 }), { shd: NAVY, after: 40, keepNext: true }));
      if (mainP.length) {
        const cw = Math.floor(W / 7), rows = [];
        for (let i = 0; i < mainP.length; i += 7) {
          const pics = [], names = [];
          for (let k = 0; k < 7; k++) {
            const q = mainP[i + k];
            const im = q ? await prepImage(RD.photoOf(q), 4 / 5) : null;
            pics.push(cell(cw, para(im ? drawing(im, cw - 240, 1500) : '', { align: 'center', after: 0 }), { vAlign: 'center' }));
            names.push(q ? cell(cw, para(run(q.name.toUpperCase() + (q.age ? ` (${q.age})` : ''), { b: true, color: 'FFFFFF', sz: 15, s: q.absent }), { align: 'center', after: 0 }) + para(run(q.absent ? T('NEÚČINKUJE') : q.role || '', { color: 'DFE5EF', sz: 13 }), { align: 'center', after: 0 }) + ((q.videos || []).length ? para(q.videos.map((v, vi) => `<w:hyperlink r:id="${relLink(v.url)}">${run('▶ VIDEO' + (q.videos.length > 1 ? ' ' + (vi + 1) : ''), { b: true, color: 'FF4D5E', sz: 15 })}</w:hyperlink>`).join(run('  ', { sz: 15 })), { align: 'center', after: 0 }) : ''), { fill: NAVY }) : cell(cw, para('')));
          }
          rows.push(row(pics), row(names));
        }
        body.push(table(Array(7).fill(cw), rows));
        const withDesc = mainP.filter((q) => q.desc || q.story || q.absent || q.hear);
        if (withDesc.length) {
          const half = Math.ceil(withDesc.length / 2), cw2 = Math.floor(W / 2);
          const col = (list) => list.map((q) => para(run(q.name.toUpperCase() + (q.age ? ` (${q.age})` : '') + (q.role ? ' – ' + q.role : ''), { b: true, s: q.absent }), { after: 20, keepNext: true }) +
            ((q.videos || []).length ? para(q.videos.map((v, i) => `<w:hyperlink r:id="${relLink(v.url)}">${run('▶ ' + (v.title || 'VIDEO' + (q.videos.length > 1 ? ' ' + (i + 1) : '')), { sz: 16, link: true })}</w:hyperlink>`).join(run('   ', { sz: 16 })), { after: 40, keepNext: true }) : '') +
            rich(q.desc, { s: q.absent, sz: 16 }) + (q.story ? para(run(T('POZNÁMKA') + ': ', { red: true, b: true, sz: 16 }) + run(q.story, { red: true, b: true, sz: 16 }), { after: 40 }) : '') + (q.hear && RD.htmlToText(q.hear).trim() ? para(run(T('POTREBUJEME POČUŤ') + ':', { b: true, sz: 15, color: NAVY }), { before: 40, after: 0, keepNext: true }) + rich(q.hear, { sz: 16 }) : '') + (q.absent ? para(run(T('NEBUDE ÚČINKOVAŤ'), { red: true, b: true, sz: 16 }), { after: 40 }) : para('', { after: 0, line: 120 }))).join('');
          body.push(table([cw2, W - cw2], [row([cell(cw2, col(withDesc.slice(0, half)), { fill: 'F4F5F7' }), cell(W - cw2, col(withDesc.slice(half)) || para(''), { fill: 'F4F5F7' })], { brk: true })]));
        }
      }
      if (minorP.length) body.push(table([W], [row([cell(W, para(run(T('VEDĽAJŠIE POSTAVY'), { b: true, color: NAVY, sz: 16 }), { after: 20 }) + minorP.map((q) => para(run(q.name.toUpperCase(), { b: true, sz: 18, s: q.absent }) + (RD.htmlToText(q.desc || '').trim() ? run(' – ' + RD.htmlToText(q.desc).replace(/\s+/g, ' ').trim(), { sz: 18, s: q.absent }) : ''), { after: 20 })).join(''))])]));
      if (p.peopleNote) body.push(table([W], [row([cell(W, rich(p.peopleNote, { sz: 18 }))])]));
    }
    // ----- days -----
    const L = Math.round(W * 0.71), R = W - L;
    for (const d of p.days) {
      if (opts.day && opts.day !== d.id) continue;
      if (opts.days && !opts.days.includes(d.id)) continue;
      if (!d.blocks.length && !opts.day) continue;
      if (root.RDPrint && root.RDPrint.paper && root.RDPrint.paper() === 'max') body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/></w:pPr></w:p>'); else pageBreak();      // vysoká úspora papiera: dni za sebou
      const rows = [];
      const X = root.RDWeather, wx = X && root.RDPrint && root.RDPrint.weatherOf ? X.sum(root.RDPrint.weatherOf(p, d)) : null;      // počasie v nadpise vpravo: ikona + teplota
      const wi = wx && await prepImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(X.icon(wx.kind, 96).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor', '#ffffff')), 0, true);
      const dh = para(run(d.label + (d.title ? ' – ' + d.title : ''), { b: true, color: 'FFFFFF', sz: 21 }), { after: 0, keepNext: true }) + (d.date ? para(run(TW(RD.fmtDate(d.date), ...DN), { b: true, color: LIGHT, sz: 18 }), { after: 0 }) : '');
      rows.push(row(wx ? [cell(L, dh, { fill: NAVY }), cell(R, para((wi ? drawing(wi, 300, 300) + run(' ') : '') + run(X.temp(wx, T), { b: true, color: 'FFFFFF', sz: 21 }), { align: 'right', after: 0 }) + para(run(T('predpokladané počasie'), { color: LIGHT, sz: 13 }), { align: 'right', after: 0 }), { fill: NAVY, vAlign: 'center' })] : [cell(W, dh, { span: 2, fill: NAVY })]));
      const map = RD.crewMap(d);
      const cmRow = (at) => { const l = opts.comments ? RD.commentsOf(p, at).flatMap(RD.commentLines) : []; if (l.length) rows.push(row([cell(W, l.map((q) => para(run(q.t, { sz: 16, color: q.color }), { after: 0 })).join(''), { span: 2, fill: 'FFF6E8' })])); };
      let prevId = '';
      for (const b of d.blocks) {
        if (prevId) cmRow(prevId);
        prevId = b.id;
        const info = map.get(b.id);
        // chips like in the app: ticked cameras / sound, people with a small round photo
        const chipsXml = async (xb) => {
          const sp = run('  ', { sz: 15 });
          let r = '';
          if (xb.camCount && !(xb.cams || []).length) r += run(` ${xb.camCount}× CAM `, { b: true, sz: 15, chip: true }) + sp;
          for (const c of (xb.cams || []).concat(xb.sound || [])) r += run(` ${c} `, { b: true, sz: 15, chip: true }) + sp;
          let out = '';
          for (const g of RD.teamGroups(p, xb)) {
            let ppl = '';
            for (const q of g.list) { const im = await prepImage(RD.photoOf(q), 1, true, true); ppl += (im ? drawing(im, 230, 230) : '') + run(` ${q.name.toUpperCase()} `, { b: true, sz: 15, chip: true }) + sp; }
            const col = g.team ? g.team.color.slice(1).toUpperCase() : '';
            out += g.team ? para(run(T(g.team.name || 'TÍM').toUpperCase(), { b: true, sz: 14, color: g.fg.slice(1).toUpperCase() }), { after: 0, keepNext: true, box: col, shd: col, ind: 40 }) + para(ppl, { after: 0, line: 300, box: col, ind: 40 }) + '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="100" w:lineRule="exact"/></w:pPr></w:p>' : para(ppl, { after: 40, line: 300 });
          }
          return (r ? para(r, { after: 40, line: 300 }) : '') + out;
        };
        // photos cut to the same shape as in the app, 3 in a row (1 = wider, 2 = half each)
        const picRow = async (photos, width, captions) => {
          if (!photos.length) return '';
          const per = Math.min(4, photos.length);
          const each = Math.floor(width * (photos.length === 1 ? 0.46 : photos.length === 2 ? 0.36 : photos.length === 3 ? 0.3 : 0.235));
          const ims = [];
          for (const m of photos) { const im = await prepImage(await srcOf(m), RD.cropOf(m, photos.length)); if (im) ims.push(im); }   // as cut in the app (one photo = whole)
          if (!ims.length) return '';
          if (!captions) return para(ims.map((im) => drawing(im, each, ims.length === 1 ? 2950 : 3970) + run('  ')).join(''), { before: 60, after: 60 });
          const cw = Math.floor(width / per), rws = [];
          for (let i = 0; i < ims.length; i += per) {
            const cs = [];
            for (let k = 0; k < per; k++) { const im = ims[i + k], m = photos[i + k]; cs.push(cell(cw, im ? para(drawing(im, cw - 240, 9999), { align: 'center', after: 40 }) + para(run(m.title || '', { sz: 16, color: '444444' }), { align: 'center', after: 0 }) : para(''), { noBorder: true })); }
            rws.push(row(cs));
          }
          return table(Array(per).fill(cw), rws, { noBorder: true });
        };
        if (b.type === 'split') {
          rows.push(row([cell(W, para(run(T('DELENIE ŠTÁBU') + (b.title && b.title !== 'DELENIE ŠTÁBU' ? ' – ' + b.title : ''), { b: true, color: 'FFFFFF', sz: 20 }), { after: 0 }), { span: 2, fill: DARK })]));
          const cr = b.crews.filter((c) => c.who || c.name || c.cams.length || c.sound.length || c.people.length || c.notes);
          if (cr.length) {
            const cw = Math.floor(W / cr.length);
            const cx = []; for (const c of cr) cx.push(await chipsXml(c));
            const inner = table(Array(cr.length).fill(cw), [row(cr.map((c, ci) => {
              return cell(cw, para(run(TW(RD.crewLabel(c.id), 'ŠTÁB') + (c.name ? ' – ' + c.name.toUpperCase() : ''), { b: true, sz: 17 }), { after: 40, shd: CREW[c.id] || 'DDDDDD' })
                + cx[ci]
                + (c.who ? para(run(c.who, { sz: 16, color: '444444' }), { after: 20 }) : '') + (c.notes ? rich(c.notes, { sz: 16 }) : ''), { fill: 'FAFAFA' });
            }))]);
            rows.push(row([cell(W, inner + para('', { after: 0, line: 20 }), { span: 2 })]));
          }
          if (b.text) rows.push(row([cell(W, rich(b.text), { span: 2 })]));
          continue;
        }
        if (b.type === 'merge') { rows.push(row([cell(W, para(run(T('ZLÚČENIE ŠTÁBU'), { b: true, color: 'FFFFFF', sz: 20 }), { after: 0 }), { span: 2, fill: DARK })])); continue; }
        const BC = (k) => RD.blockColor(k).slice(1), BT = (k, f) => RD.tint(RD.blockColor(k), f).slice(1);
        if (b.type === 'slate') {
          const tech = RD.techSummary(b), tx = RD.htmlToText(b.text || '').trim();
          rows.push(row([cell(W, para(run(T('KLAPKA') + '  ', { b: true, sz: 18 }) + (b.tc ? run(b.tc + '  ', { b: true, sz: 18 }) : '') + (b.title && b.title !== 'KLAPKA' ? run(b.title + '  ', { sz: 18 }) : '') + (tech ? run(tech + '  ', { sz: 16, color: '444444' }) : '') + (tx ? run(tx, { sz: 18 }) : ''), { after: 0 }), { span: 2, fill: BT('slate', 0.82) })]));
          continue;
        }
        if (b.type === 'band') {
          const twMain = !!(b.twin && RD.sceneLike(b) && RD.BAND_KINDS[b.color]);
          if (!twMain) rows.push(row([cell(W, para(run(TW(RD.bandText(p, b), 'PREDTOČENÉ', 'DOTOČIŤ', 'vložené', 'na začiatku'), { b: true, color: 'FFFFFF', sz: 19 }), { align: 'center', after: 0 }), { span: 2, fill: RD.bandColor(b).slice(1) })]));
          const ph = b.media.filter((m) => m.kind === 'photo');
          if (!RD.sceneLike(b)) {
            if (ph.length) rows.push(row([cell(W, (await picRow(ph, W - 200, true)) + para('', { after: 0, line: 20 }), { span: 2 })]));
            continue;
          }
        }
        if (b.type === 'sync') {
          rows.push(row([cell(W, para(run(T(b.title || 'SYNCHRÓNY'), { b: true, color: 'FFFFFF', sz: 20 }), { after: 0 }), { span: 2, fill: NAVY })]));
          const cw = Math.floor(W / 2), items = RD.syncItems(p, b);
          for (let i = 0; i < items.length; i += 2) {
            const cs = [0, 1].map((k) => { const it = items[i + k]; return cell(cw, it ? para(run((it.name || '').toUpperCase(), { b: true, color: NAVY, sz: 20 }) + (it.sub ? run(' - ' + it.sub, { b: true, color: NAVY, sz: 20 }) : ''), { after: 40, keepNext: true }) + rich(it.text) : para(''), { fill: it ? 'EEF0F3' : null }); });
            rows.push(row([cell(W, table([cw, W - cw], [row(cs)]) + para('', { after: 0, line: 20 }), { span: 2 })]));
          }
          continue;
        }
        const photos = b.media.filter((m) => m.kind === 'photo'), links = b.media.filter((m) => m.kind === 'link');
        const noteFull = b.type === 'note' && !RD.sceneLike(b);
        const picsXml = await picRow(photos, noteFull ? W : L, false);
        if (noteFull) { rows.push(row([cell(W, (b.title ? para(run(b.title, { b: true })) : '') + rich(b.text) + picsXml, { span: 2, fill: BT('note', 0.9) })])); continue; }
        const fill = info && info.inside && b.crew ? CREW[b.crew] : b.type === 'tmz' ? BT('tmz', 0.85) : b.type === 'band' ? RD.tint(RD.bandColor(b), 0.9).slice(1) : b.type === 'note' ? BT('note', 0.88) : null;
        const titleRuns = (b.type === 'tmz' ? run('PLAYOUT  ', { b: true, color: BC('tmz'), sz: 20 }) : b.type === 'note' ? run(T('POZNÁMKA') + '  ', { b: true, color: BC('note'), sz: 20 }) : b.type === 'band' && b.twin && RD.BAND_KINDS[b.color] ? run(T(RD.bandLabel(b)) + '  ', { b: true, color: RD.bandColor(b).slice(1), sz: 20 }) : '') + (b.time ? run(b.time + (b.type === 'band' && !b.twin ? '' : ' – '), { b: true, color: NAVY, sz: 20 }) : '') + run(b.type === 'band' && !b.twin ? '' : b.type === 'note' ? b.title : b.title.toUpperCase(), { b: true, sz: 20 }) + (info && info.inside && b.crew ? run('   ' + TW(RD.crewLabel(b.crew), 'ŠTÁB'), { b: true, sz: 15, color: '555555' }) : '');
        let subs = '';
        if (b.note) subs += para(run(T('POZNÁMKA'), { b: true, sz: 14, color: '9CA3AF' }), { before: 20, after: 0, keepNext: true }) + rich(b.note, { sz: 16, color: '6B7280' });
        for (const [k, lab] of [['props', 'REKVIZITY'], ['pp', 'PP']]) if (b[k]) subs += para(run(T(lab), { b: true, sz: 14, color: '9CA3AF' }), { before: 20, after: 0, keepNext: true }) + rich(b[k], { sz: 16, color: '6B7280' });
        for (const f of b.fields || []) if (f.text || f.label) subs += para(run((f.label || T('POZNÁMKA')).toUpperCase(), { b: true, sz: 14, color: '9CA3AF' }), { before: 20, after: 0, keepNext: true }) + rich(f.text, { sz: 16, color: '6B7280' });
        const left = para(titleRuns, { after: 10, keepNext: true }) + rich(b.text) + subs + picsXml + (() => { const du = root.RDPrint && root.RDPrint.dur && root.RDPrint.dur() && RD.durOf(d, b); return du ? para(run(T('Trvanie') + ': ', { sz: 16, color: '6B7280' }) + run(du, { b: true, sz: 16, color: '6B7280' }), { before: 30, after: 0 }) : ''; })();
        let right = '';
        if (b.location) right += para(run(b.location.toUpperCase(), { sz: 18, color: '444444' }), { after: 20 });
        right += await chipsXml(b);
        if (b.type === 'tmz' && b.tmz) { if (b.tmz.source) right += para(/^https?:/.test(b.tmz.source) ? `<w:hyperlink r:id="${relLink(b.tmz.source)}">${run(T('Súbor') + ': ' + b.tmz.source, { sz: 16, link: true })}</w:hyperlink>` : run(T('Súbor') + ': ' + b.tmz.source, { sz: 16 })); if (b.tmz.dur) right += para(run(T('Dĺžka') + ': ' + b.tmz.dur, { sz: 16 })); }
        if (b.notes) right += rich(b.notes, { sz: 16 });
        if (b.goal) right += para(run(T('CIEĽ') + ': ' + b.goal, { b: true, red: true, sz: 18 }), { before: 60 });
        if (b.map && b.map.img) { const mi = await prepImage(b.map.img, 0); if (mi) right += para(drawing(mi, R - 240, 2500), { before: 60 }); }
        { const inf = RD.mapInfo(b.map); if (inf) right += inf.pts.map((q) => para(run(q.l + '  ', { b: true, sz: 15 }) + run(q.name, { sz: 15 }), { after: 0 })).join('') + inf.legs.map((g) => para(run(g.txt, { sz: 15, color: '555555' }), { after: 0 })).join('') + para(run(TW(inf.total.txt, 'Spolu') + (inf.approx ? ` (${T('vzdušnou čiarou')})` : ''), { b: true, sz: 15 }), { after: 40 }) + inf.back.legs.map((g) => para(run(g.txt, { sz: 15, color: '555555' }), { after: 0 })).join('') + para(run(TW(inf.back.total.txt, 'Spolu'), { b: true, sz: 15 }), { after: 0 }) + para(run(inf.round.txt, { b: true, sz: 15 }), { after: 40 }); }
        for (const l of links) right += para(`<w:hyperlink r:id="${relLink(l.url)}">${run(l.title || l.url, { sz: 16, link: true })}</w:hyperlink>`, { before: 40 });
        if (opts.logs) {
          if (b.status === 'shot') right += para(run('✓ ' + T('NAKRÚTENÉ'), { b: true, color: '2B7A3D', sz: 16 }), { before: 60 });
          if (b.prod) right += para(run(T('Z VÝROBY'), { b: true, color: NAVY, sz: 16 }), { before: 80 }) + rich(b.prod, { sz: 16 });
          if (b.log && b.log.length) right += para(run('LOG', { b: true, color: NAVY, sz: 16 }), { before: 80 }) + b.log.map((e) => para(run(e.tc + '  ', { sz: 15, color: '333333' }) + (e.label ? run(e.label + ' ', { b: true, sz: 15 }) : '') + run(e.note || '', { sz: 15 }), { after: 10 })).join('');
        }
        rows.push(row([cell(L, left, fill ? { fill } : {}), cell(R, right || para(''), { fill: GREY })], { brk: RD.htmlToText(b.text).length > 900 || photos.length > 4 }));
      }
      if (prevId) cmRow(prevId);
      cmRow(d.id);
      body.push(table([L, R], rows));
    }
    // výpisy na konci scenára po dňoch – rovnaké ako v PDF: technika, postavy so scénami pod sebou, PP, rekvizity, poznámky
    const LO = opts.lists || null, EN = (root.RDPrint && root.RDPrint.ends && root.RDPrint.ends()) || {}, lk = (k) => (LO ? !!LO[k] : EN[k] !== false);      // lists = iba výpisy (Výpisy › Word), kľúče people, tech, pp, props, gfx, prestrih, clif
    if (LO) { body.length = 0; body.push(para(run([p.show, p.title].filter(Boolean).join(' – '), { b: true, color: NAVY, sz: 26 }), { after: 60 })); }
    const DL = !['people', 'tech', 'pp', 'props'].some(lk) ? [] : RD.dayLists(Object.assign({}, p, { days: p.days.filter((d) => (!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id))) }));
    let lnew = !LO; const newList = () => { if (lnew) { lnew = false; pageBreak(); } };      // výpisy začínajú vždy na novej strane
    if (DL.length) {
      newList(); body.push(para(run(T('VÝPISY PO DŇOCH'), { b: true, color: 'FFFFFF', sz: 20 }), { shd: NAVY, before: 160, after: 40, keepNext: true }));
      const lab = (t) => para(run(T(t), { b: true, color: NAVY, sz: 15 }), { before: 60, after: 20, keepNext: true });
      const note = (t) => (t ? t.split('\n').map((l) => para(run(l, { sz: 15 }), { shd: 'FFF7D6', after: 0 })).join('') : '');
      const scenes = (it) => it.uses.map((u) => para((u.time ? run(u.time + '  ', { b: true, color: NAVY, sz: 15 }) : '') + run(T(u.title), { sz: 15 }), { after: 0 })).join('');
      const grid = (list, n, fn) => { const cw = Math.floor(W / n), rs = []; for (let i = 0; i < list.length; i += n) rs.push(row(Array.from({ length: n }, (_, k) => cell(cw, list[i + k] ? fn(list[i + k]) : para(''))))); body.push(table(Array(n).fill(cw), rs)); };
      for (const d of DL) {
        body.push(para(run(d.label + (d.title ? ' – ' + d.title : ''), { b: true, color: NAVY, sz: 20 }) + (d.date ? run('   ' + TW(RD.fmtDate(d.date), ...DN), { sz: 15, color: NAVY }) : ''), { shd: 'E4E8EF', before: 120, after: 20, keepNext: true }) + note(d.note));
        const tech = (t, a, x) => (a.length || x ? para(run(T(t) + ':  ', { b: true, color: NAVY, sz: 15 }) + run([x, ...a.map((c) => c.name)].filter(Boolean).join(',  '), { sz: 16 }), { after: 10 }) : '');
        const te = tech('KAMERY', d.cams, d.camCount ? d.camCount + '× CAM' : '') + tech('ZVUK', d.sound) + note(d.techNote); if (te && lk('tech')) body.push(te);
        if (lk('people') && d.people.length) { body.push(lab('POSTAVY')); grid(d.people, 3, (it) => para((it.team ? run('■ ', { b: true, sz: 17, color: it.team.color.replace('#', '').toUpperCase() }) : '') + run(T(it.name).toUpperCase(), { b: true, sz: 17 }) + (it.team ? run('  ' + T(it.team.name || 'TÍM'), { sz: 13 }) : ''), { after: 10, keepNext: true }) + scenes(it) + note(it.note)); }
        for (const [k, t] of [['pp', 'PP'], ['props', 'REKVIZITY']]) if (lk(k) && d[k].length) { body.push(lab(t)); body.push(table([3200, W - 3200], d[k].map((it) => row([cell(3200, para(run(it.name, { b: true, sz: 15 }), { after: 0 }), { fill: GREY }), cell(W - 3200, scenes(it))])))); }
      }
    }

    for (const cls of Object.keys(RD.INS_LIST).filter(lk)) {      // výpis grafiky, prestrihov, cliffhangerov
    const GL = RD.gfxList(Object.assign({}, p, { days: p.days.filter((d) => (!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id))) }), cls);
    if (GL.length) {
      newList(); body.push(para(run(T(RD.INS_LIST[cls]), { b: true, color: 'FFFFFF', sz: 20 }), { shd: NAVY, before: 160, after: 40, keepNext: true }));
      for (const d of GL) {
        body.push(para(run(d.label + (d.title ? ' – ' + d.title : ''), { b: true, color: NAVY, sz: 20 }) + (d.date ? run('   ' + TW(RD.fmtDate(d.date), ...DN), { sz: 15, color: NAVY }) : ''), { shd: 'E4E8EF', before: 120, after: 20, keepNext: true }));
        body.push(table([600, W - 4200, 3600], d.items.map((x) => row([cell(600, para(run(x.n + '.', { b: true, sz: 16, color: '0E8A8A' }), { after: 0 })), cell(W - 4200, x.text.split('\n').map((l) => para(run(l, { b: true, sz: 17 }), { after: 0 })).join('')), cell(3600, para((x.time ? run(x.time + '  ', { b: true, color: NAVY, sz: 15 }) : '') + run(x.title || T('(scéna bez názvu)'), { sz: 15 }), { after: 0 }))]))));
      }
    }
    }

    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    const sect = `<w:sectPr><w:headerReference w:type="default" r:id="rId1"/><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="680" w:right="567" w:bottom="640" w:left="567" w:header="260" w:footer="260" w:gutter="0"/></w:sectPr>`;
    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body.join('')}${para('')}${sect}</w:body></w:document>`;
    const headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${NS}>${para(run(p.watermark || '', { b: true, red: true, sz: 15 }), { after: 0 })}</w:hdr>`;
    const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ${NS}><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="10772"/></w:tabs><w:spacing w:after="0"/></w:pPr>${run(opts.footer == null ? RD.footerText(p) : opts.footer, { sz: 15, color: '888888' })}<w:r><w:tab/></w:r>${run(T('STRANA') + ' ', { sz: 15, color: '888888' })}<w:fldSimple w:instr=" PAGE "><w:r><w:rPr><w:sz w:val="15"/><w:color w:val="888888"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple>${run(' ' + T('z') + ' ', { sz: 15, color: '888888' })}<w:fldSimple w:instr=" NUMPAGES "><w:r><w:rPr><w:sz w:val="15"/><w:color w:val="888888"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="17"/><w:szCs w:val="17"/><w:lang w:val="sk-SK"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>${rels.join('')}</Relationships>`;
    const settings = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:updateFields w:val="true"/><w:defaultTabStop w:val="200"/></w:settings>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
    const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(p.show + ' – ' + p.title)}</dc:title><dc:creator>Rundown Companion</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</dcterms:created></cp:coreProperties>`;
    return zip([
      { name: '[Content_Types].xml', data: types }, { name: '_rels/.rels', data: rootRels }, { name: 'docProps/core.xml', data: core },
      { name: 'word/document.xml', data: docXml }, { name: 'word/styles.xml', data: styles }, { name: 'word/settings.xml', data: settings },
      { name: 'word/header1.xml', data: headerXml }, { name: 'word/footer1.xml', data: footerXml }, { name: 'word/_rels/document.xml.rels', data: docRels },
    ].concat(media));
  }

  root.RDDocx = { build, zip };
})(typeof self !== 'undefined' ? self : this);
