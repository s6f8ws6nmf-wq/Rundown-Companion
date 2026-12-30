// Počasie na nakrúcacie dni (Open-Meteo, bez kľúča): miesta dňa → predpoveď na čas výroby → upozornenia a riadok do dispozícií.
(function (root) {
  'use strict';
  const RD = root.RD, NEAR = 16, DAYS = 34;      // presná predpoveď: dnes + 15 dní; ďalej dlhodobá (31 výpočtov NOAA GEFS), dnes + 33 dní
  const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => isoOf(new Date());
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
  const lastDay = () => addDays(today(), DAYS - 1);
  const short = (iso) => { const p = iso.split('-').map(Number); return `${p[2]}. ${p[1]}. ${p[0]}`; };
  const state = (date) => (!/^\d{4}-\d\d-\d\d$/.test(date || '') ? 'none' : date < today() ? 'past' : date > lastDay() ? 'far' : 'ok');
  const KIND = (c) => (c >= 95 ? 'storm' : c === 56 || c === 57 || c === 66 || c === 67 ? 'ice' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 80 ? 'shower' : c >= 61 ? 'rain' : c >= 51 ? 'drizzle' : c >= 45 ? 'fog' : c === 3 ? 'cloud' : c === 2 ? 'partly' : 'sun');
  const NAME = { storm: 'búrka', ice: 'mrznúci dážď', snow: 'sneženie', shower: 'prehánky', rain: 'dážď', drizzle: 'mrholenie', fog: 'hmla', cloud: 'zamračené', partly: 'polooblačno', sun: 'jasno' };
  const RANK = ['sun', 'partly', 'cloud', 'fog', 'drizzle', 'shower', 'rain', 'snow', 'ice', 'storm'];
  // meteorologické služby (všetky cez Open-Meteo, bez kľúča); keď služba pre daný deň nemá údaje, použije sa automatický výber
  const SOURCES = [['', 'Automaticky', 'najlepšia služba pre dané miesto'], ['ecmwf_ifs025', 'ECMWF', 'európske centrum – do 15 dní'], ['icon_seamless', 'DWD ICON', 'nemecká služba – presná v strednej Európe, do 7 dní'], ['metno_seamless', 'MET Norway (yr.no)', 'nórska služba'], ['gfs_seamless', 'NOAA GFS', 'americká služba – do 16 dní'], ['meteofrance_seamless', 'Météo-France', 'francúzska služba – do 4 dní'], ['ukmo_seamless', 'Met Office', 'britská služba – do 6 dní']];
  const opts = { src: '', unit: 'C' };
  const setOpts = (o) => { opts.src = SOURCES.some((s) => s[0] === (o || {}).src) ? o.src : ''; opts.unit = o && o.unit === 'F' ? 'F' : 'C'; };
  const LONG = 'gefs', LONG_T = 'dlhodobá predpoveď – orientačná';
  const srcName = () => 'Open-Meteo' + (opts.src ? ' · ' + SOURCES.find((s) => s[0] === opts.src)[1] : '');
  const LABELS = ['predpokladané počasie', 'dlhodobá predpoveď – orientačná', 'dlhodobá predpoveď', 'až', 'Počasie', 'zrážky', 'sneh', 'nárazy vetra', 'východ slnka', 'západ slnka', 'mráz', 'pravdepodobnosť', 'možný dážď', 'horúčava', ...Object.values(NAME)];
  const min = (t) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(t || '').trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

  // miesta dňa: mapy pri scénach, ciele odchodov v dispozíciách, miesto nakrúcania; bez nich pole MIESTO v hlavičke
  function placesOf(p, sd, pd) {
    const out = [], seen = new Set();
    const add = (q) => { const k = q.lat != null ? q.lat.toFixed(2) + ',' + q.lon.toFixed(2) : String(q.addr).toLowerCase().trim(); if (!seen.has(k) && out.length < 5) { seen.add(k); out.push(q); } };
    for (const b of (sd && sd.blocks) || []) {
      const m = b.map || b.geo; if (!m || (!m.lat && !m.lon)) continue;
      const w = m.route && m.route.way && m.route.way.length ? m.route.way[m.route.way.length - 1] : null;
      add({ name: m.addr || b.location || b.title || '', lat: w ? w[0] : m.lat, lon: w ? w[1] : m.lon });
    }
    if (pd) for (const g of pd.departs) if (g.g && g.g.to && g.g.to.trim()) add({ name: g.toName || g.to, addr: g.to.trim() });
    const D = p.dispo;
    if (D && D.placeAddr) add({ name: D.placeName || D.placeAddr, addr: D.placeAddr });
    else if (!out.length) {
      const r = (p.header || []).find((x) => /^MIESTO/i.test(x.label || '')), v = r ? RD.htmlToText(r.value || '').replace(/\*+|_+/g, '').replace(/\s+/g, ' ').trim() : '';
      if (v) add({ name: v, addr: v });
    }
    return out;
  }
  // čas výroby dňa v hodinách (od prvej scény do hodiny po poslednej, resp. začiatok / koniec z dispozícií)
  function windowOf(sd, pd) {
    const ts = ((sd && sd.blocks) || []).map((b) => min(b.time)).filter((v) => v != null);
    let a = pd && pd.start != null ? pd.start : ts.length ? Math.min(...ts) : null, z = pd && min(pd.x.end) != null ? min(pd.x.end) : ts.length ? Math.max(...ts) + 60 : null;
    if (a == null) a = 7 * 60; if (z == null) z = Math.max(a + 60, 20 * 60);
    if (z <= a) z = 24 * 60;      // koniec po polnoci
    return [Math.floor(a / 60), Math.min(24, Math.ceil(z / 60))];
  }
  const geo = new Map(), cache = new Map();
  // 31 výpočtov dlhodobej predpovede → jeden deň: teplota a vietor = priemer; prší / sneží, keď to hovorí aspoň polovica výpočtov
  function ensemble(o) {
    const H = o.hourly, of = (k) => Object.keys(H).filter((x) => x === k || x.startsWith(k + '_member')).map((x) => H[x] || []);
    const T = of('temperature_2m'), R = of('precipitation'), S = of('snowfall'), C = of('weather_code'), G = of('wind_gusts_10m');
    const vals = (A, i) => A.map((a) => a[i]).filter((v) => v != null && isFinite(v)), avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    const top = (a) => { const n = {}; let b = null; for (const v of a) { n[v] = (n[v] || 0) + 1; if (b == null || n[v] > n[b]) b = v; } return b; };
    const h = { time: H.time, temperature_2m: [], precipitation: [], precipitation_probability: [], snowfall: [], weather_code: [], wind_gusts_10m: [] };
    H.time.forEach((_, i) => {
      const r = vals(R, i), c = vals(C, i), p = r.length ? r.filter((v) => v >= 0.1).length / r.length : 0, wet = p >= 0.5, cc = c.filter((v) => (v >= 51) === wet);
      h.temperature_2m.push(avg(vals(T, i))); h.precipitation.push(wet ? avg(r) : 0); h.snowfall.push(wet ? avg(vals(S, i)) || 0 : 0); h.precipitation_probability.push(Math.round(p * 100));
      h.weather_code.push(Number(top(cc.length ? cc : c) || 0)); h.wind_gusts_10m.push(avg(vals(G, i)));
    });
    return Object.assign({}, o, { hourly: h });
  }
  async function forecast(q, date, win) {
    let lat = q.lat, lon = q.lon;
    if (lat == null) {
      const k = q.addr.toLowerCase(); if (!geo.has(k)) { const g = await root.RDDisp.locate(q.addr); if (g) geo.set(k, g); }
      const g = geo.get(k); if (!g) throw new Error(`Miesto „${q.addr}“ sa nepodarilo nájsť na mape.`); lat = Number(g.lat); lon = Number(g.lon);
    }
    lat = Math.round(lat * 100) / 100; lon = Math.round(lon * 100) / 100;
    const load = async (model) => {
      const ens = model === LONG, ck = [lat, lon, date, model].join('|'); let c = cache.get(ck);
      if (!c || Date.now() - c.at > (ens ? 10800000 : 840000)) {
        const r = await root.Host.http({ url: ens ? `https://ensemble-api.open-meteo.com/v1/ensemble?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,snowfall,weather_code,wind_gusts_10m&daily=sunrise,sunset&models=ncep_gefs05&timezone=auto&start_date=${date}&end_date=${date}` : `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,precipitation_probability,snowfall,weather_code,wind_gusts_10m&daily=sunrise,sunset&timezone=auto&start_date=${date}&end_date=${date}${model ? '&models=' + model : ''}`, headers: { Accept: 'application/json' } });
        let o = null; try { o = JSON.parse(r.text); } catch (_) {}
        if (r.status !== 200 || !o || !o.hourly || !Array.isArray(o.hourly.time)) throw new Error('Predpoveď počasia sa nepodarilo načítať' + (r.status ? ` (${r.status})` : '') + '.');
        if (ens) o = ensemble(o);
        c = { at: Date.now(), o }; cache.set(ck, c);
      }
      return c;
    };
    const full = (c) => { const t = c.o.hourly.temperature_2m || []; for (let i = win[0]; i < Math.min(win[1], 24); i++) if (t[i] == null) return false; return true; };
    let long = date > addDays(today(), NEAR - 1), j = long ? null : await load(opts.src), src = long ? '' : opts.src;
    if (src && !full(j)) { j = await load(''); src = ''; }
    if (!long && !(j.o.hourly.temperature_2m || []).some((v) => v != null)) long = true;      // posledný deň presnej predpovede ešte nemusí mať údaje
    if (long) j = await load(LONG);
    const H = j.o.hourly, dl = j.o.daily || {}, hrs = [], all = [], num = (a, i) => (a && a[i] != null && isFinite(a[i]) ? Number(a[i]) : null);
    for (let i = 0; i < Math.min(24, H.time.length); i++) all.push({ h: i, t: num(H.temperature_2m, i), r: num(H.precipitation, i) || 0, p: num(H.precipitation_probability, i), s: num(H.snowfall, i) || 0, k: KIND(num(H.weather_code, i) || 0), g: num(H.wind_gusts_10m, i) || 0 });
    hrs.push(...all.slice(win[0], win[1]));
    const ts = hrs.map((x) => x.t).filter((v) => v != null); if (!ts.length) throw new Error('Predpoveď počasia pre tento deň ešte nie je k dispozícii.');
    const wetH = hrs.filter((x) => RANK.indexOf(x.k) >= 4 || x.r >= 0.2);
    // prevládajúci stav; keď aspoň 2 hodiny alebo tretina dňa prší / sneží, vyhrá najhorší
    const cnt = {}; for (const x of hrs) cnt[x.k] = (cnt[x.k] || 0) + 1;
    const wet = hrs.filter((x) => RANK.indexOf(x.k) >= 4).map((x) => x.k).sort((a, b) => RANK.indexOf(b) - RANK.indexOf(a));
    const kind = wet.length && (wet[0] === 'storm' || wet[0] === 'ice' || wet.length >= Math.min(2, hrs.length)) ? wet[0] : Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const sum = (k) => Math.round(hrs.reduce((n, x) => n + x[k], 0) * 10) / 10, hm = (v) => (String(v || '').split('T')[1] || '').slice(0, 5).replace(/^0/, '');
    const rise = hm(dl.sunrise && dl.sunrise[0]), set = hm(dl.sunset && dl.sunset[0]), polar = rise === set;      // polárny deň / noc
    return { place: q.name || q.addr || '', kind, tmin: Math.round(Math.min(...ts)), tmax: Math.round(Math.max(...ts)), rain: sum('r'), snow: sum('s'), prob: Math.round(Math.max(0, ...hrs.map((x) => x.p || 0))), gust: Math.round(Math.max(...hrs.map((x) => x.g))),
      ...(long ? { long: true } : {}), hours: long ? [] : wetH.map((x) => x.h), rise: polar ? '' : rise, set: polar ? '' : set, all, win, src: long ? 'NOAA GEFS' : SOURCES.find((s) => s[0] === src)[1] };
  }
  // predpoveď pre všetky miesta dňa; {state: 'ok'|'far'|'past'|'none'|'noplace'}
  async function day(p, sd, pd, date) {
    const st = state(date); if (st !== 'ok') return { state: st, items: [], errors: [] };
    const pl = placesOf(p, sd, pd); if (!pl.length) return { state: 'noplace', items: [], errors: [] };
    const win = windowOf(sd, pd), items = [], errors = [];
    for (const q of pl) { try { items.push(await forecast(q, date, win)); } catch (e) { errors.push(e.message); } }
    return { state: 'ok', items, errors, win };
  }
  // súvislé hodiny [14,15,16] → „14:00–17:00“
  const ranges = (hs) => { const out = []; for (const h of hs) { const l = out[out.length - 1]; if (l && l[1] === h) l[1] = h + 1; else out.push([h, h + 1]); } return out.map(([a, b]) => `${a}:00–${b}:00`).join(', '); };
  // teplota v zvolenej jednotke (uložené je vždy v °C)
  const deg = (c) => (opts.unit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c)), U = () => (opts.unit === 'F' ? '°F' : '°C');
  const temp = (w, T) => (deg(w.tmin) === deg(w.tmax) ? `${deg(w.tmin)} ${U()}` : `${deg(w.tmin)} ${T ? T('až') : 'až'} ${deg(w.tmax)} ${U()}`);
  const num1 = (v) => String(v).replace('.', ',');
  // popis bez teploty
  function desc(w, T) {
    T = T || ((s) => s);
    const wet = w.rain >= 0.1 || (w.hours.length && w.snow < 0.1);
    return [T(NAME[w.kind] || 'jasno'),
      w.snow >= 0.1 ? `${T('sneh')} ${num1(w.snow)} cm${!wet && w.hours.length ? ' ' + ranges(w.hours) : ''}` : '', wet ? `${T('zrážky')} ${num1(w.rain)} mm${w.prob ? ` (${w.prob} %)` : ''}${w.hours.length ? ' ' + ranges(w.hours) : ''}` : w.prob >= 30 ? `${T('zrážky')} ${w.prob} %` : '',
      w.gust >= 35 ? `${T('nárazy vetra')} ${w.gust} km/h` : '', w.rise ? `${T('východ slnka')} ${w.rise}` : '', w.set ? `${T('západ slnka')} ${w.set}` : '', w.long ? T(LONG_T) : ''].filter(Boolean).join(' · ');
  }
  // celý riadok textom (Excel, AI)
  const text = (w, T) => temp(w, T) + ' · ' + desc(w, T);
  // upozornenia: dážď, sneh, mráz, búrka, vietor, horúčava → [{k, t}]
  function riskList(w, T) {
    T = T || ((s) => s);
    const out = [], add = (k, t) => out.push({ k, t }), hs = w.hours.length ? ` (${ranges(w.hours)})` : '', pr = w.prob ? `, ${T('pravdepodobnosť')} ${w.prob} %` : '';
    if (w.kind === 'storm') add('storm', T('búrka') + hs);
    if (w.kind === 'ice') add('ice', `${T('mrznúci dážď')}${hs}`);
    if (w.snow >= 0.1 || w.kind === 'snow') add('snow', `${T('sneženie')}${w.snow >= 0.1 ? ` ${num1(w.snow)} cm` : ''}${hs}`);
    else if (!['storm', 'ice'].includes(w.kind) && (w.rain >= 0.5 || ['rain', 'shower', 'drizzle'].includes(w.kind) || w.prob >= 60)) add('rain', w.rain < 0.1 ? `${T('možný dážď')}${pr}` : `${T('dážď')} ${num1(w.rain)} mm${pr}${hs}`);
    if (w.tmin <= 0) add('frost', `${T('mráz')} ${deg(w.tmin)} ${U()}`);
    if (w.gust >= 60) add('wind', `${T('nárazy vetra')} ${w.gust} km/h`);
    if (w.tmax >= 32) add('heat', `${T('horúčava')} ${deg(w.tmax)} ${U()}`);
    return out;
  }
  const risks = (w, T) => riskList(w, T).map((x) => x.t);
  // výrazná zmena k horšiemu oproti poslednej známej predpovedi (malé výkyvy nerátame)
  function worse(w, o) {
    if (!o) return false;
    const ks = (x) => riskList(x).map((r) => r.k), old = ks(o);
    return ks(w).some((k) => !old.includes(k)) || w.rain >= Math.max(o.rain * 2, o.rain + 3) || w.snow >= Math.max(o.snow * 2, o.snow + 2) || w.tmin <= o.tmin - 6 || w.gust >= Math.max(o.gust + 25, 60);
  }
  // scény, ktoré spadajú do zlých hodín (bez hodín – mráz, vietor – prvá scéna dňa)
  function hitsOf(sd, w) {
    const bl = ((sd && sd.blocks) || []).filter((b) => b.type === 'scene' && min(b.time) != null).sort((a, b) => min(a.time) - min(b.time));
    return bl.filter((b, i) => { const a = min(b.time), z = bl[i + 1] ? Math.max(min(bl[i + 1].time), a + 15) : a + 60; return w.hours.some((h) => h * 60 < z && (h + 1) * 60 > a); });
  }
  const listOf = (p, isDispo) => {
    // kalendár: dni výrob v najbližších dňoch, miesto = pole Miesto výroby
    if (p.kind === 'plan') return root.RDPlan.expand(p.plan).entries.filter((e) => String(e.place || '').trim() && state(e.date) === 'ok').map((e) => ({ id: e.prod + '|' + e.lbl, sd: null, pd: null, date: e.date, label: `${e.name} ${e.lbl}`.trim(), p0: { header: [], dispo: { placeName: e.place, placeAddr: e.place } } }));
    const plan = p.dispo && p.dispo.days.length ? root.RDDisp.plan(p) : [];
    return isDispo ? plan.map((d) => ({ id: d.x.id, sd: d.sd, pd: d, date: d.date, label: d.label })) : p.days.filter((d) => !d.unassigned).map((sd) => ({ id: sd.id, sd, pd: plan.find((d) => d.sd === sd) || null, date: sd.date, label: sd.label }));
  };
  // podpis vstupov – keď sa zmení dátum, miesto alebo čas, sledovanie sa pustí hneď
  const sigOf = (p, isDispo) => [opts.src, p.id, ...listOf(p, isDispo).map((L) => [L.id, L.date, windowOf(L.sd, L.pd).join('-'), ...placesOf(L.p0 || p, L.sd, L.pd).map((q) => (q.lat != null ? q.lat.toFixed(2) + ',' + q.lon.toFixed(2) : q.addr))].join('~'))].join('|');
  async function scan(p, isDispo) {
    const out = [];
    for (const L of listOf(p, isDispo)) out.push(Object.assign({}, L, { r: await day(L.p0 || p, L.sd, L.pd, L.date) }));
    return out;
  }
  // nálezy pre kontrolu scenára / dispozícií + text pre AI
  async function check(p, isDispo) {
    const issues = [], ctx = [], far = [], errs = new Set(), T = root.I18N ? root.I18N.t : (s) => s; let noplace = false;
    for (const L of await scan(p, isDispo)) {
      const r = L.r, base = { where: `${L.label} › ${T('Počasie')}`, src: srcName(), day: isDispo ? '' : L.sd.id, block: '', dispo: !!isDispo };
      if (r.state === 'far') far.push(L); if (r.state === 'noplace') noplace = true;
      r.errors.forEach((e) => errs.add(e));
      for (const w of r.items) {
        ctx.push(`${L.label} ${L.date}, ${w.place}: ${text(w)}`);
        const k = risks(w, T); if (!k.length) continue;
        const hit = hitsOf(L.sd, w);
        issues.push(Object.assign({ level: 'warn', msg: `${short(L.date)}, ${w.place}: ${k.join('; ')}.${hit.length ? ` ${T('Zasiahne scény:')} ${hit.slice(0, 5).map((b) => `${b.time} ${b.title}`.trim()).join(', ')}${hit.length > 5 ? '…' : ''}.` : ''} ${T('Pripravte zastrešenie, oblečenie a náhradný plán pre exteriéry.')}` }, base, hit.length && !isDispo ? { block: hit[0].id } : {}));
      }
    }
    const info = (msg) => issues.push({ level: 'info', msg, where: 'Počasie', src: srcName(), day: '', block: '', dispo: !!isDispo });
    if (far.length) info(`Predpoveď počasia je dostupná najviac ${DAYS} dní dopredu – pre ${far.map((L) => L.label).join(', ')} bude najskôr ${short(addDays(far.map((L) => L.date).sort()[0], 1 - DAYS))}.`);
    if (noplace) info('Počasie sa nedá skontrolovať – doplňte miesto nakrúcania (pole MIESTO v hlavičke, miesto v dispozíciách alebo mapu pri scéne).');
    for (const e of errs) info(e);
    return { issues, ctx: ctx.join('\n').slice(0, 1800) };
  }
  const I = { sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', cl: '<path d="M7 16.5a3.8 3.8 0 010-7.6 5.2 5.2 0 0110-.6 4.1 4.1 0 01.2 8.2z"/>' };
  const PIC = { sun: I.sun, partly: '<path d="M8 3.5v1.5M3 8.5h1.5M4.5 5l1 1"/><path d="M5.8 9.6a3 3 0 015-2.6"/><path d="M9 19a3.5 3.5 0 010-7 4.8 4.8 0 019.2-.5A3.8 3.8 0 0118.4 19z"/>', cloud: I.cl, fog: I.cl + '<path d="M5 20h14"/>', drizzle: I.cl + '<path d="M9 19.5v1M13 19.5v1M17 19.5v1"/>', shower: I.cl + '<path d="M9 19l-1 2.5M15 19l-1 2.5"/>',
    rain: I.cl + '<path d="M8 19l-1 2.5M12 19l-1 2.5M16 19l-1 2.5"/>', snow: I.cl + '<path d="M8 20h.01M12 21.5h.01M16 20h.01" stroke-width="2.6"/>', ice: I.cl + '<path d="M8 19l-1 2.5M12 21h.01M16 19l-1 2.5"/>', storm: I.cl + '<path d="M13 14l-3 4h3.5l-2 4"/>' };
  const icon = (k, size) => `<svg viewBox="0 0 24 24" width="${size || 16}" height="${size || 16}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle">${PIC[k] || PIC.sun}</svg>`;
  // ikona + veľká teplota + popis (appka aj PDF)
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = (w, T, o) => { o = o || {}; const k = risks(w, T), px = o.px || 20; return `<div style="display:flex;align-items:center;gap:${Math.round(px * .5)}px"><span style="flex:none;line-height:0;color:${k.length ? '#D9822B' : '#2F80ED'}">${icon(w.kind, Math.round(px * 1.6))}</span><span style="flex:none;font-size:${px}px;font-weight:800;line-height:1.1;white-space:nowrap">${esc(temp(w, T))}</span><span style="min-width:0">${o.place ? `<b>${esc(o.place)}</b><br>` : ''}${esc(desc(w, T))}${k.length ? `<br><b style="color:${o.bad || '#B01C1C'}">! ${esc(k.join('; '))}</b>` : ''}</span></div>`; };
  // PDF: stredná veľkosť – farebná ikona, teplota o stupeň väčšia než text; pri nepriazni je stav červený (veľké bralo fokus, malé zaniklo)
  const line = (w, T) => { const p = desc(w, T).split(' · '), bad = risks(w).length > 0; return `<div style="display:flex;align-items:center;gap:7px;line-height:1.3;color:#111;padding:1px 0"><span style="flex:none;line-height:0;color:${bad ? '#D9822B' : '#2F80ED'}">${icon(w.kind, 19)}</span><b style="flex:none;font-size:1.35em;white-space:nowrap">${esc(temp(w, T))}</b><span style="min-width:0">${w.place ? `<b>${esc(w.place)}</b> · ` : ''}<b${bad ? ' style="color:#B01C1C"' : ''}>${bad ? '! ' : ''}${esc(p[0])}</b>${p.length > 1 ? ' · ' + esc(p.slice(1).join(' · ')) : ''}</span></div>`; };
  // nadpis Bloku/Dňa v scenári: iba ikona + teplota; viac miest = rozsah všetkých, ikona najhoršieho
  const sum = (its) => { if (!its.length) return null; const w = its.find((i) => risks(i).length) || its[0]; return Object.assign({}, w, { tmin: Math.min(...its.map((i) => i.tmin)), tmax: Math.max(...its.map((i) => i.tmax)) }); };
  const badge = (its, T, px) => { const w = sum(its); return w ? `<span style="display:inline-block;text-align:right;white-space:nowrap;line-height:1.1"><span style="display:inline-flex;align-items:center;gap:.35em">${icon(w.kind, px)}<b>${esc(temp(w, T))}</b></span><span style="display:block;font-size:.58em;font-weight:normal;opacity:.75;margin-top:1px">${esc((T || String)(w.long ? 'dlhodobá predpoveď' : 'predpokladané počasie'))}</span></span>` : ''; };
  root.RDWeather = { sum, badge, fresh: () => cache.clear(), line, SOURCES, opts, setOpts, srcName, deg, U, temp, desc, html, riskList, worse, hitsOf, sigOf, scan, LABELS, short, DAYS, state, addDays, day, check, text, risks, icon, placesOf, windowOf, NAME };
})(typeof self !== 'undefined' ? self : this);
