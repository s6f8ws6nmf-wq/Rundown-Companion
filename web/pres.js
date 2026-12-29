// Castingová prezentácia – slides 16:9 like the casting PDFs (grey background, navy bar with italic title, photos, characters with play buttons).
// RDPres.html(p) → HTML for the PDF (Mac printToPDF with slides:true, page 13.333 × 7.5 in = 1280 × 720 CSS px), RDPres.defaults(p) → starting slides.
(function (root, factory) {
  const m = factory(root.RD || (typeof require === 'function' ? require('./model.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = m; else root.RDPres = m;
})(typeof self !== 'undefined' ? self : this, function (RD) {
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rid = (p) => (RD && RD.rid ? RD.rid(p) : p + Math.random().toString(36).slice(2, 12));
  // farby knižnice (rovnaké ako v Nastaveniach knižnice): pozadie snímky = veľmi jemný odtieň hlavnej farby s plynulým prechodom;
  // vlastná farba (mimo ponuky) = bielo-sivý prechod
  const PRESET_COLORS = ['#3B4D6B', '#1F2937', '#6B4A2E', '#7A1F2B', '#B01C1C', '#2F5D3A', '#0F6E73', '#5B3E8C', '#C2571A'];
  const mixW = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => Math.round(v + (255 - v) * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  // pozadie snímok = sivý prechod; tmavší spodok má v sebe trochu akcentovej farby (farba knižnice), horná časť ostáva neutrálna
  const mixTo = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = [16, 8, 0].map((sh) => Math.round((x >> sh & 255) * (1 - t) + (y >> sh & 255) * t)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const bgOf = (C) => `linear-gradient(180deg,#f1f2f4 0%,${mixTo('#d3d6dc', mixW(/^#[0-9a-f]{6}$/i.test(C || '') ? C : '#3B4D6B', 0.45), 0.14)} 100%)`;
  const col = (p) => (p && /^#[0-9a-f]{6}$/i.test(p.presColor || '') ? p.presColor : RD && RD.themeColor ? RD.themeColor(p) : '#3B4D6B');
  const src = (m) => (m ? (/^(data:image\/|img-\d)/.test(m.url) ? m.url : m.thumb || m.url) : '') || '';
  const rich = (t) => { t = String(t || ''); if (!/<[a-z]/i.test(t)) return esc(t).replace(/\n/g, '<br>'); return RD && RD.cleanHtml ? RD.cleanHtml(t) : t; };
  let curTL = {}; const TL = (s) => curTL[s] || s;
  // pevné texty snímok (pri exporte do iného jazyka ich preloží appka cez p.tl)
  const LABELS = ['VŠETKY FOTKY', 'NEBUDE ÚČINKOVAŤ', 'PREJSŤ NA WEB', 'VŠETKY RECENZIE', '⇊ pokračovanie ⇊', 'recenzií', 'Google Mapy', 'Pôvodná recenzia na webe'];
  const GLOBEIC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.7 2.8 4 6 4 9.5s-1.3 6.700-4 9.500c-2.700-2.800-4-6-4-9.500s1.300-6.700 4-9.500z"/></svg>', PHOTOIC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="8.5" cy="10" r="1.8"/><path d="M3 18l5.500-5.500 4 4 3-3L21 18"/></svg>';
  const ALLIC = '<svg viewBox="0 0 100 100" width="50" height="50"><rect width="100" height="100" rx="23" fill="#F7F9FC"/><g transform="translate(50 52) scale(.98)"><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(0)" fill="#FFA400" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(45)" fill="#FFD60A" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(90)" fill="#9BD63F" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(135)" fill="#4FDDB0" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(180)" fill="#3D93FF" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(225)" fill="#B063E6" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(270)" fill="#FF4F86" fill-opacity=".82"/><rect x="-13" y="-44" width="26" height="44" rx="13" transform="rotate(315)" fill="#F2515A" fill-opacity=".82"/></g></svg>';
  const PLAY = '<svg viewBox="0 0 34 24" width="34" height="24"><rect width="34" height="24" rx="6" fill="#E53935"/><path d="M13.5 7.2Q13.5 6 14.6 6.6L21.6 11.2Q22.6 12 21.6 12.8L14.6 17.4Q13.5 18 13.5 16.8Z" fill="#fff"/></svg>';
  const KINDS = { title: 'Úvodná snímka', people: 'Postavy', info: 'Základné údaje', text: 'Text a fotky', photos: 'Fotogaléria', videos: 'Videogaléria', docs: 'Dokumenty', extra: 'Extra', map: 'Mapa', reviews: 'Extra – recenzie', menu: 'Extra – menu podniku', image: 'Snímka z PDF' };
  const VENUE_DEF = ['Počet miest vnútri', 'Počet miest na terase', 'Zamestnancov na smene', 'Zamestnancov spolu', 'Otváracia doba', 'Typ kuchyne', 'Počet jedál v menu', 'Priemerný počet hostí za deň'];

  function defaults(p) {
    const pl = (p.place && p.place.photos) || [];
    const name = p.title || 'Nová epizóda';
    return [
      { id: rid('s'), kind: 'title', title: name.toUpperCase(), text: '', link: '', photos: pl.slice(0, 1), people: [] },
      { id: rid('s'), kind: 'text', title: 'O PODNIKU', text: (p.place && p.place.text) || '', link: '', photos: pl.slice(1, 5), people: [] },
      { id: rid('s'), kind: 'info', title: 'ZÁKLADNÉ ÚDAJE', text: '', link: '', photos: [], people: [] },
      { id: rid('s'), kind: 'people', title: 'POSTAVY', text: '', link: '', photos: [], people: [] },
      { id: rid('s'), kind: 'reviews', title: 'RECENZIE', text: '', link: '', photos: [], people: [] },
      { id: rid('s'), kind: 'photos', title: 'FOTOGALÉRIA', text: '', link: '', photos: [], people: [] },
    ];
  }
  // photo collage in a box: layouts by count → rectangles [{x,y,w,h}]
  function layout(count, w, h) {
    const n = Math.min(count, 9), g = 16, out = [];
    if (!n) return out;
    if (n === 1) out.push({ x: 0, y: 0, w, h });
    else if (n === 2) { const a = (h - g) / 2; out.push({ x: 0, y: 0, w, h: a }, { x: 0, y: a + g, w, h: a }); }
    else if (n === 3) { const a = Math.round(w * 0.58), b = w - a - g, c = (h - g) / 2; out.push({ x: 0, y: 0, w: a, h }, { x: a + g, y: 0, w: b, h: c }, { x: a + g, y: c + g, w: b, h: c }); }
    else {
      const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = (w - g * (cols - 1)) / cols, rh = (h - g * (rows - 1)) / rows;
      for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, last = r === rows - 1, inRow = last ? n - r * cols : cols, ww = (w - g * (inRow - 1)) / inRow;
        out.push({ x: c * ((last ? ww : cw) + g), y: r * (rh + g), w: last ? ww : cw, h: rh }); }
    }
    return out;
  }
  // box of the photos on a slide: { w, h, rects }  (title: one big picture)
  function slots(sl) {
    const n = Math.min((sl.photos || []).length, sl.kind === 'title' ? 1 : 9);
    if (sl.kind === 'title') return { w: 1232, h: 600, rects: n ? [{ x: 0, y: 0, w: 1232, h: 600 }] : [] };
    if (sl.kind === 'image') return { w: 1280, h: 720, rects: n ? [{ x: 0, y: 0, w: 1280, h: 720 }] : [] };
    const w = sl.kind === 'photos' ? 1232 : 516, h = sl.kind === 'photos' ? (sl.link ? 560 : 616) : 616;
    return { w, h, rects: layout(n, w, h) };
  }
  // own crop of a photo: position + zoom inside its box (or whole picture)
  function fit(m) {
    const c = m && m.crop; if (!c) return '';
    if (!c.r) return ' style="object-fit:contain"';
    const pos = `${(c.x * 100).toFixed(1)}% ${(c.y * 100).toFixed(1)}%`;
    return ` style="object-position:${pos};transform-origin:${pos};transform:scale(${c.z || 1})"`;
  }
  // gallery as a 5 × 2 board: tiles can span cells, be empty (omitted) or hold text; wide gaps between tiles
  const GAP = 16;
  function tileRect(t, w, h, cols, rows) {
    cols = cols || 5; rows = rows || 2;
    const cw = (w - GAP * (cols - 1)) / cols, ch = (h - GAP * (rows - 1)) / rows;
    return { x: t.c * (cw + GAP), y: t.r * (ch + GAP), w: t.w * cw + (t.w - 1) * GAP, h: t.h * ch + (t.h - 1) * GAP };
  }
  function board(tiles, w, h, cols, rows) {
    const out = tiles.filter((t) => (t.t === 'text' ? String(t.text || '').trim() : t.m)).map((t) => { const r = tileRect(t, w, h, cols, rows), st = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      return t.t === 'text' ? `<div class="ph tx" style="${st}"><div class="tt">${rich(t.text)}</div></div>` : `<div class="ph" style="${st}"><img src="${esc(src(t.m))}"${fit(t.m)}>${t.m && t.m.cap ? `<div class="cap">${esc(t.m.cap)}</div>` : ''}</div>`; });
    return `<div class="grid" style="width:${w}px;height:${h}px">${out.join('')}</div>`;
  }
  // fotky pri texte / základných údajoch: ak má snímka vlastné rozloženie (políčka 3 × 4), vykreslí sa ako doska, inak automaticky
  const hasPh = (sl) => (sl.photos || []).length > 0 || (Array.isArray(sl.grid) && sl.grid.some((t) => t.t === 'text' ? String(t.text || '').trim() : t.m));
  const sideGal = (sl, w, h) => (Array.isArray(sl.grid) ? board(sl.grid, w, h, 3, 4) : grid(sl.photos, w, h));
  function grid(ph, w, h) {
    const rs = layout(ph.length, w, h); if (!rs.length) return '';
    const out = rs.map((r, i) => `<div class="ph" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><img src="${esc(src(ph[i]))}"${fit(ph[i])}>${ph[i] && ph[i].cap ? `<div class="cap">${esc(ph[i].cap)}</div>` : ''}</div>`);
    return `<div class="grid" style="width:${w}px;height:${h}px">${out.join('')}</div>`;
  }
  const pmap = (q) => (q.map && q.map.img ? `<div class="pmap"><img src="${esc(q.map.img)}"></div>` : '');
  function person(q, w) {
    const vids = (q.videos || []).slice(0, 2).map((v) => `<a class="play" href="${esc(v.url)}">${PLAY}</a>`).join('');
    const ph = q.photo ? `<img src="${esc(q.photo)}">` : '';
    return `<div class="per${q.absent ? ' abs' : ''}" style="width:${w}px"><div class="pph">${ph}${q.absent ? '<span class="x"></span>' : ''}<div class="plays">${vids}</div></div>
      <div class="pn">${esc(q.name)}${q.age ? ` (${esc(q.age)})` : ''}</div>${q.role ? `<div class="pr">${esc(q.role)}</div>` : ''}
      <div class="pd">${rich(q.desc)}</div>${q.story ? `<div class="red">${esc(RD && RD.htmlToText ? RD.htmlToText(q.story) : q.story)}</div>` : ''}${q.absent ? '<div class="red">' + TL('NEBUDE ÚČINKOVAŤ') + '</div>' : ''}${pmap(q)}</div>`;
  }
  // dlhý text: fotka vľavo, text sa láme vedľa nej (pri dlhých opisoch sa postavy dajú na ďalšie snímky)
  const plain = (t) => String(t || '').replace(/<\/(p|div|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
  const nlines = (t, cpl) => plain(t).split('\n').filter((x) => x.trim()).reduce((a, x) => a + Math.max(1, Math.ceil(x.length / cpl)), 0);
  const storyOf = (q) => q.story ? (RD && RD.htmlToText ? RD.htmlToText(q.story) : q.story) : '';
  const narrowH = (q) => nlines(q.desc, 52) * 14.5 + (storyOf(q) ? nlines(storyOf(q), 52) * 14.5 + 8 : 0) + (q.absent ? 22 : 0) + (q.map && q.map.img ? 132 : 0);
  const wideH = (q) => Math.max(220, 40 + (q.role ? 18 : 0) + nlines(q.desc, 74) * 14.6 + (storyOf(q) ? nlines(storyOf(q), 74) * 14.6 + 8 : 0) + (q.absent ? 22 : 0) + (q.map && q.map.img ? 132 : 0));
  function personWide(q) {
    const vids = (q.videos || []).slice(0, 2).map((v) => `<a class="play" href="${esc(v.url)}">${PLAY}</a>`).join('');
    const ph = q.photo ? `<img src="${esc(q.photo)}">` : '';
    return `<div class="perw${q.absent ? ' abs' : ''}"><div class="pph">${ph}${q.absent ? '<span class="x"></span>' : ''}<div class="plays">${vids}</div></div>
      <div class="pwt"><div class="pn">${esc(q.name)}${q.age ? ` (${esc(q.age)})` : ''}</div>${q.role ? `<div class="pr">${esc(q.role)}</div>` : ''}<div class="pd">${rich(q.desc)}</div>${q.story ? `<div class="red">${esc(storyOf(q))}</div>` : ''}${q.absent ? '<div class="red">' + TL('NEBUDE ÚČINKOVAŤ') + '</div>' : ''}${pmap(q)}</div></div>`;
  }
  // recenzie ako karty (podobne ako screenshoty z Google Máp): vľavo celkové hodnotenie, vpravo karty v dvoch stĺpcoch
  const stars = (n, sz) => { const k = Math.round(n * 2) / 2; let o = ''; for (let i = 1; i <= 5; i++) { const f = k >= i ? 1 : k >= i - 0.5 ? 0.5 : 0; o += `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><defs><linearGradient id="g${i}_${f}"><stop offset="${f * 100}%" stop-color="#F5B301"/><stop offset="${f * 100}%" stop-color="#D0D3D9"/></linearGradient></defs><path d="M12 2l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 18l-6.4 3.6L7 14.5 1.7 9.5l7.2-.9z" fill="url(#g${i}_${f})"/></svg>`; } return `<span class="stars">${o}</span>`; };
  // koľko recenzií sa vojde na jednu snímku (odhad výšky podľa dĺžky textu): najväčšie písmo, pri ktorom sa vojdú všetky; inak sa vojde, čo sa dá, a zvyšok je „rest“
  function reviewsFit(all) {
    const items = (all || []).filter((x) => x.on !== false && x.text), AV = 560, GAP = 16;      // pri 1 stĺpci je text široký 760 px, pri 2 po 480 px (vedľa odznaku s hodnotením)
    const hOf = (x, fs, cw, clamp) => { const per = Math.max(10, Math.floor((cw - 36) / (fs * 0.52))); const lines = Math.min(clamp, Math.max(1, Math.ceil(String(x.text).length / per))); return 32 + 34 + 6 + lines * fs * 1.38 + (x.photo ? 98 : 0); };
    const fill = (fs, cols) => {
      const cw = cols === 2 ? 480 : 760, clamp = fs >= 17 ? 9 : 7, out = [[], []]; let c = 0, y = 0;
      for (const x of items) {
        const h = hOf(x, fs, cw, clamp);
        if (y && y + h > AV) { if (c + 1 >= cols) return { out, rest: items.slice(out[0].length + out[1].length), fs, cw, clamp, cols }; c++; y = 0; }
        out[c].push(x); y += h + GAP;
      }
      return { out, rest: [], fs, cw, clamp, cols };
    };
    for (const fs of [19, 17, 16, 15]) for (const cols of [1, 2]) { const f = fill(fs, cols); if (!f.rest.length) return f; }
    return fill(14, 2);
  }
  function reviewsHtml(r) {
    const all = ((r && r.items) || []).filter((x) => x.on !== false && x.text);
    if (!r || (!all.length && !r.rating)) return '<div class="in" style="position:absolute;left:24px;top:100px;font-size:15px">Recenzie načítajte v Casting › Prezentácia (tlačidlo „Načítať z Google“).</div>';
    const F = reviewsFit(r.items), cols = F.cols, cw = F.cw, fs = F.fs, clamp = F.clamp;
    const card = (x) => `<div class="rv"><div class="rvh"><div class="rva">${esc((x.author || '?').trim().charAt(0).toUpperCase())}</div><div><div class="rvn">${esc(x.author)}</div><div class="rvm">${x.rating ? stars(x.rating, 15) : ''}${x.when ? `<span>${esc(x.when)}</span>` : ''}${x.src && x.src !== 'Google' ? `<span class="rvsrc">${esc(x.src)}</span>` : ''}</div></div></div><div class="rvt" style="font-size:${fs}px;-webkit-line-clamp:${clamp}">${x.html ? rich(x.html) : esc(x.text)}</div>${x.photo ? `<img class="rvf" src="${x.photo}">` : ''}${x.link ? `<a class="rvl" href="${esc(x.link)}" title="${TL('Pôvodná recenzia na webe')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg></a>` : ''}</div>`;
    const col = (a) => `<div class="rvc" style="width:${cw}px">${a.map(card).join('')}</div>`;
    const globe = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
    const badge = r.rating && !r.cont ? `<div class="rvb"><div class="rvr">${String(Math.round(r.rating * 10) / 10).replace('.', ',')}</div>${stars(r.rating, 26)}<div class="rvk">${r.count ? esc(r.count + ' ' + TL('recenzií')) : ''}</div>${r.place ? `<div class="rvp">${esc(r.place)}</div>` : ''}<div class="rvg">${TL('Google Mapy')}</div>${r.url ? `<a class="rvall" href="${esc(r.url)}">${globe}<span>${TL('VŠETKY RECENZIE')}</span></a>` : ''}</div>` : '';
    return `<div class="rvw">${badge}<div class="rvs">${col(F.out[0])}${cols === 2 ? col(F.out[1]) : ''}</div></div>`;
  }
  // štítok na náhľade dokumentu: prípona súboru, inak doména článku
  function docBadge(u) { try { const x = new URL(u), m = /\.(pdf|docx?|xlsx?|pptx?|txt|rtf|pages|key)$/i.exec(x.pathname); return m ? m[1].toUpperCase() : x.hostname.replace(/^www\./, ''); } catch (_) { return ''; } }
  function html(p, opts) {
    opts = opts || {}; curTL = (p && p.tl) || {};
    const P = p.pres && p.pres.slides && p.pres.slides.length ? p.pres : { slides: defaults(p) };
    const C = col(p), sub = P.sub || p.title || p.show || '';
    const wm = esc((p.show || '').toUpperCase());
    const pages = [];
    // názov snímky: obdĺžnik sa zväčší podľa počtu riadkov (1–3); obsah pod ním sa posunie o rozdiel (data-x)
    const head = (t, w, pr) => {
      const W = w || 1232, txt = String(t || ''), n = Math.max(1, Math.min(3, Math.ceil(txt.length * 24 / (W - 40 - (pr || 0))))), x = Math.max(0, Math.ceil(12 + n * 34.5 - 40));
      return `<div class="sub">${esc(sub)}</div><div class="bar" data-x="${x}" style="width:${W}px${pr ? ';padding-right:' + pr + 'px' : ''}">${esc(t)}</div>`;
    };
    // obsah pod nadpisom sa posunie nadol, ak je nadpis vyšší než jeden riadok; dolné prvky (tlačidlá, pokračovanie) ostávajú dole
    const shiftPage = (pg) => {
      const m = /^<div class="sub">([\s\S]*?)<\/div>(<div class="bar" data-x="(\d+)"[^>]*>[\s\S]*?<\/div>)([\s\S]*)$/.exec(pg); if (!m) return pg;
      const x = +m[3]; let rest = m[4], low = '';
      rest = rest.replace(/<a class="all"[\s\S]*?<\/a>|<div class="cont">[\s\S]*?<\/div>|<img class="map2"[^>]*>/g, (t) => { low += t; return ''; });
      // hlavička a telo majú väčší ľavý a pravý okraj než box s názvom (zarovnané s textom v boxe); tlačidlá a „pokračovanie“ ostávajú pri okraji boxu
      const box = (top, inner) => `<div style="position:absolute;left:0;top:${top}px;width:1280px;height:${720 - top}px;transform-origin:0 0;transform:translateX(18px) scale(.9708)">${inner}</div>`;
      return `${box(0, `<div class="sub">${m[1]}</div>`)}${m[2]}${box(x, rest)}${low}`;
    };
    // slide rozdelený na viac strán (menu, videá, dokumenty): na spodnú hranu každej strany okrem poslednej ide „⇊ pokračovanie ⇊“
    let st0 = 0, stK = '';
    const contMark = () => { if (['menu', 'videos', 'docs'].includes(stK)) for (let i = st0; i < pages.length - 1; i++) pages[i] += `<div class="cont">${TL('⇊ pokračovanie ⇊')}</div>`; };
    for (const sl of P.slides) {
      if (opts.only && sl.id !== opts.only) continue;
      contMark(); st0 = pages.length; stK = sl.kind;
      if (sl.kind === 'image') {            // celá snímka z importovaného PDF (obrázok na celú plochu)
        const m = sl.photos[0];
        pages.push(`<img class="full" src="${esc(src(m))}">`);
      } else if (sl.kind === 'title') {
        const m = sl.photos[0];
        const nm = !!sl.nomap, tv = [...(sl.link ? [{ url: sl.link }] : []), ...(sl.vids || [])].filter((v) => v && v.url).slice(0, 8);
        pages.push(`${head(sl.title, 1232, sl.map2 && !nm ? 215 : 0)}<div class="hero">${m ? `<img src="${esc(src(m))}"${fit(m)}>` : ''}${tv.map((v, k) => `<a class="yt" style="left:${20 + k * 80}px" href="${esc(v.url)}">${PLAY}</a>`).join('')}</div>${sl.map && !nm ? `<div class="map"><img src="${esc(sl.map)}">${sl.addr ? `<div class="mapc">${esc(sl.addr)}</div>` : ''}</div>` : ''}${sl.map2 && !nm ? `<img class="map2" src="${esc(sl.map2)}">` : ''}${sl.text ? `<div class="cap">${rich(sl.text)}</div>` : ''}`);
      } else if (sl.kind === 'text') {
        const has = hasPh(sl);
        pages.push(`${head(sl.title)}<div class="txt" style="width:${has ? 700 : 1232}px">${rich(sl.text)}</div>${has ? `<div class="right">${sideGal(sl, 516, 500)}</div>` : ''}${sl.link ? `<a class="all" href="${esc(sl.link)}">${PHOTOIC}${TL('VŠETKY FOTKY')}</a>` : ''}`);
      } else if (sl.kind === 'info') {
        const rows = ((p.venue && p.venue.fields) || []).filter((f) => f.label && (f.value || f.note)), has = hasPh(sl), w = has ? 700 : 1232;
        pages.push(`${head(sl.title)}<div class="inf" style="width:${w}px">${rows.length ? rows.map((f) => `<div class="ir"><div class="il">${esc(f.label)}</div><div class="iv">${esc(f.value)}</div>${f.note ? `<div class="in">${esc(f.note)}</div>` : ''}</div>`).join('') : '<div class="in">Údaje doplňte v Casting › Podnik.</div>'}</div>${has ? `<div class="right">${sideGal(sl, 516, 500)}</div>` : ''}${sl.text ? `<div class="cap">${rich(sl.text)}</div>` : ''}${sl.link ? `<a class="all" href="${esc(sl.link)}">${PHOTOIC}${TL('VŠETKY FOTKY')}</a>` : ''}`);
      } else if (sl.kind === 'videos' || sl.kind === 'docs') {
        const vs = (sl.kind === 'docs' ? sl.docs : sl.vids) || [].filter((v) => v.url);
        for (let o = 0; o < Math.max(1, vs.length); o += 6) {
          const part = vs.slice(o, o + 6), n = part.length, L = n <= 1 ? [860, 484] : n === 2 ? [600, 338] : n <= 4 ? [440, 248] : [390, 220];
          pages.push(`${head(sl.title)}<div class="vg">${part.map((v) => `<div class="vc" style="width:${L[0]}px"><a class="vt" href="${esc(v.url)}" style="width:${L[0]}px;height:${L[1]}px">${v.thumb ? `<img src="${esc(v.thumb)}">` : ''}<span class="vp">${sl.kind === 'docs' ? '' : PLAY}</span>${sl.kind === 'docs' ? `<span class="vb">${esc(docBadge(v.url))}</span>` : ''}</a>${v.cap ? `<div class="vcap">${esc(v.cap)}</div>` : ''}</div>`).join('')}</div>`);
        }
      } else if (sl.kind === 'map') {
        const M = sl.mp, mi = RD.mapInfo(M);
        const legs = (a) => a.map((g) => `<div>${esc(g.txt)}</div>`).join('');
        const route = mi ? `<div class="mpr"><div class="mprp">${mi.pts.map((q) => `<div><b>${q.l}</b> ${esc(q.name)}</div>`).join('')}</div><div class="mprl"><b>Tam</b>${legs(mi.legs)}<b>${esc(mi.total.txt)}</b></div><div class="mprl"><b>Späť</b>${legs(mi.back.legs)}<b>${esc(mi.back.total.txt)}</b></div><div class="mprt">${esc(mi.round.txt)}${mi.approx ? ' (vzdušnou čiarou)' : ''}</div></div>` : '';
        pages.push(`${head(sl.title)}${M ? `<div class="mpbox${mi ? ' mpw' : ''}"><img src="${esc(M.img)}">${M.addr ? `<div class="mapc">${esc(M.addr)}</div>` : ''}</div>` : `<div class="in" style="position:absolute;left:24px;top:100px;font-size:15px">Mapu vyberte v editore snímky.</div>`}${sl.map2 ? `<img class="mpc" src="${esc(sl.map2)}">` : ''}${route}${sl.text ? `<div class="mpt${mi ? ' mptr' : ''}">${rich(sl.text)}</div>` : ''}`);
      } else if (sl.kind === 'extra') {
        /* prázdna snímka Extra – v PDF sa nevykreslí */
      } else if (sl.kind === 'menu') {
        const M = p.menu, secs = ((M && M.sections) || []).filter((c) => (c.items || []).some((i) => i.name));
        const row = (i) => `<div class="mi"><div class="mn"><b>${esc(i.name)}</b>${i.desc ? `<span>${esc(i.desc)}</span>` : ''}</div>${i.price ? `<div class="mp">${esc(i.price)}</div>` : ''}</div>`;
        const ent = []; for (const c of secs) { ent.push({ h: c.title }); for (const i of c.items) if (i.name) ent.push({ i }); }
        const colHtml = (a, C) => `<div class="mc${C > 2 ? ' mc3' : ''}">${a.map((e) => e.h != null ? `<div class="mh">${esc(e.h)}</div>` : row(e.i)).join('')}</div>`;
        let C = 2;
        const wt = (e) => (e.h != null ? 2.4 : Math.ceil(String(e.i.name).length / (C > 2 ? 28 : 44)) + (e.i.desc ? 0.85 * Math.ceil(String(e.i.desc).length / (C > 2 ? 46 : 72)) : 0) + 0.3);
        if (!ent.length) pages.push(`${head(sl.title)}<div class="in" style="position:absolute;left:24px;top:100px;font-size:15px">Menu vygenerujte v Casting › Menu podniku.</div>`);
        // menu sa rozdelí do stĺpcov (2, pri dlhom menu 3) a stĺpce sa vyvážia – krátke menu nezaberá jednu dlhú tabuľku; nadpis kategórie nikdy nekončí stĺpec
        C = 2; const total = ent.reduce((a, e) => a + wt(e), 0); C = total <= 70 ? 2 : 3; const CAP = 40;
        const pgs = []; { let cur = [], wsum = 0; for (let k = 0; k < ent.length; k++) { const e = ent[k]; if (cur.length && wsum + wt(e) > C * CAP) { while (cur.length && cur[cur.length - 1].h != null) k--, cur.pop(); pgs.push(cur); cur = []; wsum = 0; if (ent[k] !== e) { k--; continue; } } cur.push(e); wsum += wt(e); } if (cur.length) pgs.push(cur); }
        if (sl.one && pgs.length > 1) pgs.length = 1;       // „iba jedna strana“ – neúplné menu, čo sa nezmestí, sa vynechá
        pgs.forEach((part, n) => {
          const pre = [0]; part.forEach((e) => pre.push(pre[pre.length - 1] + wt(e)));
          const ok = (k) => k > 0 && k < part.length && part[k - 1].h == null, ws = (i, j) => pre[j] - pre[i];
          let best = null;
          if (C === 2) { for (let k = 1; k < part.length; k++) if (ok(k)) { const m = Math.max(ws(0, k), ws(k, part.length)); if (!best || m < best.m) best = { m, br: [k] }; } }
          else { for (let k = 1; k < part.length; k++) if (ok(k)) for (let l = k + 1; l < part.length; l++) if (ok(l)) { const m = Math.max(ws(0, k), ws(k, l), ws(l, part.length)); if (!best || m < best.m) best = { m, br: [k, l] }; } }
          const br = best ? [0, ...best.br, part.length] : [0, part.length], cols = [];
          for (let q = 0; q + 1 < br.length; q++) cols.push(part.slice(br[q], br[q + 1]));
          pages.push(`${head(n ? sl.title + ' (' + (n + 1) + ')' : sl.title)}<div class="mw">${cols.map((c) => colHtml(c, C)).join('')}</div>${M && M.url ? `<a class="all" href="${esc(M.url)}">${GLOBEIC}${TL('PREJSŤ NA WEB')}</a>` : ''}`);
        });
      } else if (sl.kind === 'reviews') {
        pages.push(`${head(sl.title)}${reviewsHtml(sl.reviews)}`);
      } else if (sl.kind === 'people') {
        const ids = sl.people && sl.people.length ? sl.people : null;
        const list = (ids ? ids.map((id) => p.people.find((q) => q.id === id)).filter(Boolean) : p.people.filter((q) => !q.host)).filter((q) => q.name);
        const long = list.some((q) => narrowH(q) > 330);
        let chunks = [];
        if (!long) { for (let i = 0; i < list.length; i += 4) chunks.push(list.slice(i, i + 4)); }
        else {       // široké karty v 2 stĺpcoch, plnenie podľa odhadu výšky; ďalšie postavy idú na ďalšiu snímku
          const MAXH = 610, GAP = 16; let cols = [[], []], hs = [0, 0];
          const flush = () => { if (cols[0].length || cols[1].length) chunks.push({ wide: cols }); cols = [[], []]; hs = [0, 0]; };
          for (const q of list) {
            const hh = Math.min(wideH(q), MAXH);
            let c = !hs[0] || hs[0] + hh <= MAXH ? 0 : (!hs[1] || hs[1] + hh <= MAXH ? 1 : -1);
            if (c < 0) { flush(); c = 0; }
            cols[c].push(q); hs[c] += hh + GAP;
          }
          flush();
        }
        if (!chunks.length) chunks.push([]);
        chunks.forEach((ch) => pages.push(`${head(sl.title)}${ch.wide ? `<div class="pplw">${ch.wide.map((c) => `<div class="pcol">${c.map(personWide).join('')}</div>`).join('')}</div>` : `<div class="ppl">${ch.map((q) => person(q, 290)).join('')}</div>`}${sl.text ? `<div class="cap">${rich(sl.text)}</div>` : ''}`));
      } else {
        pages.push(`${head(sl.title)}<div class="gal">${Array.isArray(sl.grid) ? board(sl.grid, 1232, sl.link ? 560 : 616, sl.gc) : grid(sl.photos, 1232, sl.link ? 560 : 616)}</div>${sl.link ? `<a class="all" href="${esc(sl.link)}">${PHOTOIC}${TL('VŠETKY FOTKY')}</a>` : ''}`);
      }
    }
    contMark();
    const css = `@page{size:1280px 720px;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:Helvetica,Arial,'Liberation Sans',sans-serif;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{position:relative;width:1280px;height:720px;overflow:hidden;page-break-after:always;break-after:page;background:${bgOf(C)}}
.s:last-child{page-break-after:auto;break-after:auto}
.wm{position:absolute;left:0;right:0;top:250px;text-align:center;font:italic 900 230px/1 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.28);letter-spacing:-4px;white-space:nowrap;transform:skewX(-8deg)}
.sub{position:absolute;left:24px;top:14px;font-size:15px;color:#333}
.bar{position:absolute;left:24px;top:36px;min-height:40px;box-sizing:border-box;display:flex;align-items:center;border-radius:12px;background:${C};color:#fff;font:italic 30px/1.15 Helvetica,Arial,sans-serif;padding:6px 18px;text-transform:uppercase;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.hero{position:absolute;left:24px;top:86px;width:1232px;height:calc(100% - 120px);overflow:hidden}.hero img{width:100%;height:100%;object-fit:cover}
.full{position:absolute;left:0;top:0;width:1280px;height:720px;object-fit:contain;background:#fff}
.yt{position:absolute;left:20px;top:20px}.yt svg{width:68px;height:48px}
.map{position:absolute;right:48px;bottom:48px;width:250px;background:${C};border-radius:12px;padding:8px;box-shadow:0 3px 10px rgba(0,0,0,.35);overflow:hidden}.map img{width:100%;height:160px;object-fit:cover;display:block;border-radius:7px}
.map2{position:absolute;right:30px;top:8px;width:210px;display:block}
.mpbox{position:absolute;left:24px;top:92px;width:830px}.mpbox img{width:100%;height:540px;object-fit:cover;display:block;border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.35)}.mpbox .mapc{color:#222;font-size:16px;padding:12px 4px 0}.mpbox.mpw img{height:400px}.mpr{position:absolute;left:24px;top:536px;width:830px;display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:2px 18px;font-size:11.5px;line-height:1.35;color:#222}.mpr .mprl>b{display:block}.mpr .mprt{grid-column:1/-1;font-weight:bold;font-size:14px;margin-top:4px}
.mpc{position:absolute;left:890px;top:92px;width:366px;display:block}.mpt{position:absolute;left:890px;top:330px;width:366px;font-size:15px;line-height:1.45;color:#222}.mpt p{margin:0 0 9px}
.mapc{color:#fff;font-size:12px;line-height:1.3;padding:6px 2px 0;text-align:left}
.inf{position:absolute;left:24px;top:96px;font-size:15px}.ir{display:grid;grid-template-columns:300px 1fr;gap:2px 14px;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.14)}
.mw{position:absolute;left:24px;top:92px;right:24px;display:flex;gap:36px}.mc{flex:1;font-size:13px;min-width:0}.mc3{font-size:12px}.mh{font-weight:bold;font-size:15px;color:${C};border-bottom:2px solid ${C};margin:10px 0 4px;padding-bottom:2px;text-transform:uppercase}.mi{display:flex;gap:10px;justify-content:space-between;padding:2px 0}.mn b{font-weight:600;color:#111}.mn span{display:block;font-size:11px;color:#555}.mp{white-space:nowrap;font-weight:600;color:#222}
.il{font-weight:bold;color:#333}.iv{color:#111}.in{grid-column:2;font-size:12px;color:#555;font-style:italic}
.cap{position:absolute;left:24px;bottom:12px;right:24px;font-size:12px;color:#333}
.txt{position:absolute;left:24px;top:92px;height:600px;overflow:hidden;font-size:13.5px;line-height:1.45;text-align:justify;columns:auto}
.txt p{margin:0 0 9px}.right{position:absolute;left:740px;top:92px}
.grid{position:relative}.ph{position:absolute;overflow:hidden;background:#bbb}.ph img{width:100%;height:100%;object-fit:cover;display:block}.ph.tx{background:#fff;display:flex;align-items:center}.ph.tx .tt{padding:14px 18px;font:20px/1.35 Helvetica,Arial,sans-serif;color:#222;width:100%}
.gal{position:absolute;left:24px;top:86px}
.ph .cap{position:absolute;left:0;right:0;bottom:0;padding:8px 12px;background:rgba(0,0,0,.58);color:#fff;font:600 16px/1.25 Helvetica,Arial,sans-serif}
.vg{position:absolute;left:24px;top:86px;width:1232px;height:616px;display:flex;flex-wrap:wrap;gap:16px 28px;justify-content:center;align-content:flex-start}.vc{display:flex;flex-direction:column;gap:8px}.vt{position:relative;display:block;background:#222;border-radius:6px;overflow:hidden}.vt img{width:100%;height:100%;object-fit:cover;display:block}.vp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}.cont{position:absolute;left:24px;bottom:16px;font:bold 20px/1 Helvetica,Arial,sans-serif;letter-spacing:1px;color:${C}}.vb{position:absolute;left:8px;bottom:8px;background:rgba(0,0,0,.65);color:#fff;font:700 13px Helvetica,Arial,sans-serif;padding:3px 8px;border-radius:4px}.vp svg{width:84px;height:60px}.vcap{font:600 17px/1.25 Helvetica,Arial,sans-serif;color:#222;text-align:center}
.rvw{position:absolute;left:24px;top:96px;right:24px;display:flex;gap:28px;align-items:flex-start}
.rvall{display:inline-flex;gap:6px;align-items:center;margin-top:14px;padding:7px 12px;border-radius:999px;border:1px solid #cfd3da;color:#333;font-size:12px;font-weight:bold;text-decoration:none;text-transform:uppercase}.rvsrc{background:#eef1f6;border-radius:999px;padding:1px 8px;font-size:11px;color:#445}.rvb{flex:none;width:210px;background:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:18px 14px;text-align:center}
.rvr{font:bold 64px/1 Helvetica,Arial,sans-serif;color:#222}.rvk{font-size:15px;color:#555;margin-top:6px}.rvp{font-size:13px;color:#333;margin-top:10px;font-weight:bold}.rvg{font-size:11px;color:#888;margin-top:4px}
.stars{display:inline-flex;gap:1px;vertical-align:middle}.stars svg{display:block}
.rvs{flex:1;display:flex;gap:16px}.rvc{display:flex;flex-direction:column;gap:16px}
.rv{position:relative;background:#fff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:16px 18px}.rvf{display:block;max-height:90px;max-width:100%;border-radius:6px;margin-top:8px}.rvl{position:absolute;right:10px;top:10px;color:#4a6fa5;display:inline-flex}
.rvh{display:flex;gap:10px;align-items:center;margin-bottom:6px}.rva{flex:none;width:34px;height:34px;border-radius:50%;background:${C};color:#fff;font:bold 17px/34px Helvetica,Arial,sans-serif;text-align:center}
.rvn{font-weight:bold;font-size:16px;color:#222}.rvm{display:flex;gap:8px;align-items:center;font-size:13px;color:#666}
.rvt{color:#333;line-height:1.38;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
.all{position:absolute;right:24px;bottom:12px;background:${C};color:#fff;text-decoration:none;font:italic 26px/50px Helvetica,Arial,sans-serif;letter-spacing:.5px;padding:0 22px 0 4px;border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.25);display:flex;align-items:center;height:50px}.all svg.ic{width:30px;height:30px;margin:0 10px 0 16px}.all svg{margin:0 14px 0 4px;border-radius:12px;flex:none}
.ppl{position:absolute;left:24px;top:90px;right:24px;display:flex;gap:24px}
.pplw{position:absolute;left:24px;top:90px;right:24px;display:flex;gap:24px}.pcol{flex:1;min-width:0;display:flex;flex-direction:column;gap:16px}
.perw{display:flex;gap:14px;font-size:11px;line-height:1.38}.perw .pph{flex:none;width:170px;height:220px}.pwt{flex:1;min-width:0}.pwt .pn{margin-top:0}.perw .pd{max-height:none;overflow:visible}
.per{font-size:10.5px;line-height:1.38}.pph{position:relative;height:200px;overflow:hidden;background:#c4c7cd}.pph img{width:100%;height:100%;object-fit:cover;display:block}
.abs .pph img{filter:grayscale(1)}.x{position:absolute;inset:0;background:linear-gradient(45deg,transparent 47%,rgba(229,57,53,.85) 47%,rgba(229,57,53,.85) 53%,transparent 53%),linear-gradient(-45deg,transparent 47%,rgba(229,57,53,.85) 47%,rgba(229,57,53,.85) 53%,transparent 53%)}
.pmap{margin-top:8px;border-radius:10px;overflow:hidden;box-shadow:0 2px 7px rgba(0,0,0,.35)}.pph .pmap img,.pmap img{width:100%;height:120px;object-fit:cover;display:block}
.plays{position:absolute;left:8px;bottom:8px;display:flex;gap:4px}.play svg{display:block}
.pn{font:italic 19px/1.2 Helvetica,Arial,sans-serif;color:#333;margin-top:6px}.pr{font-style:italic;font-size:11px;color:#555;margin-bottom:4px}
.pd{max-height:330px;overflow:hidden;color:#333}.pd p{margin:0 0 4px}.red{color:#D23A2A;font-weight:bold;margin-top:8px}
@media screen{body{zoom:var(--z,1);background:#888}.s{margin-bottom:10px}}`;
    return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><title>${esc(p.title || 'Prezentácia')}</title><style>${css}</style></head><body>${pages.map((x) => `<div class="s"><div class="wm">${wm}</div>${shiftPage(x)}</div>`).join('')}</body></html>`;
  }
  // starting board from the automatic layout: n photos → tiles in cols × 2 cells (5 = older boards, 7 = new)
  function autoBoard(photos, cols) {
    cols = cols || 5;
    const ph = photos.slice(0, cols * 2), n = ph.length, out = [];
    const split = (k) => { const b = Math.floor(cols / k), x = cols - b * k, a = []; for (let i = 0; i < k; i++) a.push(b + (i < x ? 1 : 0)); return a; };
    const mk = (m, c, r, w, h) => out.push({ id: rid('g'), c, r, w, h, t: 'photo', m, text: '' });
    if (n === 1) mk(ph[0], 0, 0, cols, 2);
    else if (n === 2) { mk(ph[0], 0, 0, cols, 1); mk(ph[1], 0, 1, cols, 1); }
    else if (n === 3) { mk(ph[0], 0, 0, cols - 2, 2); mk(ph[1], cols - 2, 0, 2, 1); mk(ph[2], cols - 2, 1, 2, 1); }
    else if (n >= 4) { let i = 0; [Math.ceil(n / 2), Math.floor(n / 2)].forEach((k, r) => { let c = 0; for (const w of split(k)) { mk(ph[i++], c, r, w, 1); c += w; } }); }
    return out;
  }
  // pás (3 × 4 políčka) vedľa textu: fotky pod sebou na celú šírku, pri viacerých po dve-tri vedľa seba
  function autoBoardSide(photos, cols, rows) {
    const n = Math.min(photos.length, cols * rows), out = [];
    const mk = (m, c, r, w, h) => out.push({ id: rid('g'), c, r, w, h, t: 'photo', m, text: '' });
    const lines = n <= rows ? n : rows;
    const per = []; for (let i = 0; i < lines; i++) per.push(Math.floor(n / lines) + (i < n % lines ? 1 : 0));
    const hs = []; { const base = Math.floor(rows / lines), x = rows - base * lines; for (let i = 0; i < lines; i++) hs.push(base + (i < x ? 1 : 0)); }
    let r = 0, k = 0;
    for (let i = 0; i < lines; i++) {
      const cnt = per[i], b = Math.floor(cols / cnt), x = cols - b * cnt; let c = 0;
      for (let j = 0; j < cnt; j++) { const w = b + (j < x ? 1 : 0); mk(photos[k++], c, r, w, hs[i]); c += w; }
      r += hs[i];
    }
    return out;
  }
  // výplň mapy štátu: jemný prechod od bielej k odtieňu spodku pozadia prezentácie
  const mapFill = (p) => { const C = col(p), b = mixTo('#d3d6dc', mixW(/^#[0-9a-f]{6}$/i.test(C || '') ? C : '#3B4D6B', 0.45), 0.14); return ['#ffffff', mixTo(b, '#ffffff', 0.35)]; };
  return { bgOf, mapFill, html, defaults, autoBoardSide, reviewsHtml, reviewsFit, KINDS, LABELS, VENUE_DEF, layout, slots, autoBoard, tileRect, GAP };
});
