// RDPresImport.analyze(pages) – reads a casting presentation exported to PDF and splits it into the app's editable format
// (like the scenario import from PDF): name of the presentation, slides by kind (title / people / info / photos / text),
// characters (photo + name, age, role, description) and venue fields („Štítok: hodnota“ or two columns).
// pages: [{ W, H, cells: [{ t, x0, x1, y, size }], imgs: [{ x, y, w, h }] }] in page pixels (top-left origin), from app.js (pdf.js).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.RDPresImport = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const PEOPLE_RE = /postav|účinkuj|ucinkuj|obsaden|personál|personal|zamestnan|majite|rodin|tím\b|team|ľudia|ludia|protagon|cast\b|kandid/i;
  const INFO_RE = /údaje|udaje|info|fakty|základn|zakladn|o podniku|parametr/i;
  const ROLE_RE = /majite|spolumaj|konate|kuchár|kuchar|šéf|sef|čašn|casn|servír|servir|barman|recepčn|recepcn|manažér|manazer|manžel|manzel|partner|syn\b|dcér|dcer|otec|mama|matka|brat|sestra|zamestnan|pomocn|upratov|brigád|brigad|pekár|pekar|cukrár|cukrar|vedúc|veduc|someliér|hostiteľ|investor|nájomc|kamarát|priateľ|kolega|babka|dedo|teta|strýk|moderátor/i;
  const ABSENT_RE = /nebude\s+účinkovať|nebude\s+ucinkovat/i;
  const TOK = "[„\"“”']?[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][\\p{L}'’.-]*[“”\"']?";
  const NAME_RE = new RegExp(`^${TOK}(?:\\s+${TOK}){0,3}$`, 'u');
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const key = (s) => clean(s).toLowerCase();

  // „Ján Novák (52)“, „Ján Novák, 52 rokov“, „Ján Novák – 52“ → {name, age, rest}
  function splitName(line) {
    let t = clean(line), age = '', rest = '';
    let m = t.match(/^(.*?)\s*[(,–—-]\s*(\d{1,2}\??)\s*(?:r\.|rokov|roky|ročn\w*|r)?\s*\)?\s*(?:[,–—:-]\s*(.*))?$/u);
    if (m && m[1]) { t = m[1].trim(); age = m[2]; rest = (m[3] || '').trim(); }
    else { m = t.match(/^(.*?)\s*[–—:-]\s+(.+)$/u); if (m) { t = m[1].trim(); rest = m[2].trim(); } }
    if (!t || t.length > 50 || /[.!?;]$/.test(t) || !NAME_RE.test(t) || t.split(' ').length > 4) return null;
    if (/^(snímka|strana|fotogal|postavy|základné|o podniku|kontakt|adresa)\b/i.test(t)) return null;
    return { name: t, age, rest };
  }
  const ageIn = (s) => { const m = String(s).match(/\b(\d{1,2})\s*(?:rokov|roky|ročn\w*|r\.)/i); return m ? m[1] : ''; };

  // rola (pozícia): krátky riadok pod menom, prvá veta popisu („Majiteľ a šéfkuchár. Reštauráciu…“) alebo nadpis strany s jednou postavou („Majiteľ“)
  const GENERIC_RE = /postav|účinkuj|ucinkuj|obsaden|tím\b|team|ľudia|ludia|\bcast\b|kandid|protagon/i;
  function roleOf(lines, title) {
    if (!lines.length && !title) return '';
    const l0 = lines[0] || '';
    if (l0 && l0.length <= 45 && !/[.!?]$/.test(l0) && (ROLE_RE.test(l0) || lines.length > 1)) return lines.shift();
    // the sentence/clause must START with a position („Majiteľ a šéfkuchár.“, „Šéfkuchár od roku 2019, …“) – not „Prevádzku vedie sama.“
    const lead = (t) => ROLE_RE.test(t.split(/\s+/).slice(0, 2).join(' '));
    const m = l0.match(/^(.{2,45}?)[.!;](?:\s+|$)(.*)$/s);
    if (m && lead(m[1]) && m[1].split(/\s+/).length <= 6) { if (m[2].trim()) lines[0] = m[2].trim(); else lines.shift(); return m[1].trim(); }
    const c = l0.match(/^([^,.;]{2,40}),/);
    if (c && lead(c[1])) return c[1].trim();      // rola z úvodu vety, veta ostáva v popise
    if (title && title.length <= 40 && ROLE_RE.test(title) && !GENERIC_RE.test(title)) return title.charAt(0) + title.slice(1).toLowerCase();
    return '';
  }
  // cells (pieces of text) → rows on one baseline
  function rowsOf(cells) {
    const cs = cells.slice().sort((a, b) => a.y - b.y || a.x0 - b.x0), rows = [];
    for (const c of cs) {
      const r = rows.find((q) => Math.abs(q.y - c.y) <= Math.max(2, Math.min(q.size, c.size) * 0.35));
      if (r) { r.cells.push(c); r.size = Math.max(r.size, c.size); } else rows.push({ y: c.y, size: c.size, cells: [c] });
    }
    for (const r of rows) { r.cells.sort((a, b) => a.x0 - b.x0); r.x0 = r.cells[0].x0; r.x1 = Math.max(...r.cells.map((c) => c.x1)); r.t = clean(r.cells.map((c) => c.t).join(' ')); }
    return rows.filter((r) => r.t);
  }

  // rows → paragraphs: wrapped lines are joined, a new paragraph starts after a bigger gap, after a short last line or at a bullet; bullets stay one per line
  const BUL = /^\s*(?:[•·▪●◦–—-]|\d{1,2}[.)])\s+/;
  function paragraphs(rows) {
    rows = rows.slice().sort((a, b) => a.y - b.y || a.x0 - b.x0);
    if (rows.length < 2) return rows.map((r) => r.t).join('\n');
    const gaps = []; for (let i = 1; i < rows.length; i++) { const g = rows[i].y - rows[i - 1].y; if (g > 0) gaps.push(g); }
    const step = gaps.length ? gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length / 2)] : 0;
    const x1 = Math.max(...rows.map((r) => r.x1)), x0 = Math.min(...rows.map((r) => r.x0)), full = (x1 - x0) * 0.8;
    const out = []; let cur = '', prev = null;
    for (const r of rows) {
      let brk = !prev;
      if (prev) {
        const gap = r.y - prev.y, head = r.size > prev.size * 1.15 || prev.size > r.size * 1.15 || (prev.t.length < 60 && prev.t === prev.t.toUpperCase() && /[A-ZÁČĎÉÍĹĽŇÓŔŠŤÚÝŽ]/.test(prev.t));
        brk = BUL.test(r.t) || head || (step && gap > step * 1.45) || (prev.x1 - prev.x0 < full && /[.!?:)“"”]$/.test(prev.t));
      }
      if (brk) { if (cur) out.push({ t: cur, b: BUL.test(cur) }); cur = r.t; } else cur += (/[a-zá-žA-ZÁ-Ž]-$/.test(cur) ? '' : ' ') + r.t;
      prev = r;
    }
    if (cur) out.push({ t: cur, b: BUL.test(cur) });
    return out.map((q, i) => (i ? (q.b && out[i - 1].b ? '\n' : '\n\n') : '') + q.t).join('');
  }
  // text in two columns (rows with a wide gap between cells): the left column first, then the right one
  function flow(rows, W) {
    const bs = [];
    for (const r of rows) for (let i = 1; i < r.cells.length; i++) if (r.cells[i].x0 - r.cells[i - 1].x1 > W * 0.1) bs.push((r.cells[i].x0 + r.cells[i - 1].x1) / 2);
    if (bs.length < 4) return paragraphs(rows);
    bs.sort((a, b) => a - b); const bx = bs[Math.floor(bs.length / 2)];
    const L = [], R = [];
    for (const r of rows) for (const c of r.cells) (c.x0 < bx ? L : R).push(c);
    return [paragraphs(rowsOf(L)), paragraphs(rowsOf(R))].filter(Boolean).join('\n\n');
  }
  // photos in reading order: row by row (images with similar top edge = one row), left to right
  function readOrder(imgs) {
    const ix = imgs.map((_, i) => i).sort((a, b) => imgs[a].y - imgs[b].y), rows = [];
    for (const i of ix) { const r = rows.find((q) => Math.abs(imgs[q[0]].y - imgs[i].y) < Math.min(imgs[q[0]].h, imgs[i].h) * 0.4); if (r) r.push(i); else rows.push([i]); }
    return rows.flatMap((r) => r.sort((a, b) => imgs[a].x - imgs[b].x));
  }

  // one page of the PDF (pdf.js): text cells with position and size, visible pictures (clip), links (videos) – page pixels, page 2560 px wide
  async function pageInfo(lib, pg) {
    const OP = lib.OPS, v0 = pg.getViewport({ scale: 1 }), sc = 2560 / v0.width, vp = pg.getViewport({ scale: sc });
    const W = Math.round(vp.width), H = Math.round(vp.height);
    // where the pictures are visible: image square × transformation, cut by the clipping path (a photo „cover“ in a frame is bigger than the frame)
    const ol = await pg.getOperatorList(); const boxes = []; let ctm = [1, 0, 0, 1, 0, 0], clip = [0, 0, W, H], path = null; const st = [];
    const bb = (m, pts) => { const q = pts.map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); return [Math.min(...q.map((v) => v[0])), Math.min(...q.map((v) => v[1])), Math.max(...q.map((v) => v[0])), Math.max(...q.map((v) => v[1]))]; };
    const isect = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
    for (let i = 0; i < ol.fnArray.length; i++) {
      const fn = ol.fnArray[i], ar = ol.argsArray[i];
      if (fn === OP.save) st.push([ctm.slice(), clip.slice()]); else if (fn === OP.restore) { const t = st.pop(); if (t) [ctm, clip] = t; else { ctm = [1, 0, 0, 1, 0, 0]; clip = [0, 0, W, H]; } }
      else if (fn === OP.transform) ctm = lib.Util.transform(ctm, ar);
      else if (fn === OP.constructPath) { const mm = ar[2]; path = mm && mm.length === 4 ? bb(lib.Util.transform(vp.transform, ctm), [[mm[0], mm[2]], [mm[1], mm[3]], [mm[0], mm[3]], [mm[1], mm[2]]]) : null; }
      else if ((fn === OP.clip || fn === OP.eoClip) && path) clip = isect(clip, path);
      else if (fn === OP.paintImageXObject || fn === OP.paintInlineImageXObject || fn === OP.paintJpegXObject) {
        const [x0, y0, x1, y1] = isect(bb(lib.Util.transform(vp.transform, ctm), [[0, 0], [1, 0], [0, 1], [1, 1]]), clip);
        const w = x1 - x0, hh = y1 - y0;
        if (w >= 120 && hh >= 120 && w * hh < W * H * 0.97) boxes.push({ x: x0, y: y0, w, h: hh });
      }
    }
    const uniq = []; for (const b of boxes) if (!uniq.some((u) => Math.abs(u.x - b.x) < 12 && Math.abs(u.y - b.y) < 12 && Math.abs(u.w - b.w) < 24 && Math.abs(u.h - b.h) < 24)) uniq.push(b);
    // a picture inside a bigger one (e.g. a play icon on a photo) is not a photo of its own
    const imgs = uniq.filter((b) => !uniq.some((o) => o !== b && o.w * o.h > b.w * b.h && b.x >= o.x - 2 && b.y >= o.y - 2 && b.x + b.w <= o.x + o.w + 2 && b.y + b.h <= o.y + o.h + 2))
      .sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 12).sort((a, b) => (Math.round(a.y / 60) - Math.round(b.y / 60)) || a.x - b.x);
    // text pieces: items on one baseline close to each other = one cell
    const tc = await pg.getTextContent(), its = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim() || !it.transform) continue;      // a space item spans the gap between columns – without it label and value stay apart
      const m = lib.Util.transform(vp.transform, it.transform), size = Math.hypot(m[2], m[3]) || 1;
      its.push({ t: it.str, x0: m[4], x1: m[4] + (it.width || 0) * sc, y: m[5], size });
    }
    its.sort((a, b) => (Math.abs(a.y - b.y) <= Math.min(a.size, b.size) * 0.3 ? 0 : a.y - b.y) || a.x0 - b.x0);
    const cells = [];
    for (const it of its) {
      const c = cells[cells.length - 1];
      if (c && Math.abs(c.y - it.y) <= Math.min(c.size, it.size) * 0.3 && it.x0 - c.x1 < Math.max(c.size, it.size) * 0.9 && it.x0 >= c.x0) {
        const gap = it.x0 - c.x1; c.t += (gap > c.size * 0.15 && !/\s$/.test(c.t) && !/^\s/.test(it.t) ? ' ' : '') + it.t; c.x1 = Math.max(c.x1, it.x1); c.size = Math.max(c.size, it.size);
      } else cells.push(Object.assign({}, it));
    }
    // links (Keynote draws a round play button as many thin link strips) → one box per address and place
    const links = [];
    try {
      for (const a of await pg.getAnnotations()) {
        const url = a.url || a.unsafeUrl; if (!url || !a.rect) continue;
        const r = vp.convertToViewportRectangle(a.rect), b = { x0: Math.min(r[0], r[2]), y0: Math.min(r[1], r[3]), x1: Math.max(r[0], r[2]), y1: Math.max(r[1], r[3]) };
        const o = links.find((l) => l.url === url && b.x0 <= l.x1 + 20 && b.x1 >= l.x0 - 20 && b.y0 <= l.y1 + 20 && b.y1 >= l.y0 - 20);
        if (o) { o.x0 = Math.min(o.x0, b.x0); o.y0 = Math.min(o.y0, b.y0); o.x1 = Math.max(o.x1, b.x1); o.y1 = Math.max(o.y1, b.y1); } else links.push(Object.assign({ url }, b));
      }
    } catch (_) {}
    return { W, H, cells: cells.filter((c) => c.t.trim()), imgs, links };
  }

  function analyze(pages) {
    // text that repeats on most pages = watermark / subtitle of the presentation (not content)
    const cnt = new Map();
    for (const pg of pages) for (const k of new Set(pg.cells.map((c) => key(c.t)).filter((k) => k.length > 1))) cnt.set(k, (cnt.get(k) || 0) + 1);
    const minRep = Math.max(3, Math.ceil(pages.length * 0.6));
    const rep = new Set(pages.length >= 3 ? [...cnt].filter(([, n]) => n >= minRep).map(([k]) => k) : []);
    let sub = '', subSize = 1e9;
    for (const pg of pages) for (const c of pg.cells) if (rep.has(key(c.t)) && c.size < subSize && c.y < pg.H * 0.15) { sub = clean(c.t); subSize = c.size; }

    const out = { title: '', sub, slides: [] };
    pages.forEach((pg, n) => {
      // repeated text (watermark, line above the title) is dropped – except on the first page, where the title bar often repeats the name of the place
      const cells = pg.cells.filter((c) => (n === 0 ? c.size < 150 : !rep.has(key(c.t))) && clean(c.t));
      const rows = rowsOf(cells);
      const W = pg.W, H = pg.H;
      // title: the biggest row in the upper part of the page (whole page on the first one)
      const cand = rows.filter((r) => n === 0 || r.y < H * 0.3);
      const mx = Math.max(0, ...cand.map((r) => r.size));
      const body = rows.length ? rows.map((r) => r.size).sort((a, b) => a - b)[Math.floor(rows.length / 2)] : 0;
      let tRow = mx > body * 1.15 || rows.length <= 2 ? cand.find((r) => r.size >= mx * 0.92) : null;
      if (!tRow && n === 0) tRow = rows[0] || null;
      const title = tRow ? tRow.t : '';
      const rest = rows.filter((r) => r !== tRow);
      const sl = { page: n, kind: 'text', title, text: '', photos: [], people: [], fields: [] };

      // people: a portrait-sized picture with a name right below it (or right next to it) and text after the name
      const imgs = pg.imgs.slice();
      const small = imgs.filter((b) => b.w < W * 0.5 && b.h > H * 0.12);
      const tCells = new Set(tRow ? tRow.cells : []), freeC = cells.filter((c) => !tCells.has(c)), usedC = new Set();
      // the next photo under this one (in the same column) ends its text – otherwise two people one under another melt into one
      const nextBelow = (b) => Math.min(Infinity, ...small.filter((o) => o !== b && o.y > b.y + b.h * 0.5 && o.x < b.x + b.w && o.x + o.w > b.x).map((o) => o.y));
      const rightOf = (b, c, reach) => c.x0 >= b.x + b.w - 2 && c.x0 < b.x + b.w + W * 0.12 && c.y > b.y - 4 && c.y < Math.min(b.y + b.h + H * reach, nextBelow(b) - 4) && !small.some((o) => o !== b && ((o.x > b.x + b.w && c.x0 >= o.x - 4) || (c.x0 >= o.x - 8 && c.x0 < o.x + o.w * 0.5 && c.y > o.y + o.h - 2 && c.y < o.y + o.h + H * 0.25)));      // nie text pod susednou fotkou
      const groupOf = (b, side) => {
        const cs = freeC.filter((c) => !usedC.has(c) && (side === 'below'
          ? c.y > b.y + b.h - 2 && c.y < b.y + b.h + H * 0.7 && c.x0 >= b.x - b.w * 0.15 && c.x0 < b.x + b.w * 0.7 && !small.some((o) => o !== b && o.y > b.y + b.h && c.y > o.y && c.x0 >= o.x - 4 && c.x0 < o.x + o.w)
          : rightOf(b, c, 0.35)));
        const rs = rowsOf(cs), k = rs.findIndex((r, i) => i > 0 && (splitName(r.t) || {}).age);      // ďalšie „Meno (vek)“ = ďalšia postava
        return k > 0 ? rs.slice(0, k) : rs;
      };
      const ppl = [];
      for (const b of small.sort((a, c) => a.y - c.y || a.x - c.x)) {
        let best = null;
        for (const side of ['below', 'right']) {
          const g = groupOf(b, side); if (!g.length) continue;
          const nm = splitName(g[0].t); if (!nm) continue;
          if (side === 'right' && g[0].y > b.y + b.h * 0.6) continue;      // meno vedľa fotky je hore pri nej
          if (!best || g.length > best.g.length) best = { g, nm, side };
        }
        if (!best) continue;
        const { g, nm, side } = best, lines = g.slice(1).map((r) => r.t);
        let role = nm.rest, age = nm.age || '';
        if (!role) role = roleOf(lines, small.length === 1 ? title : '');
        if (!age) age = ageIn(role);      // vek iba z mena alebo pozície – „žije tu 30 rokov“ v popise nie je vek
        // name + position under the photo, the description to the right of it (Majitelia)
        if (side === 'below' && !lines.length) {
          const rc = freeC.filter((c) => !usedC.has(c) && !g.some((r) => r.cells.includes(c)) && rightOf(b, c, 0.4));
          const rr = rowsOf(rc); if (rr.length && !splitName(rr[0].t)) { lines.push(...rr.map((x) => x.t)); rc.forEach((c) => usedC.add(c)); }
        }
        const absent = lines.some((l) => ABSENT_RE.test(l));
        ppl.push({ name: nm.name, age, role: clean(role).slice(0, 120), desc: lines.filter((l) => !ABSENT_RE.test(l)).join('\n'), absent, img: imgs.indexOf(b) });
        g.forEach((r) => r.cells.forEach((c) => usedC.add(c)));
      }
      // people without photos: names „Ján Novák (52)“ (side by side in columns or one under another) start a person, the text under a name belongs to it
      if (!ppl.length) {
        const pt = PEOPLE_RE.test(title);
        const anc = freeC.filter((c) => { const nm = splitName(c.t); return nm && (nm.age || (pt && (nm.rest || c.size > body * 1.1))); }).sort((x, y) => x.y - y.y || x.x0 - y.x0);
        if (anc.length >= 2 || (anc.length === 1 && pt)) {
          const same = (x, y) => Math.abs(x.y - y.y) <= Math.min(x.size, y.size) * 0.5;
          const right = (a) => { const n = anc.filter((o) => o !== a && same(o, a) && o.x0 > a.x0).sort((x, y) => x.x0 - y.x0)[0]; return n ? n.x0 - 4 : W; };
          const own = new Map(anc.map((a) => [a, []]));
          for (const c of freeC) {
            if (own.has(c)) continue;
            const a = anc.filter((o) => o.y - o.size * 0.5 <= c.y && c.x0 >= o.x0 - 8 && c.x0 < right(o)).sort((x, y) => y.y - x.y)[0];
            if (a) own.get(a).push(c);
          }
          for (const a of anc) {
            const nm = splitName(a.t), lines = rowsOf(own.get(a)).map((r) => r.t);
            let role = nm.rest;
            if (!role) role = roleOf(lines, small.length === 1 ? title : '');
            ppl.push({ name: nm.name, age: nm.age || ageIn(role), role: clean(role).slice(0, 120), desc: lines.filter((l) => !ABSENT_RE.test(l)).join('\n'), absent: lines.some((l) => ABSENT_RE.test(l)), img: -1 });
            usedC.add(a); own.get(a).forEach((c) => usedC.add(c));
          }
        }
      }
      const leftover = () => rowsOf(freeC.filter((c) => !usedC.has(c))).map((r) => r.t).join('\n');
      if (ppl.length && (ppl.length >= 2 || PEOPLE_RE.test(title) || ppl[0].desc)) {
        sl.kind = 'people'; sl.people = ppl;
        // play buttons (Vimeo links) lie on the person's photo or right next to it → the person's videos
        const pl = pg.links || [], taken = new Set();
        for (const q of ppl) {
          q.videos = [];
          if (q.img < 0) continue;
          const o = imgs[q.img], m = Math.max(o.w, o.h) * 0.12;
          for (const l of pl) if (!taken.has(l)) { const cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2; if (cx >= o.x - m && cx <= o.x + o.w + m && cy >= o.y - m && cy <= o.y + o.h + m) { q.videos.push(l.url); taken.add(l); } }
        }
        const free = pl.filter((l) => !taken.has(l));
        if (free.length && ppl.length === 1 && !ppl[0].videos.length) ppl[0].videos = free.map((l) => l.url);
        sl.text = leftover();
        sl.photos = imgs.map((_, i) => i).filter((i) => !ppl.some((q) => q.img === i));
        out.slides.push(sl); return;
      }

      const used = new Set();
      // fields: „Štítok: hodnota“ or a row of two columns (label | value), a smaller row under the value = note
      const fields = []; let lastF = null, valX = 0;
      for (const r of rest) {
        const m = r.cells.length === 1 && r.t.match(/^([^:]{2,40}):\s*(.{1,300})$/);
        if (m && !/^https?$/i.test(m[1].trim())) { lastF = { label: m[1].trim(), value: m[2].trim(), note: '' }; fields.push(lastF); used.add(r); continue; }
        if (r.cells.length >= 2 && r.cells[0].t.length <= 40 && r.cells[1].x0 - r.cells[0].x1 > r.size) {
          lastF = { label: clean(r.cells[0].t).replace(/:$/, ''), value: clean(r.cells.slice(1).map((c) => c.t).join(' ')), note: '' }; valX = r.cells[1].x0; fields.push(lastF); used.add(r); continue;
        }
        if (lastF && valX && Math.abs(r.x0 - valX) < 8 && r.size < body * 1.01) { lastF.note += (lastF.note ? ' ' : '') + r.t; used.add(r); continue; }
        lastF = null;
      }
      if (fields.length >= 3 || (fields.length >= 2 && INFO_RE.test(title))) {
        sl.kind = 'info'; sl.fields = fields;
        sl.text = paragraphs(rest.filter((r) => !used.has(r)));
        sl.photos = readOrder(imgs);
        out.slides.push(sl); return;
      }
      const text = flow(rest, W);
      sl.text = text; sl.photos = readOrder(imgs);
      if (n === 0) sl.kind = 'title';
      else if (imgs.length && text.length < 15) sl.kind = 'photos';      // fotogaléria nemá text – stránka s odsekmi ostane „Text a fotky“
      if (n === 0 && tRow) {      // line(s) above the title = the place (town) → address of the title slide (map + search of reviews)
        const above = rest.filter((r) => r.y < tRow.y - 1);
        if (above.length) { sl.addr = above.map((r) => r.t).join(', ').slice(0, 200); sl.text = paragraphs(rest.filter((r) => !above.includes(r))); }
      }
      if (n === 0 && (pg.links || []).length) sl.link = pg.links[0].url;      // play button on the title page = the presentation video
      if (!title && !text && !imgs.length) return;
      out.slides.push(sl);
    });
    const first = out.slides.find((s) => s.page === 0);
    out.title = first && first.title ? first.title : sub;
    if (!out.sub && first && first.kind === 'title' && first.text && first.text.split('\n')[0].length <= 80) out.sub = first.text.split('\n')[0];
    return out;
  }
  return { analyze, pageInfo, splitName, rowsOf };
});
