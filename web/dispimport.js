// Rundown Companion – import of existing dispozície (Excel .xlsx or PDF) → a table (p.dispo.imported) + header, crew, cars, hotels
(function (root) {
  'use strict';
  const RD = root.RD;
  const clean = (s) => String(s == null ? '' : s).replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
  const fold = (s) => clean(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const PHONE = /^\+?\(?\d[\d\s/().-]{6,}\d$/;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const TIME = /^(\d{1,2})[:.](\d{2})(\s*(?:[-–]\s*\d{1,2}[:.]\d{2}|h))?$/;
  const iso = (d, m, y) => `${y.length === 2 ? '20' + y : y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  function dateOf(s) {
    const m = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{2,4})/.exec(s || '');
    return m ? iso(m[1], m[2], m[3]) : '';
  }
  const normTime = (s) => { const m = TIME.exec(clean(s)); return m ? `${Number(m[1])}:${m[2]}` : clean(s); };

  // ---------- XLSX → rows of cells ----------
  const xmlText = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&amp;/g, '&');
  const colNum = (ref) => { const l = /^[A-Z]+/.exec(ref)[0]; let n = 0; for (const c of l) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
  async function xlsxSheets(buf, onlyFirst) {
    const zip = await root.RDImport.unzip(buf);
    const td = new TextDecoder();
    const get = async (n) => { const d = await zip.get(n); return d ? td.decode(d) : ''; };
    const ss = [];
    const sst = await get('xl/sharedStrings.xml');
    for (const m of sst.matchAll(/<si>([\s\S]*?)<\/si>/g)) ss.push([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => xmlText(t[1])).join(''));
    // sheets in the workbook order (name + path)
    const sheets = [];
    const wb = await get('xl/workbook.xml'), rels = await get('xl/_rels/workbook.xml.rels');
    for (const sm of wb.matchAll(/<sheet\b([^>]*)\/?>/g)) {
      const at = sm[1], rid = (/r:id="([^"]+)"/.exec(at) || [])[1], nm = xmlText((/\bname="([^"]*)"/.exec(at) || [])[1] || '');
      let tgt = ''; for (const rm of rels.matchAll(/<Relationship\b([^>]*)\/?>/g)) { if (new RegExp(`Id="${rid}"`).test(rm[1])) tgt = (/Target="([^"]+)"/.exec(rm[1]) || [])[1] || ''; }
      let path = tgt ? (tgt.startsWith('/') ? tgt.slice(1) : 'xl/' + tgt.replace(/^\.\//, '')) : '';
      if (path && zip.names.includes(path)) sheets.push({ name: nm, path });
    }
    if (!sheets.length) { const f = zip.names.filter((n) => /^xl\/worksheets\/sheet\d*\.xml$/.test(n)).sort(); for (const n of f) sheets.push({ name: n.replace(/^.*\//, '').replace(/\.xml$/, ''), path: n }); }
    if (!sheets.length) throw new Error('V súbore nie je hárok.');
    // date formats (numbers in date cells → date)
    const styles = await get('xl/styles.xml');
    const fmts = {}; for (const m of styles.matchAll(/<numFmt [^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g)) fmts[m[1]] = m[2];
    const xfs = []; const cx = /<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/.exec(styles);
    if (cx) for (const m of cx[1].matchAll(/<xf\b[^>]*>/g)) xfs.push(Number((/numFmtId="(\d+)"/.exec(m[0]) || [])[1]) || 0);
    const kindOf = (s) => { const id = xfs[Number(s) || 0] || 0; const f = fmts[id] || ''; if ((id >= 14 && id <= 17) || id === 22 || /[dy]/i.test(f.replace(/"[^"]*"/g, ''))) return 'date'; if ((id >= 18 && id <= 21) || /h/i.test(f.replace(/"[^"]*"/g, ''))) return 'time'; return ''; };
    const out = [];
    for (const sh of onlyFirst ? sheets.slice(0, 1) : sheets) {
    const xml = await get(sh.path);
    const rows = [];
    for (const rm of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const rn = Number((/\br="(\d+)"/.exec(rm[1]) || [])[1]) || rows.length + 1;
      const cells = [];
      for (const cm of (rm[2] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const at = cm[1], body = cm[2] || '';
        const ref = (/\br="([A-Z]+\d+)"/.exec(at) || [])[1]; if (!ref) continue;
        const t = (/\bt="(\w+)"/.exec(at) || [])[1], s = (/\bs="(\d+)"/.exec(at) || [])[1];
        const v = (/<v>([\s\S]*?)<\/v>/.exec(body) || [])[1];
        let val = '';
        if (t === 's') val = ss[Number(v)] || '';
        else if (t === 'inlineStr') val = [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => xmlText(x[1])).join('');
        else if (v != null) {
          val = xmlText(v);
          const n = Number(val), k = !t || t === 'n' ? kindOf(s) : '';
          if (isFinite(n) && (k === 'date' || k === 'time')) {
            const day = Math.floor(n), frac = n - day;
            const dt = new Date(Date.UTC(1899, 11, 30) + day * 86400000);
            const dpart = day > 0 ? `${dt.getUTCDate()}. ${dt.getUTCMonth() + 1}. ${dt.getUTCFullYear()}` : '';
            const mins = Math.round(frac * 1440), tpart = frac > 0 ? `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}` : '';
            val = k === 'time' && !dpart ? tpart : [dpart, tpart].filter(Boolean).join(' ');
          }
        }
        cells[colNum(ref)] = clean(val);
      }
      rows[rn - 1] = cells;
    }
    out.push({ name: sh.name, rows: Array.from(rows, (r) => Array.from(r || [], (c) => c || '')) });
    }
    return out;
  }
  async function xlsxRows(buf) { return (await xlsxSheets(buf, true))[0].rows; }

  // ---------- PDF → rows of cells ----------
  // table borders (thin filled rectangles or stroked lines) give the cells; text outside of borders goes by lines and gaps
  async function pdfRows(buf, onProgress) {
    const lib = await root.RDImport.loadPdfjs();
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const OPS = lib.OPS, out = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const pg = await doc.getPage(n);
      const vb = pg.getViewport({ scale: 1 }).viewBox, W = vb[2], H = vb[3];
      const ol = await pg.getOperatorList();
      const hl = [], vl = []; let path = null, ctm = [1, 0, 0, 1, 0, 0]; const stack = [];
      const mul = (m, q) => [m[0] * q[0] + m[1] * q[2], m[0] * q[1] + m[1] * q[3], m[2] * q[0] + m[3] * q[2], m[2] * q[1] + m[3] * q[3], m[4] * q[0] + m[5] * q[2] + q[4], m[4] * q[1] + m[5] * q[3] + q[5]];
      const tp = (x, y) => [ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]];
      const line = (b, stroke) => { const w = b.x1 - b.x0, h = b.y1 - b.y0, t = stroke ? 0.5 : 0; if (h <= 2.2 && w > 4) hl.push({ x0: b.x0, x1: b.x1, y: (b.y0 + b.y1) / 2 }); else if (w <= 2.2 && h > 4) vl.push({ y0: b.y0 - t, y1: b.y1 + t, x: (b.x0 + b.x1) / 2 }); else if (stroke && w > 4 && h > 4) { hl.push({ x0: b.x0, x1: b.x1, y: b.y0 }, { x0: b.x0, x1: b.x1, y: b.y1 }); vl.push({ y0: b.y0, y1: b.y1, x: b.x0 }, { y0: b.y0, y1: b.y1, x: b.x1 }); } };
      for (let i = 0; i < ol.fnArray.length; i++) {
        const f = ol.fnArray[i], a = ol.argsArray[i];
        if (f === OPS.save) { stack.push(ctm); continue; }
        if (f === OPS.restore) { ctm = stack.pop() || ctm; continue; }
        if (f === OPS.transform) { ctm = mul(a, ctm); continue; }
        if (f === OPS.constructPath) { const mm = a[2]; if (mm && mm.length === 4) { const p1 = tp(mm[0], mm[2]), p2 = tp(mm[1], mm[3]); path = { x0: Math.min(p1[0], p2[0]), x1: Math.max(p1[0], p2[0]), y0: Math.min(p1[1], p2[1]), y1: Math.max(p1[1], p2[1]) }; } else path = null; }
        else if ((f === OPS.fill || f === OPS.eoFill) && path) { line(path, false); path = null; }
        else if ((f === OPS.stroke || f === OPS.closeStroke || f === OPS.fillStroke || f === OPS.eoFillStroke) && path) { line(path, true); path = null; }
      }
      const tc = await pg.getTextContent();
      const items = [];
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const x = it.transform[4], y = it.transform[5], size = Math.abs(it.transform[3]) || Math.abs(it.transform[0]) || 9;
        if (y < 18 || y > H - 18) continue;
        items.push({ str: it.str, x0: x, x1: x + it.width, y, size, cy: y + size * 0.3, cx: x + Math.min(it.width, 30) / 2 });
      }
      // the cell of each text item: nearest border above / below / left / right
      for (const t of items) {
        const above = hl.filter((l) => l.y > t.cy && l.x0 <= t.cx + 1 && l.x1 >= t.cx - 1).sort((a, b) => a.y - b.y)[0];
        const below = hl.filter((l) => l.y < t.cy && l.x0 <= t.cx + 1 && l.x1 >= t.cx - 1).sort((a, b) => b.y - a.y)[0];
        const left = vl.filter((l) => l.x <= t.x0 + 1.5 && l.y0 <= t.cy && l.y1 >= t.cy).sort((a, b) => b.x - a.x)[0];
        const right = vl.filter((l) => l.x >= t.x0 + 1.5 && l.y0 <= t.cy && l.y1 >= t.cy).sort((a, b) => a.x - b.x)[0];
        t.cell = above && below && left && right && above.y - below.y < 400 ? { top: above.y, bot: below.y, left: left.x, right: right.x } : null;
      }
      // join the items of one cell (or of a free line) into text: same baseline = spaces by gap, next baseline = new line
      const join = (list) => {
        list.sort((a, b) => (Math.abs(a.y - b.y) > a.size * 0.5 ? b.y - a.y : a.x0 - b.x0));
        let s = '', last = null;
        for (const t of list) {
          if (last) s += Math.abs(t.y - last.y) > last.size * 0.5 ? '\n' : t.x0 - last.x1 > t.size * 0.12 && !/\s$/.test(s) && !/^[\s,.;:)]/.test(t.str) ? ' ' : '';
          s += t.str; last = t;
        }
        return clean(s);
      };
      const rows = [];
      const cells = new Map();
      for (const t of items.filter((t) => t.cell)) { const k = `${Math.round(t.cell.top)}|${Math.round(t.cell.left)}`; if (!cells.has(k)) cells.set(k, { c: t.cell, items: [] }); cells.get(k).items.push(t); }
      for (const { c, items: its } of cells.values()) {
        let row = rows.find((r) => !r.free && Math.abs(r.top - c.top) < 1.5);
        if (!row) { row = { top: c.top, y: c.top, cells: [] }; rows.push(row); }
        row.cells.push({ x: c.left, x1: c.right, text: join(its), items: its });
      }
      // free text: lines by baseline, cells by big gaps
      const free = items.filter((t) => !t.cell).sort((a, b) => b.y - a.y);
      const lines = [];
      for (const t of free) { let L = lines.find((l) => Math.abs(l.y - t.y) < 2); if (!L) { L = { y: t.y, items: [] }; lines.push(L); } L.items.push(t); }
      for (const L of lines) {
        L.items.sort((a, b) => a.x0 - b.x0);
        const parts = []; let cur = null;
        for (const t of L.items) { if (cur && t.x0 - cur.x1 < t.size * 0.6) { cur.items.push(t); cur.x1 = Math.max(cur.x1, t.x1); } else { cur = { x: t.x0, x1: t.x1, items: [t] }; parts.push(cur); } }
        rows.push({ free: true, y: L.y + L.items[0].size, cells: parts.map((p) => ({ x: p.x, x1: p.x1, text: join(p.items), items: p.items })) });
      }
      rows.sort((a, b) => b.y - a.y);
      for (const r of rows) { r.cells.sort((a, b) => a.x - b.x); out.push({ pdf: true, W, free: !!r.free, cells: r.cells }); }
      if (onProgress) onProgress(n, doc.numPages);
    }
    return out;
  }

  // ---------- rows → dispozície ----------
  const HEAD = { date: /^(kedy|dátum|datum|deň|den)\b/i, time: /^(čas|cas|kedy|time)\b/i, text: /^(výkon|vykon|program|činnosť|cinnost|popis|aktivita)/i, who: /^(zodpovedn|kto|účinkuj|ucinkuj|štáb|stab)/i };
  const isHeader = (cells) => { const t = cells.map(fold).join(' | '); return /vykon|program|cinnost/.test(t) && /(cas|kedy|datum)/.test(t); };
  const DAYRX = /^(de[ňn]\s*\d+|\d+\.\s*de[ňn]|day\s*\d+|in[šs]tal[áa]cia|dein[šs]tal[áa]cia|pr[íi]prava|nat[áa][čc]anie|obhliadka|stavba|demont[áa][žz]|skúšk|skusk)/i;
  const LABELS = [
    [/^(rel[áa]cia|klient|projekt|program)\s*:?$/i, 'client'],
    [/^(term[íi]n[y]?|d[áa]tum[y]? nat[áa][čc]ania)\s*:?$/i, 'terms'],
    [/^(miesto|miesto nat[áa][čc]ania|lok[áa]cia|adresa)\s*:?$/i, 'place'],
    [/^(odchod z|z[áa]klad[ňn]a|zraz|v[ýy]chodisko)\s*:?$/i, 'base'],
  ];
  const SECTIONS = [[/^[šs]t[áa]b$/i, 'crew'], [/^aut[áa]$|^vozidl[áa]$|^doprava$/i, 'cars'], [/^ubytovanie$/i, 'hotels'], [/^v[ýy]pis\b/i, 'skip']];
  const splitPlace = (s) => { const i = s.indexOf(','); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : [s.trim(), '']; };

  function interpret(rows, name) {
    const res = { name: name || '', client: '', terms: '', placeName: '', placeAddr: '', placeNote: '', baseName: '', base: '', notice: '', contacts: [], crew: [], cars: [], hotels: [], days: [] };
    let seen = false, mode = 'head', field = '', role = '', cols = null, day = null, row = null, pendingTitle = null;
    // a PDF row → cells; in a day table by the columns of the header (date | time | výkon | zodpovedný)
    const cellsOf = (r) => {
      if (!r.pdf) return r.map(clean);
      if (cols && !cols.xl && mode === 'table') {
        const c = ['', '', '', ''];
        const put = (k, t) => { c[k] = c[k] ? c[k] + '\n' + t : t; };
        for (const x of r.cells) {
          // a free line can glue a right-aligned time to the text of the next column → by items
          const parts = r.free && x.items && x.items.length > 1 ? x.items.map((it) => ({ x: it.x0, text: clean(it.str) })) : [x];
          for (const q of parts) {
            if (q.x >= cols.who - 2) put(3, q.text);
            else if (q.x >= cols.text - 2) put(2, q.text);
            else put(TIME.test(q.text) ? 1 : dateOf(q.text) ? 0 : q.x >= cols.mid ? 1 : 0, q.text);
          }
        }
        return c.map(clean);
      }
      // phone / e-mail glued to a name → own cells
      const out = [];
      for (const x of r.cells) {
        const its = x.items || [];
        if (r.free && its.length > 1 && its.some((it) => PHONE.test(it.str.trim()) || EMAIL.test(it.str.trim()))) {
          let cur = '';
          for (const it of its) { const t = clean(it.str); if (PHONE.test(t) || EMAIL.test(t)) { if (cur) out.push(cur); out.push(t); cur = ''; } else cur = cur ? cur + ' ' + t : t; }
          if (cur) out.push(cur);
        } else out.push(clean(x.text));
      }
      return out;
    };
    const headerCols = (r) => {
      if (!r.pdf) { const c = r.map(fold); const f = (rx) => c.findIndex((x) => rx.test(x)); let t = f(/^(vykon|program|cinnost|popis|aktivita)/), w = f(/^(zodpovedn|kto|ucinkuj|stab)/), tm = f(/^(cas|time)\b/), d = f(/^(datum|kedy|den)\b/); if (tm < 0) tm = Math.max(0, t - 1); if (d < 0 || d === tm) d = tm > 0 ? tm - 1 : -1; return { xl: true, d, tm, t, w }; }
      const W = r.W || 600, cs = r.cells;
      const tc = cs.find((x) => /^(vykon|program|cinnost|popis|aktivita)/.test(fold(x.text)));
      const wc = cs.find((x) => /^(zodpovedn|kto|ucinkuj)/.test(fold(x.text)));
      const text = tc ? tc.x : W * 0.22, who = wc ? wc.x : W * 0.72;
      // „čas“ inside the first header cell (or its own cell) splits date and time
      let mid = null;
      for (const x of cs) for (const it of x.items || []) if (/(^|\s)čas/i.test(it.str) && it.x0 < text) { const k = it.str.toLowerCase().indexOf('čas'); mid = it.x0 + (it.x1 - it.x0) * (k / Math.max(1, it.str.length)) - 6; }
      if (mid == null) mid = cs[0] ? cs[0].x + (text - cs[0].x) * 0.55 : text * 0.6;
      return { text, who, mid };
    };
    const newDay = (title, date) => { day = { label: title || `DEŇ ${res.days.length + 1}`, date: date || '', rows: [] }; res.days.push(day); row = null; return day; };
    const addPerson = (cells, kind) => {
      const c = cells.filter(Boolean); if (!c.length) return;
      const email = c.find((x) => EMAIL.test(x)) || '', phone = c.find((x) => PHONE.test(x)) || '';
      const multi = c.find((x) => x.includes('\n') && (/@/.test(x) || /\d{3}/.test(x)));
      let ph = phone, em = email;
      if (multi) for (const l of multi.split('\n')) { if (EMAIL.test(l.trim())) em = em || l.trim(); else if (PHONE.test(l.trim())) ph = ph || l.trim(); }
      const rest = c.filter((x) => x !== email && x !== phone && x !== multi);
      if (kind === 'contact') res.contacts.push({ role, name: rest[0] || '', phone: ph, email: em });
      else res.crew.push(rest.length > 1 ? { role: rest[0], name: rest[1], phone: ph, email: em } : { role: '', name: rest[0] || '', phone: ph, email: em });
    };
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]; if (!r) continue;
      const raw = r.pdf ? r.cells.map((x) => x.text) : r;
      if (!raw.some((x) => clean(x))) { if (!r.pdf && /^(crew|cars|hotels)$/.test(mode)) mode = 'head'; continue; }
      if (r.pdf && r.free && /^(crew|cars|hotels)$/.test(mode)) mode = 'head';
      // header of a day table
      if (isHeader(raw)) {
        cols = headerCols(r); mode = 'table';
        if (pendingTitle) { newDay(pendingTitle.t, pendingTitle.d); pendingTitle = null; } else if (!day || day.rows.length) newDay('', '');
        continue;
      }
      let cells = cellsOf(r);
      // „Label: value“ in one cell → two cells
      { const m = /^([^:\n]{3,30}:)\s*(\S[\s\S]*)$/.exec(cells[0] || ''); if (m && mode !== 'table' && LABELS.some(([rx]) => rx.test(m[1]))) cells = [m[1], m[2], ...cells.slice(1)]; }
      const filled = cells.filter(Boolean);
      const one = filled.length === 1 ? filled[0] : '';
      // sections
      const sec = one && SECTIONS.find(([rx]) => rx.test(one.trim()));
      if (sec) { mode = sec[1]; seen = true; pendingTitle = null; continue; }
      // day title: a lone line before the table header (or a line like „DEŇ 2 …“ with a date)
      const next = rows.slice(i + 1).find((x) => x && (x.pdf ? x.cells.length : x.some((c) => clean(c))));
      const nextIsHead = next && isHeader(next.pdf ? next.cells.map((x) => x.text) : next);
      const titleText = filled.join(' ');
      if (cells[0] && filled[0] === cells[0] && ((nextIsHead && filled.length <= 2 && titleText.length < 120) || (filled.length <= 2 && DAYRX.test(filled[0] || '') && titleText.length < 120 && !TIME.test(filled[1] || '')))) {
        const d = dateOf(titleText);
        const t = filled.filter((x) => !dateOf(x) || x.replace(/[\d.\s]|pondelok|utorok|streda|štvrtok|piatok|sobota|nedeľa/gi, '').length > 3).join(' ').replace(/\s*[–-]?\s*\b(pondelok|utorok|streda|štvrtok|piatok|sobota|nedeľa)?\s*\d{1,2}\.\s*\d{1,2}\.\s*\d{2,4}\s*$/i, '').trim();
        if (nextIsHead) pendingTitle = { t: t || titleText, d }; else { newDay(t || titleText, d); mode = 'table'; }
        continue;
      }
      if (mode === 'skip') continue;
      if (mode === 'table' && day) {
        let A, B, C, Dw;
        if (!r.pdf && cols && cols.xl) { A = cols.d >= 0 ? clean(r[cols.d]) : ''; B = cols.tm >= 0 ? clean(r[cols.tm]) : ''; C = cols.t >= 0 ? clean(r[cols.t]) : ''; Dw = cols.w >= 0 ? clean(r[cols.w]) : ''; }
        else [A, B, C, Dw] = cells.length === 4 ? cells : [cells[0] || '', cells[1] || '', cells[2] || '', cells[3] || ''];
        // a date in the date column → the day's date
        const d = dateOf(A); if (d && !day.date) day.date = d;
        if (!r.pdf && TIME.test(A) && !B) { B = A; A = ''; }
        const tm = TIME.test(B) ? normTime(B) : '';
        if (!tm && !C && !Dw && !B) continue;
        const startsRow = !r.pdf || !r.free || tm || !row;
        if (startsRow || !row) {
          const lines = C.split('\n');
          row = { time: tm, text: lines[0] || '', sub: lines.slice(1).join('\n'), who: Dw || (B && !tm ? B : '') };
          day.rows.push(row);
        } else {
          if (C) row.sub = row.sub ? row.sub + '\n' + C : C;
          if (Dw) row.who = row.who ? row.who + '\n' + Dw : Dw;
        }
        continue;
      }
      if (mode === 'crew') {
        const last = res.crew[res.crew.length - 1];
        if (last && filled.length === 1 && EMAIL.test(one) && !last.email) { last.email = one; continue; }
        if (last && filled.length === 1 && PHONE.test(one) && !last.phone) { last.phone = one; continue; }
        addPerson(cells, 'crew'); continue;
      }
      if (mode === 'cars') {
        const c = filled; const seats = c.find((x) => /\d+\s*miest/i.test(x)) || '', drv = c.find((x) => /^vodi[čc]\s*:/i.test(x)) || '';
        const plate = c.find((x) => /^[A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}$/.test(x)) || '';
        const rest = c.filter((x) => x !== seats && x !== drv && x !== plate);
        res.cars.push({ name: rest[0] || plate, plate: plate || rest[1] || '', seats: (/(\d+)/.exec(seats) || [])[1] || '', driverName: drv.replace(/^vodi[čc]\s*:\s*/i, '') });
        continue;
      }
      if (mode === 'hotels') { const c = filled; res.hotels.push({ name: c[0] || '', addr: c[1] || '', note: c.slice(2).join(', ') }); continue; }
      // header part: „Label:“ value…
      const lab = LABELS.find(([rx]) => rx.test(cells[0] || ''));
      if (lab) {
        seen = true; field = lab[1]; const val = cells.slice(1).filter(Boolean).join(', ');
        if (field === 'client') res.client = val;
        else if (field === 'terms') res.terms = val;
        else if (field === 'place') { const t = val.split('\n'); [res.placeName, res.placeAddr] = splitPlace(t[0]); res.placeNote = t.slice(1).join('\n'); }
        else if (field === 'base') [res.baseName, res.base] = splitPlace(val);
        continue;
      }
      const isLabel = /:$/.test(cells[0] || '') && cells[0].length < 30;
      const hasContact = filled.some((x) => PHONE.test(x) || EMAIL.test(x) || /\n/.test(x) && /@|\d{3}/.test(x));
      if (isLabel) { role = cells[0].replace(/:$/, '').trim(); field = 'contact'; if (filled.length > 1) addPerson(cells.slice(1), 'contact'); continue; }
      if (!cells[0] && hasContact && role) { addPerson(cells.slice(1), 'contact'); continue; }
      if (hasContact && filled.length >= 2 && role) { addPerson(cells, 'contact'); continue; }
      // continuation of a multi-line value (termíny, miesto) in a PDF
      if (field === 'terms' && filled.length && !isLabel && titleText.length < 200 && (!cells[0] || r.pdf)) { res.terms += (res.terms ? '\n' : '') + filled.join(' '); continue; }
      if (field === 'place' && filled.length && (!cells[0] || r.pdf) && titleText.length < 200) { res.placeNote += (res.placeNote ? '\n' : '') + filled.join(' '); continue; }
      // a long lone text = the red notice
      if (one && one.length >= 30 && seen) { res.notice += (res.notice ? (r.pdf ? ' ' : '\n') : '') + one; field = 'notice'; continue; }
      if (field === 'notice' && one) { res.notice += ' ' + one; continue; }
    }
    res.days = res.days.filter((d) => d.rows.length);
    // the first header lines of the app's own export (show / title) are not a notice
    return res;
  }

  async function read(file, onProgress) {
    const n = (file.name || '').toLowerCase();
    const buf = await file.arrayBuffer();
    const u8 = new Uint8Array(buf.slice(0, 8));
    if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error('Starý formát Excelu (.xls) neviem prečítať – v Exceli ho uložte ako .xlsx (Súbor › Uložiť ako › Zošit programu Excel) a importujte znova.');
    let rows;
    if (/\.pdf$/.test(n) || (u8[0] === 0x25 && u8[1] === 0x50)) rows = await pdfRows(buf, onProgress);
    else if (/\.(xlsx|xlsm)$/.test(n) || (u8[0] === 0x50 && u8[1] === 0x4b)) rows = await xlsxRows(buf);
    else throw new Error('Podporované sú súbory .xlsx a .pdf.');
    const res = interpret(rows, file.name);
    if (!res.days.length && !res.crew.length && !res.client && !res.placeName) throw new Error('V súbore som nenašiel dispozície (tabuľku s časmi a výkonom).');
    return res;
  }

  root.RDDispImport = { read, interpret, xlsxRows, xlsxSheets, pdfRows, dateOf };
})(typeof window !== 'undefined' ? window : globalThis);
