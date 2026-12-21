// Prepisy videí: SRT / VTT → čistý text, Vimeo ID, multipart telo pre Whisper (Groq)
(function (root) {
  'use strict';
  // časová značka [mm:ss] / [h:mm:ss] pred každým odsekom prepisu
  const tcLabel = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60, p = (n) => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`; };
  const tcSec = (l) => String(l || '').split(':').reduce((a, n) => a * 60 + (+n || 0), 0);
  // titulky [{st, en, text}] → odseky s časovou značkou: nový odsek po pauze (> 2,5 s), po vete, keď je odsek dlhý (≥ 260 znakov), a vždy pri 480 znakoch
  function cuesToText(cues) {
    const out = []; let cur = [], len = 0, st = null, lastEnd = null;
    const flush = () => { if (cur.length) out.push(`[${tcLabel(st == null ? 0 : st)}] ${cur.join(' ')}`); cur = []; len = 0; st = null; };
    for (const c of cues) {
      if (lastEnd != null && c.st != null && c.st - lastEnd > 2.5) flush();
      if (len >= 260 && /[.!?…]["”)]?$/.test(cur[cur.length - 1] || '')) flush();
      if (len >= 480) flush();
      if (!cur.length) st = c.st;
      cur.push(c.text); len += c.text.length + 1;
      if (c.en != null) lastEnd = c.en; else if (c.st != null) lastEnd = c.st;
    }
    flush();
    return out.join('\n\n').trim();
  }
  // SRT/VTT → odseky s časovými značkami (bez čísel a značiek titulkov)
  function srtToText(src) {
    let s = String(src || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
    if (!/-->/.test(s)) return s.trim();      // už je to čistý text
    const cues = []; let prev = '';
    const sec = (t) => { const m = /(?:(\d+):)?(\d+):(\d+)[.,](\d+)/.exec(t); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000 : null; };
    for (const blk of s.split(/\n{2,}/)) {
      const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
      const ti = lines.findIndex((l) => /-->/.test(l));
      if (ti < 0) continue;
      const [a, b] = lines[ti].split('-->');
      const text = lines.slice(ti + 1).join(' ').replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      if (!text || text === prev) continue;
      prev = text;
      cues.push({ st: sec(a), en: sec(b || ''), text });
    }
    return cuesToText(cues);
  }
  // segmenty Whisper (verbose_json) → odseky s časovými značkami
  const segToText = (segs) => cuesToText((segs || []).map((x) => ({ st: +x.start || 0, en: +x.end || 0, text: String(x.text || '').trim() })).filter((x) => x.text));
  // uložený prepis → odseky {tc, text}; staršie prepisy bez značiek sa pre zobrazenie rozdelia po 3 vetách
  function parts(text) {
    const out = [];
    for (const p of String(text || '').split(/\n{2,}/)) {
      const t = p.trim(); if (!t) continue;
      const m = /^\[(\d+:\d{2}(?::\d{2})?)\]\s*/.exec(t);
      const body = m ? t.slice(m[0].length) : t;
      if (!m && body.length > 500) { const sn = body.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) || [body]; for (let i = 0; i < sn.length; i += 3) out.push({ tc: '', text: sn.slice(i, i + 3).join('').trim() }); }
      else out.push({ tc: m ? m[1] : '', text: body });
    }
    return out;
  }
  const stripTc = (text) => String(text || '').replace(/^\[\d+:\d{2}(?::\d{2})?\]\s*/gm, '');
  const vimeoId = (url) => { const m = /vimeo\.com\/(?:.*?\/)?(\d{6,})/i.exec(String(url || '')); return m ? m[1] : ''; };
  // multipart/form-data → { base64, type }
  function multipart(fields, fileField, fileName, bytes, mime) {
    const b = '----rdc' + Math.random().toString(16).slice(2), enc = new TextEncoder(), parts = [];
    for (const [k, v] of Object.entries(fields)) parts.push(enc.encode(`--${b}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
    parts.push(enc.encode(`--${b}\r\nContent-Disposition: form-data; name="${fileField}"; filename="${fileName}"\r\nContent-Type: ${mime}\r\n\r\n`), bytes, enc.encode(`\r\n--${b}--\r\n`));
    const len = parts.reduce((a, p) => a + p.length, 0), all = new Uint8Array(len); let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    let bin = ''; for (let i = 0; i < all.length; i += 0x8000) bin += String.fromCharCode.apply(null, all.subarray(i, i + 0x8000));
    return { base64: btoa(bin), type: 'multipart/form-data; boundary=' + b };
  }
  root.RDTr = { srtToText, segToText, parts, stripTc, tcLabel, tcSec, vimeoId, multipart };
  if (typeof module !== 'undefined') module.exports = root.RDTr;
})(typeof window !== 'undefined' ? window : globalThis);
