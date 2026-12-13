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
  const NAME_RE = /^[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][\p{L}'’.-]*(?:\s+[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][\p{L}'’.-]*){0,3}$/u;
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const key = (s) => clean(s).toLowerCase();

  // „Ján Novák (52)“, „Ján Novák, 52 rokov“, „Ján Novák – 52“ → {name, age, rest}
  function splitName(line) {
    let t = clean(line), age = '', rest = '';
    let m = t.match(/^(.*?)\s*[(,–—-]\s*(\d{1,2})\s*(?:r\.|rokov|roky|ročn\w*|r)?\s*\)?\s*(?:[,–—:-]\s*(.*))?$/u);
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
      const cells = pg.cells.filter((c) => !rep.has(key(c.t)) && clean(c.t));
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
      const groupOf = (b, side) => {
        const cs = freeC.filter((c) => !usedC.has(c) && (side === 'below'
          ? c.y > b.y + b.h - 2 && c.y < b.y + b.h + H * 0.7 && c.x0 >= b.x - b.w * 0.15 && c.x0 < b.x + b.w * 0.7 && !small.some((o) => o !== b && o.y > b.y + b.h && c.y > o.y && c.x0 >= o.x - 4 && c.x0 < o.x + o.w)
          : c.x0 >= b.x + b.w - 2 && c.x0 < b.x + b.w + W * 0.12 && c.y > b.y - 4 && c.y < b.y + b.h + H * 0.35 && !small.some((o) => o !== b && o.x > b.x + b.w && c.x0 >= o.x)));
        return rowsOf(cs);
      };
      const ppl = [];
      for (const b of small.sort((a, c) => a.y - c.y || a.x - c.x)) {
        let best = null;
        for (const side of ['below', 'right']) {
          const g = groupOf(b, side); if (!g.length) continue;
          const nm = splitName(g[0].t); if (!nm) continue;
          if (!best || g.length > best.g.length) best = { g, nm };
        }
        if (!best) continue;
        const { g, nm } = best, lines = g.slice(1).map((r) => r.t);
        let role = nm.rest, age = nm.age || '';
        if (!role) role = roleOf(lines, small.length === 1 ? title : '');
        if (!age) { const a = ageIn(role) || (lines[0] ? ageIn(lines[0]) : ''); if (a) age = a; }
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
        sl.text = rest.filter((r) => !used.has(r)).map((r) => r.t).join('\n');
        sl.photos = imgs.map((_, i) => i);
        out.slides.push(sl); return;
      }
      const text = rest.map((r) => r.t).join('\n');
      sl.text = text; sl.photos = imgs.map((_, i) => i);
      if (n === 0) sl.kind = 'title';
      else if (imgs.length && text.length < 15) sl.kind = 'photos';      // fotogaléria nemá text – stránka s odsekmi ostane „Text a fotky“
      if (!title && !text && !imgs.length) return;
      out.slides.push(sl);
    });
    const first = out.slides.find((s) => s.page === 0);
    out.title = first && first.title ? first.title : sub;
    if (!out.sub && first && first.kind === 'title' && first.text && first.text.split('\n')[0].length <= 80) out.sub = first.text.split('\n')[0];
    return out;
  }
  return { analyze, splitName, rowsOf };
});
