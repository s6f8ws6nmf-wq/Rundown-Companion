// Rundown Companion – data model, file format (.rundown), merge, checks and the text format for Claude.
// Shared by the editor (Mac app, iPhone/iPad app, browser) and by Timecode Logger (require from Node).
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RD = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const FORMAT = 'rundown-companion';
  const VERSION = 1;

  const BLOCK_TYPES = {
    scene: { name: 'Scéna', short: 'SCÉNA' },
    tmz: { name: 'Playout – čo sa hrá z playoutu', short: 'PLAYOUT' },
    split: { name: 'Delenie štábu', short: 'DELENIE ŠTÁBU' },
    merge: { name: 'Zlúčenie štábu', short: 'ZLÚČENIE ŠTÁBU' },
    band: { name: 'Pás (STOPTRIK, PREDTÝM – POTOM …)', short: 'PÁS' },
    note: { name: 'Poznámka cez celú šírku', short: 'POZNÁMKA' },
    sync: { name: 'Synchróny – otázky pre postavy', short: 'SYNCHRÓNY' },
    slate: { name: 'Klapka (z Timecode Loggera)', short: 'KLAPKA' },
  };
  const CREW_COLORS = { A: '#A5D4E3', B: '#F9C9A4', C: '#C6E2B0', D: '#E3C9F0' };
  const DEFAULT_LISTS = {
    cameras: ['CAM A', 'CAM B', 'CAM C', 'CAM D', 'PTZ', 'GO PRO', '360°', 'PRENOSÁK', 'CUPRA RIG'],
    sound: ['ZVUK A', 'ZVUK B', 'MIKROPORTY', 'IBA ZVUK'],
    locations: [],
  };

  const now = () => Date.now();
  const rid = (p) => (p || 'b') + now().toString(36) + Math.random().toString(36).slice(2, 7);
  const S = (v, n) => (typeof v === 'string' ? (n ? v.slice(0, n) : v) : '');
  const arr = (v) => (Array.isArray(v) ? v : []);
  const strs = (v) => arr(v).filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim());

  function newBlock(type, extra) {
    const b = { id: rid('b'), type: type || 'scene', title: '', text: '', notes: '', goal: '', time: '', location: '',
      cams: [], camCount: 0, sound: [], crew: '', media: [], note: '', props: '', pp: '', cliff: '', fields: [], people: [], m: now() };
    if (b.type === 'split') { b.title = 'DELENIE ŠTÁBU'; b.crews = [newCrew('A'), newCrew('B')]; }
    if (b.type === 'sync') { b.title = 'SYNCHRÓNY'; b.items = []; }
    if (b.type === 'merge') b.title = 'ZLÚČENIE ŠTÁBU';
    if (b.type === 'band') { b.title = 'STOPTRIK'; b.color = 'red'; }
    if (b.type === 'slate') { b.title = 'KLAPKA'; b.tc = ''; }
    if (b.type === 'tmz') b.tmz = { source: '', dur: '' };
    return Object.assign(b, extra || {});
  }
  function newCrew(id, x) {
    x = x || {};
    return { id: id, name: S(x.name, 80), who: S(x.who, 600), cams: strs(x.cams), sound: strs(x.sound), people: strs(x.people), notes: S(x.notes), ...(strs(x.tord).length ? { tord: strs(x.tord) } : {}) };
  }
  // season / episode code for the header: S02E05, unknown parts stay Sxx / Exx
  function epCode(p) {
    const n = (v) => { const t = String(v == null ? '' : v).trim(); return /^\d+$/.test(t) ? t.padStart(2, '0') : t; };
    const se = n(p.season), ep = n(p.episode);
    return 'S' + (se || 'xx') + 'E' + (ep || 'xx');
  }
  function newDay(label, extra) {
    return Object.assign({ id: rid('d'), label: label || 'DEŇ 1', title: '', date: '', blocks: [], m: now() }, extra || {});
  }
  function newProject(extra) {
    const t = now();
    return Object.assign({
      format: FORMAT, version: VERSION, id: rid('r'), created: new Date(t).toISOString(), m: t,
      show: 'NA NOŽE', title: 'NÁZOV', season: '', episode: '', tagline: '', watermark: 'NETLAČIŤ – POUŽÍVAŤ IBA ELEKTRONICKÚ VERZIU', footer: '', props: [],
      logo: '', qr: '', header: [
        { label: 'MIESTO', value: '' }, { label: 'VÝROBA', value: '' },
        { label: 'PREZENTÁCIA', value: '' }, { label: 'VŠETKY FOTKY', value: '' }, { label: '360° KAMERY', value: '' }],
      intro: '', place: { title: 'DOPLŇUJÚCE INFORMÁCIE', photos: [], text: '' },
      people: [], peopleNote: '',
      nextcloud: { url: '', password: '' },
      lists: JSON.parse(JSON.stringify(DEFAULT_LISTS)),
      days: [newDay('DEŇ 0')],
    }, extra || {});
  }

  // ---------- rich text (a small HTML subset, the same in every app) ----------
  const ALLOWED = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', BR: 'br', UL: 'ul', OL: 'ol', LI: 'li', P: 'div', DIV: 'div', A: 'a', SPAN: 'span', FONT: 'span', S: 's', STRIKE: 's', DEL: 's' };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const isRed = (el) => {
    const c = ((el.getAttribute && (el.getAttribute('color') || '')) + ' ' + ((el.style && el.style.color) || '') + ' ' + (el.className || '')).toLowerCase();
    return /\bred\b|#b01c1c|#c00|#f00|#ff0000|rgb\(\s*(1[5-9]\d|2\d\d)\s*,\s*([0-6]?\d)\s*,\s*([0-6]?\d)\s*\)|\br\b/.test(c);
  };
  // oranžové vyznačenie textu ku komentáru: v editore je to farba pozadia, v súbore span.hl
  const isHl = (el) => /(^|\s)hl(\s|$)/.test(el.className || '') || /rgb\(\s*255,\s*214,\s*153\s*\)|#ffd699/i.test((el.style && el.style.backgroundColor) || '');
  // DOM based (browser). Node callers keep the stored HTML as it is.
  // vložené bloky v texte scény: <div class="gfx|prestrih|clif">riadky<br></div>; v texte pre AI [GFX]…[/GFX], [PRESTRIH]…, [CLIFFHANGER]…
  const INS_LIST = { gfx: 'VÝPIS GRAFIKY', prestrih: 'VÝPIS PRESTRIHOV', clif: 'VÝPIS CLIFFHANGEROV' };
  const INS = { prestrih: 'PRESTRIH', gfx: 'GFX', clif: 'CLIFFHANGER' }, INS_CLS = Object.keys(INS), INS_OF = { GFX: 'gfx', PRESTRIH: 'prestrih', CLIFFHANGER: 'clif' };
  function cleanHtml(html) {
    if (typeof document === 'undefined') return S(html);
    const tpl = document.createElement('template');
    tpl.innerHTML = S(html);
    const walk = (node) => {
      let out = '';
      for (const n of node.childNodes) {
        if (n.nodeType === 3) { out += esc(n.nodeValue).replace(/ /g, ' '); continue; }
        if (n.nodeType !== 1) continue;
        const tag = ALLOWED[n.tagName];
        const inner = walk(n);
        if (!tag) { out += /^(SCRIPT|STYLE|META|TITLE|HEAD)$/.test(n.tagName) ? '' : inner; continue; }
        if (tag === 'br') { out += '<br>'; continue; }
        // GFX = vložený blok v texte scény; vnútri iba riadky (<br>), žiadne ďalšie bloky
        const ins = tag === 'div' && INS_CLS.find((c) => n.classList.contains(c));
        if (ins) { out += `<div class="${ins}">${inner.replace(/<div( class="(gfx|prestrih|clif)")?>/g, '<br>').replace(/<\/div>/g, '').replace(/^<br>/, '').replace(/(<br>)+$/, '') || '<br>'}</div>`; continue; }
        if (tag === 'a') { const h = n.getAttribute('href') || ''; out += /^(https?:|mailto:)/i.test(h) ? `<a href="${esc(h)}">${inner}</a>` : inner; continue; }
        if (tag === 'span' && n.classList.contains('who') && n.dataset.p && inner) { out += `<span class="who" data-p="${esc(n.dataset.p)}">${inner}</span>`; continue; }      // meno postavy v texte (names.js)
        if (tag === 'span') { const red = isRed(n) ? `<span class="r">${inner}</span>` : inner; out += isHl(n) && inner ? `<span class="hl">${red}</span>` : red; continue; }
        let wrapped = `<${tag}>${inner}</${tag}>`;
        if (n.style && /bold|[6-9]00/.test(n.style.fontWeight || '') && tag !== 'b') wrapped = `<b>${wrapped}</b>`;
        out += wrapped;
      }
      return out;
    };
    return walk(tpl.content).replace(/<div><\/div>/g, '<div><br></div>');
  }
  // HTML → plain text (Node and browser)
  const INS_RE = /<div class="(gfx|prestrih|clif)">([\s\S]*?)<\/div>/g;
  // Cliffhanger býval samostatné pole pod scénou (b.cliff) – teraz je to blok v texte; starý sa presunie na koniec textu
  function foldCliff(b) {
    if (!b.cliff) return b;
    if (htmlToText(b.cliff)) b.text = S(b.text) + `<div class="clif">${S(b.cliff).replace(/<\/(div|p|li)>/gi, '<br>').replace(/<\/?(div|p|li|ul|ol)\b[^>]*>/gi, '').replace(/^(<br>)+|(<br>)+$/g, '')}</div>`;
    b.cliff = ''; return b;
  }
  function htmlToText(html) {
    return S(html).replace(INS_RE, (x, c, t) => `\n${INS[c]}: ${t}\n`).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li)>/gi, '\n').replace(/<li>/gi, '- ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
  }
  // výpis grafiky: všetky bloky GFX po dňoch v poradí scenára [{label, title, date, items: [{n, time, title, text}]}]
  function gfxList(p, cls) {      // cls = gfx (predvolené) | prestrih | clif
    let n = 0;
    return arr(p.days).map((d) => ({ label: d.label || 'DEŇ', title: d.title || '', date: d.date || '', items: arr(d.blocks).flatMap((b) => [...S(b.text).matchAll(INS_RE)].filter((m) => m[1] === (cls || 'gfx')).map((m) => htmlToText(m[2])).filter(Boolean).map((text) => ({ n: ++n, dayId: d.id, id: b.id, time: b.time || '', title: b.title || '', text }))) })).filter((d) => d.items.length);
  }
  // HTML → light markdown for Claude: **bold**, *italic*, !!red!!, ~~strike~~, "- " bullets
  function htmlToMd(html) {
    return S(html)
      .replace(INS_RE, (x, c, t) => `\n[${INS[c]}]\n${t}\n[/${INS[c]}]\n`)
      .replace(/<b>([\s\S]*?)<\/b>/gi, '**$1**').replace(/<i>([\s\S]*?)<\/i>/gi, '*$1*').replace(/<u>([\s\S]*?)<\/u>/gi, '$1')
      .replace(/<s>([\s\S]*?)<\/s>/gi, '~~$1~~')
      .replace(/<span class="r">([\s\S]*?)<\/span>/gi, '!!$1!!').replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/gi, (m, h, t) => (htmlToText(t) === h ? h : `[${t}](${h})`))
      .replace(/<br\s*\/?>/gi, '\n').replace(/<li>/gi, '- ').replace(/<\/(div|p|li)>/gi, '\n').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
      .replace(/\*\*\s*\*\*/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function inlineMd(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2">$2</a>')
      .replace(/\*\*\*([^*]+)\*\*\*/g, '<b><i>$1</i></b>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')
      .replace(/!!([^!]+)!!/g, '<span class="r">$1</span>').replace(/~~([^~]+)~~/g, '<s>$1</s>');
  }
  function mdToHtml(md) {
    const lines = S(md).replace(/\r/g, '').split('\n');
    let out = '', inList = false, gfx = null, cls = 'gfx';
    const gfxEnd = () => { out += `<div class="${cls}">${gfx.map(inlineMd).join('<br>') || '<br>'}</div>`; gfx = null; };
    for (const ln of lines) {
      const open = !gfx && /^\s*\[(GFX|PRESTRIH|CLIFFHANGER)\]\s*(.*)$/i.exec(ln);
      if (open) { if (inList) { out += '</ul>'; inList = false; } gfx = []; cls = INS_OF[open[1].toUpperCase()]; const one = /^([\s\S]*?)\s*\[\/(?:GFX|PRESTRIH|CLIFFHANGER)\]\s*$/i.exec(open[2]); if (one) { if (one[1]) gfx.push(one[1]); gfxEnd(); } else if (open[2]) gfx.push(open[2]); continue; }
      if (gfx) { const close = /^([\s\S]*?)\s*\[\/(?:GFX|PRESTRIH|CLIFFHANGER)\]\s*$/i.exec(ln); if (close) { if (close[1].trim()) gfx.push(close[1]); gfxEnd(); } else gfx.push(ln); continue; }
      const m = /^\s*[-•*]\s+(.*)$/.exec(ln);
      if (m && !/^\s*\*\*/.test(ln)) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${inlineMd(m[1])}</li>`; continue; }
      if (inList) { out += '</ul>'; inList = false; }
      out += ln.trim() ? `<div>${inlineMd(ln)}</div>` : '<div><br></div>';
    }
    if (gfx) gfxEnd();
    if (inList) out += '</ul>';
    return out.replace(/^(<div><br><\/div>)+|(<div><br><\/div>)+$/g, '');
  }

  // mapka (bod alebo trasa): {lat, lon, zoom, addr, img (data URL), route?}
  function normMapObj(m) {
    if (!m || typeof m.img !== 'string' || !/^data:image\//.test(m.img) || m.img.length > 900000) return undefined;
    const o = { lat: Number(m.lat) || 0, lon: Number(m.lon) || 0, zoom: Math.max(3, Math.min(18, Number(m.zoom) || 16)), addr: S(m.addr, 300), img: m.img };
    if (m.route && Array.isArray(m.route.way)) { const pts = (v, n) => arr(v).filter((q) => Array.isArray(q) && isFinite(q[0]) && isFinite(q[1])).slice(0, n).map((q) => [Math.round(q[0] * 1e5) / 1e5, Math.round(q[1] * 1e5) / 1e5]); const way = pts(m.route.way, 25); if (way.length) o.route = { way, path: pts(m.route.path, 1500), road: !!m.route.road }; }
    return o;
  }
  // ---------- normalize (anything read from disk / paste / other app) ----------
  function normMedia(x) {
    if (!x || typeof x !== 'object') return null;
    const kind = x.kind === 'link' || x.kind === 'video' || x.kind === 'file' ? x.kind : 'photo';
    const o = { id: S(x.id) || rid('m'), kind, url: S(x.url, 2000), title: S(x.title, 300) };
    if (kind === 'video' && typeof x.tr === 'string' && x.tr.trim()) o.tr = S(x.tr, 400000);
    if (kind === 'video' && typeof x.dsc === 'string' && x.dsc.trim()) o.dsc = S(x.dsc, 4000);      // popis videa z Vimeo      // prepis videa (z titulkov SRT)
    if (kind === 'photo' && typeof x.thumb === 'string' && x.thumb.startsWith('data:image/')) o.thumb = x.thumb;
    if (x.w) o.w = Number(x.w) || 0; if (x.h) o.h = Number(x.h) || 0;
    if (typeof x.cap === 'string' && x.cap.trim()) o.cap = S(x.cap, 300);      // popisok fotky v prezentácii (prázdny sa nezobrazí)
    if (kind === 'photo' && x.crop && typeof x.crop === 'object') {
      const n = (v, a, b, d) => { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
      o.crop = { r: n(x.crop.r, 0, 10, 0), x: n(x.crop.x, 0, 1, 0.5), y: n(x.crop.y, 0, 1, 0.5), z: n(x.crop.z, 1, 5, 1) };
    }
    return (o.url || o.thumb) ? o : null;
  }
  // how a photo is cut: its own setting, or automatic (one photo = whole, more = the same 110:76 shape)
  const AUTO_RATIO = 110 / 76;
  function cropOf(m, count) {
    if (m && m.crop) return m.crop;
    return count === 1 ? { r: 0, x: 0.5, y: 0.5, z: 1 } : { r: AUTO_RATIO, x: 0.5, y: 0.5, z: 1 };
  }
  // the part of a w×h picture that is shown → { sx, sy, sw, sh } (the same as CSS cover + object-position + scale)
  function cropRect(w, h, c) {
    if (!c || !c.r) return { sx: 0, sy: 0, sw: w, sh: h };
    let bw = w, bh = h;
    if (w / h > c.r) bw = h * c.r; else bh = w / c.r;
    const sw = bw / (c.z || 1), sh = bh / (c.z || 1);
    return { sx: (w - sw) * c.x, sy: (h - sh) * c.y, sw, sh };
  }
  const calOf = (d) => (d.cal && typeof d.cal === 'object' && d.cal.plan && d.cal.prod ? { cal: { plan: S(d.cal.plan, 64), prod: S(d.cal.prod, 40), lbl: S(d.cal.lbl, 24), name: S(d.cal.name, 160) } } : {});      // dátum dňa je z kalendára výrob
  function normBlock(x) {
    if (!x || typeof x !== 'object') return null;
    const type = BLOCK_TYPES[x.type] ? x.type : 'scene';
    const b = newBlock(type);
    b.id = S(x.id, 64) || b.id; b.m = Number(x.m) || 0;
    for (const k of ['title', 'time', 'location', 'goal', 'crew', 'color']) if (typeof x[k] === 'string') b[k] = x[k];
    for (const k of ['text', 'notes']) b[k] = S(x[k]);
    b.cams = strs(x.cams); b.sound = strs(x.sound); b.camCount = Math.max(0, Math.min(20, Number(x.camCount) || 0));
    b.media = arr(x.media).map(normMedia).filter(Boolean);
    { const mp = x.map; b.map = mp && typeof mp.img === 'string' && /^data:image\//.test(mp.img) && mp.img.length < 900000 ? { lat: Number(mp.lat) || 0, lon: Number(mp.lon) || 0, zoom: Math.max(3, Math.min(18, Number(mp.zoom) || 16)), addr: S(mp.addr, 300), img: mp.img } : undefined; if (!b.map) delete b.map;
      else if (mp.route && Array.isArray(mp.route.way)) { const pts = (v, n) => arr(v).filter((q) => Array.isArray(q) && isFinite(q[0]) && isFinite(q[1])).slice(0, n).map((q) => [Math.round(q[0] * 1e5) / 1e5, Math.round(q[1] * 1e5) / 1e5]); const way = pts(mp.route.way, 25); if (way.length) b.map.route = { way, path: pts(mp.route.path, 1500), road: !!mp.route.road }; } }
    if (x.geo && typeof x.geo === 'object' && !b.map && isFinite(Number(x.geo.lat)) && isFinite(Number(x.geo.lon))) b.geo = { lat: Number(x.geo.lat), lon: Number(x.geo.lon), addr: S(x.geo.addr, 300) };
    if (type === 'split') b.crews = arr(x.crews).filter((c) => c && c.id).map((c) => ({ id: S(c.id, 4).toUpperCase(), who: S(c.who, 400), name: S(c.name, 60) }));
    if (type === 'split' && !b.crews.length) b.crews = [{ id: 'A', who: '' }, { id: 'B', who: '' }];
    if (type === 'tmz') b.tmz = { source: S((x.tmz || {}).source, 2000), dur: S((x.tmz || {}).dur, 20) };
    if (x.status) b.status = S(x.status, 20);
    if (x.hid) b.hid = true;      // skrytá scéna: v editore sa neukazuje, v súbore a v exporte ostáva
    if (Array.isArray(x.log)) b.log = x.log.filter((e) => e && e.tc).map((e) => ({ tc: S(e.tc, 11), label: S(e.label, 40), note: S(e.note, 4000), by: S(e.by, 40), day: S(e.day, 40) }));
    if (x.prod) b.prod = S(x.prod);
    b.note = S(x.note);
    b.props = S(x.props); b.pp = S(x.pp); b.cliff = S(x.cliff); foldCliff(b);
    if (/\b(PP|PRODUCT\s*PLACEMENT|REKVIZIT[AY]?|REKV\.)\s*[:–-]/i.test(htmlToText(b.note))) moveNoteLists(b);
    b.fields = arr(x.fields).filter((f) => f && typeof f === 'object').map((f) => ({ id: S(f.id, 40) || rid('f'), label: S(f.label, 80), text: S(f.text) }));
    b.people = strs(x.people); if (strs(x.tord).length) b.tord = strs(x.tord);
    if (type === 'split') b.crews = b.crews.map((c, i) => newCrew(c.id, arr(x.crews).filter((y) => y && y.id)[i]));
    if (type === 'sync') b.items = arr(x.items).filter((it) => it && typeof it === 'object').map((it) => ({ id: S(it.id, 40) || rid('s'), name: S(it.name, 80), sub: S(it.sub, 200), text: S(it.text), person: S(it.person, 64) }));
    if (x.fromLogger) b.fromLogger = true;
    if (type === 'band' && (x.twin || x.of)) { if (x.twin) b.twin = S(x.twin, 64); if (x.of) b.of = S(x.of, 64); }      // PREDTÁČANIE / DOTÁČANIE: hlavné okno (twin) ↔ malé okno (of)
    if (type === 'slate') { b.tc = S(x.tc, 20); if (x.src) b.src = S(x.src, 64); }
    return b;
  }
  // calSync(p, planDoc): dni prepojené s kalendárom výrob (d.cal) dostanú jeho aktuálny dátum; vráti zoznam zmien [{label, from, to}].
  // Zmazaný deň výroby dátum nemení; uzamknutý (hotový) deň tiež nie. Dátumy kalendára sú v plan.cache.e = [dátum, výroba, deň].
  function calSync(p, planDoc) {
    const E = planDoc && planDoc.plan && planDoc.plan.cache && planDoc.plan.cache.e, out = []; if (!Array.isArray(E)) return out;
    const at = new Map(E.map((e) => [e[1] + '|' + String(e[2]).slice(0, 20), e[0]])), t = Date.now();
    const run = (d) => { if (!d.cal || d.cal.plan !== planDoc.id || d.lock) return false; const v = at.get(d.cal.prod + '|' + d.cal.lbl.slice(0, 20)); if (!v || v === d.date) return false; out.push({ label: d.label || 'DEŇ', from: d.date, to: v }); d.date = v; d.m = t; return true; };
    p.days.forEach(run);
    if (p.dispo && p.dispo.days.filter((d) => !d.dayId && run(d)).length) p.dispo.m = t;
    if (out.length) p.m = t;
    return out;
  }
  // kópia bez skrytých dní a scén (export „Bez skrytých“); keepDay = deň, ktorý sa exportuje výslovne
  const visible = (p, keepDay) => Object.assign({}, p, { days: p.days.filter((d) => !d.hid || d.id === keepDay).map((d) => Object.assign({}, d, { blocks: d.blocks.filter((b) => !b.hid) })) });
  function normalize(x) {
    if (typeof x === 'string') x = JSON.parse(x);
    if (!x || typeof x !== 'object') throw new Error('Súbor nie je scenár Rundown Companion.');
    if (x.format && x.format !== FORMAT) throw new Error('Neznámy formát súboru: ' + x.format);
    const p = newProject();
    p.days = [];
    p.id = S(x.id, 64) || p.id; p.m = Number(x.m) || 0; p.created = S(x.created) || p.created;
    for (const k of ['show', 'title', 'tagline', 'watermark', 'footer', 'logo', 'qr', 'intro', 'peopleNote', 'library']) if (typeof x[k] === 'string') p[k] = x[k];
    if (typeof x.color === 'string' && /^#[0-9a-f]{6}$/i.test(x.color)) p.color = x.color;
    for (const k of ['dispoColor', 'presColor']) if (typeof x[k] === 'string' && /^#[0-9a-f]{6}$/i.test(x[k])) p[k] = x[k];      // library colours: dispozície, casting presentations
    for (const k of ['season', 'episode']) if (x[k] != null) p[k] = S(String(x[k]), 10);
    // druh dokumentu: '' = starý spoločný scenár (scenár + prezentácia + dispozície v jednom súbore), scen / pres / dispo = samostatné dokumenty
    p.kind = ['scen', 'pres', 'dispo', 'log', 'plan'].includes(x.kind) ? x.kind : '';
    p.work = !!x.work; p.workAt = p.work ? (Number(x.workAt) || 0) : 0;
    if (x.by && typeof x.by === 'object' && x.by.n) p.by = { n: S(x.by.n, 60), at: Number(x.by.at) || 0 };      // kto dokument naposledy uložil (meno z prvého spustenia)
    p.final = !!x.final;      // FINAL (ručne alebo samo: všetky dni hotové a kontrola prešla); `work` = pripnuté hore, so stavom nesúvisí
    if (x.finalOff) p.finalOff = true;      // používateľ vrátil FINAL na WORK → appka ho už sama neoznačí
    if (x.link && typeof x.link === 'object' && x.link.id) p.link = { id: S(x.link.id, 64), title: S(x.link.title, 200) };      // dispozícia → scenár, z ktorého vznikla
    // Koncept: sections of bullet points (+ photos) – ideas for the scenario and the base for AI
    if (x.concept && Array.isArray(x.concept.sections)) p.concept = { m: Number(x.concept.m) || 0, presAdded: !!x.concept.presAdded, linksAdded: !!x.concept.linksAdded, sections: x.concept.sections.filter((o) => o && typeof o === 'object').map((sec) => ({
      id: S(sec.id, 64) || rid('k'), title: S(sec.title, 120), photos: arr(sec.photos).map((m) => { const n = normMedia(m); if (n && m.who) n.who = S(m.who, 80); return n; }).filter(Boolean),
      // pole PREZENTÁCIA: kind 'pres', link = prepojenie na prezentáciu v Rundown Companion {path, show, title, own}, file = vložený súbor {name, type, size, data (base64)}
      kind: ['pres', 'links', 'wa', 'files'].includes(sec.kind) ? sec.kind : '',
      seen: sec.kind === 'wa' ? arr(sec.seen).filter((v) => typeof v === 'string').slice(-5000).map((v) => S(v, 80)) : undefined,
      files: sec.kind === 'files' ? arr(sec.files).filter((f) => f && typeof f === 'object').slice(0, 100).map((f) => ({ id: S(f.id, 64) || rid('f'), name: S(f.name, 200), type: S(f.type, 100), size: Number(f.size) || 0, url: S(f.url, 2000), text: S(f.text, 100000), data: typeof f.data === 'string' && f.data.length < 14e6 ? f.data : '' })) : undefined,
      urls: sec.kind === 'links' ? arr(sec.urls).filter((u) => u && typeof u === 'object').slice(0, 200).map((u) => ({ id: S(u.id, 64) || rid('u'), title: S(u.title, 200), url: S(u.url, 2000) })) : undefined,
      link: sec.link && typeof sec.link === 'object' ? { path: S(sec.link.path, 600), show: S(sec.link.show, 120), title: S(sec.link.title, 200), own: !!sec.link.own } : null,
      file: sec.file && typeof sec.file === 'object' && typeof sec.file.data === 'string' ? { name: S(sec.file.name, 200), type: S(sec.file.type, 100), size: Number(sec.file.size) || 0, data: sec.file.data } : null,
      items: arr(sec.items).filter((i) => i && typeof i === 'object').map((i) => ({ id: S(i.id, 64) || rid('i'), text: S(i.text, 4000), lvl: Math.max(0, Math.min(3, Number(i.lvl) || 0)), who: i.who ? S(i.who, 80) : undefined })) })) };
    // Mustra: základný vzor výroby (všeobecný scenár) – polia s odrážkami {m, title, sections[{id,title,items[{id,text,lvl}]}]}
    if (x.muster && Array.isArray(x.muster.sections)) p.muster = { m: Number(x.muster.m) || 0, title: S(x.muster.title, 200), sections: x.muster.sections.filter((o) => o && typeof o === 'object').slice(0, 200).map((sec) => ({ id: S(sec.id, 64) || rid('k'), title: S(sec.title, 200), items: arr(sec.items).filter((i) => i && typeof i === 'object').slice(0, 2000).map((i) => ({ id: S(i.id, 64) || rid('i'), text: S(i.text, 4000), lvl: Math.max(0, Math.min(3, Number(i.lvl) || 0)) })) })) };
    // Castingová prezentácia: slides 16:9 {kind 'title'|'text'|'people'|'photos', title, text (html), photos, link, people (ids, empty = all)}
    if (x.pres && Array.isArray(x.pres.slides)) p.pres = { m: Number(x.pres.m) || 0, sub: S(x.pres.sub, 200), slides: x.pres.slides.filter((o) => o && typeof o === 'object').map((sl) => ({
      id: S(sl.id, 64) || rid('s'), kind: ['title', 'text', 'people', 'photos', 'info', 'image', 'reviews', 'menu', 'videos', 'docs', 'extra', 'map'].includes(sl.kind) ? sl.kind : 'text', title: S(sl.title, 120), text: S(sl.text, 20000),
      link: S(sl.link, 1000), photos: arr(sl.photos).map(normMedia).filter(Boolean), people: strs(sl.people),
      one: sl.kind === 'menu' && sl.one ? true : undefined,
      vids: Array.isArray(sl.vids) ? sl.vids.filter((v) => v && typeof v === 'object' && /^https?:/i.test(String(v.url || ''))).slice(0, 60).map((v) => ({ id: S(v.id, 64) || rid('v'), url: S(v.url, 2000), title: S(v.title, 200), cap: S(v.cap, 300), thumb: typeof v.thumb === 'string' && v.thumb.startsWith('data:image/') && v.thumb.length < 200000 ? v.thumb : '', tr: typeof v.tr === 'string' && v.tr.trim() ? S(v.tr, 400000) : undefined })) : undefined,
      docs: Array.isArray(sl.docs) ? sl.docs.filter((v) => v && typeof v === 'object' && /^https?:/i.test(String(v.url || ''))).slice(0, 60).map((v) => ({ id: S(v.id, 64) || rid('d'), url: S(v.url, 2000), title: S(v.title, 200), cap: S(v.cap, 300), thumb: typeof v.thumb === 'string' && v.thumb.startsWith('data:image/') && v.thumb.length < 200000 ? v.thumb : '', tr: typeof v.tr === 'string' && v.tr.trim() ? S(v.tr, 400000) : undefined })) : undefined,
      gc: sl.kind === 'photos' ? ([6, 7].includes(+sl.gc) ? +sl.gc : undefined) : (Array.isArray(sl.grid) ? 3 : undefined),
      grid: Array.isArray(sl.grid) && !sl.gn ? sl.grid.filter((t) => t && typeof t === 'object').slice(0, 14).map((t) => { const side = sl.kind !== 'photos', cols = side ? 3 : ([6, 7].includes(+sl.gc) ? +sl.gc : 5), rows = side ? 4 : 2, q = (v, a, b) => Math.min(b, Math.max(a, Math.round(Number(v)) || a)); return { id: S(t.id, 64) || rid('g'), c: q(t.c, 0, cols - 1), r: q(t.r, 0, rows - 1), w: q(t.w, 1, cols), h: q(t.h, 1, rows), t: t.t === 'text' ? 'text' : 'photo', m: t.t === 'text' ? null : normMedia(t.m), text: S(t.text, 3000) }; }) : undefined,
      reviews: sl.reviews && typeof sl.reviews === 'object' ? { place: S(sl.reviews.place, 200), addr: S(sl.reviews.addr, 300), url: S(sl.reviews.url, 1000), rating: Math.max(0, Math.min(5, Number(sl.reviews.rating) || 0)), count: Math.max(0, Math.round(Number(sl.reviews.count) || 0)), at: Number(sl.reviews.at) || 0,
        cont: !!sl.reviews.cont, did: S(sl.reviews.did, 200), next: S(sl.reviews.next, 2000), sort: S(sl.reviews.sort, 20),
        items: arr(sl.reviews.items).filter((r) => r && typeof r === 'object').slice(0, 400).map((r) => ({ id: S(r.id, 64) || rid('r'), author: S(r.author, 100), rating: Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0))), text: S(r.text, 2000), when: S(r.when, 60), on: r.on !== false, src: S(r.src, 24), orig: S(r.orig, 6000), tr: S(r.tr, 40), html: typeof r.html === 'string' && r.html ? cleanHtml(S(r.html, 6000)) : '',
          date: /^\d{4}-\d\d-\d\d/.test(S(r.date)) ? S(r.date).slice(0, 10) : '', link: /^https?:\/\//i.test(S(r.link)) ? S(r.link, 1500) : '', photo: typeof r.photo === 'string' && /^data:image\//.test(r.photo) && r.photo.length < 600000 ? r.photo : '' })) } : undefined,
      nomap: sl.nomap ? true : undefined,
      mc: sl.mc && typeof sl.mc === 'object' && /^[A-Z]{3}$/.test(String(sl.mc.cc)) && isFinite(sl.mc.lat) && isFinite(sl.mc.lon) ? { cc: String(sl.mc.cc), lat: Number(sl.mc.lat), lon: Number(sl.mc.lon), f: S(sl.mc.f, 80) } : undefined,
      mp: (() => { const m = sl.mp; if (!m || typeof m.img !== 'string' || !/^data:image\//.test(m.img) || m.img.length > 900000) return undefined; const o = { lat: Number(m.lat) || 0, lon: Number(m.lon) || 0, zoom: Math.max(3, Math.min(18, Number(m.zoom) || 16)), addr: S(m.addr, 300), img: m.img }; if (m.route && Array.isArray(m.route.way)) { const pts = (v, n) => arr(v).filter((q) => Array.isArray(q) && isFinite(q[0]) && isFinite(q[1])).slice(0, n).map((q) => [Math.round(q[0] * 1e5) / 1e5, Math.round(q[1] * 1e5) / 1e5]); const way = pts(m.route.way, 25); if (way.length) o.route = { way, path: pts(m.route.path, 1500), road: !!m.route.road }; } return o; })(),
      addr: S(sl.addr, 300), zoom: Math.max(12, Math.min(18, Number(sl.zoom) || 16)), map: typeof sl.map === 'string' && /^data:image\//.test(sl.map) && sl.map.length < 900000 ? sl.map : '', map2: typeof sl.map2 === 'string' && /^data:image\//.test(sl.map2) && sl.map2.length < 400000 ? sl.map2 : '' })) };
    // Casting › Podnik: basic facts about the restaurant {m, fields[{id, label, value, note}]} (newer m wins in merge)
    if (x.venue && Array.isArray(x.venue.fields)) p.venue = { m: Number(x.venue.m) || 0, fields: x.venue.fields.filter((o) => o && typeof o === 'object').map((f) => ({ id: S(f.id, 64) || rid('v'), label: S(f.label, 120), value: S(f.value, 400), note: S(f.note, 1000) })) };
    // Casting › Menu podniku: {m, url, place, at, sections[{id, title, items[{id, name, desc, price}]}], links[{title, url}]} (newer m wins in merge)
    if (x.menu && Array.isArray(x.menu.sections)) p.menu = { m: Number(x.menu.m) || 0, url: S(x.menu.url, 1000), place: S(x.menu.place, 200), at: Number(x.menu.at) || 0,
      sections: x.menu.sections.filter((o) => o && typeof o === 'object').slice(0, 60).map((c) => ({ id: S(c.id, 64) || rid('c'), title: S(c.title, 120), items: arr(c.items).filter((i) => i && typeof i === 'object').slice(0, 200).map((i) => ({ id: S(i.id, 64) || rid('i'), name: S(i.name, 200), desc: S(i.desc, 600), price: S(i.price, 40) })) })),
      links: arr(x.menu.links).filter((l) => l && typeof l === 'object' && /^https?:\/\//i.test(S(l.url))).slice(0, 30).map((l) => ({ title: S(l.title, 200), url: S(l.url, 1500) })) };
    if (Array.isArray(x.header)) p.header = x.header.filter((r) => r && typeof r.label === 'string').map((r) => ({ label: S(r.label, 80), value: S(r.value, 2000) }));
    if (x.place) p.place = { title: (S(x.place.title, 120) || '').replace(/^KDE SME$/i, '') || 'DOPLŇUJÚCE INFORMÁCIE', text: S(x.place.text), photos: arr(x.place.photos).map(normMedia).filter(Boolean) };
    p.people = arr(x.people).filter((q) => q && typeof q === 'object').map((q) => ({ id: S(q.id) || rid('p'), name: S(q.name, 80), team: S(q.team, 64) || undefined, age: S(String(q.age == null ? '' : q.age), 10),
      role: S(q.role, 120), phone: S(q.phone, 60), email: S(q.email, 160), desc: S(q.desc), story: S(q.story, 400), hear: S(q.hear), photo: typeof q.photo === 'string' ? q.photo : '', absent: !!q.absent,
      limits: S(q.limits, 300), host: !!q.host, hideOv: !!q.hideOv, minor: !!q.minor, map: normMapObj(q.map), videos: arr(q.videos).map(normMedia).filter(Boolean).map((v) => Object.assign(v, { kind: 'video' })) }));
    if (x.dispo) p.dispo = normDispo(x.dispo);
    if (x.plan && typeof x.plan === 'object') p.plan = typeof RDPlan !== 'undefined' && RDPlan.norm ? RDPlan.norm(x.plan) : x.plan;      // harmonogram výroby (kind 'plan')
    p.props = arr(x.props).filter((r) => r && typeof r === 'object').map((r) => ({ id: S(r.id, 64) || rid('k'), name: S(r.name, 300), qty: S(String(r.qty == null ? '' : r.qty), 20),
      block: S(r.block, 64), who: S(r.who, 200), note: S(r.note, 1000), done: !!r.done, m: Number(r.m) || 0 }));
    if (x.nextcloud) p.nextcloud = { url: S(x.nextcloud.url, 500), password: S(x.nextcloud.password, 200), dir: S(x.nextcloud.dir, 500) };
    if (x.lnotes && typeof x.lnotes === 'object') { const o = {}; for (const [k, v] of Object.entries(x.lnotes).slice(0, 5000)) if (v && typeof v === 'object') o[S(k, 300)] = { t: S(v.t, 4000), m: Number(v.m) || 0 }; if (Object.keys(o).length) p.lnotes = o; }
    if (x.teams && typeof x.teams === 'object') p.teams = { on: !!x.teams.on, m: Number(x.teams.m) || 0, list: arr(x.teams.list).filter((t) => t && typeof t === 'object').slice(0, 40).map((t) => ({ id: S(t.id, 64) || rid('t'), name: S(t.name, 60), color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#1E88E5' })) };      // tímy postáv (q.team)
    if (Array.isArray(x.brands)) { const L = x.brands.filter((v) => v && S(v.name)).slice(0, 200).map((v) => ({ name: S(v.name, 60), logo: /^data:image\//.test(v.logo || '') && v.logo.length < 200000 ? v.logo : '' })); if (L.length) p.brands = L; }      // logá PP v texte
    // ďalšie zloženia tímov: teams.sets [{id, days [id dňa], map {id postavy: id tímu | ''}}]; dni mimo nich majú základné zloženie (q.team)
    if (p.teams && Array.isArray(x.teams.sets)) { const used = new Set(), L = x.teams.sets.filter((v) => v && typeof v === 'object').slice(0, 100).map((v) => ({ id: S(v.id, 64) || rid('z'), days: strs(v.days).filter((k) => !used.has(k) && used.add(k)), map: Object.fromEntries(Object.entries(v.map && typeof v.map === 'object' ? v.map : {}).slice(0, 500).filter(([q]) => q !== '__proto__').map(([q, t]) => [S(q, 64), S(t, 64)])) })); if (L.length) p.teams.sets = L; }
    p.ignored = arr(x.ignored).filter((i) => i && typeof i === 'object' && typeof i.t === 'string' && i.t.trim()).slice(0, 300).map((i) => ({ t: S(i.t, 400), b: S(i.b, 64), m: Number(i.m) || 0 }));      // nálezy kontroly, ktoré používateľ nechce vidieť
    const l = x.lists || {};
    p.lists = { cameras: l.cameras ? strs(l.cameras) : DEFAULT_LISTS.cameras.slice(), sound: l.sound ? strs(l.sound) : DEFAULT_LISTS.sound.slice(), locations: strs(l.locations) };
    p.days = arr(x.days).map((d) => d && ({ id: S(d.id, 64) || rid('d'), label: S(d.label, 60), title: S(d.title, 300), date: S(d.date, 10), m: Number(d.m) || 0,
      done: !!d.done, lock: !!d.done && !!d.lock, unassigned: !!d.unassigned,      // hotovo (tick v bočnom paneli), uzamknuté (import ho nemení), Nezaradené (sivé scény na konci)
      ...(d.hid ? { hid: true } : {}), ...calOf(d),
      blocks: arr(d.blocks).map(normBlock).filter(Boolean) })).filter(Boolean);
    if (!p.days.length) p.days.push(newDay('DEŇ 0'));
    // rekvizity are written in the scene's note now („REKVIZITY: …“) – move the old list there once
    if (p.props.length) {
      const scenes = p.days.flatMap((d) => d.blocks.filter((b) => b.type === 'scene'));
      for (const r of p.props) {
        if (!r.name) continue;
        const b = scenes.find((y) => y.id === r.block) || scenes[0]; if (!b) continue;
        if (htmlToText(b.note).toLowerCase().includes(r.name.toLowerCase())) continue;
        const t = `REKVIZITY: ${r.name}${r.qty ? ' (' + r.qty + ')' : ''}${r.who ? ' – zabezpečí ' + r.who : ''}${r.note ? ' – ' + r.note : ''}`;
        b.note = (b.note || '') + `<div>${esc(t)}</div>`;
      }
      p.props = [];
    }
    if (x.logger) p.logger = x.logger;
    // deleted days / blocks (so that merging with an older copy does not bring them back)
    // komentáre z pripomienkovania: patria k bloku, dňu alebo riadku dispozícií (`at`); zmazané ostávajú ako značka del, aby sa nevrátili
    p.comments = arr(x.comments).filter((c) => c && typeof c === 'object' && c.id && c.at).slice(-3000).map((c) => ({ id: S(c.id, 64), at: S(c.at, 80), by: S(c.by, 60), created: Number(c.created) || 0, text: S(c.text, 4000), state: c.state === 'ok' || c.state === 'no' ? c.state : '', why: S(c.why, 2000), note: c.note == null ? null : S(c.note, 2000), stBy: S(c.stBy, 60), noteBy: S(c.noteBy, 60), m: Number(c.m) || 0, del: !!c.del }));
    p.gone = {}; if (x.gone && typeof x.gone === 'object') for (const [k, v] of Object.entries(x.gone).slice(-3000)) if (Number(v)) p.gone[S(k, 64)] = Number(v);
    return p;
  }
  // ---------- dispozície (call sheet): per day departures (zraz, presun), program from the scenario, own rows, return, lodging ----------
  const NOTICE = 'ZDÔRAZNIŤ ÚČINKUJÚCIM SYSTÉM PORTOVANIA:\nKEĎ PRÍDU DO PRÁCE – PRÍDU NAJPRV NA URČENÉ MIESTO, KDE DOSTANÚ PORT. TEN MAJÚ NA SEBE AŽ DO MOMENTU, KÝM NEODÍDU. AK BUDÚ CHCIEŤ ODÍSŤ, VŠETKO SI ZBALIA A PRÍDU NA URČENÉ MIESTO, KDE ICH ODPORTUJEME! V REŠTAURÁCII SA MÔŽU POHYBOVAŤ IBA S PORTOM!!! NIKTO SA NEPÝTA, KEDY IM UŽ DÁME PORT DOLE.';
  function newDispo() { return { client: '', terms: '', placeName: '', placeAddr: '', placeNote: '', hospital: '', contacts: [{ role: 'Plac', name: '', phone: '', email: '' }, { role: 'Produkcia', name: '', phone: '', email: '' }], crew: [], cars: [], hotels: [], lists: { people: true, tech: true, pp: true, props: true }, notice: NOTICE, baseName: '', base: '', reserve: 15, days: [], m: 0 }; }
  // počasie pri dni dispozícií (web/weather.js): zapnuté, kedy načítané, pre ktorý dátum, miesta
  function normWx(w) {
    if (!w || typeof w !== 'object' || !w.on) return undefined;
    const n = (v) => (isFinite(Number(v)) ? Number(v) : 0);
    return { on: true, at: n(w.at), date: S(w.date, 10), msg: S(w.msg, 400), items: arr(w.items).filter((i) => i && typeof i === 'object').slice(0, 5).map((i) => ({ place: S(i.place, 200), kind: S(i.kind, 12), tmin: n(i.tmin), tmax: n(i.tmax), rain: n(i.rain), snow: n(i.snow), prob: n(i.prob), gust: n(i.gust),
      hours: arr(i.hours).map(n).filter((h) => h >= 0 && h < 24).slice(0, 24), rise: S(i.rise, 5), set: S(i.set, 5) })) };
  }
  function normDispo(x) {
    if (!x || typeof x !== 'object') return null;
    const T = (v) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(S(v).trim()); return m ? `${Number(m[1])}:${m[2]}` : ''; };
    const num = (v) => { v = Number(v); return isFinite(v) && v >= 0 ? v : 0; };
    const route = (r) => (r && typeof r === 'object' ? { key: S(r.key, 700), km: num(r.km), min: num(r.min), manual: !!r.manual } : null);
    const strMap = (o) => { const out = {}; if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v === 'string') out[S(k, 64)] = S(v, 500); return out; };
    const d0 = newDispo();
    return {
      client: S(x.client, 200), terms: S(x.terms, 1000), placeName: S(x.placeName, 200), placeAddr: S(x.placeAddr, 300), placeNote: S(x.placeNote, 500), hospital: S(x.hospital, 300),
      contacts: arr(x.contacts).filter((c) => c && typeof c === 'object').map((c) => ({ role: S(c.role, 60), name: S(c.name, 120), phone: S(c.phone, 60), email: S(c.email, 160) })),
      crew: arr(x.crew).filter((c) => c && typeof c === 'object').map((c) => ({ id: S(c.id, 64) || rid('c'), name: S(c.name, 120), role: S(c.role, 120), phone: S(c.phone, 60), email: S(c.email, 160),
        days: arr(c.days).filter((v) => typeof v === 'string').map((v) => S(v, 64)), note: S(c.note, 500) })),   // days = dispozície day ids on set (empty = the whole time)
      cars: arr(x.cars).filter((c) => c && typeof c === 'object').map((c) => ({ id: S(c.id, 64) || rid('a'), name: S(c.name, 120), plate: S(c.plate, 30), seats: S(String(c.seats == null ? '' : c.seats), 4), driver: S(c.driver, 64) })),
      hotels: arr(x.hotels).filter((c) => c && typeof c === 'object').map((c) => ({ id: S(c.id, 64) || rid('h'), name: S(c.name, 160), addr: S(c.addr, 300), note: S(c.note, 300) })),
      notice: typeof x.notice === 'string' ? S(x.notice, 4000) : d0.notice, online: x.online && typeof x.online === 'object' && x.online.path ? { path: S(x.online.path, 500), url: S(x.online.url, 500), at: Number(x.online.at) || 0 } : null, lists: { people: !(x.lists && x.lists.people === false), tech: !(x.lists && x.lists.tech === false), pp: !(x.lists && x.lists.pp === false), props: !(x.lists && x.lists.props === false) }, baseName: S(x.baseName, 120), base: S(x.base, 300), reserve: x.reserve == null ? 15 : Math.min(240, num(x.reserve)),
      days: arr(x.days).filter((d) => d && typeof d === 'object').map((d) => ({
        id: S(d.id, 64) || rid('x'), dayId: S(d.dayId, 64), label: S(d.label, 80), date: S(d.date, 10), ...calOf(d), start: T(d.start), end: T(d.end),
        departs: arr(d.departs).filter((g) => g && typeof g === 'object').map((g) => ({ id: S(g.id, 64) || rid('g'), time: T(g.time), who: S(g.who, 600), vehicle: S(g.vehicle, 160),
          fromName: S(g.fromName, 160), from: S(g.from, 300), toName: S(g.toName, 160), to: S(g.to, 300), arrive: T(g.arrive), route: route(g.route),
          car: S(g.car, 64), crew: arr(g.crew).filter((v) => typeof v === 'string').map((v) => S(v, 64)) })),
        ret: d.ret === true ? true : d.ret === false ? false : null, retName: S(d.retName, 160), retTo: S(d.retTo, 300), retRoute: route(d.retRoute),
        rows: arr(d.rows).filter((r) => r && typeof r === 'object').map((r) => ({ id: S(r.id, 64) || rid('r'), after: S(r.after, 64), time: T(r.time), text: S(r.text, 1500), who: S(r.who, 600), shade: !!r.shade, kind: ['meal', 'break', 'note'].includes(r.kind) ? r.kind : '' })),
        stay: strMap(d.stay), who: strMap(d.who), hide: arr(d.hide).filter((v) => typeof v === 'string').map((v) => S(v, 64)),
        lodging: arr(d.lodging).filter((l) => l && typeof l === 'object').map((l) => ({ who: S(l.who, 300), name: S(l.name, 200), addr: S(l.addr, 300) })),
        wx: normWx(d.wx), m: Number(d.m) || 0,
      })),
      imported: x.imported && typeof x.imported === 'object' ? { name: S(x.imported.name, 200), at: Number(x.imported.at) || 0,
        days: arr(x.imported.days).filter((d) => d && typeof d === 'object').map((d) => ({ id: S(d.id, 64) || rid('i'), label: S(d.label, 160), date: S(d.date, 10),
          rows: arr(d.rows).filter((r) => r && typeof r === 'object').map((r) => ({ id: S(r.id, 64) || rid('r'), time: S(r.time, 40), text: S(r.text, 1500), sub: S(r.sub, 3000), who: S(r.who, 600) })) })) } : null,
      m: Number(x.m) || 0,
    };
  }
  // výpisy for dispozície: PP and REKVIZITY written in a scene's note („PP: …“, „REKVIZITY: …“, or the label alone
  // and the items on the next lines as bullets), people from the scene's people (and crew split people)
  const LIST_RX = { pp: /^(?:PP|PRODUCT\s*PLACEMENT)\s*[:–-]\s*(.*)$/i, props: /^(?:REKVIZIT[AY]?|REKV\.)\s*[:–-]\s*(.*)$/i };
  function noteItems(b, kind) {
    const out = [];
    const own = htmlToText(kind === 'pp' ? b.pp : b.props);
    for (const ln of own.split('\n')) ln.split(/\s*[;,]\s*(?![^()]*\))/).map((x) => x.replace(/^[-•–]\s*/, '').replace(/[.]$/, '').trim()).filter(Boolean).forEach((x) => out.push(x));
    const src = [b.note, b.notes].concat((b.fields || []).map((f) => (f.label || '') + ': ' + (f.text || ''))).map(htmlToText).join('\n');
    const lines = src.split('\n').map((l) => l.trim());
    for (let i = 0; i < lines.length; i++) {
      const m = LIST_RX[kind].exec(lines[i].replace(/^[-•–]\s*/, '')); if (!m) continue;
      const add = (t) => t.split(/\s*[;,]\s*(?![^()]*\))/).map((x) => x.replace(/^[-•–]\s*/, '').replace(/[.]$/, '').trim()).filter(Boolean).forEach((x) => out.push(x));
      if (m[1].trim()) add(m[1]);
      else for (let j = i + 1; j < lines.length && /^[-•–]\s*/.test(lines[j]); j++) add(lines[j]);
    }
    return out;
  }
  // older scenarios: „PP: …“ / „REKVIZITY: …“ lines in the scene's note → own fields Rekvizity and PP
  function moveNoteLists(b) {
    const lines = htmlToText(b.note).split('\n'), keep = [], got = { pp: [], props: [] };
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim().replace(/^[-•–]\s*/, ''); let kind = null, m;
      for (const k of ['pp', 'props']) if ((m = LIST_RX[k].exec(t))) { kind = k; break; }
      if (!kind) { keep.push(lines[i]); continue; }
      if (m[1].trim()) got[kind].push(m[1].trim());
      else while (i + 1 < lines.length && /^[-•–]\s*/.test(lines[i + 1].trim())) got[kind].push(lines[++i].trim().replace(/^[-•–]\s*/, ''));
    }
    for (const k of ['pp', 'props']) if (got[k].length) b[k] = (b[k] ? b[k] : '') + got[k].map((x) => `<div>${esc(x)}</div>`).join('');
    b.note = keep.join('\n').trim() ? keep.join('\n').trim().split('\n').map((x) => `<div>${esc(x) || '<br>'}</div>`).join('') : '';
  }
  function sceneLists(p) {
    const res = { people: [], pp: [], props: [] }, idx = { people: new Map(), pp: new Map(), props: new Map() };
    const put = (kind, key, name, use) => { let it = idx[kind].get(key); if (!it) { it = { name, uses: [] }; idx[kind].set(key, it); res[kind].push(it); } it.uses.push(use); };
    for (const d of p.days) for (const b of d.blocks) {
      if (b.type !== 'scene' && b.type !== 'tmz' && !((b.type === 'band' || b.type === 'note') && sceneLike(b))) continue;
      const use = { day: d.label, dayId: d.id, date: d.date, time: b.time || '', title: (b.title || '(scéna bez názvu)').trim(), id: b.id };
      for (const kind of ['pp', 'props']) for (const t of noteItems(b, kind)) put(kind, t.toLowerCase().replace(/\s+/g, ' '), t, use);
      for (const id of b.people || []) { const q = p.people.find((x) => x.id === id); if (q) put('people', q.id, q.name || '(bez mena)', use); }
    }
    const order = new Map(p.people.map((q, i) => [q.name || '(bez mena)', i]));
    res.people.sort((a, b) => (order.get(a.name) || 0) - (order.get(b.name) || 0));
    return res;
  }
  // výpisy po dňoch: deň → postavy (scény pod sebou), technika (kamery, zvuk), PP a rekvizity + vlastné poznámky (p.lnotes)
  const lnoteOf = (p, k) => (((p.lnotes || {})[k] || {}).t || '');
  const lnoteKey = (dayId, kind, name) => (kind ? `${dayId}|${kind}|${String(name).toLowerCase()}` : dayId);
  // tím postavy podľa mena ({id, name, color}); vypnuté tímy = žiadny
  // postavy scény po tímoch, v rovnakom poradí ako v appke: [{team|null, fg, list}]; vypnuté tímy = jedna skupina
  const teamsFor = (p, x) => {      // tímy v poradí scény (x.tord), inak v poradí z Postáv; tím, ktorý v poradí scény nie je, ide na koniec
    const T = p.teams && p.teams.on ? p.teams.list : [], o = (x && x.tord) || []; if (!o.length) return T;
    const k = (t) => { const i = o.indexOf(t.id); return i < 0 ? 1000 + T.indexOf(t) : i; }; return T.slice().sort((s, t) => k(s) - k(t));
  };
  // tím postavy v danom bloku/dni – podľa zloženia, ktoré v ňom platí (teams.sets), inak základné zloženie (q.team)
  const teamSetOf = (p, dayId) => (dayId && p.teams && (p.teams.sets || []).find((v) => v.days.includes(dayId))) || null;
  const teamIdIn = (v, q) => (v && typeof v.map[q.id] === 'string' ? v.map[q.id] : q.team || '');
  const teamIdOf = (p, q, dayId) => teamIdIn(teamSetOf(p, dayId), q);
  const dayIdOf = (p, x) => {      // blok/deň, v ktorom je scéna alebo štáb
    if (!x || !p.teams || !p.teams.sets) return ''; const D = p.days || [];
    const d = D.find((k) => k.blocks.some((b) => b === x || (b.crews || []).includes(x))) || D.find((k) => k.blocks.some((b) => x.id && (b.id === x.id || (b.crews || []).some((c) => c.id === x.id)))); return d ? d.id : '';
  };
  const teamGroups = (p, x) => {
    const L = (x.people || []).map((id) => p.people.find((q) => q.id === id)).filter(Boolean), T = teamsFor(p, x), dd = dayIdOf(p, x);
    const fg = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140 ? '#ffffff' : '#111111'; };
    return [...T.map((t) => ({ team: t, fg: fg(t.color), list: L.filter((q) => teamIdOf(p, q, dd) === t.id) })), { team: null, fg: '', list: L.filter((q) => !T.some((t) => t.id === teamIdOf(p, q, dd))) }].filter((g) => g.list.length);
  };
  const teamByName = (p, name, dayId) => { if (!p.teams || !p.teams.on) return null; const q = p.people.find((x) => (x.name || '(bez mena)') === name); return (q && p.teams.list.find((t) => t.id === teamIdOf(p, q, dayId))) || null; };
  function dayLists(p) {
    const out = [];
    for (const d of p.days) {
      const r = sceneLists(Object.assign({}, p, { days: [d] })), cams = new Map(), sound = new Map();
      let most = 0;
      const tech = (x, scene) => {
        for (const [m, a] of [[cams, x.cams], [sound, x.sound]]) for (const c of a || []) m.set(c, (m.get(c) || 0) + (scene ? 1 : 0));
        if (!(x.cams || []).length) most = Math.max(most, x.camCount || 0);
      };
      for (const b of d.blocks) { if (b.status === 'cut') continue; if (b.type === 'split') (b.crews || []).forEach((c) => tech(c)); else tech(b, true); }
      const ord = (m, l) => [...m].map(([name, n]) => ({ name, n })).sort((a, b) => { const i = l.indexOf(a.name), j = l.indexOf(b.name); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); });
      const L = p.lists || {}, day = { id: d.id, label: d.label, title: d.title, date: d.date, note: lnoteOf(p, d.id), cams: ord(cams, L.cameras || []), sound: ord(sound, L.sound || []), camCount: most > cams.size ? most : 0, techNote: lnoteOf(p, lnoteKey(d.id, 'tech', '')) };
      for (const k of ['people', 'pp', 'props']) day[k] = r[k].map((it) => Object.assign(it, { note: lnoteOf(p, lnoteKey(d.id, k, it.name)) }));
      // so zapnutými tímami idú postavy po tímoch (v poradí tímov), bez tímu na koniec
      for (const it of day.people) it.team = teamByName(p, it.name, d.id);
      if (p.teams && p.teams.on) { const n = (it) => (it.team ? p.teams.list.indexOf(it.team) : 999); day.people = day.people.map((it, i) => [it, i]).sort((a, b) => n(a[0]) - n(b[0]) || a[1] - b[1]).map((x) => x[0]); }
      if (day.note || day.techNote || day.cams.length || day.sound.length || day.camCount || day.people.length || day.pp.length || day.props.length) out.push(day);
    }
    return out;
  }
  // "DEŇ 1 (1. 12.): 8:00 ÚVOD; POKOJNÉ RÁNO" – one line per day
  function usesText(uses) {
    const days = [];
    for (const u of uses) { let d = days.find((x) => x.dayId === u.dayId); if (!d) days.push(d = { dayId: u.dayId, head: u.day + (u.date ? ' (' + fmtDate(u.date).replace(/^\S+\s/, '').replace(/\s\d{4}$/, '') + ')' : ''), list: [] }); d.list.push((u.time ? u.time + ' ' : '') + u.title); }
    return days.map((d) => d.head + ': ' + d.list.join('; ')).join('\n');
  }
  // rekvizity with a readable "when" (day – scene)
  function propsList(p) {
    const where = (id) => { for (const d of p.days) { const b = d.blocks.find((x) => x.id === id); if (b) return `${d.label} – ${b.time ? b.time + ' ' : ''}${b.title || ''}`.trim(); } return ''; };
    return (p.props || []).filter((r) => r.name || r.note).map((r) => ({ name: r.name, qty: r.qty, when: r.block ? where(r.block) : 'celé nakrúcanie', who: r.who, note: r.note, done: r.done }));
  }
  const serialize = (p) => JSON.stringify(p, null, 1);

  // ---------- merge (same project edited on two devices; per block, newer wins) ----------
  function merge(mine, theirs) {
    if (!theirs || theirs.id !== mine.id) return mine;
    const theirsNewer = (theirs.m || 0) > (mine.m || 0);
    const out = JSON.parse(JSON.stringify(theirsNewer ? theirs : mine));
    const other = theirsNewer ? mine : theirs;              // (out is a copy – never compare it with ===)
    const gone = Object.assign({}, other.gone || {}, out.gone || {}); out.gone = gone;
    if (other.venue && (!out.venue || (other.venue.m || 0) > (out.venue.m || 0))) out.venue = JSON.parse(JSON.stringify(other.venue));
    if (other.menu && (!out.menu || (other.menu.m || 0) > (out.menu.m || 0))) out.menu = JSON.parse(JSON.stringify(other.menu));
    if (other.pres && (!out.pres || (other.pres.m || 0) > (out.pres.m || 0))) out.pres = JSON.parse(JSON.stringify(other.pres));   // prezentácia: newer wins
    if (other.muster && (!out.muster || (other.muster.m || 0) > (out.muster.m || 0))) out.muster = JSON.parse(JSON.stringify(other.muster));   // Mustra: newer wins
    if (other.concept && (!out.concept || (other.concept.m || 0) > (out.concept.m || 0))) out.concept = JSON.parse(JSON.stringify(other.concept));   // Koncept: newer wins
    const days = new Map(out.days.map((d) => [d.id, d]));
    const outGone = Object.assign({}, (theirsNewer ? theirs : mine).gone || {});
    // scéna presunutá do iného dňa (v novšej kópii je v dni, kde ju staršia nemá) sa do pôvodného dňa nevráti
    const movedTo = (id, day) => out.days.some((d) => d.id !== day && d.blocks.some((b) => b.id === id) && !other.days.some((x) => x.id === d.id && x.blocks.some((b) => b.id === id)));
    for (const od of other.days) {
      const d = days.get(od.id);
      if (!d) { if (!gone[od.id]) out.days.push(JSON.parse(JSON.stringify(od))); continue; }
      if ((od.m || 0) > (d.m || 0)) { for (const k of ['label', 'title', 'date', 'm']) d[k] = od[k]; for (const k of ['cal', 'hid']) if (od[k]) d[k] = JSON.parse(JSON.stringify(od[k])); else delete d[k]; }
      const blocks = new Map(d.blocks.map((b) => [b.id, b]));
      od.blocks.forEach((ob, i) => {
        const b = blocks.get(ob.id);
        if (!b && (gone[ob.id] || gone[od.id + '|' + ob.id])) return;      // „deň|id“ = zmazané iba v tomto dni (rovnaké id žije v inom dni)
        if (!b && movedTo(ob.id, od.id)) return;
        if (!b) d.blocks.splice(Math.min(i, d.blocks.length), 0, JSON.parse(JSON.stringify(ob)));
        else if ((ob.m || 0) > (b.m || 0)) { Object.assign(b, JSON.parse(JSON.stringify(ob))); if (!ob.hid) delete b.hid; }
      });
    }
    { const pm = new Map((out.props || []).map((r) => [r.id, r])); for (const r of other.props || []) { const o = pm.get(r.id); if (!o) (out.props = out.props || []).push(JSON.parse(JSON.stringify(r))); else if ((r.m || 0) > (o.m || 0)) Object.assign(o, JSON.parse(JSON.stringify(r))); } }
    // characters and lists: union (a person added on the other device must not vanish – scenes keep their ids)
    { const ids = new Set(out.people.map((q) => q.id)); other.people.forEach((q, i) => { if (!ids.has(q.id) && !gone[q.id]) { out.people.splice(Math.min(i, out.people.length), 0, JSON.parse(JSON.stringify(q))); ids.add(q.id); } }); }
    { const have = new Set((out.ignored || []).map((i) => i.t + '|' + i.b)); for (const i of other.ignored || []) if (!have.has(i.t + '|' + i.b)) (out.ignored = out.ignored || []).push(Object.assign({}, i)); }
    if (other.lists && out.lists) for (const k of ['cameras', 'sound', 'locations']) for (const v of other.lists[k] || []) if (out.lists[k] && !out.lists[k].includes(v)) out.lists[k].push(v);
    if (other.plan && (!out.plan || (other.plan.m || 0) > (out.plan.m || 0))) out.plan = JSON.parse(JSON.stringify(other.plan));
    if (other.dispo && (!out.dispo || (other.dispo.m || 0) > (out.dispo.m || 0))) out.dispo = JSON.parse(JSON.stringify(other.dispo));
    out.days = out.days.filter((d) => !gone[d.id]); for (const d of out.days) d.blocks = d.blocks.filter((b) => { const k = d.id + '|' + b.id; return !gone[b.id] && !(gone[k] && !outGone[k] && (b.m || 0) <= gone[k]); });
    mergeNotes(out, other);
    mergeComments(out, other);
    if (other.teams && (!out.teams || (other.teams.m || 0) > (out.teams.m || 0))) out.teams = JSON.parse(JSON.stringify(other.teams));
    out.m = Math.max(mine.m || 0, theirs.m || 0);
    return out;
  }
  // komentáre: zjednotenie podľa id, pri rovnakom vyhráva novší
  function mergeComments(out, other) {
    const have = new Map((out.comments || []).map((c) => [c.id, c]));
    for (const c of other.comments || []) { const o = have.get(c.id); if (!o) (out.comments = out.comments || []).push(Object.assign({}, c)); else if ((c.m || 0) > (o.m || 0)) Object.assign(o, c); }
  }
  // komentáre k bloku/dňu (`at`) a ich riadky do exportov (iba keď si ich používateľ vyžiada)
  const commentsOf = (p, at) => (p.comments || []).filter((c) => c.at === at && !c.del && (c.text || c.note || c.why)).sort((x, y) => x.created - y.created);
  const commentLines = (c) => [{ k: c.state, t: `${c.state === 'ok' ? 'VYRIEŠENÉ' : c.state === 'no' ? 'NEDÁ SA' : 'KOMENTÁR'}${c.by ? ' (' + c.by + (c.state && c.stBy && c.stBy !== c.by ? ' → ' + c.stBy : '') + ')' : ''}: ${c.text}`, color: c.state === 'ok' ? '16A34A' : c.state === 'no' ? 'DC2626' : 'B45F06' }]
    .concat(c.state === 'no' && c.why ? [{ t: 'Prečo: ' + c.why, color: 'DC2626' }] : [], c.note ? [{ t: 'Poznámka' + (c.noteBy ? ' (' + c.noteBy + ')' : '') + ': ' + c.note, color: '2563EB' }] : []);
  // poznámky vo výpisoch p.lnotes {kľúč: {t, m}}; kľúč = deň, alebo deň|druh|položka; novšia vyhráva
  function mergeNotes(out, other) {
    let ch = false;
    for (const [k, v] of Object.entries(other.lnotes || {})) { const o = (out.lnotes || {})[k]; if (!o || (v.m || 0) > (o.m || 0)) { (out.lnotes = out.lnotes || {})[k] = { t: v.t, m: v.m }; ch = true; } }
    return ch;
  }


  // ---------- prepojené dokumenty (scenár ↔ prezentácia / dispozícia) ----------
  // linkSync(src, dst): zmeny uloženého dokumentu `src` sa preniesu do prepojeného `dst` (mení iba dst, vráti true ak sa niečo zmenilo).
  // Zdieľané: názov, séria/epizóda, postavy (podľa id, novší m), pri dispozícii aj program (dni a bloky zo scenára; čas bloku späť do scenára, ak je v dispozícii novší).
  // poloha scény z mapy (bez obrázka) – dispozícia podľa nej zistí počasie
  const geoOf = (b) => { const m = b.map; if (!m || (!m.lat && !m.lon)) return b.geo; const w = m.route && m.route.way && m.route.way.length ? m.route.way[m.route.way.length - 1] : [m.lat, m.lon]; return { lat: w[0], lon: w[1], addr: m.addr || '' }; };
  function linkSync(src, dst) {
    if (!src || !dst || src.id === dst.id) return false;
    const rel = (src.link && src.link.id === dst.id) || (dst.link && dst.link.id === src.id);
    if (!rel) return false;
    if (src.kind === 'log' || dst.kind === 'log') return false;      // scenár s logmi z TC Loggera je samostatná kópia
    const kd = (x) => (x.kind === 'pres' || x.kind === 'dispo' ? x.kind : 'scen');
    if (kd(src) === kd(dst)) return false;
    const clone = (v) => JSON.parse(JSON.stringify(v));
    let ch = false;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const srcNewer = (src.m || 0) >= (dst.m || 0);
    if (srcNewer) for (const k of ['title', 'season', 'episode']) if (src[k] !== dst[k]) { dst[k] = src[k]; ch = true; }
    if (dst.link && dst.link.id === src.id && dst.link.title !== src.title && srcNewer) { dst.link.title = src.title; ch = true; }
    // tímy postáv (novšie vyhrajú)
    if (src.teams && (!dst.teams || (src.teams.m || 0) > (dst.teams.m || 0))) { dst.teams = clone(src.teams); ch = true; }
    // postavy
    if (kd(src) !== 'dispo') {
      const red = kd(dst) === 'dispo';
      const dg = dst.gone || (dst.gone = {});
      for (const [id, t] of Object.entries(src.gone || {})) { const i = dst.people.findIndex((q) => q.id === id); if (i >= 0) { dst.people.splice(i, 1); ch = true; } if (!dg[id]) { dg[id] = t; ch = true; } }
      for (const q of src.people) {
        if (dg[q.id]) continue;
        const o = dst.people.find((x) => x.id === q.id), r = red ? { id: q.id, name: q.name, role: q.role, minor: q.minor, host: q.host, m: q.m } : clone(q);
        if (!o) { dst.people.push(r); ch = true; }
        else if ((q.m || 0) > (o.m || 0)) { Object.assign(o, r); ch = true; }
      }
    }
    // program: scenár → dispozícia (dni a bloky), čas bloku z dispozície → scenár
    if (kd(src) === 'scen' && kd(dst) === 'dispo') {
      const keep = (b, old) => {
        const n = { id: b.id, type: b.type, m: b.m, time: b.time, title: b.title, location: b.location, crew: b.crew, color: b.color, props: b.props, pp: b.pp, people: b.people, cams: b.cams, sound: b.sound, camCount: b.camCount, geo: geoOf(b),
          crews: (b.crews || []).map((c) => ({ id: c.id, name: c.name, who: c.who, people: c.people, cams: c.cams, sound: c.sound })), items: (b.items || []).map((x) => ({ id: x.id, name: x.name, person: x.person })) };
        if (old && (old.m || 0) > (b.m || 0)) { n.time = old.time; n.m = old.m; }       // novší čas z dispozície ostáva (a pri jej uložení ide do scenára)
        return clone(n);
      };
      const old = new Map(); for (const d of dst.days) for (const b of d.blocks) old.set(b.id, b);
      const days = src.days.filter((d) => !d.unassigned).map((d) => Object.assign(clone(Object.assign({}, d, { blocks: [], done: false, lock: false })), { blocks: d.blocks.map((b) => keep(b, old.get(b.id))) }));
      for (const d of days) { const o = dst.days.find((x) => x.id === d.id); if (o && (o.m || 0) > (d.m || 0)) { d.date = o.date; d.m = o.m; if (o.cal) d.cal = clone(o.cal); else delete d.cal; } }      // dátum zmenený v dispozícii
      if (!same(days, dst.days)) { dst.days = days; ch = true; }
      if (src.lnotes && mergeNotes(dst, src)) ch = true;      // poznámky vo výpisoch
    } else if (kd(src) === 'dispo' && kd(dst) === 'scen') {
      const mine = new Map(); for (const d of dst.days) for (const b of d.blocks) mine.set(b.id, b);
      for (const d of src.days) for (const b of d.blocks) { const o = mine.get(b.id); if (o && (b.m || 0) > (o.m || 0) && b.time !== o.time) { o.time = b.time; o.m = b.m; ch = true; } }
      for (const d of src.days) { const o = dst.days.find((x) => x.id === d.id); if (o && (d.m || 0) > (o.m || 0) && (d.date !== o.date || !same(d.cal, o.cal))) { o.date = d.date; o.m = d.m; if (d.cal) o.cal = clone(d.cal); else delete o.cal; ch = true; } }
      if (src.lnotes && mergeNotes(dst, src)) ch = true;      // poznámky napísané vo výpisoch dispozícií sa vrátia do scenára
    }
    if (ch) dst.m = Math.max(dst.m || 0, src.m || 0);
    return ch;
  }

  // ---------- crew sections ----------
  // For every block of a day: which split it belongs to (or null) and the crews defined there.
  function crewMap(day) {
    const map = new Map();
    let split = null;
    for (const b of day.blocks) {
      if (b.type === 'split') { split = b; map.set(b.id, { split: b, inside: false }); continue; }
      if (b.type === 'merge') { map.set(b.id, { split, inside: false, closes: true }); split = null; continue; }
      map.set(b.id, { split, inside: !!split });
    }
    return map;
  }
  const crewLabel = (id) => 'ŠTÁB ' + id;
  // names of the characters ticked in a block
  // SYNCHRÓNY boxes: a box linked to a person shows the person's „Potrebujeme počuť“; an empty block = all people that have it
  const hasText = (h) => !!htmlToText(h || '').trim();
  function syncItems(p, b) {
    if (!(b.items || []).length) return p.people.filter((q) => !q.absent && hasText(q.hear)).map((q) => ({ id: q.id, name: q.name, sub: '', text: q.hear, person: q.id }));
    return b.items.map((it) => { const q = it.person && p.people.find((x) => x.id === it.person); return q ? Object.assign({}, it, { name: q.name || it.name, text: hasText(q.hear) ? q.hear : it.text }) : it; });
  }
  // header / day bar colour of the exports (default navy) and a light tint for text on it
  // avatar for people without a photo (grey silhouette)
  const AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#D9DEE6"/><circle cx="50" cy="38" r="18" fill="#A3ADBD"/><path d="M14 100c2-22 17-34 36-34s34 12 36 34z" fill="#A3ADBD"/></svg>');
  const photoOf = (q) => (q && q.photo) || AVATAR;
  const NAVY = '#3B4D6B';
  const themeColor = (p) => (p && /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : NAVY);
  // colours of PLAYOUT / PÁS / POZNÁMKA / KLAPKA (Nastavenia › Farby blokov); used by the app, PDF and Word
  const BLOCK_COLORS = { tmz: '#6B4FA0', band: '#B01C1C', note: '#6B7280', slate: '#F5C400', dot: '#0F766E', pred: '#2563EB' };
  let blockCols = Object.assign({}, BLOCK_COLORS);
  const setBlockColors = (o) => { blockCols = Object.assign({}, BLOCK_COLORS); for (const k of Object.keys(BLOCK_COLORS)) if (o && /^#[0-9a-f]{6}$/i.test(o[k] || '')) blockCols[k] = o[k].toUpperCase(); };
  const blockColor = (k) => blockCols[k] || BLOCK_COLORS[k];
  // pás colour: červený (Farby blokov › Pás), modrý, sivý, DOTÁČANIE / PREDTÁČANIE (own colours in Farby blokov)
  const BAND_KINDS = { dot: 'DOTÁČANIE', pred: 'PREDTÁČANIE' };
  const bandColor = (b) => (b.color === 'navy' ? NAVY : b.color === 'grey' ? '#4A4E57' : BAND_KINDS[b.color] ? blockColor(b.color) : blockColor('band'));
  const bandLabel = (b) => BAND_KINDS[b.color] || 'PÁS';
  // a block other than a scene that has scene things filled in (time, notes, technique, people…) is drawn like a scene

  // PREDTÁČANIE / DOTÁČANIE: hlavné okno (celá scéna, `twin` = id malého okna) a malé okno (pás, `of` = id hlavného).
  // Malé okno ukazuje, kde sa materiál použije – môže byť pred aj za hlavným oknom (o.ord = poradie druhého okna, o.me = tohto).
  function twinOf(p, b) {
    const id = b && (b.twin || b.of); if (!id) return null;
    let n = 0, me = -1, o = null;
    (p.days || []).forEach((d, di) => (d.blocks || []).forEach((x, bi) => { if (x.id === b.id) me = n; if (x.id === id) o = { d, b: x, di, bi, ord: n }; n++; }));
    if (!o) return null; o.me = me; return o;
  }
  const blockWhere = (p, o) => { const prev = o.bi > 0 ? o.d.blocks.slice(0, o.bi).reverse().find((x) => x.type === 'scene' || x.type === 'tmz') : null; return (o.d.label || 'DEŇ') + (prev ? ' · za „' + (prev.title || 'scéna') + '“' : ' · na začiatku'); };
  // text pásu: malé okno ukazuje hlavné („PREDTOČENÉ: názov ← DEŇ 1“), hlavné okno ukáže, kam je vložené
  function bandText(p, b) {
    const o = twinOf(p, b), kind = b.color === 'dot' ? 'DOTOČIŤ!' : 'PREDTOČENÉ:';
    if (b.of) return o ? `${kind} ${o.b.title || '…'}   ${o.ord > o.me ? '↓' : '↑'} ${o.d.label || ''}` : (b.title || bandLabel(b));
    if (b.twin && o) return `${b.title}   ${o.ord > o.me ? '↓' : '↑'} vložené: ${blockWhere(p, o)}`;
    return b.title;
  }
  // trasa na mape v scéne: body A, B, C… (s názvami) a dĺžky úsekov + celková dĺžka (pod mapou v appke, PDF aj Worde)
  const fmtKm = (k) => (k >= 100 ? String(Math.round(k)) : (Math.round(k * 10) / 10).toFixed(1).replace('.', ',').replace(/,0$/, '')) + ' km';
  const fmtMin = (m) => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
  function mapInfo(mp) {
    const r = mp && mp.route; if (!r || !r.way || r.way.length < 2 || !r.legs || r.legs.length !== r.way.length - 1) return null;
    const L = (i) => String.fromCharCode(65 + (i % 26)), nm = r.names || [];
    const pts = r.way.map((q, i) => ({ l: L(i), name: String(nm[i] || '').trim() }));
    const legs = r.legs.map((g, i) => ({ from: L(i), to: L(i + 1), km: g.km, min: g.min, txt: `${L(i)} → ${L(i + 1)}: ${fmtKm(g.km)}${g.min ? ' (' + fmtMin(g.min) + ')' : ''}` }));
    const km = legs.reduce((a, g) => a + g.km, 0), min = legs.reduce((a, g) => a + (g.min || 0), 0);
    // cesta späť (posledný bod → A): spočítaná po cestách; staršie mapy bez nej majú rovnaké úseky v opačnom poradí
    const rb = r.back && r.back.length === r.legs.length ? r.back : r.legs.slice().reverse(), n = r.way.length;
    const bl = rb.map((g, i) => ({ from: L(n - 1 - i), to: L(n - 2 - i), km: g.km, min: g.min, txt: `${L(n - 1 - i)} → ${L(n - 2 - i)}: ${fmtKm(g.km)}${g.min ? ' (' + fmtMin(g.min) + ')' : ''}` }));
    const sum = (a, t) => { const k = a.reduce((x, g) => x + g.km, 0), m = a.reduce((x, g) => x + (g.min || 0), 0); return { km: k, min: m, txt: `${t}: ${fmtKm(k)}${m ? ' (' + fmtMin(m) + ')' : ''}` }; };
    return { pts, legs, total: { km, min, txt: `Spolu: ${fmtKm(km)}${min ? ' (' + fmtMin(min) + ')' : ''}` }, back: { legs: bl, total: sum(bl, 'Spolu späť') }, round: sum(legs.concat(bl), 'Tam a späť'), approx: r.road === false || !!r.approx };
  }
  // trvanie scény = od jej času po čas nasledujúcej (pri delení štábu nasledujúcej toho istého štábu); '' = nedá sa určiť (chýba čas, posledná scéna)
  const durMin = (t) => { const x = /^(\d{1,2})[:.](\d\d)$/.exec(String(t || '').trim()); return x && x[1] < 24 && x[2] < 60 ? x[1] * 60 + Number(x[2]) : null; };
  function durOf(d, b) {
    if (!d || !b || !['scene', 'tmz'].includes(b.type) || b.status === 'cut') return '';
    const a = durMin(b.time), n = a == null ? null : d.blocks.slice(d.blocks.indexOf(b) + 1).find((x) => x.type !== 'slate' && x.status !== 'cut' && durMin(x.time) != null && (!b.crew || !x.crew || x.crew === b.crew));
    if (!n) return '';
    let v = durMin(n.time) - a; if (v < 0 && a >= 720) v += 1440;      // cez polnoc
    return v <= 0 || v > 960 ? '' : [v >= 60 ? Math.floor(v / 60) + ' h' : '', v % 60 ? (v % 60) + ' min' : ''].filter(Boolean).join(' ');
  }
  const sceneLike = (b) => !!(b && (b.time || b.note || b.props || b.pp || b.cliff || /class="clif"/.test(b.text || '') || (b.fields || []).some((f) => f.text) || (b.cams || []).length || b.camCount || (b.sound || []).length || (b.people || []).length || b.location || b.notes || b.goal || (b.type === 'band' && b.text && htmlToText(b.text).trim())));
  const tint = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) + (255 - parseInt(hex.slice(i, i + 2), 16)) * f).toString(16).padStart(2, '0')).join('').toUpperCase();
  const peopleNames = (p, b) => (b.people || []).map((id) => (p.people.find((q) => q.id === id) || {}).name).filter(Boolean);

  // technical summary like in the script: "CAM A+B · PTZ · ZVUK B"
  function techSummary(b) {
    const cams = b.cams || [];
    const letters = cams.filter((c) => /^CAM [A-Z]$/.test(c)).map((c) => c.slice(4));
    const others = cams.filter((c) => !/^CAM [A-Z]$/.test(c));
    const parts = [];
    if (b.camCount && !letters.length) parts.push(b.camCount + '× cam');
    if (letters.length) parts.push((b.camCount && b.camCount !== letters.length ? b.camCount + '× ' : '') + 'CAM ' + letters.join('+'));
    parts.push(...others);
    const snd = b.sound || [];
    const sl = snd.filter((s) => /^ZVUK [A-Z]$/.test(s)).map((s) => s.slice(5));
    if (sl.length) parts.push('ZVUK ' + sl.join('+'));
    parts.push(...snd.filter((s) => !/^ZVUK [A-Z]$/.test(s)));
    return parts.join(' · ');
  }

  // ---------- checks (no network) ----------
  function checks(p) {
    const out = [];
    const add = (level, msg, day, block) => out.push({ level, msg, day: day ? day.id : '', block: block ? block.id : '', where: [day && day.label, block && block.title].filter(Boolean).join(' › ') });
    for (const d of p.days) if (d.unassigned && d.blocks.length) add('warn', `Nezaradené scény: ${d.blocks.length} – sú na konci scenára (sivé); presuňte ich do dňa alebo zmažte.`, d);
    let prevDate = '';
    for (const d of p.days) {
      if (d.unassigned) continue;
      if (d.date && prevDate && d.date < prevDate) add('warn', `Dátum ${d.date} je skôr ako predchádzajúci deň (${prevDate}).`, d);
      if (d.date) prevDate = d.date;
      const map = crewMap(d);
      let open = null, prevTime = '';
      const titles = new Map();
      const usage = new Map();   // split id → { cam → Set(crew) }
      for (const b of d.blocks) {
        const info = map.get(b.id);
        if (b.type === 'split') {
          if (open) add('warn', 'Nové delenie štábu bez predchádzajúceho zlúčenia.', d, b);
          open = b; usage.set(b.id, { cams: new Map(), snd: new Map() });
          const ids = b.crews.map((c) => c.id);
          if (ids.length < 2) add('warn', 'Delenie štábu má menej ako dva štáby.', d, b);
          if (new Set(ids).size !== ids.length) add('error', 'Dva štáby s rovnakým písmenom.', d, b);
          const seen = new Map();
          for (const c of b.crews) for (const who of c.who.split(/[,;+\n]| a /).map((s) => s.trim().toLowerCase()).filter((s) => s.length > 1 && !/cam|zvuk|rig|prenos|gopro|go pro|\d/.test(s))) {
            if (seen.has(who) && seen.get(who) !== c.id) add('error', `„${who}“ je naraz v štábe ${seen.get(who)} aj ${c.id}.`, d, b);
            seen.set(who, c.id);
          }
          if (b.crews.some((c) => !c.who.trim())) add('info', 'Pri delení štábu nie je napísané, kto je v ktorom štábe.', d, b);
          continue;
        }
        if (b.type === 'merge') { if (!open) add('warn', 'Zlúčenie štábu bez delenia.', d, b); open = null; continue; }
        if (b.type === 'band' || b.type === 'note') continue;
        if (!b.title.trim()) add('info', 'Scéna nemá názov.', d, b);
        const key = b.title.trim().toUpperCase();
        if (key) { if (titles.has(key)) add('info', `Dve scény s rovnakým názvom „${b.title}“.`, d, b); titles.set(key, 1); }
        if (info && info.inside) {
          const ids = info.split.crews.map((c) => c.id);
          if (!b.crew) add('warn', 'Scéna je počas delenia štábu, ale nemá určený štáb.', d, b);
          else if (!ids.includes(b.crew)) add('error', `Štáb ${b.crew} nie je v delení štábu (${ids.join(', ')}).`, d, b);
          else {
            const u = usage.get(info.split.id);
            for (const c of b.cams) { if (/^(PTZ|360°)$/.test(c)) continue; const s = u.cams.get(c) || new Set(); if (s.has(b.crew)) continue; s.add(b.crew); u.cams.set(c, s); if (s.size === 2) add('warn', `${c} je počas delenia štábu použitá v dvoch štáboch (${[...s].join(' aj ')}).`, d, b); }
            for (const c of b.sound) { const s = u.snd.get(c) || new Set(); if (s.has(b.crew)) continue; s.add(b.crew); u.snd.set(c, s); if (s.size === 2) add('warn', `${c} je počas delenia štábu v dvoch štáboch (${[...s].join(' aj ')}).`, d, b); }
          }
        } else if (b.crew) add('warn', `Scéna má štáb ${b.crew}, ale nie je medzi delením a zlúčením štábu.`, d, b);
        if (b.type === 'scene' && !b.location && p.lists.locations.length) add('info', 'Scéna nemá lokáciu.', d, b);
        if (b.type === 'scene' && !b.cams.length && !b.camCount) add('info', 'Scéna nemá zakliknuté kamery.', d, b);
        if (b.type === 'tmz' && !(b.tmz && b.tmz.source) && !b.media.length) add('info', 'TMZ nemá zdroj (súbor / odkaz na záznam).', d, b);
        if (b.time) {
          if (!/^\d{1,2}[:.]\d\d$/.test(b.time)) add('info', `Čas „${b.time}“ nie je v tvare HH:MM.`, d, b);
          else { const t = b.time.replace('.', ':').padStart(5, '0'); if (prevTime && t < prevTime && !(info && info.inside)) add('warn', `Čas ${b.time} je skôr ako predchádzajúca scéna (${prevTime}).`, d, b); prevTime = t; }
        }
        const todo = (htmlToText(b.text + ' ' + b.notes + ' ' + b.title).match(/\b(DOPLNIŤ|OVERIŤ|DOPLNIT|OVERIT|TBD)\b|\?\?\?/g) || []);
        if (todo.length) add('info', 'Treba doplniť / overiť: ' + [...new Set(todo)].join(', '), d, b);
      }
      if (open) add('warn', 'Delenie štábu nie je do konca dňa zlúčené.', d, open);
    }
    const absent = p.people.filter((q) => q.absent && q.name).map((q) => q.name.trim());
    for (const name of absent) for (const d of p.days) for (const b of d.blocks) {
      const t = htmlToText(b.text + ' ' + b.title);
      if (new RegExp('(^|[^\\p{L}])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'u').test(t) && !/neúčink|nie je|nebude/i.test(t)) add('warn', `${name} je označený(á) ako NEÚČINKUJE, ale v scéne vystupuje.`, d, b);
    }
    return out;
  }

  // ---------- text format (for Claude, without the API) ----------
  const KEY = {
    'lokacia': 'location', 'lokácia': 'location', 'miesto': 'location', 'kamery': 'cams', 'kamera': 'cams', 'zvuk': 'sound',
    'stab': 'crew', 'štáb': 'crew', 'cas': 'time', 'čas': 'time', 'ciel': 'goal', 'cieľ': 'goal', 'pocet kamier': 'camCount', 'počet kamier': 'camCount',
    'postavy': 'people', 'zdroj': 'source', 'subor': 'source', 'súbor': 'source', 'dlzka': 'dur', 'dĺžka': 'dur', 'fotky': 'photos', 'foto': 'photos', 'odkazy': 'links', 'odkaz': 'links', 'farba': 'color', 'tc': 'tc', 'timecode': 'tc',
  };
  const TYPE_OF = { 'scena': 'scene', 'scéna': 'scene', 'tmz': 'tmz', 'delenie stabu': 'split', 'delenie štábu': 'split', 'zlucenie stabu': 'merge', 'zlúčenie štábu': 'merge', 'pas': 'band', 'pás': 'band', 'poznamka': 'note', 'poznámka': 'note', 'playout': 'tmz', 'synchrony': 'sync', 'synchróny': 'sync', 'klapka': 'slate' };
  const fold = (s) => S(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const FOLD_KEY = {}; for (const k in KEY) FOLD_KEY[fold(k)] = KEY[k];
  const FOLD_TYPE = {}; for (const k in TYPE_OF) FOLD_TYPE[fold(k)] = TYPE_OF[k];

  function toText(p, opts) {
    opts = opts || {};
    const L = [];
    L.push('=== RUNDOWN COMPANION ===');
    if (opts.stamp) L.push('EXPORT: ' + new Date(stateAt(p) || now()).toISOString());      // stav, z ktorého text vznikol – pri aktualizácii sa podľa neho nájdu konflikty
    L.push(`RELÁCIA: ${p.show}`); L.push(`NÁZOV: ${p.title}`); if (p.tagline) L.push(`PODTITUL: ${p.tagline}`);
    if (p.season) L.push(`SÉRIA: ${p.season}`); if (p.episode) L.push(`EPIZÓDA: ${p.episode}`); if (p.color) L.push(`FARBA: ${p.color}`);
    for (const r of p.header) if (r.value) L.push(`@${r.label}: ${htmlToText(r.value).replace(/\n/g, ' / ')}`);
    L.push(`KAMERY: ${p.lists.cameras.join(', ')}`); L.push(`ZVUK: ${p.lists.sound.join(', ')}`);
    if (p.lists.locations.length) L.push(`LOKÁCIE: ${p.lists.locations.join(' | ')}`);
    if (p.intro) { L.push('', 'ÚVOD:', htmlToMd(p.intro)); }
    if (p.people.length) {
      L.push('', 'POSTAVY:');
      for (const q of p.people) {
        L.push(`- ${q.name}${q.age ? ' (' + q.age + ')' : ''}${q.role ? ' – ' + q.role : ''}${q.host ? ' – MODERÁTOR' : ''}${q.minor ? ' – VEDĽAJŠIA' : ''}${q.absent ? ' – NEÚČINKUJE' : ''}${q.desc ? ': ' + htmlToText(q.desc).replace(/\n+/g, ' ') : ''}`);
        if (q.hear && htmlToText(q.hear).trim()) { L.push('  potrebujeme počuť:'); for (const l of htmlToMd(q.hear).split('\n')) if (l.trim()) L.push('    ' + l); }
      }
    }
    if (p.peopleNote) L.push('', 'ĎALŠIE POSTAVY:', htmlToMd(p.peopleNote));
    for (const d of p.days) {
      if (opts.day && opts.day !== d.id) continue;
      L.push('', `# ${d.label}${d.title ? ' – ' + d.title : ''}${d.date ? ' | ' + d.date : ''}`);
      for (const b of d.blocks) {
        L.push('', `## ${BLOCK_TYPES[b.type].short}${b.type === 'split' || b.type === 'merge' ? '' : ': ' + b.title} {${b.id}}`);
        if (b.type === 'split') {
          for (const c of b.crews) {
            L.push(`${c.id}: ${c.who}`);
            if (c.name) L.push(`${c.id} názov: ${c.name}`);
            if (c.cams.length) L.push(`${c.id} kamery: ${c.cams.join(', ')}`);
            if (c.sound.length) L.push(`${c.id} zvuk: ${c.sound.join(', ')}`);
            if (c.people.length) L.push(`${c.id} postavy: ${c.people.map((id) => (p.people.find((q) => q.id === id) || {}).name).filter(Boolean).join(', ')}`);
            if (c.notes) L.push(`${c.id} poznámka: ${htmlToText(c.notes).replace(/\n+/g, ' / ')}`);
          }
          if (b.text) L.push(htmlToMd(b.text)); continue;
        }
        if (b.type === 'sync') {
          for (const it of b.items) { L.push(`### ${it.name}${it.sub ? ' – ' + it.sub : ''}`); if (it.text) L.push(htmlToMd(it.text)); }
          continue;
        }
        if (b.type === 'merge') { if (b.text) L.push(htmlToMd(b.text)); continue; }
        if (b.type === 'band' && b.color && b.color !== 'red') L.push(`farba: ${b.color}`);
        if (b.time) L.push(`čas: ${b.time}`);
        if (b.tc) L.push(`TC: ${b.tc}`);
        if (b.crew) L.push(`štáb: ${b.crew}`);
        if (b.location) L.push(`lokácia: ${b.location}`);
        if (b.camCount) L.push(`počet kamier: ${b.camCount}`);
        if (b.cams.length) L.push(`kamery: ${b.cams.join(', ')}`);
        if (b.sound.length) L.push(`zvuk: ${b.sound.join(', ')}`);
        const pn = peopleNames(p, b); if (pn.length) L.push(`postavy: ${pn.join(', ')}`);
        if (b.tmz && b.tmz.source) L.push(`súbor: ${b.tmz.source}`);
        if (b.tmz && b.tmz.dur) L.push(`dĺžka: ${b.tmz.dur}`);
        if (b.goal) L.push(`cieľ: ${b.goal}`);
        const photos = b.media.filter((x) => x.kind === 'photo' && x.url), links = b.media.filter((x) => x.kind === 'link');
        if (photos.length) L.push(`fotky: ${photos.map((x) => x.url).join(' ')}`);
        if (links.length) L.push(`odkazy: ${links.map((x) => (x.title && x.title !== x.url ? `[${x.title}](${x.url})` : x.url)).join(' ')}`);
        if (b.text) L.push('text:', htmlToMd(b.text));
        if (b.note) L.push('poznámka:', htmlToMd(b.note));
        if (b.props) L.push('rekvizity:', htmlToMd(b.props));
        if (b.pp) L.push('pp:', htmlToMd(b.pp));
        if (b.cliff) L.push('cliffhanger:', htmlToMd(b.cliff));
        for (const f of b.fields || []) if (f.label || f.text) L.push(`pole ${f.label || 'POZNÁMKA'}:`, htmlToMd(f.text));
        if (b.notes) L.push('poznámky:', htmlToMd(b.notes));
        if (opts.logs && b.log && b.log.length) { L.push('z výroby:'); for (const e of b.log) L.push(`- ${e.tc}${e.label ? ' ' + e.label : ''}${e.note ? ' – ' + e.note : ''}`); }
      }
    }
    return L.join('\n') + '\n';
  }

  // Parse the text format. Days that appear in the text replace the blocks of the same day (matched by label);
  // blocks with a known {id} keep their photos, logs and anything the text does not mention.
  // o.fresh (patchDiff) = riadok postavy je úplný (čo v ňom nie je, je prázdne); o.split = označenia dní, ktoré má scenár viackrát (každý výskyt je samostatný deň)
  function fromText(text, base, o) {
    o = o || {}; const seen = new Set();
    const p = base ? JSON.parse(JSON.stringify(base)) : newProject();
    const lines = S(text).replace(/\r/g, '').split('\n');
    const known = new Map();
    for (const d of p.days) for (const b of d.blocks) known.set(b.id, b);
    let day = null, block = null, section = null, buf = [], head = true, pCur = null;
    const touchedDays = new Map();
    const flush = () => {
      if (!section) return;
      const md = buf.join('\n').replace(/^\n+|\n+$/g, '');
      if (section === 'intro') p.intro = mdToHtml(md);
      else if (section === 'peopleNote') p.peopleNote = mdToHtml(md);
      else if (block && (section === 'text' || section === 'notes' || section === 'note' || section === 'props' || section === 'pp' || section === 'cliff')) block[section] = mdToHtml(md);
      else if (block && section === 'field') block.fields[block.fields.length - 1].text = mdToHtml(md);
      else if (block && section === 'sync') block.items[block.items.length - 1].text = mdToHtml(md);
      buf = []; section = null;
    };
    const startDay = (label, title, date) => {
      flush(); block = null;
      const f = fold(label);
      let d = o.split && o.split.has(f) ? null : p.days.find((x) => fold(x.label) === f);
      if (!d) { d = newDay(label); p.days.push(d); }
      if (title) d.title = title; if (date) d.date = date;
      d.m = now();
      if (!touchedDays.has(d.id)) touchedDays.set(d.id, []);   // the same day again later in the text continues it
      day = d;
    };
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      let m;
      if (/^===\s*RUNDOWN/i.test(ln)) continue;
      if ((m = /^#\s+([^#].*)$/.exec(ln))) {
        head = false;
        let [lt, date] = m[1].split(/\s+\|\s+/);
        const dm = /(\d{4}-\d\d-\d\d)/.exec(date || '');
        const parts = lt.split(/\s+[–-]\s+/);
        startDay(parts[0].trim(), parts.slice(1).join(' – ').trim(), dm ? dm[1] : '');
        continue;
      }
      if ((m = /^##\s+(.*)$/.exec(ln))) {
        head = false; flush();
        if (!day) startDay('DEŇ 1', '', '');
        let rest = m[1].trim(), id = '';
        const im = /\s*\{([\w-]+)\}\s*$/.exec(rest); if (im) { id = im[1]; rest = rest.slice(0, im.index).trim(); }
        let type = 'scene', title = rest;
        const tm = /^([^:]+?)\s*:\s*(.*)$/.exec(rest);
        if (tm && FOLD_TYPE[fold(tm[1])]) { type = FOLD_TYPE[fold(tm[1])]; title = tm[2]; }
        else if (FOLD_TYPE[fold(rest)]) { type = FOLD_TYPE[fold(rest)]; title = ''; }
        const old = id && known.get(id);
        block = old && old.type === type ? old : newBlock(type, id && !known.has(id) ? { id } : {});
        if (title || !old) block.title = title || block.title;
        if (type === 'split' && old) block.crews = [];
        if (type === 'sync') block.items = [];
        block.fields = [];
        if (type === 'split' && !old) block.crews = [];
        block.m = now();
        touchedDays.get(day.id).push(block);
        section = null;
        continue;
      }
      if (head) {
        if ((m = /^FARBA\s*:\s*(#[0-9a-f]{6})\s*$/i.exec(ln))) { p.color = m[1].toUpperCase(); continue; }
        if ((m = /^(RELÁCIA|RELACIA|NÁZOV|NAZOV|PODTITUL|SÉRIA|SERIA|SEZÓNA|SEZONA|EPIZÓDA|EPIZODA)\s*:\s*(.*)$/i.exec(ln))) { const k = fold(m[1]); const v = m[2].trim(); if (k === 'relacia') p.show = v; else if (k === 'nazov') p.title = v; else if (k === 'seria' || k === 'sezona') p.season = v; else if (k === 'epizoda') p.episode = v; else p.tagline = v; continue; }
        if ((m = /^@([^:]+):\s*(.*)$/.exec(ln))) { flush(); const lab = m[1].trim(); const r = p.header.find((x) => fold(x.label) === fold(lab)); if (r) r.value = m[2].trim(); else p.header.push({ label: lab, value: m[2].trim() }); continue; }
        if ((m = /^(KAMERY|ZVUK|LOKÁCIE|LOKACIE)\s*:\s*(.*)$/i.exec(ln)) && !section) { const v = m[2].split(m[1].toUpperCase().startsWith('LOK') ? '|' : ',').map((s) => s.trim()).filter(Boolean); const k = fold(m[1]); if (k === 'kamery') p.lists.cameras = v; else if (k === 'zvuk') p.lists.sound = v; else p.lists.locations = v; continue; }
        if (/^(ÚVOD|UVOD)\s*:\s*$/i.test(ln)) { flush(); section = 'intro'; continue; }
        if (/^(ĎALŠIE POSTAVY|DALSIE POSTAVY)\s*:\s*$/i.test(ln)) { flush(); section = 'peopleNote'; continue; }
        if (/^POSTAVY\s*:\s*$/i.test(ln)) { flush(); section = 'people'; continue; }
        if (section === 'people') {
          if (/^\s+potrebujeme po[čc]u[ťt]\s*:/i.test(ln) && pCur) { pCur._hear = []; const r = ln.replace(/^\s+potrebujeme po[čc]u[ťt]\s*:\s*/i, ''); if (r) pCur._hear.push(r); continue; }
          if (/^\s{2,}\S/.test(ln) && pCur && pCur._hear) { pCur._hear.push(ln.trim()); pCur.hear = mdToHtml(pCur._hear.join('\n')); continue; }
          const pm = /^\s*-\s*([^(–:-]+?)\s*(?:\((\d+\??)\))?\s*(?:[–-]\s*([^:]*?))?\s*(?::\s*(.*))?$/.exec(ln);
          if (pm) {
            const name = pm[1].trim(); let q = p.people.find((x) => fold(x.name) === fold(name));
            if (!q) { q = { id: rid('p'), name, age: '', role: '', desc: '', story: '', hear: '', photo: '', absent: false }; p.people.push(q); }
            if (pCur) delete pCur._hear; pCur = q; seen.add(fold(name));
            if (o.fresh) Object.assign(q, { age: '', role: '', desc: '', hear: '', absent: false, host: false, minor: false });
            if (pm[2]) q.age = pm[2]; let role = (pm[3] || '').trim();
            if (/NEÚČINKUJE/i.test(role) || /NEÚČINKUJE/i.test(ln)) { q.absent = true; role = role.replace(/[–-]?\s*NEÚČINKUJE/i, '').trim(); }
            if (/VEDĽAJŠ|VEDLAJS/i.test(role)) { q.minor = true; role = role.replace(/[–-]?\s*VEDĽAJŠ\S*|[–-]?\s*VEDLAJS\S*/i, '').trim(); }
            if (/MODERÁTOR/i.test(role)) { q.host = true; role = role.replace(/[–-]?\s*MODERÁTOR/i, '').trim(); }
            if (role) q.role = role; if (pm[4]) q.desc = esc(pm[4].trim());
          }
          continue;
        }
        if (section) { buf.push(ln); continue; }
        continue;
      }
      if (!block) continue;
      if (block.type === 'split' && (m = /^\s*([A-D])\s*:\s*(.*)$/.exec(ln)) && !section) { block.crews.push(newCrew(m[1], { who: m[2].trim() })); continue; }
      if (block.type === 'split' && (m = /^\s*([A-D])\s+(n[áa]zov|kamery|zvuk|postavy|pozn[áa]mka)\s*:\s*(.*)$/i.exec(ln)) && !section) {
        let c = block.crews.find((x) => x.id === m[1]); if (!c) { c = newCrew(m[1]); block.crews.push(c); }
        const k = fold(m[2]), v = m[3].trim();
        if (k === 'nazov') c.name = v; else if (k === 'kamery' || k === 'zvuk') c[k === 'kamery' ? 'cams' : 'sound'] = v.split(/\s*[,+]\s*/).map((x) => x.toUpperCase()).filter(Boolean);
        else if (k === 'postavy') c.people = v.split(/\s*,\s*/).map((n) => (p.people.find((q) => fold(q.name) === fold(n)) || {}).id).filter(Boolean);
        else c.notes = esc(v);
        continue;
      }
      if (block.type === 'sync' && (m = /^###\s+(.*)$/.exec(ln))) {
        flush(); const [nm, ...sub] = m[1].split(/\s+[–-]\s+/);
        const q = p.people.find((x) => fold(x.name) === fold(nm.trim()));
        block.items.push({ id: rid('s'), name: nm.trim(), sub: sub.join(' – ').trim(), text: '', person: q ? q.id : '' });
        section = 'sync'; continue;
      }
      if (block.type === 'sync' && section === 'sync') { buf.push(ln); continue; }
      if ((m = /^pole\s+(.+?)\s*:\s*$/i.exec(ln))) { flush(); block.fields.push({ id: rid('f'), label: m[1].trim(), text: '' }); section = 'field'; continue; }
      if ((m = /^(text|poznámky|poznamky|poznámka|poznamka|rekvizity|pp|cliffhanger|z výroby|z vyroby)\s*:\s*(.*)$/i.exec(ln))) {
        flush(); const k = fold(m[1]);
        section = k === 'text' ? 'text' : k === 'poznamky' ? 'notes' : k === 'poznamka' ? 'note' : k === 'rekvizity' ? 'props' : k === 'pp' ? 'pp' : k === 'cliffhanger' ? 'cliff' : 'log';
        if (m[2].trim() && section !== 'log') buf.push(m[2]);
        continue;
      }
      if (section === 'log') continue;      // logs come from Timecode Logger only
      if (!section && (m = /^([\p{L} ]{2,14})\s*:\s*(.*)$/u.exec(ln)) && FOLD_KEY[fold(m[1].trim())]) {
        const k = FOLD_KEY[fold(m[1].trim())], v = m[2].trim();
        if (k === 'cams' || k === 'sound') block[k] = v.split(/\s*[,+]\s*/).map((s) => s.trim().toUpperCase()).filter(Boolean);
        else if (k === 'camCount') block.camCount = parseInt(v, 10) || 0;
        else if (k === 'people') block.people = v.split(/\s*,\s*/).map((n) => (p.people.find((q) => fold(q.name) === fold(n)) || {}).id).filter(Boolean);
        else if (k === 'crew') block.crew = v.replace(/^(ŠTÁB|STAB)\s*/i, '').trim().toUpperCase().slice(0, 1);
        else if (k === 'source' || k === 'dur') { block.tmz = block.tmz || { source: '', dur: '' }; block.tmz[k] = v; }
        else if (k === 'photos' || k === 'links') {
          const urls = [...v.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)|(https?:\/\/\S+)/g)].map((x) => ({ title: x[1] || '', url: x[2] || x[3] }));
          for (const u of urls) if (!block.media.some((x) => x.url === u.url)) block.media.push({ id: rid('m'), kind: k === 'photos' ? 'photo' : 'link', url: u.url, title: u.title });
        } else block[k] = v;
        if (k === 'location' && v && !p.lists.locations.includes(v)) p.lists.locations.push(v);
        continue;
      }
      if (!section) { section = block.type === 'split' || block.type === 'merge' || block.type === 'note' ? 'text' : 'text'; }
      buf.push(ln);
    }
    flush();
    for (const [dayId, blocks] of touchedDays) { const d = p.days.find((x) => x.id === dayId); d.blocks = blocks; }
    p.m = now();
    for (const q of p.people) delete q._hear;
    for (const d of p.days) d.blocks.forEach(foldCliff);
    return { project: p, seen, days: touchedDays.size, blocks: [...touchedDays.values()].reduce((a, b) => a + b.length, 0) };
  }

  // ---------- aktualizácia existujúceho scenára (iba zmenené scény) ----------
  // patchDiff(base, vstup, {partial}) → zoznam zmien; vstup = textový formát alebo .rundown (text JSON / objekt). `base` sa nemení.
  // Porovnáva sa po dňoch a blokoch (kľúč = id bloku V RÁMCI DŇA) a po poliach. Text sa porovnáva s textom, ktorý by appka vypísala z pôvodného
  // scenára – rozdiely, ktoré vznikajú iba prevodom na text a späť, sa preto za zmenu nepovažujú.
  // patchApply(base, diff, vybrané kľúče) zapíše do `base` IBA vybrané zmeny: zmenené bloky = pôvodný objekt + zmenené polia + nové m; ostatné ostanú, ako sú.
  const PATCH_L = { type: 'Druh bloku', title: 'Názov', time: 'Čas', tc: 'TC', crew: 'Štáb', location: 'Lokácia', camCount: 'Počet kamier', cams: 'Kamery', sound: 'Zvuk', people: 'Postavy', goal: 'Cieľ', color: 'Farba',
    text: 'Text', note: 'Poznámka', props: 'Rekvizity', pp: 'PP', cliff: 'Cliffhanger', notes: 'Produkčné poznámky', fields: 'Vlastné polia', tmz: 'Video', crews: 'Štáby', items: 'Synchróny', media: 'Fotky a odkazy', map: 'Mapa' };
  const PATCH_HTML = ['text', 'note', 'props', 'pp', 'cliff', 'notes'];
  const PATCH_P = { name: 'Meno', age: 'Vek', role: 'Rola', desc: 'Popis', hear: 'Potrebujeme počuť', story: 'Príbeh', phone: 'Telefón', email: 'E-mail', limits: 'Obmedzenia', absent: 'Neúčinkuje', host: 'Moderátor', minor: 'Vedľajšia postava' };
  const PATCH_H = { show: 'Relácia', title: 'Názov', tagline: 'Podtitul', season: 'Séria', episode: 'Epizóda', color: 'Farba', intro: 'Úvod', peopleNote: 'Ďalšie postavy' };
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  // čas, ku ktorému platí obsah scenára (posledná úprava čohokoľvek) – zapisuje sa do exportu ako „EXPORT: …“
  const stateAt = (p) => (p.days || []).reduce((a, d) => (d.blocks || []).reduce((x, b) => Math.max(x, Number(b.m) || 0), Math.max(a, Number(d.m) || 0)), Number(p.m) || 0);
  // porovnateľná (textová) podoba hodnoty poľa
  function patchVal(k, v, names) {
    const nm = (ids) => (ids || []).map((id) => names(id)).filter(Boolean).join(', ');
    if (v == null) return '';
    if (PATCH_HTML.includes(k) || k === 'desc' || k === 'hear' || k === 'intro' || k === 'peopleNote') return htmlToMd(v).replace(/[ \t]+$/gm, '').trim();
    if (k === 'people') return nm(v);
    if (k === 'type') return (BLOCK_TYPES[v] || {}).short || String(v);
    if (k === 'fields') return arr(v).filter((f) => f.label || f.text).map((f) => `${f.label || 'POZNÁMKA'}: ${htmlToMd(f.text)}`).join('\n');
    if (k === 'items') return arr(v).map((i) => `${i.name}${i.sub ? ' – ' + i.sub : ''}: ${htmlToMd(i.text)}`).join('\n');
    if (k === 'tmz') return [v.source, v.dur].filter(Boolean).join(' · ');
    if (k === 'crews') return arr(v).map((c) => [`${c.id}: ${c.who || ''}`, c.name, arr(c.cams).join(', '), arr(c.sound).join(', '), nm(c.people), htmlToText(c.notes || '')].filter(Boolean).join(' · ')).join('\n');
    if (k === 'map') return v.addr || (v.lat ? v.lat + ', ' + v.lon : '');
    if (Array.isArray(v)) return v.join(', ');
    if (typeof v === 'boolean') return v ? 'áno' : '';
    return v === 0 ? '' : String(v).trim();
  }
  // nový text poľa: riadky, ktoré sa nezmenili, si nechajú pôvodné formátovanie (podčiarknutie, vyznačenie…), ktoré text nevie vyjadriť
  function keepFmt(oldHtml, newHtml) {
    const map = new Map(), re = /<div(?: class="(?:gfx|prestrih|clif)")?>[\s\S]*?<\/div>|<li>[\s\S]*?<\/li>/g;
    const norm = (s) => (s.startsWith('<li>') ? mdToHtml('- ' + htmlToMd(s.slice(4, -5))).replace(/^<ul>|<\/ul>$/g, '') : mdToHtml(htmlToMd(s)));
    for (const s of S(oldHtml).match(re) || []) { const n = norm(s); if (n && n !== s) map.set(n, s); }
    return map.size ? S(newHtml).replace(re, (s) => map.get(s) || s) : newHtml;
  }
  function patchDiff(base, input, opts) {
    opts = opts || {};
    const isText = typeof input === 'string' && !input.trim().startsWith('{');
    const raw = isText ? null : typeof input === 'string' ? JSON.parse(input) : input;
    if (raw && (!Array.isArray(raw.days) || (raw.format && raw.format !== FORMAT))) throw new Error('Súbor nie je scenár Rundown Companion.');
    const changes = [], info = { text: isText, from: 0, partial: !!opts.partial, missingDays: [], sameId: true };
    let n = 0; const add = (c) => { c.key = 'c' + n++; c.on = !c.conflict && !c.locked && c.on !== false; changes.push(c); return c; };
    const bPeople = arr(base.people), bDays = arr(base.days), gone = base.gone || {};
    let old, inc, seen = null, oldBlocks;      // old = pôvodný scenár v rovnakej podobe, v akej je vstup
    if (isText) {
      const src = opts.partial ? input.replace(/^##\s*PO\b[^{\n]*(\{[\w-]+\})\s*$/gim, '## POZNÁMKA: @@PO $1').replace(/^##\s*ZMAZA[ŤT](?=[\s:{])[^{\n]*(\{[\w-]+\})\s*$/gim, '## POZNÁMKA: @@DEL $1') : input;
      const em = /^EXPORT:\s*(\S+)\s*$/m.exec(input); if (em) info.from = Date.parse(em[1]) || 0; if (opts.from) info.from = opts.from;
      const light = Object.assign({}, clone(Object.assign({}, base, { people: [], days: [], pres: undefined, venue: undefined, menu: undefined, comments: undefined, logger: undefined, concept: undefined, dispo: undefined, plan: undefined, place: undefined, logo: '', qr: '' })),
        { people: bPeople.map((q) => ({ id: q.id, name: S(q.name), age: S(q.age), role: S(q.role), desc: S(q.desc), hear: S(q.hear), absent: !!q.absent, host: !!q.host, minor: !!q.minor })), intro: S(base.intro), peopleNote: S(base.peopleNote) });
      light.lists = Object.assign({ cameras: [], sound: [], locations: [] }, light.lists); light.header = arr(light.header);
      const nb = normalize(Object.assign({}, base, { days: bDays, pres: undefined, dispo: undefined, comments: undefined, concept: undefined, plan: undefined, logger: undefined, props: [] }));
      const labels = new Map(); for (const d of bDays) { const f = fold(d.label); labels.set(f, (labels.get(f) || 0) + 1); }
      const o = { fresh: true, split: new Set([...labels].filter((x) => x[1] > 1).map((x) => x[0])) };
      old = fromText(toText(Object.assign({}, nb, { days: [] })), light, o).project;
      oldBlocks = bDays.map((d, i) => { const r = fromText(toText(Object.assign({}, nb, { days: [nb.days[i]] })), Object.assign({}, old, { days: [] }), o).project.days[0]; return { title: r ? r.title : '', date: r ? r.date : '', blocks: r ? r.blocks : [] }; });
      const r = fromText(src, Object.assign({}, old, { days: [] }), o); inc = r.project; seen = r.seen;
    } else {
      info.sameId = !raw.id || raw.id === base.id;
      info.from = raw.patch && Number(raw.patch.from) || 0;
      inc = Object.assign({}, raw, { people: arr(raw.people).filter((q) => q && typeof q === 'object'), days: raw.days.filter(Boolean).map((d) => ({ id: d.id, label: S(d.label), title: S(d.title), date: S(d.date), raw: arr(d.blocks).filter((b) => b && typeof b === 'object') })) });
      for (const d of inc.days) d.blocks = d.raw.map(normBlock);
      old = base;
      oldBlocks = bDays.map((d) => ({ title: S(d.title), date: S(d.date), blocks: arr(d.blocks).map(normBlock) }));
    }
    const from = info.from;
    const oldNames = (id) => (arr(old.people).find((q) => q.id === id) || {}).name || '', idOf = new Map();
    const newNames = (id) => (arr(inc.people).find((q) => q.id === id) || {}).name || '';
    // ----- postavy -----
    const usedP = new Set();
    for (const q of arr(inc.people)) {
      if (isText && !seen.has(fold(q.name).trim())) continue;      // v texte nie je
      const o = arr(old.people).find((x) => x.id === q.id && !usedP.has(x.id)) || arr(old.people).find((x) => !usedP.has(x.id) && x.name && fold(x.name).trim() === fold(q.name).trim());
      if (!o) {
        if (!S(q.name).trim()) continue;
        const id = bPeople.some((x) => x.id === q.id) || gone[q.id] || !q.id ? rid('p') : q.id; idOf.set(q.id, id);
        add({ kind: 'person-add', title: q.name, id, person: Object.assign(clone(q), { id }), details: ['age', 'role', 'desc'].filter((k) => q[k]).map((k) => ({ k, label: PATCH_P[k], old: '', new: patchVal(k, q[k], newNames) })) }); continue;
      }
      usedP.add(o.id); idOf.set(q.id, o.id);
      const set = {}, det = [];
      for (const k of Object.keys(PATCH_P)) {
        if (!isText && !(k in q)) continue;
        if (isText && ['story', 'phone', 'email', 'limits'].includes(k)) continue;
        const a = patchVal(k, o[k], oldNames), b = patchVal(k, q[k], newNames); if (a === b) continue;
        set[k] = k === 'desc' || k === 'hear' ? keepFmt(o[k], q[k]) : q[k]; det.push({ k, label: PATCH_P[k], old: a, new: b });
      }
      if (!isText) {      // fotky a videá sa iba dopĺňajú, nikdy neuberajú
        const src = bPeople.find((x) => x.id === o.id) || {};
        if (q.photo && !src.photo) { set.photo = q.photo; det.push({ k: 'photo', label: 'Fotka', old: '', new: 'nová fotka' }); }
        const more = arr(q.videos).filter((v) => v && v.url && !arr(src.videos).some((x) => x.url === v.url));
        if (more.length) { set.videos = more; det.push({ k: 'videos', label: 'Videá', old: '', new: more.map((v) => v.title || v.url).join(', ') }); }
      }
      if (det.length) add({ kind: 'person-chg', title: o.name, id: o.id, set, details: det, conflict: !!(from && Number((bPeople.find((x) => x.id === o.id) || {}).m) > from) });
    }
    if (!opts.partial && (isText ? seen.size : inc.people.length)) for (const q of arr(old.people)) if (!usedP.has(q.id) && !(isText && seen.has(fold(q.name).trim()))) add({ kind: 'person-del', title: q.name, id: q.id, on: false, details: [] });
    const mapIds = (l) => arr(l).map((id) => idOf.get(id) || id);
    // ----- hlavička -----
    for (const k of Object.keys(PATCH_H)) {
      if (!isText && typeof inc[k] !== 'string' && typeof inc[k] !== 'number') continue;
      const a = patchVal(k, old[k], oldNames), b = patchVal(k, inc[k], newNames); if (a === b || (k === 'color' && fold(a) === fold(b))) continue;
      add({ kind: 'head', field: k, title: PATCH_H[k], value: k === 'intro' || k === 'peopleNote' ? keepFmt(base[k], inc[k]) : String(inc[k]), details: [{ k, label: PATCH_H[k], old: a, new: b }] });
    }
    for (const r of arr(inc.header)) {
      if (!r || !r.label) continue; const o = arr(old.header).find((x) => fold(x.label) === fold(r.label)), a = htmlToText(o ? o.value : ''), b = htmlToText(r.value);
      if (a !== b) { const br = arr(base.header).find((x) => fold(x.label) === fold(r.label)); add({ kind: 'head-row', title: r.label, label: br ? br.label : r.label, value: isText && br && /\n|<br|<\/div>/.test(S(br.value)) ? S(r.value).replace(/ \/ /g, '\n') : S(r.value), details: [{ label: r.label, old: a, new: b }] }); }
    }
    const usedLoc = new Set(inc.days.flatMap((d) => d.blocks.map((b) => b.location)).filter(Boolean));
    if (inc.lists) for (const [k, label] of [['cameras', 'Kamery'], ['sound', 'Zvuk'], ['locations', 'Lokácie']]) {
      if (!Array.isArray(inc.lists[k])) continue; const a = arr((old.lists || {})[k]), b = inc.lists[k].map((x) => S(x).trim()).filter(Boolean);
      const plus = b.filter((x) => !a.includes(x) && !(k === 'locations' && usedLoc.has(x))), minus = k === 'locations' ? a.filter((x) => !b.includes(x) && !bDays.some((d) => arr(d.blocks).some((y) => y.location === x))) : a.filter((x) => !b.includes(x));
      if (plus.length || minus.length) add({ kind: 'list', field: k, title: 'Zoznam: ' + label, plus, minus, on: !minus.length, details: [{ label, old: minus.join(', '), new: plus.join(', ') }] });
    }
    // ----- dni: podľa id (.rundown), podľa názvu, inak podľa väčšiny rovnakých scén -----
    const dayOf = new Array(inc.days.length).fill(-1), taken = new Set(), take = (i, j) => { dayOf[i] = j; taken.add(j); };
    if (!isText) inc.days.forEach((d, i) => { const j = bDays.findIndex((x, y) => !taken.has(y) && x.id === d.id); if (j >= 0) take(i, j); });
    inc.days.forEach((d, i) => { if (dayOf[i] >= 0) return; const j = bDays.findIndex((x, y) => !taken.has(y) && fold(x.label).trim() === fold(d.label).trim()); if (j >= 0) take(i, j); });
    inc.days.forEach((d, i) => {
      if (dayOf[i] >= 0 || !d.blocks.length) return; let best = -1, c = 0;
      bDays.forEach((x, y) => { if (taken.has(y)) return; const k = d.blocks.filter((b) => arr(x.blocks).some((z) => z.id === b.id)).length; if (k > c) { c = k; best = y; } });
      if (best >= 0 && c * 2 >= d.blocks.length) take(i, best);
    });
    const dn = (d) => d.label + (d.title ? ' – ' + d.title : '');
    // ----- párovanie blokov -----
    const usedB = new Set(), key = (j, k) => j + '.' + k, pair = inc.days.map((d) => d.blocks.map(() => null));      // pair = [deň, blok] v pôvodnom scenári
    const each = (fn) => inc.days.forEach((d, i) => d.blocks.forEach((b, k) => { if (!pair[i][k]) fn(b, i, k, dayOf[i]); }));
    const find = (j, test) => arr(bDays[j] && bDays[j].blocks).findIndex((x, k) => !usedB.has(key(j, k)) && test(x, k));
    const bind = (i, k, j, z) => { pair[i][k] = [j, z]; usedB.add(key(j, z)); };
    each((b, i, k, j) => { if (j < 0) return; const z = find(j, (x) => x.id === b.id); if (z >= 0) bind(i, k, j, z); });
    each((b, i, k) => { for (let j = 0; j < bDays.length; j++) { const z = find(j, (x) => x.id === b.id); if (z >= 0) { bind(i, k, j, z); return; } } });
    each((b, i, k, j) => { if (j < 0 || !b.title || bDays.some((d) => arr(d.blocks).some((x) => x.id === b.id))) return; const z = find(j, (x) => x.type === b.type && fold(x.title).trim() === fold(b.title).trim()); if (z >= 0) bind(i, k, j, z); });
    // čo sa v bloku zmenilo
    const blockDiff = (o, b, rawB, src) => {
      const set = {}, det = [];
      b.people = mapIds(b.people); for (const c of arr(b.crews)) c.people = mapIds(c.people); for (const it of arr(b.items)) if (it.person) it.person = idOf.get(it.person) || it.person;
      const nm = (id) => { const p = changes.find((c) => c.kind === 'person-add' && c.id === id); return p ? p.title : (bPeople.find((q) => q.id === id) || {}).name || ''; };
      for (const k of Object.keys(PATCH_L)) {
        if (k === 'media') {
          const more = arr(b.media).filter((x) => (x.url || x.thumb) && !arr(src.media).some((y) => (x.url ? y.url === x.url : y.thumb === x.thumb)));
          if (more.length) { set.media = more; det.push({ k, label: PATCH_L[k], old: '', new: more.map((x) => x.title || x.url || 'fotka').join(', ') }); } continue;
        }
        if (k === 'map') { if (!isText && b.map && JSON.stringify(b.map) !== JSON.stringify(o.map)) { set.map = b.map; det.push({ k, label: PATCH_L[k], old: patchVal(k, o.map), new: patchVal(k, b.map) || 'nová mapa' }); } continue; }
        if (rawB && !(k in rawB) && !patchVal(k, b[k], nm)) continue;      // pole, ktoré súbor vôbec nemá (staršia appka alebo skript), nie je zmena
        if ((k === 'crews' && b.type !== 'split') || (k === 'items' && b.type !== 'sync') || (k === 'tmz' && b.type !== 'tmz') || (k === 'color' && b.type !== 'band')) continue;
        if (k === 'text' && b.text && ((isText && !from) || (rawB && !('cliff' in rawB))) && !/class="clif"/.test(b.text)) b.text += (S(src.text).match(/<div class="clif">[\s\S]*?<\/div>/g) || []).join('');      // text zo staršieho nástroja, ktorý Cliffhanger nepoznal
        const v = patchVal(k, o[k], nm), w = patchVal(k, b[k], nm); if (v === w) continue;
        if (isText && !from && k === 'cliff' && !w) continue;      // text zo staršieho nástroja, ktorý Cliffhanger nepoznal
        det.push({ k, label: PATCH_L[k], old: v, new: w });
        if (PATCH_HTML.includes(k)) set[k] = keepFmt(src[k], b[k]);
        else if (k === 'fields') { const f0 = arr(src.fields).slice(); set.fields = b.fields.map((f) => { const z = f0.findIndex((x) => fold(x.label) === fold(f.label)); if (z < 0) return f; const s0 = f0.splice(z, 1)[0]; return Object.assign({}, s0, { label: f.label, text: patchVal('text', s0.text) === patchVal('text', f.text) ? s0.text : keepFmt(s0.text, f.text) }); }); }
        else if (k === 'items') { const i0 = arr(src.items).slice(); set.items = b.items.map((f) => { const z = i0.findIndex((x) => fold(x.name) === fold(f.name)); if (z < 0) return f; const s0 = i0.splice(z, 1)[0]; return Object.assign({}, s0, { name: f.name, sub: f.sub, person: f.person || s0.person, text: patchVal('text', s0.text) === patchVal('text', f.text) ? s0.text : keepFmt(s0.text, f.text) }); }); }
        else if (k === 'crews') set.crews = b.crews.map((c) => Object.assign({}, arr(src.crews).find((x) => x.id === c.id) || {}, c));
        else if (k === 'tmz') set.tmz = Object.assign({}, src.tmz || {}, b.tmz);
        else set[k] = b[k];
      }
      return { set, det };
    };
    const ref = (j, z) => { const id = bDays[j].blocks[z].id; return { day: bDays[j].id, di: j, id, n: bDays[j].blocks.slice(0, z).filter((x) => x.id === id).length }; };
    const nameOf = (b) => ((BLOCK_TYPES[b.type] || {}).short || '') + (b.title && b.type !== 'split' && b.type !== 'merge' ? ': ' + b.title : '');
    const plan = [];      // poradie blokov vstupu po dňoch (na vloženie na správne miesto)
    inc.days.forEach((d, i) => {
      const j = dayOf[i], bd = bDays[j], row = { day: bd ? bd.id : '', di: j, after: i ? i - 1 : -1, list: [] }; plan.push(row);
      const locked = !!(bd && bd.lock), where = bd ? dn(bd) : dn(d);
      if (!bd) { const id = d.id && !isText && !bDays.some((x) => x.id === d.id) && !gone[d.id] ? d.id : rid('d'); row.day = id; row.dayAdd = { id, label: d.label, title: d.title, date: d.date }; row.key = add({ kind: 'day-add', title: dn(d), where, details: d.date ? [{ label: 'Dátum', old: '', new: fmtDate(d.date) || d.date }] : [] }).key; }
      else {
        const set = {}, det = [], o = oldBlocks[j];
        if (S(d.label).trim() && fold(d.label).trim() !== fold(bd.label).trim()) { set.label = d.label; det.push({ label: 'Označenie', old: bd.label, new: d.label }); }
        if (d.title !== o.title && (d.title || !opts.partial)) { set.title = d.title; det.push({ label: 'Názov', old: o.title, new: d.title }); }
        if (d.date !== o.date && (d.date || !opts.partial)) { set.date = d.date; det.push({ label: 'Dátum', old: fmtDate(o.date), new: fmtDate(d.date) }); }
        if (det.length) add({ kind: 'day-chg', title: where, where, day: bd.id, di: j, set, details: det, locked });
      }
      d.blocks.forEach((b, k) => {
        const p = pair[i][k], special = opts.partial && b.type === 'note' && /^@@(PO|DEL)$/.exec(b.title || '');
        if (special && !p) return;
        if (special && special[1] === 'PO') { if (p[0] === j) row.list.push({ ref: ref(p[0], p[1]) }); return; }
        if (!p) {
          const nb = clone(b); nb.people = mapIds(nb.people); for (const c of arr(nb.crews)) c.people = mapIds(c.people);
          const was = !!gone[b.id], exists = bDays.some((x) => arr(x.blocks).some((y) => y.id === b.id)) || inc.days.some((x, y) => x.blocks.some((z, w) => z.id === b.id && (y < i || (y === i && w < k)))); if (was || exists) nb.id = rid('b');
          const c = add({ kind: 'block-add', title: nameOf(b), where, block: nb, locked, on: !was, warn: was ? 'Túto scénu ste v appke medzitým zmazali.' : '', details: Object.keys(PATCH_L).filter((x) => !['type', 'title', 'media', 'map', 'color'].includes(x)).map((x) => ({ k: x, label: PATCH_L[x], old: '', new: patchVal(x, nb[x], (id) => (changes.find((y) => y.kind === 'person-add' && y.id === id) || {}).title || (bPeople.find((q) => q.id === id) || {}).name || '') })).filter((x) => x.new) });
          row.list.push({ key: c.key, block: nb }); return;
        }
        const src = bDays[p[0]].blocks[p[1]], conflict = !!(from ? Number(src.m) > from : raw && Number(d.raw[k].m) && Number(src.m) > Number(d.raw[k].m)), r0 = ref(p[0], p[1]);
        if (special) { if (p[0] === j) add({ kind: 'block-del', title: nameOf(src), where, ref: r0, locked, conflict, details: [] }); return; }
        const untouched = raw && from && Number(d.raw[k].m) <= from;      // súbor zo skriptu (--patch): blok, ktorý sa v ňom nemenil, novšiu úpravu v appke neprepíše
        const df = untouched ? { set: {}, det: [] } : blockDiff(oldBlocks[p[0]].blocks[p[1]], b, raw && d.raw[k], src);
        if (p[0] !== j) {
          const c = add({ kind: 'block-move', title: nameOf(src), where: dn(bDays[p[0]]), to: where, ref: r0, set: df.set, details: df.det, conflict, locked: locked || !!bDays[p[0]].lock, id: rid('b') });
          row.list.push({ key: c.key, move: true }); return;
        }
        row.list.push({ ref: r0 });
        if (df.det.length) add({ kind: 'block-chg', title: nameOf(src), where, ref: r0, set: df.set, details: df.det, conflict, locked });
      });
      if (!bd) return;
      if (!opts.partial) arr(bd.blocks).forEach((b, z) => { if (!usedB.has(key(j, z))) add({ kind: 'block-del', title: nameOf(b), where, ref: ref(j, z), locked, conflict: !!(from && Number(b.m) > from), warn: from && Number(b.m) > from ? 'Scéna vznikla alebo sa zmenila v appke až po exporte.' : '', details: [] }); });
      const seq = d.blocks.map((b, k) => pair[i][k]).filter((p) => p && p[0] === j).map((p) => p[1]);
      if (!opts.partial && seq.some((x, k) => k && x < seq[k - 1])) {
        const nm = (l) => l.map((z) => bd.blocks[z].title || nameOf(bd.blocks[z])).join(' · ');
        add({ kind: 'order', title: 'Poradie scén', where, day: bd.id, di: j, seq: seq.map((z) => ref(j, z)), locked, details: [{ label: 'Poradie', old: nm(seq.slice().sort((x, y) => x - y)), new: nm(seq) }] });
      }
    });
    bDays.forEach((d, j) => { if (taken.has(j)) return; if (isText || opts.partial) info.missingDays.push(dn(d)); else add({ kind: 'day-del', title: dn(d), where: dn(d), day: d.id, di: j, on: false, locked: !!d.lock, details: [{ label: 'Blokov', old: String(arr(d.blocks).length), new: '' }] }); });
    return { changes, plan, info };
  }
  // keys = kľúče zmien, ktoré sa majú použiť; mení `base` priamo. Vráti { done, ids: Map(kľúč → id bloku) }
  function patchApply(base, diff, keys) {
    const on = new Set(keys), C = diff.changes.filter((c) => on.has(c.key) && !c.locked), t = now(), ids = new Map();
    if (!C.length) return { done: 0, ids, m: 0 };
    const by = (k) => C.filter((c) => c.kind === k), gone = base.gone || (base.gone = {});
    base.people = arr(base.people); base.days = arr(base.days);
    const dayAt = (x) => (base.days[x.di] && base.days[x.di].id === x.day ? base.days[x.di] : base.days.find((d) => d.id === x.day));
    const blockAt = (r) => { const d = dayAt(r); return d ? d.blocks.filter((b) => b.id === r.id)[r.n] || null : null; };
    // odkazy na objekty sa zistia skôr, než sa čokoľvek posunie
    const obj = new Map(C.filter((c) => c.ref).map((c) => [c.key, { day: dayAt(c.ref), block: blockAt(c.ref) }]));
    const rows = diff.plan.map((r) => ({ r, day: r.dayAdd ? null : dayAt(r), list: r.list.map((e) => (e.ref ? { block: blockAt(e.ref) } : e)) }));
    const orders = by('order').map((c) => ({ day: dayAt(c), seq: c.seq.map(blockAt).filter(Boolean) })), dels = by('day-del').map(dayAt), chg = by('day-chg').map((c) => [dayAt(c), c]);
    const byKey = new Map(C.map((c) => [c.key, c]));
    // postavy a hlavička
    for (const c of by('person-add')) base.people.push(Object.assign({ id: c.id, name: '', age: '', role: '', desc: '', story: '', hear: '', photo: '', absent: false }, clone(c.person), { m: t }));
    for (const c of by('person-chg')) { const q = base.people.find((x) => x.id === c.id); if (!q) continue; const { videos, ...rest } = clone(c.set); Object.assign(q, rest, { m: t }); if (videos) q.videos = arr(q.videos).concat(videos); }
    for (const c of by('person-del')) { base.people = base.people.filter((q) => q.id !== c.id); gone[c.id] = t; }
    for (const c of by('head')) base[c.field] = c.value;
    for (const c of by('head-row')) { base.header = arr(base.header); const r = base.header.find((x) => x.label === c.label); if (r) r.value = c.value; else base.header.push({ label: c.label, value: c.value }); }
    for (const c of by('list')) { base.lists = base.lists || {}; base.lists[c.field] = arr(base.lists[c.field]).filter((x) => !c.minus.includes(x)).concat(c.plus.filter((x) => !arr(base.lists[c.field]).includes(x))); }
    const pid = new Set(base.people.map((q) => q.id));
    const put = (b, set) => {      // pôvodný blok + iba zmenené polia
      const s = clone(set); if (s.type && s.type !== b.type) { const nb = newBlock(s.type); for (const k of Object.keys(nb)) if (!(k in b)) b[k] = nb[k]; }
      if (s.media) { b.media = arr(b.media).concat(s.media); delete s.media; }
      if (s.people) s.people = s.people.filter((id) => pid.has(id)); for (const c of arr(s.crews)) c.people = arr(c.people).filter((id) => pid.has(id));
      Object.assign(b, s, { m: t }); const loc = S(s.location).trim(); if (loc && base.lists && Array.isArray(base.lists.locations) && !base.lists.locations.includes(loc)) base.lists.locations.push(loc);
    };
    // náhrobok: rovnaké id v inom dni (dve scény s jedným id) sa nesmie stratiť → značka platí iba pre deň („deň|id“)
    const twin = (id) => base.days.some((d) => d.blocks.some((b) => b.id === id));
    const bury = (day, id) => { const tw = twin(id); gone[tw ? day.id + '|' + id : id] = t; return tw; };
    for (const [d, c] of chg) if (d) { Object.assign(d, c.set); d.m = t; }
    for (const c of by('block-chg')) { const o = obj.get(c.key); if (o.block) { put(o.block, c.set); ids.set(c.key, o.block.id); } }
    const moved = new Map();
    for (const c of by('block-move')) {
      const o = obj.get(c.key); if (!o.block) continue; const nb = clone(o.block); put(nb, c.set); nb.id = c.id; moved.set(c.key, nb); ids.set(c.key, nb.id);
      o.day.blocks = o.day.blocks.filter((b) => b !== o.block); o.day.m = t;
      const id = o.block.id, tw = bury(o.day, id);      // komentáre a väzby idú so scénou
      for (const x of arr(base.comments).slice()) if (x.at === id) { if (tw) base.comments.push(Object.assign({}, x, { id: rid('c'), at: nb.id, m: t })); else { x.at = nb.id; x.m = t; } }
      if (tw) continue;
      for (const x of arr(base.ignored)) if (x.b === id) x.b = nb.id;
      for (const x of arr(base.props)) if (x.block === id) x.block = nb.id;
      for (const b of base.days.flatMap((d) => d.blocks).concat([...moved.values()])) for (const k of ['twin', 'of']) if (b[k] === id) { b[k] = nb.id; b.m = t; }
      const walk = (v) => { for (const k of Object.keys(v)) { if (v[k] === id) v[k] = nb.id; else if (v[k] && typeof v[k] === 'object') walk(v[k]); } };
      if (base.dispo && Array.isArray(base.dispo.days)) { const s = JSON.stringify(base.dispo.days); if (s.includes('"' + id + '"')) { walk(base.dispo.days); base.dispo.m = t; } }
    }
    for (const c of by('block-del')) { const o = obj.get(c.key); if (!o.block) continue; o.day.blocks = o.day.blocks.filter((b) => b !== o.block); o.day.m = t; bury(o.day, o.block.id); }
    for (const o of orders) if (o.day) { const L = o.day.blocks, seq = o.seq.filter((b) => L.includes(b)), slots = seq.map((b) => L.indexOf(b)).sort((a, b) => a - b); slots.forEach((s, i) => { L[s] = seq[i]; }); o.day.m = t; }
    // nové dni, nové a presunuté scény na miesto podľa vstupu (za predchádzajúcu scénu)
    let prevDay = null;
    for (const x of rows) {
      const news = x.list.filter((e) => e.key && byKey.has(e.key));
      if (x.r.dayAdd && (byKey.has(x.r.key) || news.length)) {
        x.day = newDay(x.r.dayAdd.label, { id: x.r.dayAdd.id, title: x.r.dayAdd.title, date: x.r.dayAdd.date, m: t });
        const at = prevDay ? base.days.indexOf(prevDay) + 1 : base.days.length, un = base.days.findIndex((d) => d.unassigned); base.days.splice(un >= 0 ? Math.min(at, un) : at, 0, x.day);
      }
      if (!x.day) continue; prevDay = x.day; let prev = null;
      x.list.forEach((e, i) => {
        if (!e.key) { if (e.block && x.day.blocks.includes(e.block)) prev = e.block; return; }
        const c = byKey.get(e.key); if (!c) return;
        const b = e.move ? moved.get(e.key) : clone(e.block); if (!b) return;
        if (!e.move) { put(b, {}); b.people = arr(b.people).filter((id) => pid.has(id)); const loc = S(b.location).trim(); if (loc && base.lists && Array.isArray(base.lists.locations) && !base.lists.locations.includes(loc)) base.lists.locations.push(loc); ids.set(e.key, b.id); }
        let at; if (prev) at = x.day.blocks.indexOf(prev) + 1; else { const nx = x.list.slice(i + 1).find((y) => y.block && !y.key && x.day.blocks.includes(y.block)); at = nx ? x.day.blocks.indexOf(nx.block) : 0; }
        x.day.blocks.splice(at, 0, b); x.day.m = t; prev = b;
      });
    }
    for (const d of dels) if (d) { base.days = base.days.filter((x) => x !== d); gone[d.id] = t; }
    if (!base.days.length) base.days.push(newDay('DEŇ 0'));
    base.m = t;
    return { done: C.length, ids, m: t };
  }

  // file name: <SHOW>_<Title>_YYYYMMDD_HHMM (without diacritics), e.g. NANOZE_Penzion_Pod_Lesom_20261205_1548
  // text at the bottom of every page (left; the page number is on the right): own text, or the name of the document
  function footerText(p, base) { return S(p.footer).trim() || base || fileBase(p); }
  function fileBase(p, date) {
    const plain = (s) => S(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]+/g, ' ').trim();
    const show = plain(p.show).replace(/\s+/g, '').toUpperCase() || 'RUNDOWN';
    const title = plain(p.title).toLowerCase().split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('_') || 'Scenar';
    const d = date || new Date();
    const pad = (n) => String(n).padStart(2, '0');
    let w = '';      // značka WORK: za názvom W_RRRRMMDD_HHMM (čas zapnutia) – vo všetkých exportoch
    if (p.work) { const t = new Date(p.workAt || Date.now()); w = `_W_${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}_${pad(t.getHours())}${pad(t.getMinutes())}`; }
    return `${show}_${title}${w}_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  const SK_DAYS = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  // header rows for the exports: the VÝROBA row (added after MIESTO if missing) = production days with their dates (when some day has a date)
  function prodText(p) { return (p.days || []).filter((d) => d.date).map((d) => `${d.label}${d.title ? ' – ' + d.title : ''}: ${fmtDate(d.date)}`).join('\n'); }
  function headerRows(p) {
    const rows = (p.header || []).map((r) => Object.assign({}, r));
    const t = prodText(p); if (!t) return rows;
    const v = rows.find((r) => /^(V[ÝY]ROBA|TERM[ÍI]N)/i.test(r.label.trim()));
    if (v) v.value = t;
    else { const i = rows.findIndex((r) => /^MIESTO/i.test(r.label.trim())); rows.splice(i + 1, 0, { label: 'VÝROBA', value: t }); }
    return rows;
  }
  function fmtDate(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || '');
    if (!m) return '';
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return `${SK_DAYS[d.getDay()]} ${Number(m[3])}. ${Number(m[2])}. ${m[1]}`;
  }

  return { epCode, newCrew, peopleNames, FORMAT, VERSION, BLOCK_TYPES, CREW_COLORS, DEFAULT_LISTS, rid, esc, newBlock, newDay, newProject, normalize, INS, INS_LIST, gfxList, visible, calSync, serialize, merge, mergeComments, commentsOf, commentLines, linkSync, crewMap, crewLabel,
    teamIdOf, teamIdIn, teamSetOf, dayIdOf,
    techSummary, syncItems, cropOf, cropRect, AUTO_RATIO, themeColor, tint, checks, toText, fromText, patchDiff, patchApply, stateAt, cleanHtml, htmlToText, htmlToMd, mdToHtml, fileBase, footerText, fmtDate, headerRows, prodText, BLOCK_COLORS, setBlockColors, blockColor, BAND_KINDS, bandColor, bandLabel, twinOf, blockWhere, bandText, mapInfo, durOf, sceneLike, newDispo, normDispo, propsList, sceneLists, teamGroups, teamsFor, dayLists, lnoteKey, usesText, noteItems, AVATAR, photoOf };
});
