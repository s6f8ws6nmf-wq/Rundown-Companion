// WhatsApp do konceptu: export chatu (.zip/.txt), správy z WhatsApp Web a bloky „fotka + text“.
// Rovnaký formát ako záložka Koncept v iPhone (ios/Sources/Concept.swift, WhatsApp.swift).
(function (root) {
  'use strict';
  // ---------- správy ----------
  // „[14:03, 22. 12. 2026] Meno: “ → {who, date (ms)}
  function parsePre(pre) {
    const m = /^\[([^\]]*)\]\s*(.*?):?\s*$/.exec(String(pre || ''));
    if (!m) return { who: '', date: 0 };
    const t = /(\d{1,2}):(\d{2})/.exec(m[1]), d = /(\d{1,4})[./-]\s?(\d{1,2})[./-]\s?(\d{2,4})/.exec(m[1]);
    if (!d) return { who: m[2], date: 0 };
    let a = +d[1], b = +d[2], c = +d[3], year, month, day;
    if (d[1].length === 4) { year = a; month = b; day = c; } else { day = a; month = b; year = c < 100 ? c + 2000 : c; if (month > 12 || (b <= 12 && m[1].includes('/') && /[ap]\.?\s?m/i.test(m[1]))) { day = b; month = a; } }
    let hour = t ? +t[1] : 0; const low = m[1].toLowerCase();
    if (/pm|p\.\s?m|odp/.test(low)) { if (hour < 12) hour += 12; } else if (/am|a\.\s?m/.test(low) && hour === 12) hour = 0;
    return { who: m[2], date: new Date(year, month - 1, day, hour, t ? +t[2] : 0).getTime() };
  }
  // konverzácia, v ktorej za zvolené obdobie nič nie je: rovnako dlhé obdobie sa berie po jej poslednú správu
  function startOf(list, since) {
    const newest = Math.max(0, ...(list || []).map((m) => parsePre(m.pre).date));
    return since && newest && newest < since ? newest - (Date.now() - since) : since;
  }
  // výstup zberača (web/wacollect.js) → správy od `since`
  function fromWeb(list, since) {
    // fotky na začiatku bez času berú čas od prvej správy, ktorá ho má
    let last = ((list || []).map((m) => parsePre(m.pre).date).find(Boolean)) || 0; const out = [];
    for (const m of list || []) {
      const p = parsePre(m.pre); last = p.date || last;          // fotka bez textu nemá čas – berie ho od správy pred ňou
      if (since && last && last < since) continue;
      out.push({ key: m.id, who: p.who, date: last, text: (m.quote ? '↪ ' + m.quote + '\n' : '') + (m.text || ''), imgs: m.img ? m.img.split('|') : [], miss: m.miss === '1' && !m.img, more: m.more || 0 });
    }
    return out;
  }
  const HEAD = /^\[?(\d{1,2})[./]\s?(\d{1,2})[./]\s?(\d{2,4}),?\s(\d{1,2}):(\d{2})(?::\d{2})?(?:\s?([APap])\.?[Mm]\.?)?(?:\]\s|\s[-–]\s)(.*)$/;
  const ATTACH = /<[^:<>]{2,30}:\s*([^<>]+\.[A-Za-z0-9]{2,5})>|^(\S+\.(?:jpg|jpeg|png|heic|webp|mp4|opus|m4a|pdf|docx?|xlsx?))\s\([^)]*\)$/i;
  function parseText(raw) {
    const out = []; let skip = false;
    for (let line of String(raw).replace(/\r/g, '').split('\n')) {
      line = line.replace(/[‎‏﻿]/g, '').replace(/[  ]/g, ' ');
      const m = HEAD.exec(line);
      if (m) {
        const c = m[7].indexOf(': ');
        if (c < 0) { skip = true; continue; }          // systémová správa (pridanie do skupiny, šifrovanie…)
        skip = false;
        const year = +m[3] < 100 ? +m[3] + 2000 : +m[3]; let hour = +m[4];
        if (m[6]) hour = hour % 12 + (m[6].toLowerCase() === 'p' ? 12 : 0);
        out.push({ who: m[7].slice(0, c), date: new Date(year, +m[2] - 1, +m[1], hour, +m[5]).getTime(), text: m[7].slice(c + 2) });
      } else if (!skip && out.length) out[out.length - 1].text += '\n' + line;
    }
    return out.map((m) => {
      const files = [], keep = [];
      for (const l of m.text.split('\n')) {
        const a = ATTACH.exec(l);
        if (a) { files.push(a[1] || a[2]); continue; }
        const low = l.toLowerCase();
        if (low.length < 40 && /omitted|vynechan|vynechán|neboli zahrnut|vynecháno/.test(low)) continue;
        keep.push(l);
      }
      return Object.assign(m, { text: keep.join('\n').trim(), files, key: m.who + '|' + m.text });
    }).filter((m) => m.text || m.files.length);
  }
  // ---------- zip ----------
  async function unzip(u8) {
    const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), dec = new TextDecoder();
    let end = u8.length - 22;
    while (end >= 0 && end > u8.length - 70000 && v.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0 || v.getUint32(end, true) !== 0x06054b50) return [];
    let p = v.getUint32(end + 16, true); const out = [];
    for (let i = v.getUint16(end + 10, true); i > 0 && v.getUint32(p, true) === 0x02014b50; i--) {
      const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), off = v.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + n)).split('/').pop();
      p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
      const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), raw = u8.subarray(start, start + size);
      out.push({ name, read: async () => method === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) });
    }
    return out;
  }
  // exportovaný chat (.zip s fotkami alebo .txt) → správy; `imgs` = bajty fotiek
  async function readExport(u8) {
    const dec = new TextDecoder();
    if (!(u8[0] === 0x50 && u8[1] === 0x4b)) return parseText(dec.decode(u8)).map((m) => Object.assign(m, { imgs: [] }));
    const files = await unzip(u8);
    const txt = files.find((f) => f.name.endsWith('_chat.txt')) || files.find((f) => /\.txt$/i.test(f.name));
    if (!txt) throw new Error('V súbore nie je export chatu z WhatsAppu.');
    const msgs = parseText(dec.decode(await txt.read()));
    for (const m of msgs) {
      m.imgs = [];
      for (const n of m.files) {
        const f = /\.(jpe?g|png|heic|webp)$/i.test(n) && files.find((x) => x.name === n);
        if (f) m.imgs.push({ name: n, data: await f.read() }); else m.text += (m.text ? '\n' : '') + '[príloha: ' + n + ']';      // nič sa nestratí potichu
      }
    }
    return msgs;
  }
  // ---------- bloky ----------
  const pad = (ms) => String(Math.max(0, Math.round(ms || 0))).padStart(13, '0');
  const keyOf = (id) => (/^(b\d{13}x[0-9a-z]+)\./.exec(id || '') || [])[1] || '';
  const newKey = (ms) => 'b' + pad(ms) + 'x' + Math.random().toString(36).slice(2, 8);
  // rovnaká správa dostane vždy rovnaké id (FNV-1a, rovnako ako v iPhone)
  function stableKey(ms, message) {
    let h = 14695981039346656037n;
    for (const b of new TextEncoder().encode(message)) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 1099511628211n);
    return 'b' + pad(ms) + 'xw' + h.toString(36);
  }
  const timeOf = (key) => +String(key).slice(1, 14) || 0;
  const isWhatsApp = (sec) => /whatsapp/i.test((sec && sec.title) || '');
  const blocky = (sec) => isWhatsApp(sec) || (sec.items || []).some((i) => keyOf(i.id)) || (sec.photos || []).some((p) => keyOf(p.id));
  // odrážky a fotky poľa → bloky [{key, items[], photos[]}] od najstaršieho; položkám bez bloku ho priradí (rovnako ako iPhone)
  function blocks(sec) {
    const out = [], at = (k) => out.find((b) => b.key === k) || (out.push({ key: k, items: [], photos: [] }), out[out.length - 1]);
    let last = '', legacy = '';
    for (const it of sec.items || []) {
      let k = keyOf(it.id);
      if (!k && !(it.text || '').trim()) continue;
      if (!k) k = isWhatsApp(sec) ? newKey(0) : (last || (legacy = legacy || newKey(0)));
      at(k).items.push(it); last = k;
    }
    for (const p of sec.photos || []) at(keyOf(p.id) || (legacy = legacy || newKey(0))).photos.push(p);
    return out.map((b, i) => [b, i]).sort((x, y) => timeOf(x[0].key) - timeOf(y[0].key) || x[1] - y[1]).map((x) => x[0]);
  }
  // bloky späť do poľa – id nesú príslušnosť k bloku
  function store(sec, list) {
    sec.items = []; sec.photos = [];
    for (const b of list) {
      b.items.forEach((it, i) => { it.id = b.key + '.i' + i; sec.items.push(it); });
      b.photos.forEach((p, i) => { p.id = b.key + '.m' + i; sec.photos.push(p); });
    }
  }
  const api = { parsePre, startOf, fromWeb, parseText, unzip, readExport, keyOf, newKey, stableKey, timeOf, isWhatsApp, blocky, blocks, store };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RDWA = api;
})(typeof window !== 'undefined' ? window : this);
