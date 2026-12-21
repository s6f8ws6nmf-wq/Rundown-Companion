// Prepisy videí: SRT / VTT → čistý text, Vimeo ID, multipart telo pre Whisper (Groq)
(function (root) {
  'use strict';
  // SRT/VTT → text (bez čísel, časov a značiek; riadky titulkov sa spoja do viet, odseky po pauzách)
  function srtToText(src) {
    let s = String(src || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
    if (!/-->/.test(s)) return s.trim();      // už je to čistý text
    const out = []; let cur = [], lastEnd = null, prev = '';
    const sec = (t) => { const m = /(?:(\d+):)?(\d+):(\d+)[.,](\d+)/.exec(t); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000 : null; };
    for (const blk of s.split(/\n{2,}/)) {
      const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
      const ti = lines.findIndex((l) => /-->/.test(l));
      if (ti < 0) continue;
      const [a, b] = lines[ti].split('-->');
      const text = lines.slice(ti + 1).join(' ').replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      if (!text || text === prev) continue;
      prev = text;
      const st = sec(a), en = sec(b || '');
      if (lastEnd != null && st != null && st - lastEnd > 2.5 && cur.length) { out.push(cur.join(' ')); cur = []; }
      cur.push(text); if (en != null) lastEnd = en;
    }
    if (cur.length) out.push(cur.join(' '));
    return out.join('\n\n').trim();
  }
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
  root.RDTr = { srtToText, vimeoId, multipart };
  if (typeof module !== 'undefined') module.exports = root.RDTr;
})(typeof window !== 'undefined' ? window : globalThis);
