// Počasie na natáčacie dni (Open-Meteo, bez kľúča): miesta dňa → predpoveď na čas výroby → upozornenia a riadok do dispozícií.
(function (root) {
  'use strict';
  const RD = root.RD, DAYS = 16;      // Open-Meteo: dnes + 15 dní
  const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => isoOf(new Date());
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
  const lastDay = () => addDays(today(), DAYS - 1);
  const short = (iso) => { const p = iso.split('-').map(Number); return `${p[2]}. ${p[1]}. ${p[0]}`; };
  const state = (date) => (!/^\d{4}-\d\d-\d\d$/.test(date || '') ? 'none' : date < today() ? 'past' : date > lastDay() ? 'far' : 'ok');
  const KIND = (c) => (c >= 95 ? 'storm' : c === 56 || c === 57 || c === 66 || c === 67 ? 'ice' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 80 ? 'shower' : c >= 61 ? 'rain' : c >= 51 ? 'drizzle' : c >= 45 ? 'fog' : c === 3 ? 'cloud' : c === 2 ? 'partly' : 'sun');
  const NAME = { storm: 'búrka', ice: 'mrznúci dážď', snow: 'sneženie', shower: 'prehánky', rain: 'dážď', drizzle: 'mrholenie', fog: 'hmla', cloud: 'zamračené', partly: 'polooblačno', sun: 'jasno' };
  const RANK = ['sun', 'partly', 'cloud', 'fog', 'drizzle', 'shower', 'rain', 'snow', 'ice', 'storm'];
  const LABELS = ['Počasie', 'zrážky', 'sneh', 'nárazy vetra', 'východ slnka', 'západ slnka', 'mráz', ...Object.values(NAME)];
  const min = (t) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(t || '').trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

  // miesta dňa: mapy pri scénach, ciele odchodov v dispozíciách, miesto natáčania; bez nich pole MIESTO v hlavičke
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
  async function forecast(q, date, win) {
    let lat = q.lat, lon = q.lon;
    if (lat == null) {
      const k = q.addr.toLowerCase(); if (!geo.has(k)) { const g = await root.RDDisp.locate(q.addr); if (g) geo.set(k, g); }
      const g = geo.get(k); if (!g) throw new Error(`Miesto „${q.addr}“ sa nepodarilo nájsť na mape.`); lat = Number(g.lat); lon = Number(g.lon);
    }
    lat = Math.round(lat * 100) / 100; lon = Math.round(lon * 100) / 100;
    const ck = [lat, lon, date].join('|'); let j = cache.get(ck);
    if (!j || Date.now() - j.at > 1800000) {
      const r = await root.Host.http({ url: `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,precipitation_probability,snowfall,weather_code,wind_gusts_10m&daily=sunrise,sunset&timezone=auto&start_date=${date}&end_date=${date}`, headers: { Accept: 'application/json' } });
      let o = null; try { o = JSON.parse(r.text); } catch (_) {}
      if (r.status !== 200 || !o || !o.hourly || !Array.isArray(o.hourly.time)) throw new Error('Predpoveď počasia sa nepodarilo načítať' + (r.status ? ` (${r.status})` : '') + '.');
      j = { at: Date.now(), o }; cache.set(ck, j);
    }
    const H = j.o.hourly, dl = j.o.daily || {}, hrs = [], num = (a, i) => (a && a[i] != null && isFinite(a[i]) ? Number(a[i]) : null);
    for (let i = win[0]; i < Math.min(win[1], H.time.length); i++) hrs.push({ h: i, t: num(H.temperature_2m, i), r: num(H.precipitation, i) || 0, p: num(H.precipitation_probability, i), s: num(H.snowfall, i) || 0, k: KIND(num(H.weather_code, i) || 0), g: num(H.wind_gusts_10m, i) || 0 });
    const ts = hrs.map((x) => x.t).filter((v) => v != null); if (!ts.length) throw new Error('Predpoveď počasia pre tento deň ešte nie je k dispozícii.');
    const wetH = hrs.filter((x) => RANK.indexOf(x.k) >= 4 || x.r >= 0.2);
    // prevládajúci stav; keď aspoň 2 hodiny alebo tretina dňa prší / sneží, vyhrá najhorší
    const cnt = {}; for (const x of hrs) cnt[x.k] = (cnt[x.k] || 0) + 1;
    const wet = hrs.filter((x) => RANK.indexOf(x.k) >= 4).map((x) => x.k).sort((a, b) => RANK.indexOf(b) - RANK.indexOf(a));
    const kind = wet.length && (wet[0] === 'storm' || wet[0] === 'ice' || wet.length >= Math.min(2, hrs.length)) ? wet[0] : Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const sum = (k) => Math.round(hrs.reduce((n, x) => n + x[k], 0) * 10) / 10, hm = (v) => (String(v || '').split('T')[1] || '').slice(0, 5).replace(/^0/, '');
    const rise = hm(dl.sunrise && dl.sunrise[0]), set = hm(dl.sunset && dl.sunset[0]), polar = rise === set;      // polárny deň / noc
    return { place: q.name || q.addr || '', kind, tmin: Math.round(Math.min(...ts)), tmax: Math.round(Math.max(...ts)), rain: sum('r'), snow: sum('s'), prob: Math.round(Math.max(0, ...hrs.map((x) => x.p || 0))), gust: Math.round(Math.max(...hrs.map((x) => x.g))),
      hours: wetH.map((x) => x.h), rise: polar ? '' : rise, set: polar ? '' : set };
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
  // riadok do dispozícií; T = preklad pevných slov
  function text(w, T) {
    T = T || ((s) => s);
    const wet = w.rain >= 0.1 || (w.hours.length && w.snow < 0.1);
    return [`${T(NAME[w.kind] || 'jasno')}, ${w.tmin === w.tmax ? w.tmin : w.tmin + ' až ' + w.tmax} °C`,
      w.snow >= 0.1 ? `${T('sneh')} ${String(w.snow).replace('.', ',')} cm${!wet && w.hours.length ? ' ' + ranges(w.hours) : ''}` : '', wet ? `${T('zrážky')} ${String(w.rain).replace('.', ',')} mm (${w.prob} %)${w.hours.length ? ' ' + ranges(w.hours) : ''}` : w.prob >= 30 ? `${T('zrážky')} ${w.prob} %` : '',
      w.gust >= 35 ? `${T('nárazy vetra')} ${w.gust} km/h` : '', w.rise ? `${T('východ slnka')} ${w.rise}` : '', w.set ? `${T('západ slnka')} ${w.set}` : ''].filter(Boolean).join(' · ');
  }
  // upozornenia: dážď, sneh, mráz, búrka, vietor, horúčava
  function risks(w) {
    const out = [], hs = w.hours.length ? ` (${ranges(w.hours)})` : '', c = (v) => String(v).replace('.', ',');
    if (w.kind === 'storm') out.push(`búrka${hs}`);
    if (w.kind === 'ice') out.push(`mrznúci dážď${hs}, hrozí poľadovica`);
    if (w.snow >= 0.1 || w.kind === 'snow') out.push(`sneženie${w.snow >= 0.1 ? ` ${c(w.snow)} cm` : ''}${hs}`);
    else if (!['storm', 'ice'].includes(w.kind) && (w.rain >= 0.5 || ['rain', 'shower', 'drizzle'].includes(w.kind) || w.prob >= 60)) out.push(w.rain < 0.1 ? `možný dážď, pravdepodobnosť ${w.prob} %` : `dážď ${c(w.rain)} mm, pravdepodobnosť ${w.prob} %${hs}`);
    if (w.tmin <= 0) out.push(`mráz ${w.tmin} °C`);
    if (w.gust >= 60) out.push(`silný vietor, nárazy ${w.gust} km/h`);
    if (w.tmax >= 32) out.push(`horúčava ${w.tmax} °C`);
    return out;
  }
  // nálezy pre kontrolu scenára / dispozícií + text pre AI
  async function check(p, isDispo) {
    const issues = [], ctx = [], plan = p.dispo && p.dispo.days.length ? root.RDDisp.plan(p) : [];
    const list = isDispo ? plan.map((d) => ({ sd: d.sd, pd: d, date: d.date, label: d.label, dd: d.x.id })) : p.days.filter((d) => !d.unassigned).map((sd) => ({ sd, pd: plan.find((d) => d.sd === sd) || null, date: sd.date, label: sd.label }));
    const far = [], errs = new Set(); let noplace = false;
    for (const L of list) {
      const r = await day(p, L.sd, L.pd, L.date), where = `${L.label} › počasie`, base = { where, src: 'Open-Meteo', day: isDispo ? '' : L.sd.id, block: '', dispo: !!isDispo };
      if (r.state === 'far') far.push(L); if (r.state === 'noplace') noplace = true;
      r.errors.forEach((e) => errs.add(e));
      for (const w of r.items) {
        ctx.push(`${L.label} ${L.date}, ${w.place}: ${text(w)}`);
        const k = risks(w); if (!k.length) continue;
        const bl = ((L.sd && L.sd.blocks) || []).filter((b) => b.type === 'scene' && min(b.time) != null).sort((a, b) => min(a.time) - min(b.time));
        const hit = bl.filter((b, i) => { const a = min(b.time), z = bl[i + 1] ? Math.max(min(bl[i + 1].time), a + 15) : a + 60; return w.hours.some((h) => h * 60 < z && (h + 1) * 60 > a); });
        issues.push(Object.assign({ level: 'warn', msg: `${RD.fmtDate(L.date)}, ${w.place}: ${k.join('; ')}.${hit.length ? ` Zasiahne scény: ${hit.slice(0, 5).map((b) => `${b.time} ${b.title || 'scéna'}`).join(', ')}${hit.length > 5 ? '…' : ''}.` : ''} Pripravte zastrešenie, oblečenie a náhradný plán pre exteriéry.` }, base));
      }
    }
    if (far.length) issues.push({ level: 'info', msg: `Predpoveď počasia je dostupná najviac ${DAYS} dní dopredu – pre ${far.map((L) => L.label).join(', ')} bude najskôr ${short(addDays(far.map((L) => L.date).sort()[0], 1 - DAYS))}.`, where: 'Počasie', src: 'Open-Meteo', day: '', block: '', dispo: !!isDispo });
    if (noplace) issues.push({ level: 'info', msg: 'Počasie sa nedá skontrolovať – doplňte miesto natáčania (pole MIESTO v hlavičke, miesto v dispozíciách alebo mapu pri scéne).', where: 'Počasie', src: 'Open-Meteo', day: '', block: '', dispo: !!isDispo });
    for (const e of errs) issues.push({ level: 'info', msg: e, where: 'Počasie', src: 'Open-Meteo', day: '', block: '', dispo: !!isDispo });
    return { issues, ctx: ctx.join('\n').slice(0, 1800) };
  }
  const I = { sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', cl: '<path d="M7 16.5a3.8 3.8 0 010-7.6 5.2 5.2 0 0110-.6 4.1 4.1 0 01.2 8.2z"/>' };
  const PIC = { sun: I.sun, partly: '<path d="M8 3.5v1.5M3 8.5h1.5M4.5 5l1 1"/><path d="M5.8 9.6a3 3 0 015-2.6"/><path d="M9 19a3.5 3.5 0 010-7 4.8 4.8 0 019.2-.5A3.8 3.8 0 0118.4 19z"/>', cloud: I.cl, fog: I.cl + '<path d="M5 20h14"/>', drizzle: I.cl + '<path d="M9 19.5v1M13 19.5v1M17 19.5v1"/>', shower: I.cl + '<path d="M9 19l-1 2.5M15 19l-1 2.5"/>',
    rain: I.cl + '<path d="M8 19l-1 2.5M12 19l-1 2.5M16 19l-1 2.5"/>', snow: I.cl + '<path d="M8 20h.01M12 21.5h.01M16 20h.01" stroke-width="2.6"/>', ice: I.cl + '<path d="M8 19l-1 2.5M12 21h.01M16 19l-1 2.5"/>', storm: I.cl + '<path d="M13 14l-3 4h3.5l-2 4"/>' };
  const icon = (k, size) => `<svg viewBox="0 0 24 24" width="${size || 16}" height="${size || 16}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle">${PIC[k] || PIC.sun}</svg>`;
  root.RDWeather = { LABELS, short, DAYS, state, addDays, day, check, text, risks, icon, placesOf, windowOf, NAME };
})(typeof self !== 'undefined' ? self : this);
