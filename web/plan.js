/* Preprodukcia – harmonogram výroby (RDPlan)
   Dokument druhu 'plan': p.plan = { m, from, to, teams[{id,name,color}], prods[{id,name,place,code,team,color,start,prep,days,ret,wk,hol,note}],
   marks[{id,from,to,text,color}]  (obmedzenia), school[{id,from,to,name,kraj}] (prázdniny), regions, rules[] }.
   Výroba sa rozloží na dni: D0 (príprava/príjazd) × prep, D1…Dn, Návrat – každý na ďalší vhodný dátum (bez víkendov, ak wk). */
(function (root) {
  const WD = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  const MN = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];
  const PALETTE = ['#FFD966', '#9FC5E8', '#F4A6C8', '#B6D7A8', '#F9CB9C', '#B4A7D6', '#76D7C4', '#EA9999', '#A2C4C9', '#D5A6BD'];
  const TEAM_COLORS = ['#3D85C6', '#E69138', '#6AA84F', '#A64D79', '#CC4125', '#45818E', '#7F6000', '#674EA7'];
  const rid = (p) => p + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null; };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const addMonths = (s, n) => { const d = parse(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return iso(d); };
  const dow = (s) => parse(s).getDay();
  const fmt = (s) => { const d = parse(s); return d ? `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}` : ''; };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const S = (v, n) => String(v == null ? '' : v).slice(0, n || 200);
  const isoOk = (v) => (parse(v) ? String(v).slice(0, 10) : '');

  // ---------- sviatky a prázdniny ----------
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da, 12);
  }
  const hcache = {};
  function publicHolidays(y) {      // štátne sviatky a dni pracovného pokoja SR
    if (hcache[y]) return hcache[y];
    const o = {}, add = (m, d, n) => { o[`${y}-${pad(m)}-${pad(d)}`] = n; };
    add(1, 1, 'Deň vzniku Slovenskej republiky'); add(1, 6, 'Zjavenie Pána (Traja králi)'); add(5, 1, 'Sviatok práce'); add(5, 8, 'Deň víťazstva nad fašizmom');
    add(7, 5, 'Sviatok sv. Cyrila a Metoda'); add(8, 29, 'Výročie SNP'); add(9, 1, 'Deň Ústavy SR'); add(9, 15, 'Sedembolestná Panna Mária'); add(11, 1, 'Sviatok všetkých svätých');
    add(11, 17, 'Deň boja za slobodu a demokraciu'); add(12, 24, 'Štedrý deň'); add(12, 25, 'Prvý sviatok vianočný'); add(12, 26, 'Druhý sviatok vianočný');
    const e = easter(y), gf = new Date(e), em = new Date(e); gf.setDate(e.getDate() - 2); em.setDate(e.getDate() + 1);
    o[iso(gf)] = 'Veľký piatok'; o[iso(em)] = 'Veľkonočný pondelok';
    return (hcache[y] = o);
  }
  // sviatky inej krajiny (natiahnuté z internetu a uložené v harmonograme: plan.pubHol {cc, name, items{dátum: názov}}); bez nich platia vstavané sviatky SR
  let customHol = null;
  const useHolidays = (ph) => { customHol = ph && ph.cc && ph.items ? ph.items : null; };
  const holidayName = (s) => (customHol ? customHol[s] : (publicHolidays(Number(String(s).slice(0, 4))) || {})[s]) || '';
  const holidayList = (years) => years.flatMap((y) => customHol ? Object.entries(customHol).filter(([d]) => d.slice(0, 4) === String(y)) : Object.entries(publicHolidays(Number(y)) || {})).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  // predvolené školské prázdniny (celé Slovensko) – jarné prázdniny po krajoch si doplníte v harmonograme (Prázdniny); údaje over na minedu.sk
  const SCHOOL_DEF = [
    ['2026-07-01', '2026-08-31', 'Letné prázdniny', ''], ['2026-10-29', '2026-10-30', 'Jesenné prázdniny', ''], ['2026-12-23', '2027-01-07', 'Vianočné prázdniny', ''],
    ['2027-02-01', '2027-02-01', 'Polročné prázdniny', ''], ['2027-03-25', '2027-03-30', 'Veľkonočné prázdniny', ''], ['2027-07-01', '2027-08-31', 'Letné prázdniny', '']
  ];
  const defaultSchool = () => SCHOOL_DEF.map((x) => ({ id: rid('h'), from: x[0], to: x[1], name: x[2], kraj: x[3] }));

  // ---------- model ----------
  const defaultTodo = () => [{ id: rid('o'), text: 'Scenár', done: false, auto: 'scen' }, { id: rid('o'), text: 'Dispozície', done: false, auto: 'dispo' }, { id: rid('o'), text: 'Prezentácia (casting)', done: false, auto: 'pres' }];
  function norm(x) {
    x = x && typeof x === 'object' ? x : {};
    const p = { m: Number(x.m) || 0, title: S(x.title, 120), from: isoOk(x.from) || '', to: isoOk(x.to) || '', teams: [], prods: [], marks: [], school: [], rules: [], warnOff: [], dateDismiss: [], disp: { team: true, name: true, place: false, code: true, note: false, logo: false } };
    // vopred vypočítané dni (pre Apple TV a iné čítačky bez pravidiel): [[dátum, id výroby, štítok]] a popisy dní (sviatok/prázdniny/obmedzenie)
    p.cache = { e: x.cache && Array.isArray(x.cache.e) ? x.cache.e.slice(0, 6000).filter(Array.isArray).map((a) => [S(a[0], 10), S(a[1], 40), S(a[2], 20)]) : [], hd: x.cache && x.cache.hd && typeof x.cache.hd === 'object' ? Object.fromEntries(Object.entries(x.cache.hd).slice(0, 2000).map(([k, v]) => [S(k, 10), S(v, 120)])) : {} };
    p.links = Array.isArray(x.links) ? x.links.filter(Array.isArray).map((g) => [...new Set(g.map((k) => S(k, 60)).filter(Boolean))]).filter((g) => g.length > 1).slice(0, 200) : [];
    if (x.disp && typeof x.disp === 'object') for (const k of Object.keys(p.disp)) if (typeof x.disp[k] === 'boolean') p.disp[k] = x.disp[k];
    const ids = new Set(), uid = (v, pre) => { let i = S(v, 40) || rid(pre); while (ids.has(i)) i = rid(pre); ids.add(i); return i; };
    for (const t of Array.isArray(x.teams) ? x.teams : []) if (t && S(t.name)) p.teams.push({ id: uid(t.id, 't'), name: S(t.name, 60), color: S(t.color, 9) || TEAM_COLORS[p.teams.length % TEAM_COLORS.length] });
    for (const q of Array.isArray(x.prods) ? x.prods : []) {
      if (!q) continue;
      p.prods.push({ id: uid(q.id, 'v'), name: S(q.name, 120), place: S(q.place, 120), code: S(q.code, 20), team: S(q.team, 40), color: S(q.color, 9) || PALETTE[p.prods.length % PALETTE.length],
        start: isoOk(q.start), prep: Math.max(0, Math.min(10, Number(q.prep) || 0)), days: Math.max(0, Math.min(60, Number(q.days) || 0)), ret: Math.max(0, Math.min(5, Number(q.ret) || 0)),
        wk: q.wk === false ? false : true, hol: q.hol === true, todo: Array.isArray(q.todo) ? q.todo.filter((t) => t && S(t.text)).slice(0, 30).map((t) => ({ id: S(t.id, 40) || rid('o'), text: S(t.text, 120), done: !!t.done, auto: ['scen', 'dispo', 'pres'].includes(t.auto) ? t.auto : '' })) : defaultTodo(), lock: q.lock === false ? false : true, slots: Array.isArray(q.slots) ? [...new Set(q.slots.map((v) => S(v, 24)).filter(Boolean))].slice(0, 60) : [], lib: S(q.lib, 80), libs: [...new Set((Array.isArray(q.libs) && q.libs.length ? q.libs : (q.lib ? [q.lib] : [])).map((v) => S(v, 80)).filter(Boolean))].slice(0, 40), glue: S(q.glue, 40), note: S(q.note, 400), manual: q.manual && typeof q.manual === 'object' ? Object.fromEntries(Object.entries(q.manual).slice(0, 100).map(([k, v]) => [S(k, 10), isoOk(v)]).filter((e) => e[1])) : {} });
    }
    for (const q of p.prods) q.lib = q.libs[0] || '';      // lib = prvá knižnica (staršia verzia čítala iba ju)
    for (const q of p.prods) if (q.slots.length) { q.days = q.slots.length; q.prep = 0; q.ret = 0; }      // vlastné pomenované dni: počty D0 / návrat sa nepoužívajú
    for (const m of Array.isArray(x.marks) ? x.marks : []) if (m && isoOk(m.from)) p.marks.push({ id: uid(m.id, 'm'), from: isoOk(m.from), to: isoOk(m.to) || isoOk(m.from), text: S(m.text, 160), color: S(m.color, 9) || '#00A2E8' });
    for (const h of Array.isArray(x.school) ? x.school : []) if (h && isoOk(h.from)) p.school.push({ id: uid(h.id, 'h'), from: isoOk(h.from), to: isoOk(h.to) || isoOk(h.from), name: S(h.name, 80), kraj: S(h.kraj, 40), off: h.off === true });
    for (const r of Array.isArray(x.rules) ? x.rules : []) if (r && r.prod) p.rules.push({ id: uid(r.id, 'r'), prod: S(r.prod, 40), op: ['after', 'before', 'on'].includes(r.op) ? r.op : 'after', date: isoOk(r.date), add: Math.max(1, Math.min(60, Number(r.add) || 1)), gap: Math.max(0, Math.min(24, Number(r.gap) || 0)), on: r.on !== false });
    if (x.pubHol && x.pubHol.cc && x.pubHol.items && typeof x.pubHol.items === 'object') p.pubHol = { cc: S(x.pubHol.cc, 3).toUpperCase(), name: S(x.pubHol.name, 60), at: Number(x.pubHol.at) || 0, items: Object.fromEntries(Object.entries(x.pubHol.items).filter(([d]) => isoOk(d)).slice(0, 3000).map(([d, v]) => [d, S(v, 80)])) };
    p.dateDismiss = (Array.isArray(x.dateDismiss) ? x.dateDismiss : []).map((v) => S(v, 120)).slice(-200);
    p.warnOff = (Array.isArray(x.warnOff) ? x.warnOff : []).map((v) => S(v, 80)).slice(0, 500);
    return p;
  }
  function blank(title) {
    const y = new Date().getFullYear(), m = new Date().getMonth();
    const from = yearFrom ? `${m + 1 < yearFrom ? y - 1 : y}-${pad(yearFrom)}-01` : `${y}-${pad(m + 1)}-01`;
    return norm({ m: Date.now(), title: title || '', from, to: addDays(addMonths(from, 12), -1), school: defaultSchool(), teams: [] });
  }

  // ---------- rozloženie výrob na dni ----------
  const isOff = (s, q, plan) => {
    const w = dow(s);
    if (q.wk && (w === 0 || w === 6)) return true;
    if (q.hol && holidayName(s)) return true;
    return false;
  };
  function slotsOf(q, extra) {
    if (q.slots && q.slots.length) return q.slots.slice();
    const out = [];
    for (let i = 0; i < q.prep; i++) out.push('D0' + (q.prep > 1 ? i + 1 : ''));
    for (let i = 1; i <= q.days; i++) out.push('D' + i);
    for (let i = 0; i < q.ret; i++) out.push('Návrat' + (q.ret > 1 ? i + 1 : ''));
    return out;
  }
  // zmena počtu dní: pri vlastných (pomenovaných) dňoch sa dni pridajú / uberú od konca
  function setDayCount(q, n) {
    n = Math.max(0, Math.min(60, Number(n) || 0));
    if (q.slots && q.slots.length) { const s = q.slots.slice(0, n); for (let i = 1; s.length < n; i++) if (!s.includes('D' + i)) s.push('D' + i); q.slots = s; q.days = s.length; } else q.days = n;
  }
  // pravidlá: „ak výroba končí po / pred / v dátume D → pridaj N dní o `gap` mesiacov neskôr“
  function expand(plan) {
    const entries = [], notes = [];
    for (const q of plan.prods) {
      if (!q.start) continue;
      const labels = slotsOf(q), mk = (lbl, date, extra) => ({ date, prod: q.id, lbl, note: q.note, code: q.code ? `${q.code}/${lbl}` : lbl, team: q.team, color: q.color, name: q.name, place: q.place, extra: !!extra });
      let cur = q.start, last = '';
      labels.forEach((lbl, i) => {
        const man = !q.lock && q.manual && q.manual[lbl];
        let d = man ? q.manual[lbl] : (i === 0 ? cur : addDays(last, 1));
        if (!man) { let guard = 0; while (isOff(d, q, plan) && guard++ < 60) d = addDays(d, 1); }
        entries.push(mk(lbl, d)); last = d;
      });
      for (const r of plan.rules) {
        if (!r.on || r.prod !== q.id || !last || !r.date) continue;
        const ok = r.op === 'after' ? last > r.date : r.op === 'before' ? last < r.date : last === r.date;
        if (!ok) continue;
        let d = r.gap ? addMonths(last, r.gap) : addDays(last, 1);
        for (let i = 1; i <= r.add; i++) { let g = 0; while (isOff(d, q, plan) && g++ < 60) d = addDays(d, 1); entries.push(mk('+D' + i, d, true)); last = d; d = addDays(d, 1); }
        notes.push(`Pravidlo: ${q.name || q.code} – končí ${fmt(last)} ⇒ +${r.add} dní`);
      }
    }
    entries.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return { entries, notes };
  }
  // text položky podľa nastavenia zobrazenia (názov, miesto, poznámka)
  const labelOf = (e, disp) => { disp = disp || {}; const n = []; if (disp.name !== false) n.push(e.name); if (disp.place && e.place) n.push(e.place); if (disp.note && e.note) n.push(e.note); return n.filter(Boolean).join(' – '); };
  const teamOf = (plan, id) => plan.teams.find((t) => t.id === id) || null;

  // ---------- upozornenia ----------
  // others = [{ name, plan }] – prekryté harmonogramy z iných knižníc (rovnaký tím = rovnaké meno)
  function warnings(plan, others) {
    const { entries } = expand(plan), W = [], off = new Set(plan.warnOff || []);
    const add = (e, kind, text) => { const key = `${e.date}|${e.prod}|${kind}`; W.push({ date: e.date, prod: e.prod, kind, text, key, off: off.has(key) }); };
    const school = (d) => plan.school.filter((h) => !h.off && d >= h.from && d <= h.to);
    const byTeam = new Map(), tn = (e, pl) => { const t = (pl.teams.find((x) => x.id === e.team) || {}).name || e.team || ''; return String(t).toLowerCase().trim(); };
    const take = (pl, label, list) => { for (const e of list) { const t = tn(e, pl); if (!t) continue; const k = t + '|' + e.date; if (!byTeam.has(k)) byTeam.set(k, []); byTeam.get(k).push({ e, label, name: e.name }); } };
    take(plan, '', entries);
    for (const o of others || []) take(o.plan, o.name, expand(o.plan).entries);
    for (const e of entries) {
      const w = dow(e.date), hn = holidayName(e.date), sc = school(e.date);
      if (w === 0 || w === 6) add(e, 'víkend', `${WD[w]} ${fmt(e.date)} – ${e.name || e.code} vychádza na víkend`);
      if (hn) add(e, 'sviatok', `${fmt(e.date)} je štátny sviatok (${hn}) – ${e.name || e.code}`);
      if (sc.length && !hn) add(e, 'prázdniny', `${fmt(e.date)} sú školské prázdniny (${sc.map((x) => x.name + (x.kraj ? ' – ' + x.kraj : '')).join(', ')}) – ${e.name || e.code}`);
      for (const m of plan.marks) if (e.date >= m.from && e.date <= m.to) add(e, 'obmedzenie', `${fmt(e.date)} – ${e.name || e.code} je v obmedzení „${m.text}“`);
      const k = tn(e, plan) + '|' + e.date, same = (byTeam.get(k) || []).filter((x) => x.e !== e);
      if (k.charAt(0) !== '|' && same.length) add(e, 'tím', `${fmt(e.date)} – tím ${(plan.teams.find((x) => x.id === e.team) || {}).name || ''} je dvakrát: ${e.name || e.code} aj ${same.map((x) => (x.label ? x.label + ': ' : '') + (x.name || '')).join(', ')}`);
    }
    return W;
  }


  // presun ťahaním: celá výroba (dni držia k sebe) alebo jeden deň (iba odomknutá výroba); výroby uzamknuté k tejto (glue) idú s ňou o rovnaký počet dní
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  function move(plan, prodId, date, lbl, others, also) {
    const q = plan.prods.find((x) => x.id === prodId); if (!q || !parse(date)) return { ok: false, problems: ['Výroba sa nenašla.'] };
    const next = norm(JSON.parse(JSON.stringify(plan)));
    const nq = next.prods.find((x) => x.id === prodId);
    const cur = expand(plan).entries.filter((e) => e.prod === prodId);
    if (lbl && !q.lock) { nq.manual = Object.assign({}, nq.manual, { [lbl]: date }); }
    else {
      const first = cur[0]; if (!first) return { ok: false, problems: ['Výroba nemá dni.'] };
      const clicked = lbl ? cur.find((e) => e.lbl === lbl) : first, shift = diffDays((clicked || first).date, date);
      const todo = new Set([prodId, ...(also || []).filter((id) => next.prods.some((x) => x.id === id))]), grow = () => { let ch = false; for (const x of next.prods) if (!todo.has(x.id) && ((x.glue && todo.has(x.glue)) || next.prods.some((y) => todo.has(y.id) && y.glue === x.id))) { todo.add(x.id); ch = true; } return ch; };
      while (grow());
      for (const x of next.prods) if (todo.has(x.id) && x.start) { x.start = addDays(x.start, shift); x.manual = {}; }
    }
    const before = new Set(warnings(plan, others).filter((w) => !w.off).map((w) => w.key)), hard = warnings(next, others).filter((w) => !w.off && !before.has(w.key) && ['obmedzenie', 'tím'].includes(w.kind));
    return hard.length ? { ok: false, problems: hard.map((w) => w.text).slice(0, 4), plan: next } : { ok: true, plan: next, soft: warnings(next, others).filter((w) => !w.off && !before.has(w.key)).map((w) => w.text) };
  }

  // presun dní ťahaním: `keys` = označené dni ('výroba|štítok'); spolu s nimi idú dni spojené (links), dni výrob s „dni držia k sebe“ (lock) a zviazané výroby (glue).
  // solo = iba tento deň, bez spojení. Celá výroba sa posúva ako blok (preskakuje víkendy), inak sa dni presúvajú na presný dátum (manual).
  function moveDays(plan, keys, clickKey, date, others, solo) {
    const ent = expand(plan).entries, kd = new Map(ent.map((e) => [e.prod + '|' + e.lbl, e])), clicked = kd.get(clickKey);
    if (!clicked || !parse(date)) return { ok: false, problems: ['Deň sa nenašiel.'] };
    const set = new Set(solo ? [clickKey] : [clickKey, ...(keys || []).filter((k) => kd.has(k))]);
    {
      const addProd = (pid) => { let ch = false; for (const e of ent) if (e.prod === pid) { const k = e.prod + '|' + e.lbl; if (!set.has(k)) { set.add(k); ch = true; } } return ch; };
      for (let again = true; again;) {
        again = false;
        for (const k of [...set]) {
          const pid = k.split('|')[0], q = plan.prods.find((x) => x.id === pid);
          if (q && q.lock && addProd(pid)) again = true;
          if (!solo) for (const y of plan.prods) if ((q && q.glue === y.id) || y.glue === pid) { if (addProd(y.id)) again = true; }
        }
        if (!solo) for (const g of plan.links || []) if (g.some((k) => set.has(k))) for (const k of g) if (kd.has(k) && !set.has(k)) { set.add(k); again = true; }
      }
    }
    const shift = diffDays(clicked.date, date), next = norm(JSON.parse(JSON.stringify(plan))), by = new Map();
    for (const k of set) { const i = k.indexOf('|'); const pid = k.slice(0, i), l = k.slice(i + 1); (by.get(pid) || by.set(pid, new Set()).get(pid)).add(l); }
    for (const [pid, ls] of by) {
      const nq = next.prods.find((x) => x.id === pid); if (!nq) continue;
      if (ls.size === ent.filter((e) => e.prod === pid).length) {
        nq.start = addDays(nq.start, shift); nq.manual = Object.fromEntries(Object.entries(nq.manual || {}).map(([l, v]) => [l, addDays(v, shift)]));
        // výroba môže byť aj cez víkend / sviatok: ak by sa deň presunul na „vypnutý“ deň, expand by ho preskočil → dni sa pripnú na presné dátumy
        // (pri „dni držia k sebe“ sa vypne preskakovanie víkendov / sviatkov tejto výroby)
        const moved = ent.filter((e) => e.prod === pid).map((e) => [e.lbl, addDays(e.date, shift)]);
        if (moved.some(([, d]) => isOff(d, nq, next))) {
          if (nq.lock) { if (moved.some(([, d]) => nq.wk && [0, 6].includes(dow(d)))) nq.wk = false; if (moved.some(([, d]) => nq.hol && holidayName(d))) nq.hol = false; }
          else nq.manual = Object.fromEntries(moved);
        }
      }
      else { const man = {}; for (const e of ent) if (e.prod === pid) man[e.lbl] = ls.has(e.lbl) ? addDays(e.date, shift) : e.date; nq.manual = man; }
    }
    const before = new Set(warnings(plan, others).filter((w) => !w.off).map((w) => w.key)), hard = warnings(next, others).filter((w) => !w.off && !before.has(w.key) && ['obmedzenie', 'tím'].includes(w.kind));
    return hard.length ? { ok: false, problems: hard.map((w) => w.text).slice(0, 4), plan: next } : { ok: true, plan: next, count: set.size, soft: warnings(next, others).filter((w) => !w.off && !before.has(w.key)).map((w) => w.text) };
  }

  // zmazanie označených dní ('výroba|štítok'): výroba bez dní zmizne; inak sa zvyšné dni prečíslujú a pripnú na svoje dátumy (manual)
  function removeDays(plan, keys) {
    const ent = expand(plan).entries, ks = new Set(keys), next = norm(JSON.parse(JSON.stringify(plan))), hit = new Set();
    for (const q of next.prods.slice()) {
      const mine = ent.filter((e) => e.prod === q.id && !e.extra), rem = mine.filter((e) => !ks.has(e.prod + '|' + e.lbl));
      if (rem.length === mine.length) continue;
      hit.add(q.id);
      if (!rem.length) { next.prods = next.prods.filter((x) => x !== q); continue; }
      if (q.slots && q.slots.length) { q.slots = rem.map((e) => e.lbl); q.days = q.slots.length; q.manual = Object.fromEntries(rem.map((e) => [e.lbl, e.date])); q.lock = false; q.start = rem[0].date; continue; }
      const pre = rem.filter((e) => /^D0/.test(e.lbl)), days = rem.filter((e) => /^D[1-9]\d*$/.test(e.lbl)), ret = rem.filter((e) => /^Návrat/.test(e.lbl));
      q.prep = pre.length; q.days = days.length; q.ret = ret.length;
      const lbls = slotsOf(q), man = {}; [...pre, ...days, ...ret].forEach((e, i) => { man[lbls[i]] = e.date; });
      q.manual = man; q.lock = false; q.start = man[lbls[0]] || q.start;
    }
    const ids = new Set(next.prods.map((x) => x.id));
    next.rules = (next.rules || []).filter((r) => ids.has(r.prod));
    next.links = (next.links || []).filter((g) => !g.some((k) => hit.has(k.split('|')[0])));
    for (const x of next.prods) if (x.glue && !ids.has(x.glue)) x.glue = '';
    return next;
  }

  // pripomienky: výroby, ktoré začínajú do `days` dní a majú nehotové úlohy; files = [{kind, title}] dokumenty knižnice (automatická kontrola scenára/dispozícií/prezentácie)
  const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const STOP = ['hotel', 'penzion', 'penzio', 'restauracia', 'restaurace', 'restaurant', 'noze', 'seria', 'serie', 'harmonogram', 'vyroba', 'vizitka'];
  const keysOf = (q) => fold(q.name + ' ' + q.place).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.includes(w) && !/^\d+$/.test(w));
  const hasDoc = (q, kind, files) => { const k = keysOf(q); return !!k.length && (files || []).some((f) => f.kind === kind && k.some((w) => fold(f.title || f.name).includes(w))); };
  const docsFor = (q, kind, files) => { const k = keysOf(q); return k.length ? (files || []).filter((f) => f.kind === kind && k.some((w) => fold(f.title || f.name).includes(w))) : []; };
  // calLink(p, planDoc): spätné prepojenie – dni, ktoré už majú dátum výrobného dňa z kalendára, sa s ním prepoja (d.cal). Vráti počet.
  // Výroba = podľa názvu dokumentu; bez zhody názvu iba vtedy, keď všetky dátumy (aspoň dva) sedia práve jednej výrobe. Minulé dni sa nemenia.
  function calLink(p, planDoc, today) {
    const P = planDoc && planDoc.plan, E = P && P.cache && P.cache.e; if (!Array.isArray(E) || p.kind === 'plan') return 0;
    const days = [...(p.days || []).filter((d) => !d.unassigned), ...((p.dispo && p.dispo.days) || []).filter((d) => !d.dayId)].filter((d) => d.date), todo = days.filter((d) => !d.cal && d.date >= today); if (!todo.length) return 0;
    const own = P.prods.filter((q) => docsFor(q, 'scen', [{ kind: 'scen', title: p.title, name: p.title }]).length), on = (q, date) => E.filter((e) => e[1] === q.id && e[0] === date);
    let qs = own; if (!qs.length) { const ds = [...new Set(days.map((d) => d.date))]; qs = ds.length > 1 ? P.prods.filter((q) => ds.every((x) => on(q, x).length)) : []; if (qs.length !== 1) return 0; }
    let n = 0;
    for (const d of todo) {
      const hit = qs.flatMap((q) => on(q, d.date).map((e) => ({ q, lbl: e[2] }))); if (hit.length !== 1) continue;      // nejednoznačné sa neprepája
      d.cal = { plan: planDoc.id, prod: hit[0].q.id, lbl: String(hit[0].lbl), name: [hit[0].q.code, hit[0].q.name].filter(Boolean).join(' · ') }; n++;
    }
    return n;
  }
  // dátumy z dokumentu (scenár / dispozície) → začiatok a počet výrobných dní výroby (príprava D0 sa odpočíta späť podľa pravidiel výroby)
  function fromDates(q, dates) {
    const ds = [...new Set(dates.filter((d) => parse(d)))].sort(); if (!ds.length) return null;
    let st = ds[0];
    for (let i = 0; i < (q.prep || 0); i++) { st = addDays(st, -1); let g = 0; while (isOff(st, q) && g++ < 14) st = addDays(st, -1); }
    return { start: st, days: ds.length, first: ds[0], last: ds[ds.length - 1] };
  }
  function reminders(plan, today, days, files, opt) {
    opt = opt || {}; const out = [], { entries } = expand(plan), end = addDays(today, days);
    for (const q of plan.prods) {
      const mine = entries.filter((e) => e.prod === q.id); if (!mine.length) continue;
      const first = mine[0].date; if (first < today || first > end) continue;
      const miss = [];
      for (const t of q.todo || []) {
        if (t.done) continue;
        if (t.auto) { if (opt.auto !== false && !hasDoc(q, t.auto, files)) miss.push({ text: t.text, auto: true }); }
        else if (opt.todo !== false) miss.push({ text: t.text, auto: false });
      }
      if (miss.length) out.push({ prod: q.id, name: q.name || q.code, code: q.code, date: first, inDays: Math.round((parse(first) - parse(today)) / 86400000), miss });
    }
    return out;
  }

  // ---------- kalendár (HTML do PDF a náhľadu) ----------
  let yearFrom = 0;      // Nastavenia › Kalendár › rozpätie roka: 0 = podľa kalendára (od–do), 1–12 = vždy celé roky od tohto mesiaca
  const setYear = (n) => { yearFrom = Number(n) >= 1 && Number(n) <= 12 ? Number(n) : 0; };
  function monthsOf(plan, extraDates) {
    let a = parse(plan.from), b = parse(plan.to);
    if (yearFrom && plan.prods.some((q) => q.start)) {      // celé roky: rozhodujú výroby; koniec kalendára iba ak je presne koncom roka (tlačidlo „+ Rok“)
      a = null; const z = b && parse(addDays(plan.to, 1)); if (!z || z.getDate() !== 1 || z.getMonth() !== yearFrom - 1) b = null;
    }
    for (const q of plan.prods) { const s = parse(q.start); if (s && (!a || s < a)) a = s; }
    const { entries } = expand(plan); for (const e of entries) { const d = parse(e.date); if (!a || d < a) a = d; if (!b || d > b) b = d; }
    for (const s of extraDates || []) { const d = parse(s); if (d) { if (!a || d < a) a = d; if (!b || d > b) b = d; } }
    if (!a) a = parse(plan.from) || new Date(); if (yearFrom && !b) b = a; if (!b) b = new Date(a.getFullYear(), a.getMonth() + 11, 28);
    if (yearFrom) { const s = yearFrom - 1; a = new Date(a.getFullYear() - (a.getMonth() < s ? 1 : 0), s, 1, 12); let z = new Date(a.getFullYear() + 1, s, 0, 12); while (z < b) z = new Date(z.getFullYear() + 1, s, 0, 12); b = z; }
    const out = []; let y = a.getFullYear(), m = a.getMonth();
    while (y < b.getFullYear() || (y === b.getFullYear() && m <= b.getMonth())) { out.push({ y, m }); m++; if (m > 11) { m = 0; y++; } if (out.length > 60) break; }
    return out;
  }
  const tint = (hex, a) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#eeeeee'; const n = parseInt(m[1], 16), f = (v) => Math.round(v * a + 255 * (1 - a)).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };
  const textOn = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#111'; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 < 140 ? '#fff' : '#111'; };
  // jeden mesiac: [{date, wd, entries[], holiday, school[], marks[]}]
  function monthDays(plan, y, m, byDate, others) {
    const n = new Date(y, m + 1, 0).getDate(), out = [];
    for (let d = 1; d <= n; d++) {
      const s = `${y}-${pad(m + 1)}-${pad(d)}`;
      out.push({ date: s, wd: dow(s), entries: byDate.get(s) || [], other: (others && others.get(s)) || [], holiday: holidayName(s), school: plan.school.filter((h) => !h.off && s >= h.from && s <= h.to), marks: plan.marks.filter((k) => s >= k.from && s <= k.to) });
    }
    return out;
  }
  // iCalendar (.ics): celodenné udalosti pre Apple Kalendár / Google Kalendár (import súboru); o = {prods, marks, hol, school, title}
  function ics(plan, o) {
    o = Object.assign({ prods: true, marks: true, hol: false, school: false, title: plan.title || 'Harmonogram' }, o || {});
    const esc2 = (t) => String(t == null ? '' : t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const d8 = (s) => String(s).replace(/-/g, ''), fold = (l) => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = ch.charCodeAt(0) < 128 ? 1 : ch.charCodeAt(0) < 2048 ? 2 : 3; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rundown Companion//Harmonogram//SK', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + esc2(o.title)];
    const ev = (uid, from, to, summary, extra) => { L.push('BEGIN:VEVENT', 'UID:' + uid + '@rundown-companion', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d8(from), 'DTEND;VALUE=DATE:' + d8(addDays(to || from, 1)), 'SUMMARY:' + esc2(summary)); for (const x of extra || []) L.push(x); L.push('END:VEVENT'); };
    const ents = expand(plan).entries, dates = ents.map((e) => e.date).concat(plan.from || [], plan.to || []).filter(Boolean).sort();
    if (o.prods) for (const e of ents) { const q = plan.prods.find((x) => x.id === e.prod) || {}, t = (plan.teams.find((x) => x.id === e.team) || {}).name || '';
      ev(`${e.prod}-${e.lbl}`.replace(/[^A-Za-z0-9_-]/g, '_'), e.date, e.date, `${e.code ? '[' + e.code + '] ' : ''}${e.name || ''}`.trim() || e.lbl, [e.place ? 'LOCATION:' + esc2(e.place) : '', 'DESCRIPTION:' + esc2([t && 'Tím: ' + t, (q.libs || []).length ? 'Knižnica: ' + q.libs.join(', ') : '', e.note].filter(Boolean).join('\n'))].filter((x) => x !== 'DESCRIPTION:')); }
    if (o.marks) for (const m of plan.marks) ev('mark-' + m.id, m.from, m.to, 'Obmedzenie: ' + (m.text || ''), ['TRANSP:TRANSPARENT']);
    if (o.hol && dates.length) for (let y = Number(dates[0].slice(0, 4)); y <= Number(dates[dates.length - 1].slice(0, 4)); y++) for (const [d, n] of holidayList([y])) ev('hol-' + d, d, d, n, ['TRANSP:TRANSPARENT']);
    if (o.school) for (const s of plan.school.filter((x) => !x.off)) ev('sch-' + s.id, s.from, s.to, s.name + (s.kraj ? ' (' + s.kraj + ')' : ''), ['TRANSP:TRANSPARENT']);
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function index(entries) { const m = new Map(); for (const e of entries) { if (!m.has(e.date)) m.set(e.date, []); m.get(e.date).push(e); } return m; }
  // farby dizajnu Štandard (podľa excelovského harmonogramu používateľa): deň = prázdniny/obmedzenie/víkend/výroba, dátum = sviatok/výroba/víkend
  const STD = { sat: '#D9D9D9', sun: '#BFBFBF', school: '#FF6600', hol: '#A6FF99' };
  function stdDay(d) {
    const e = d.entries[0], we = d.wd === 0 ? STD.sun : d.wd === 6 ? STD.sat : '', mk = d.marks[0] ? d.marks[0].color : '', sch = d.school.length && !we ? STD.school : '';
    return { w: WD[d.wd], bold: !!we, wb: sch || mk || we || (e ? e.color : ''), d: fmt(d.date), db: d.holiday ? STD.hol : e ? e.color : sch && mk ? mk : we, rb: we };
  }
  const stdLegend = (plan) => [[STD.sat, 'Soboty'], [STD.sun, 'Nedele'], [STD.school, 'Školské prázdniny'], [STD.hol, 'Štátne sviatky']].concat(plan.marks.filter((m, i, a) => m.text && a.findIndex((x) => x.text === m.text && x.color === m.color) === i).map((m) => [m.color, m.text]).slice(0, 7));
  // spoločné rozloženie roka pre PDF (Mac aj iPhone): strany po 12 mesiacov, mesiac = {title, days[{wd, date, bg, red, mark, tag, mk, ents[{prod, team, name, code, color, fg}], ov}]}
  function grid(plan, o) {
    o = o || {};
    const { entries } = expand(plan), by = index(entries), oth = new Map();
    for (const x of o.others || []) for (const e of expand(x.plan).entries) { if (!oth.has(e.date)) oth.set(e.date, []); oth.get(e.date).push({ ...e, lib: x.name, tname: (x.plan.teams.find((t) => t.id === e.team) || {}).name || e.team }); }
    const tname = (e) => (plan.teams.find((t) => t.id === e.team) || {}).name || '';
    const months = monthsOf(plan, [...oth.keys()]).map((mo) => ({ title: `${MN[mo.m]} ${mo.y}`, days: monthDays(plan, mo.y, mo.m, by, oth).map((d) => {
      const mk = d.marks[0];
      return { std: stdDay(d), wd: WD[d.wd].slice(0, 2), date: d.date.slice(8) + '.' + d.date.slice(5, 7) + '.', bg: mk ? tint(mk.color, 0.45) : d.wd === 0 ? '#CDD0D6' : d.wd === 6 ? '#E3E5E9' : d.holiday ? '#F9D5D5' : d.school.length ? '#FCEAEA' : '', red: !!(d.holiday || d.school.length), mark: mk ? mk.color : '', mk: mk ? mk.text : '', tag: d.holiday || (d.school[0] ? d.school[0].name : ''),
        ents: d.entries.map((e) => ({ prod: e.prod, team: plan.disp.team ? tname(e) : '', name: labelOf(e, plan.disp) || e.name, code: plan.disp.code ? e.code : e.lbl, color: e.color, fg: textOn(e.color) })),
        ov: d.other.map((x) => (x.tname ? x.tname + ' · ' : '') + (x.lib ? x.lib + ': ' : '') + (x.name || x.code)).join(' | ') };
    }) }));
    const pages = []; for (let i = 0; i < months.length; i += 12) pages.push(months.slice(i, i + 12));
    const legend = [['#F9D5D5', 'Štátne sviatky'], ['#FCEAEA', 'Školské prázdniny'], ...plan.marks.filter((m, i, a) => a.findIndex((x) => x.text === m.text && x.color === m.color) === i).map((m) => [m.color, m.text]).filter((x) => x[1]).slice(0, 10)];
    return { title: o.title || plan.title || 'Harmonogram výroby', pages, legend, stdLegend: stdLegend(plan) };
  }
  // dizajn Štandard: čierna mriežka ako excelovský harmonogram, 2 × 6 mesiacov, legenda pod tabuľkou
  function htmlStd(G, o) {
    const page = (ms) => {
      const per = ms.length > 6 ? Math.ceil(ms.length / 2) : Math.max(ms.length, 1), bands = ms.length > 6 ? 2 : 1, rh = Math.min(5.4, 184 / (bands * 32.2 + bands - 1)), fs = Math.min(7.5, rh * 1.75), mw = 285 / per, em = fs * 0.3528;
      const nameFs = (n, e) => Math.max(0.66, Math.min(1, (mw * 0.58 / n - 1.6 - em * 0.5 * ((e.code || '').length + 1)) / (em * 0.51 * Math.max(e.name.length, 1)))).toFixed(2);
      const bg = (c) => (c ? ` style="background:${c};color:${textOn(c) === '#fff' ? '#fff' : '#000'}"` : '');
      const row = (d) => { const s = d.std, es = d.ents; return `<div class="d"><span class="w${s.bold ? ' b' : ''}"${bg(s.wb)}>${s.w}</span><span class="t"${bg(s.db)}>${s.d}</span><span class="tm"${bg(es[0] ? es[0].color : s.rb)}>${es.length ? esc(es.map((e) => e.team).filter((x, i, a) => x && a.indexOf(x) === i).join(', ')) : ''}</span>`
        + (es.length ? `<span class="n">${es.map((e) => `<span class="e"${bg(e.color)}><b style="font-size:${nameFs(es.length, e)}em">${esc(e.name)}</b><s>${esc(e.code)}</s></span>`).join('')}</span>` : `<span class="n"${bg(s.rb)}>${d.ov ? `<em>${esc(d.ov)}</em>` : ''}</span>`) + '</div>'; };
      const band = (bs) => `<div class="g" style="grid-template-columns:repeat(${per},minmax(0,1fr))">${bs.map((m) => `<div class="m"><h2>${esc(m.title)}</h2>${m.days.map(row).join('')}</div>`).join('')}</div>`;
      return `<section style="--rh:${rh.toFixed(3)}mm;--fs:${fs.toFixed(2)}pt"><div class="box"><h1>${esc(G.title)}</h1>${Array.from({ length: bands }, (_, i) => band(ms.slice(i * per, (i + 1) * per))).join('<div class="sep"></div>')}</div><div class="leg">${G.stdLegend.map((l) => `<span><b style="background:${l[0]}"></b>${esc(l[1])}</span>`).join('')}</div></section>`;
    };
    return `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{font-family:Calibri,Carlito,Arial,Helvetica,sans-serif;color:#000;margin:0;-webkit-print-color-adjust:exact}
section{width:297mm;height:209.5mm;padding:6mm 6mm 4mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}
.box{border:.6mm solid #000;background:#000}h1{margin:0;background:#BFBFBF;font-size:11pt;line-height:5.4mm;height:5.4mm;text-align:center;border-bottom:.4mm solid #000}
.g{display:grid;align-items:start}.m{border-right:.4mm solid #000}.m:last-child{border-right:0}h2{margin:0;background:#D9D9D9;text-align:center;font-size:calc(var(--fs) + .8pt);height:calc(var(--rh)*1.2);line-height:calc(var(--rh)*1.2)}
.sep{height:var(--rh);background:#000}
.d{display:grid;grid-template-columns:14.4% 16.4% 11.2% 58%;height:var(--rh);border-top:.18mm solid #000;font-size:var(--fs);line-height:1;white-space:nowrap}
.d>span{background:#fff;border-right:.18mm solid #000;display:flex;align-items:center;padding:0 .5mm;overflow:hidden;min-width:0}.d>span:last-child{border-right:0}
.d>.w,.d>.t{font-size:.86em;padding:0 .4mm}.w.b{font-weight:700}.t{justify-content:flex-end}.tm{justify-content:center}.d>.n{padding:0}.e{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:.6mm;padding:0 .6mm;overflow:hidden}.e+.e{border-left:.18mm solid #000}
.e b{font-weight:400;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;line-height:1.25}.e s{text-decoration:none;flex:none}em{font-style:normal;overflow:hidden;text-overflow:ellipsis;padding:0 .6mm;color:#444}
.leg{display:flex;justify-content:space-between;gap:4mm;font-size:7pt;height:7mm;align-items:center;white-space:nowrap;overflow:hidden}.leg b{display:inline-block;width:8mm;height:2.6mm;margin-right:1.2mm;vertical-align:-.3mm}
</style></head><body>${G.pages.map(page).join('')}</body></html>`;
  }
  // PDF: A4 na šírku, celý rok (12 mesiacov) VŽDY na jednej strane – výška riadku sa vypočíta z počtu mesiacov
  function html(plan, o) {
    o = o || {}; const G = grid(plan, o); if (o.design === 'standard') return htmlStd(G, o);
    const page = (ms) => {
      const per = ms.length > 6 ? Math.ceil(ms.length / 2) : Math.max(ms.length, 1), bands = ms.length > 6 ? 2 : 1, rh = Math.min(5.6, (187 - (bands - 1) * 2.5) / bands / 32.4), fs = Math.min(8.5, rh * 2.05);
      // dlhší názov = menšie písmo (najviac o tretinu), až potom „…“
      const em = fs * 0.3528, wide = 287 / per - 1.2 - 1.5 - em * 4.6;
      const nameFs = (d, e) => { const im = (o.logosOf ? o.logosOf(e.prod).length : (o.logoOf ? !!o.logoOf(e.prod) : !!o.logo) ? 1 : 0), av = wide / d.ents.length - 2.4 - im * 4.6 - em * 0.56 * ((e.code || '').length + (e.team || '').length); return Math.max(0.66, Math.min(1, av / (em * 0.6 * Math.max(e.name.length, 1)))).toFixed(2); };
      const row = (d) => `<div class="d" style="${d.bg ? `background:${d.bg};` : ''}${d.mark ? `box-shadow:inset .8mm 0 0 ${d.mark}` : ''}"><span class="w${d.red ? ' r' : ''}">${d.wd}</span><span class="t${d.red ? ' r' : ''}">${d.date}</span>`
        + d.ents.map((e) => `<span class="e" style="background:${e.color};color:${e.fg}">${e.team ? `<u>${esc(e.team)}</u>` : ''}${(o.logosOf ? o.logosOf(e.prod) : [o.logoOf ? o.logoOf(e.prod) : o.logo].filter(Boolean)).map((s) => `<img src="${s}">`).join('')}<b style="font-size:${nameFs(d, e)}em">${esc(e.name)}</b><s>${esc(e.code)}</s></span>`).join('')
        + (d.ents.length ? '' : `<i>${d.mk ? `<span>${esc(d.mk)}</span>` : ''}${d.mk && d.tag ? ' · ' : ''}${d.tag ? `<span class="r">${esc(d.tag)}</span>` : ''}</i>`) + (d.ov ? `<em>${esc(d.ov)}</em>` : '') + '</div>';
      return `<section style="--rh:${rh.toFixed(3)}mm;--fs:${fs.toFixed(2)}pt"><h1>${esc(G.title)}</h1><div class="g" style="grid-template-columns:repeat(${per},minmax(0,1fr))">${ms.map((m) => `<div class="m"><h2>${esc(m.title)}</h2>${m.days.map(row).join('')}</div>`).join('')}</div><div class="leg">${G.legend.map((l) => `<span><b style="background:${l[0]}"></b>${esc(l[1])}</span>`).join('')}</div></section>`;
    };
    return `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;-webkit-print-color-adjust:exact}
section{width:297mm;height:209.5mm;padding:4mm 5mm 3mm;overflow:hidden;break-after:page;display:flex;flex-direction:column}section:last-child{break-after:auto}
h1{font-size:11pt;line-height:6mm;height:6mm;text-align:center;margin:0 0 1mm}.g{display:grid;gap:2.5mm 1.2mm;align-items:start}
.m{border:.25mm solid #9aa1ad;border-radius:1mm;overflow:hidden}h2{margin:0;background:#2F80ED;color:#fff;text-align:center;font-size:calc(var(--fs) + 1pt);line-height:calc(var(--rh)*1.3);height:calc(var(--rh)*1.3)}
.d{display:flex;align-items:center;gap:.5mm;height:var(--rh);padding:0 .4mm 0 1.1mm;border-top:.1mm solid #c9cdd5;font-size:var(--fs);line-height:1;white-space:nowrap;overflow:hidden}
.w{flex:none;width:1.5em;color:#444}.t{flex:none;width:2.9em;color:#444}.r{color:#D32F2F;font-weight:700}
.e{flex:1;min-width:0;height:calc(var(--rh) - .45mm);display:flex;align-items:center;gap:.6mm;padding:0 .7mm;border-radius:.6mm;overflow:hidden}.e u{text-decoration:none;flex:none}.e b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;line-height:1.25}.e s{text-decoration:none;font-weight:700;flex:none}.e img{height:calc(var(--rh) - 1mm);max-width:6mm;object-fit:contain;flex:none;background:#fff;border-radius:.3mm}
.d i{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;line-height:1.25}.d em{font-style:normal;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;border:.1mm dashed #666;padding:0 .5mm;background:#fff}
.leg{margin-top:auto;display:flex;gap:4mm;font-size:6.5pt;height:3.5mm;align-items:center;overflow:hidden;white-space:nowrap}.leg b{display:inline-block;width:5mm;height:2mm;border:.1mm solid #777;margin-right:1mm}
</style></head><body>${G.pages.map(page).join('')}</body></html>`;
  }

  // ---------- Excel ----------
  function xlsx(plan, o) {
    o = o || {};
    const { entries } = expand(plan), by = index(entries), months = monthsOf(plan), x = esc;
    const fills = ['none', 'gray125'], fillId = (hex) => { hex = String(hex || '').replace('#', '').toUpperCase(); if (!/^[0-9A-F]{6}$/.test(hex)) return 0; let i = fills.indexOf(hex); if (i < 0) { fills.push(hex); i = fills.length - 1; } return i; };
    const xfs = [], xfId = (fill, bold, align, white, red) => { const k = [fill, bold ? 1 : 0, align || 'l', white ? 1 : 0, red ? 1 : 0].join('|'); let i = xfs.findIndex((q) => q.k === k); if (i < 0) { xfs.push({ k, fill, bold, align: align || 'left', white, red, nb: align === 'none' }); i = xfs.length - 1; } return i; };
    xfId(0, false); const rows = {}, put = (r, c, v, st) => { (rows[r] = rows[r] || {})[c] = { v, st }; };
    const col = (n) => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
    const S = o.design === 'standard', GAP = S ? 0 : 1, BLK = '000000', T = S ? 2 : 3;
    const W = 5, PER = months.length > 6 ? 6 : Math.max(months.length, 1), R0 = (i) => T + Math.floor(i / PER) * 33 + Math.floor(i / 12);      // stĺpcov vedľa seba; riadok hlavičky mesiaca
    put(1, 0, o.title || plan.title || 'Harmonogram výroby', xfId(S ? fillId('BFBFBF') : 0, true, S ? 'center' : 'left')); if (S) for (let c = 1; c < PER * W; c++) put(1, c, '', xfId(fillId('BFBFBF'), true, 'center'));
    months.forEach((mo, i) => {
      const c0 = (i % PER) * (W + GAP), hr = R0(i), hf = S ? fillId('D9D9D9') : 0;
      put(hr, c0, `${MN[mo.m]} ${mo.y}`, xfId(hf, true, 'center'));
      for (let k = 1; k < W; k++) put(hr, c0 + k, '', xfId(hf, true, 'center'));
      const days = monthDays(plan, mo.y, mo.m, by);
      if (S) {
        const wh = (c) => textOn(c || '#ffffff') === '#fff';
        days.forEach((d, j) => {
          const r = hr + 1 + j, s = stdDay(d), e = d.entries[0], c = e ? e.color : s.rb, tm = (z) => (plan.teams.find((t) => t.id === z.team) || {}).name || '';
          put(r, c0, s.w, xfId(fillId(s.wb), s.bold, 'left', wh(s.wb))); put(r, c0 + 1, s.d, xfId(fillId(s.db), false, 'right', wh(s.db)));
          put(r, c0 + 2, e && plan.disp.team ? d.entries.map(tm).filter((x, q, a) => x && a.indexOf(x) === q).join(', ') : '', xfId(fillId(c), false, 'center', wh(c)));
          put(r, c0 + 3, d.entries.map((z, zi) => labelOf(z, plan.disp) + (zi ? ' ' + z.code : '')).join(' / '), xfId(fillId(c), false, 'left', wh(c)));
          put(r, c0 + 4, e ? (plan.disp.code ? e.code : e.lbl) : '', xfId(fillId(c), false, 'right', wh(c)));
        });
        const more = months.some((_, q) => q > i && Math.floor(q / PER) > Math.floor(i / PER));      // chýbajúce dni a pás medzi mesiacmi = čierne
        for (let j = days.length; j < (more ? 32 : 31); j++) for (let k = 0; k < W; k++) put(hr + 1 + j, c0 + k, '', xfId(fillId(BLK), false));
        return;
      }
      days.forEach((d, j) => {
        const r = hr + 1 + j, e = d.entries[0], base = d.marks[0] ? tint(d.marks[0].color, 0.45).slice(1).toUpperCase() : d.holiday ? 'F5C2C2' : d.school.length ? 'FBE1E1' : d.wd === 0 ? 'BFBFBF' : d.wd === 6 ? 'D9D9D9' : '', f = fillId(e ? e.color : base), fb = fillId(base);
        const fgWhite = e ? textOn(e.color) === '#fff' : false;
        const rd = !!(d.holiday || d.school.length);
        put(r, c0, WD[d.wd].slice(0, 2), xfId(d.marks[0] ? fillId(d.marks[0].color) : fb, rd, 'left', false, rd));
        put(r, c0 + 1, fmt(d.date), xfId(fb, rd, 'left', false, rd));
        put(r, c0 + 2, e && plan.disp.team ? ((plan.teams.find((t) => t.id === e.team) || {}).name || e.team || '') : '', xfId(f, true, 'left', fgWhite));
        put(r, c0 + 3, e ? d.entries.map((z, zi) => labelOf(z, plan.disp) + (zi ? ' ' + z.code : '')).join(' / ') : [d.marks[0] && d.marks[0].text, d.holiday || (d.school[0] && d.school[0].name)].filter(Boolean).join(' · '), xfId(f, false, 'left', fgWhite));
        put(r, c0 + 4, e && plan.disp.code ? e.code : '', xfId(f, true, 'right', fgWhite));
      });
    });
    if (S) { const lr = Math.max(...Object.keys(rows).map(Number)) + 2; stdLegend(plan).forEach((l, i) => { const c = (i % PER) * W, r = lr + Math.floor(i / PER); put(r, c, '', xfId(fillId(l[0]), false)); put(r, c + 1, l[1], xfId(0, false, 'none')); }); }
    const sheetRows = Object.keys(rows).map(Number).sort((a, b) => a - b).map((r) => `<row r="${r}" ht="${r === 1 ? 22 : 17}" customHeight="1">${Object.keys(rows[r]).map(Number).sort((a, b) => a - b).map((c) => { const q = rows[r][c]; return `<c r="${col(c)}${r}" s="${q.st}" t="inlineStr"><is><t xml:space="preserve">${x(q.v)}</t></is></c>`; }).join('')}</row>`).join('');
    const merges = months.map((m, i) => `<mergeCell ref="${col((i % PER) * (W + GAP))}${R0(i)}:${col((i % PER) * (W + GAP) + W - 1)}${R0(i)}"/>`).join('') + (S ? `<mergeCell ref="A1:${col(PER * W - 1)}1"/>` : '');
    const cols = Array.from({ length: PER }, (_, i) => (S ? [9, 10, 8, 36, 10] : [4, 11, 8, 26, 10, 1.5]).map((w, z) => `<col min="${i * (W + GAP) + z + 1}" max="${i * (W + GAP) + z + 1}" width="${w}" customWidth="1"/>`).join('')).join('');
    const pagesN = Math.max(1, Math.ceil(months.length / 12)), brks = Array.from({ length: pagesN - 1 }, (_, i) => R0((i + 1) * 12) - 1);
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="12"/><cols>${cols}</cols><sheetData>${sheetRows}</sheetData><mergeCells count="${months.length + (S ? 1 : 0)}">${merges}</mergeCells><pageMargins left="0.2" right="0.2" top="0.3" bottom="0.3" header="0.1" footer="0.1"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="${pagesN}"/>${brks.length ? `<rowBreaks count="${brks.length}" manualBreakCount="${brks.length}">${brks.map((b) => `<brk id="${b}" max="16383" man="1"/>`).join('')}</rowBreaks>` : ''}</worksheet>`;
    const B = '<border>' + ['left', 'right', 'top', 'bottom'].map((k) => `<${k} style="thin"><color rgb="FF${S ? BLK : '9A9A9A'}"/></${k}>`).join('') + '<diagonal/></border>';
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="6"><font><sz val="8"/><name val="${S ? 'Calibri' : 'Arial'}"/></font><font><b/><sz val="8"/><name val="${S ? 'Calibri' : 'Arial'}"/></font><font><sz val="8"/><color rgb="FFFFFFFF"/><name val="${S ? 'Calibri' : 'Arial'}"/></font><font><b/><sz val="8"/><color rgb="FFFFFFFF"/><name val="${S ? 'Calibri' : 'Arial'}"/></font><font><sz val="8"/><color rgb="FFD32F2F"/><name val="${S ? 'Calibri' : 'Arial'}"/></font><font><b/><sz val="8"/><color rgb="FFD32F2F"/><name val="${S ? 'Calibri' : 'Arial'}"/></font></fonts>`
      + `<fills count="${fills.length}">${fills.map((f, i) => i === 0 ? '<fill><patternFill patternType="none"/></fill>' : i === 1 ? '<fill><patternFill patternType="gray125"/></fill>' : `<fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${B}</borders>`
      + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.map((q) => `<xf fontId="${q.white ? (q.bold ? 3 : 2) : q.red ? (q.bold ? 5 : 4) : (q.bold ? 1 : 0)}" fillId="${q.fill}" borderId="${q.nb ? 0 : 1}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${q.nb ? 'left' : q.align}" vertical="center"/></xf>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Harmonogram" sheetId="1" r:id="rId1"/></sheets></workbook>`;
    const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
    return root.RDDocx.zip([{ name: '[Content_Types].xml', data: types }, { name: '_rels/.rels', data: rootRels }, { name: 'xl/workbook.xml', data: wb }, { name: 'xl/_rels/workbook.xml.rels', data: wbRels }, { name: 'xl/styles.xml', data: styles }, { name: 'xl/worksheets/sheet1.xml', data: sheet }]);
  }

  // ---------- import z textu PDF: riadky „dátum [tím] názov kód“ ----------
  // items = [{ str, x, y }] (jedna strana); stĺpce sa určia podľa polohy dátumov dd.mm.rrrr
  function fromItems(pages, title) {
    const dates = [], own = [];
    // „ne 01.11. Sviatok“ v jednej položke → deň, dátum, zvyšok
    pages = pages.map((items) => items.flatMap((it) => { const m = /^(\p{L}{2}|pondelok|utorok|streda|štvrtok|piatok|sobota|nedeľa)\s*(\d{2}\.\d{2}\.(?:\d{4})?)(?:\s+(.+))?$/u.exec(String(it.str).trim()); if (m && m[2].length > 6) return [{ str: m[1], x: it.x, y: it.y }, { str: m[2], x: it.x + 20, y: it.y }].concat(m[3] ? [{ str: m[3], x: it.x + 45, y: it.y }] : []); return m ? [{ str: m[1], x: it.x, y: it.y }, { str: m[2], x: it.x + 11, y: it.y }].concat(m[3] ? [{ str: m[3], x: it.x + 34, y: it.y }] : []) : [it]; }));
    pages.forEach((items, pi) => {
      // náš PDF kalendár má v riadku iba dd.mm. – rok je v hlavičke mesiaca nad ním
      const has = (s) => items.some((t) => String(t.str).trim() === s), ours = has('Soboty') && has('Nedele') && has('Školské prázdniny');      // legenda nášho dizajnu Štandard
      const heads = items.map((it) => { const h = /^(\S+)\s+(\d{4})$/.exec(String(it.str).trim()), mi = h ? MN.findIndex((n) => n.toLowerCase() === h[1].toLowerCase()) : -1; return mi < 0 ? null : { x: it.x, y: it.y, m: mi + 1, y4: h[2] }; }).filter(Boolean);
      for (const it of items) { const m = /^(\d{2})\.(\d{2})\.$/.exec(String(it.str).trim()); if (!m) continue; const hd = heads.filter((q) => q.m === Number(m[2])).sort((a, b) => Math.abs(a.x - it.x) - Math.abs(b.x - it.x))[0]; if (hd) dates.push({ own: true, page: pi, x: it.x, y: it.y, date: `${hd.y4}-${m[2]}-${m[1]}` }); }
      for (const it of items) { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(it.str).trim()); if (m) dates.push({ own: ours, page: pi, x: it.x, y: it.y, date: `${m[3]}-${m[2]}-${m[1]}` }); }
    });
    const rows = [];
    for (const d of dates) {
      const items = pages[d.page].filter((t) => Math.abs(t.y - d.y) < 2.5 && t.x > d.x + (d.own ? 12 : 20) && String(t.str).trim());
      const next = dates.filter((e) => e.page === d.page && Math.abs(e.y - d.y) < 2.5 && e.x > d.x + 20).map((e) => e.x).sort((a, b) => a - b)[0];
      // názov dňa pred dátumom patrí k dátumu; do konca stĺpca berieme text vpravo od dátumu po začiatok ďalšieho dátumu
      const lim = next ? next - 21 : Infinity;
      const row = items.filter((t) => t.x < lim).sort((a, b) => a.x - b.x).map((t) => String(t.str).trim());
      if (!d.own) { if (row.length) rows.push({ date: d.date, parts: row }); continue; }
      // náš PDF: každý pás výroby končí kódom dňa (R03/D1); čo ho nemá, je obmedzenie alebo sviatok
      let part = [];
      for (const s of row) { const t = s.replace(/^·\s*|\s*·$/g, ''); part.push(t); if (/(^|\/)\+?(D\d+|Návrat\d*)$/i.test(t)) { rows.push({ date: d.date, parts: part, own: true }); part = []; } }
      const txt = part[0], sk = (holidayName(d.date) || ''); if (part.length === row.length && txt && txt !== sk && !(sk && sk.startsWith(txt.replace(/…$/, ''))) && !/pr[áa]zdnin/i.test(txt)) own.push({ date: d.date, text: txt });
    }
    const blockN = {}, prodMap = new Map(), teams = new Map(), out = norm({ m: Date.now(), title, school: defaultSchool() });
    const CODE = /^([RH]\d{1,3})\/(D\d+|Návrat\d*)$/i;
    for (const r of rows.sort((a, b) => (a.date < b.date ? -1 : 1))) {
      let parts = r.parts.slice(), code = '', lbl = '', team = '';
      const last = parts[parts.length - 1], m = CODE.exec(last || '');
      if (m) { code = m[1]; lbl = m[2]; parts.pop(); }
      else { const m2 = /^([RH]\d{1,3})\/D\d*$/i.exec(last || ''); if (m2) { code = m2[1]; lbl = last.split('/')[1]; parts.pop(); } }
      if (r.own && !code) { const m3 = /^(?:(.*)\/)?(\+?D\d+|Návrat\d*)$/i.exec(last || ''); if (m3) { code = m3[1] || ''; lbl = m3[2]; parts.pop(); } }
      if (!code && !parts.length) continue;
      if (parts.length > 1 && /^[A-ZÁČĎÉÍĽŇÓŠŤÚÝŽ][a-záäčďéíĺľňóôŕšťúýž]{2,12}$/.test(parts[0])) team = parts.shift();
      const name = parts.join(' ').replace(/\s+/g, ' ').trim();
      if (!name && !code) continue;
      let key = (r.own && code ? code : code + '|' + name).toLowerCase();      // vlastný PDF: názov môže byť v každom riadku inak skrátený
      { const gp = prodMap.get(key + '#' + (blockN[key] || 0)); if (gp && (parse(r.date) - parse(gp.dates[gp.dates.length - 1])) / 86400000 > 7) blockN[key] = (blockN[key] || 0) + 1; key += '#' + (blockN[key] || 0); }
      if (!prodMap.has(key)) prodMap.set(key, { name, code, team, dates: [], lbls: [] });
      const q = prodMap.get(key); if (name && (!q.name || (r.own && name.length > q.name.length))) q.name = name; if (team && !q.team) q.team = team;
      q.dates.push(r.date); q.lbls.push(lbl || '');
    }
    for (const q of prodMap.values()) {
      if (q.team && !teams.has(q.team.toLowerCase())) { const t = { id: rid('t'), name: q.team, color: TEAM_COLORS[teams.size % TEAM_COLORS.length] }; teams.set(q.team.toLowerCase(), t); out.teams.push(t); }
      const lbls = q.lbls.filter(Boolean), prep = lbls.filter((l) => /^D0$/i.test(l)).length, ret = lbls.filter((l) => /^Návrat/i.test(l)).length, days = lbls.filter((l) => /^D0*[1-9]\d*$|^D0\d+$/i.test(l)).length;
      out.prods.push({ id: rid('v'), name: q.name, place: '', code: q.code, team: q.team ? teams.get(q.team.toLowerCase()).id : '', color: PALETTE[out.prods.length % PALETTE.length], start: q.dates[0],
        prep, days: lbls.length ? days : q.dates.length, ret, wk: true, hol: false, note: '', manual: {} });
    }
    for (const w of own.sort((a, b) => (a.date < b.date ? -1 : 1))) { const l = out.marks.find((m) => m.text === w.text && addDays(m.to, 1) === w.date); if (l) l.to = w.date; else out.marks.push({ id: rid('m'), from: w.date, to: w.date, text: w.text, color: '#E9E07A' }); }
    if (out.prods.length) { out.from = out.prods.reduce((a, q) => (q.start < a ? q.start : a), out.prods[0].start).slice(0, 8) + '01'; }
    return norm(out);
  }

  // porovnanie starého harmonogramu s novým (z PDF): zlúči nový do starého, zachová poznámky, to-do, farby, zámky a pod.
  function compare(old, nu) {
    const key = (q) => ((q.code || '') + '|' + (q.name || '')).toLowerCase().replace(/\s+/g, ' ').trim();
    const grp = (pl) => { const m = {}; pl.prods.slice().sort((a, b) => (a.start || '').localeCompare(b.start || '')).forEach((q) => { (m[key(q)] = m[key(q)] || []).push(q); }); return m; };
    const og = grp(old), ng = grp(nu), tn = (pl, id) => ((pl.teams.find((t) => t.id === id) || {}).name || '');
    const lab = (q) => (q.code ? q.code + ' · ' : '') + (q.name || 'výroba'), changes = [], idMap = {}, used = new Set();
    const out = JSON.parse(JSON.stringify(old)); out.prods = [];
    const tmap = {};
    nu.teams.forEach((t) => { const o = old.teams.find((x) => x.name.toLowerCase() === t.name.toLowerCase()); if (o) tmap[t.id] = o.id; else { tmap[t.id] = t.id; out.teams.push(t); changes.push({ type: 'add', text: `Nový tím: ${t.name}` }); } });
    for (const k of Object.keys(ng)) {
      ng[k].forEach((q, i) => {
        const o = (og[k] || [])[i], team = tmap[q.team] || q.team;
        if (!o) { out.prods.push({ ...q, team }); changes.push({ type: 'add', text: `Pribudla: ${lab(q)} – ${fmt(q.start)}, ${q.days} dní` }); return; }
        used.add(o.id); idMap[o.id] = o.id;
        const diffs = [];
        if (o.start !== q.start) diffs.push(`začiatok ${fmt(o.start)} → ${fmt(q.start)}`);
        if ((o.days || 0) !== (q.days || 0)) diffs.push(`dni ${o.days} → ${q.days}`);
        if ((o.prep || 0) !== (q.prep || 0)) diffs.push(`D0 ${o.prep || 0} → ${q.prep || 0}`);
        if ((o.ret || 0) !== (q.ret || 0)) diffs.push(`návrat ${o.ret || 0} → ${q.ret || 0}`);
        if (o.team !== team) diffs.push(`tím ${tn(old, o.team) || '–'} → ${tn(nu, q.team) || '–'}`);
        const m = { ...o, start: q.start, prep: q.prep, days: q.days, ret: q.ret, team, slots: [] };
        if (diffs.length) { m.manual = {}; changes.push({ type: 'chg', text: `${lab(q)}: ${diffs.join(', ')}` }); }
        out.prods.push(m);
      });
    }
    for (const o of old.prods) if (!used.has(o.id)) changes.push({ type: 'del', text: `Zmizla: ${lab(o)} (${fmt(o.start)}, ${o.days} dní)`, prod: o });
    const starts = out.prods.map((q) => q.start).filter(Boolean).sort();
    if (starts.length && (!out.from || starts[0] < out.from)) out.from = starts[0].slice(0, 8) + '01';
    return { merged: norm(out), changes, removed: changes.filter((c) => c.type === 'del').map((c) => c.prod) };
  }

  // zapíše do harmonogramu vypočítané dni (čítačky ako Apple TV nepočítajú pravidlá, iba ich čítajú)
  function bake(plan) {
    const en = expand(plan).entries, by = index(en), hd = {};
    for (const mo of monthsOf(plan, [])) for (const d of monthDays(plan, mo.y, mo.m, by, new Map())) { const t = [d.marks[0] && d.marks[0].text, d.holiday || (d.school[0] && d.school[0].name)].filter(Boolean).join(' · '); if (t) hd[d.date] = t; }
    plan.cache = { e: en.map((e) => [e.date, e.prod, e.lbl]), hd }; return plan;
  }

  root.RDPlan = { setYear, grid, bake, moveDays, removeDays, setDayCount, slotsOf, compare, WD, MN, PALETTE, TEAM_COLORS, rid, iso, parse, addDays, addMonths, dow, fmt, publicHolidays, holidayName, holidayList, useHolidays, ics, defaultSchool, norm, blank, expand, warnings, move, labelOf, docsFor, calLink, fromDates, reminders, hasDoc, defaultTodo, html, xlsx, fromItems, teamOf, monthsOf, monthDays, index, textOn, tint };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RDPlan;
})(typeof window !== 'undefined' ? window : globalThis);
