// Dispozície (call sheet) – the production plan of every shooting day, built from the scenario:
// departures (ZRAZ where and when, PRESUN km / time computed from the addresses), the program (scenes, crew split…),
// own rows (OBED ŠTÁB…), the end of the day, return to the base and lodging. Exports: PDF (HTML) and Excel (.xlsx).
'use strict';
(function (root) {
  const RD = root.RD;
  const esc = RD.esc;

  // ---------- time ----------
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const fmt = (n) => (n == null ? '' : (() => { n = ((Math.round(n) % 1440) + 1440) % 1440; return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; })());
  // fixed words of the callsheet; when exporting in another language the app fills p.tl (translated copy of these phrases)
  let curTL = {};
  const TL = (k) => curTL[k] || k;
  const LABELS = [...(root.RDWeather ? root.RDWeather.LABELS : []), 'DISPOZÍCIE', 'VÝPISY', 'Relácia:', 'Termín', 'Miesto:', 'Odchod z:', 'ŠTÁB', 'AUTÁ', 'UBYTOVANIE', 'miest', 'vodič', 'Kedy', 'dátum', 'čas', 'Výkon', 'Zodpovedný', 'Kedy – deň, čas, scéna', 'ZRAZ', 'PRESUN', 'Príchod', 'Koniec výroby', 'miesto nakrúcania', 'DEŇ', 'deň', 'iba', 'DELENIE ŠTÁBU', 'ZLÚČENIE ŠTÁBU', 'SYNCHRÓNY', '(scéna bez názvu)', 'POZOR', 'bez ubytovania', 'o {0} neskôr, ako treba', 'trasa ešte nie je vypočítaná', 'DOPLNIŤ odkiaľ sa vyráža', 'DOPLNIŤ adresu', 'DOPLNIŤ kam', 'Nástup štábu', 'Začiatok nakrúcania', 'Lokácia', 'Adresa', 'Parkovanie a poznámky', 'Najbližšia nemocnica', 'Program', 'Čas', 'Scéna', 'Názov a popis', 'Účinkujúci', 'č.', 'Meno', 'Rola', 'Nástup na plac', 'Scény', 'Požiadavky zložiek', 'sc.', 'Doprava', 'Zraz', 'Odkiaľ – kam', 'Auto', 'Osoby', 'Príchod', 'Funkcia', 'Telefón', 'Nástup', 'Štáb', 'Ubytovanie', 'Predbežný plán na ďalší deň', 'VÝPISY PO DŇOCH', 'KAMERY', 'ZVUK', 'POSTAVY', 'PP', 'REKVIZITY', 'Poznámka', 'nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  const fd = (iso) => { const t = RD.fmtDate(iso), i = t.indexOf(' '); return i < 0 ? t : TL(t.slice(0, i)) + t.slice(i); };
  const dur = (min) => { min = Math.max(5, Math.ceil(min / 5) * 5); const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`; };
  const travel = (r) => (r ? `${r.km} km, ${dur(r.min)}` : '');
  const norm = (a) => String(a || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const routeKey = (a, b) => norm(a) + ' → ' + norm(b);
  const plain = (html) => RD.htmlToText ? RD.htmlToText(html || '') : String(html || '');

  // ---------- keep the days in step with the scenario ----------
  function placeFromHeader(p) {
    const r = (p.header || []).find((x) => /^MIESTO/i.test(x.label || ''));
    return r ? plain(RD.mdToHtml ? RD.mdToHtml(r.value) : r.value).replace(/\s+/g, ' ').trim() : '';
  }
  function ensure(p, defaults) {
    if (!p.dispo) {
      p.dispo = RD.newDispo();
      p.dispo.placeName = p.title || '';
      p.dispo.placeAddr = placeFromHeader(p);
      if (defaults) for (const k of ['client', 'baseName', 'base', 'notice', 'reserve', 'contacts', 'cars']) if (defaults[k] != null) p.dispo[k] = JSON.parse(JSON.stringify(defaults[k]));
    }
    return sync(p);
  }
  function newDay(sd) {
    return { id: RD.rid('x'), dayId: sd ? sd.id : '', label: sd ? '' : 'INŠTALÁCIA TECHNIKY', date: '', start: '', end: '',
      departs: [{ id: RD.rid('g'), time: '', who: '', vehicle: '', fromName: '', from: '', toName: '', to: '', arrive: '', route: null }],
      ret: null, retName: '', retTo: '', retRoute: null, rows: [], who: {}, hide: [], lodging: [], m: 0 };
  }
  // every scenario day with scenes gets its own dispozície day (in the scenario order); own days (installation…) stay where they are
  function sync(p) {
    const D = p.dispo; let changed = false;
    const alive = new Set(p.days.map((d) => d.id));
    const before = D.days.length;
    D.days = D.days.filter((x) => !x.dayId || alive.has(x.dayId));
    if (D.days.length !== before) changed = true;
    let at = -1;
    for (const d of p.days) {
      if (!d.blocks.length) continue;
      let i = D.days.findIndex((x) => x.dayId === d.id);
      if (i < 0) { i = at + 1; while (i < D.days.length && !D.days[i].dayId) i++; D.days.splice(i, 0, newDay(d)); changed = true; }
      at = Math.max(at, i);
    }
    return changed;
  }

  // ---------- lodging: every crew member can sleep in a different hotel (day.stay = {crewId: hotelId}) + own rows ----------
  function lodgingOf(D, x) {
    if (!x) return [];
    const by = new Map();
    for (const c of D.crew) { const hid = x.stay[c.id]; const ht = hid && D.hotels.find((h) => h.id === hid); if (!ht) continue; if (!by.has(ht.id)) by.set(ht.id, { hotel: ht, people: [] }); by.get(ht.id).people.push(c); }
    const out = [...by.values()].map((g) => ({ who: g.people.map((c) => c.name).filter(Boolean).join(', '), name: g.hotel.name, addr: g.hotel.addr, hotelId: g.hotel.id, crew: g.people.map((c) => c.id) }));
    return out.concat(x.lodging.filter((l) => l.name || l.addr || l.who));
  }
  const crewName = (D, id) => (D.crew.find((c) => c.id === id) || {}).name || '';

  // ---------- the plan (what is shown and exported) ----------
  const SKIP = { band: 1, note: 1, tmz: 1 };
  // the days a crew member is on set – '' when the whole time (nothing is shown then)
  function crewDays(D, c) {
    const ids = (c.days || []).filter((id) => D.days.some((x) => x.id === id));
    if (!ids.length || ids.length >= D.days.length) return '';
    return TL('iba') + ': ' + D.days.filter((x) => ids.includes(x.id)).map((x) => x.label || TL('deň')).join(', ');
  }
  function programOf(p, x, sd) {
    const out = [];
    if (!sd) return out;
    const map = RD.crewMap(sd);
    for (const b of sd.blocks) {
      if (SKIP[b.type]) continue;
      const info = map.get(b.id) || {};
      let text = '', sub = '';
      if (b.type === 'split') {
        text = TL('DELENIE ŠTÁBU');
        sub = (b.crews || []).map((c) => `${TL('ŠTÁB')} ${c.id}${c.name ? ' – ' + c.name : ''}${c.who ? ': ' + c.who : ''}`).join('\n');
      } else if (b.type === 'merge') text = TL('ZLÚČENIE ŠTÁBU');
      else if (b.type === 'sync') { text = b.title || TL('SYNCHRÓNY'); const n = RD.syncItems(p, b).map((i) => i.name).filter(Boolean); if (n.length) sub = n.join(', '); }
      else {
        text = (info.inside && b.crew ? `${TL('ŠTÁB')} ${b.crew} – ` : '') + (b.title || TL('(scéna bez názvu)'));
        if (b.location) sub = b.location;
      }
      const auto = b.type === 'split' ? '' : info.inside && b.crew && info.split ? ((info.split.crews || []).find((c) => c.id === b.crew) || {}).who || '' : '';
      out.push({ kind: 'scene', id: b.id, block: b, time: b.time || '', text, sub, who: x.who[b.id] != null ? x.who[b.id] : auto, hidden: x.hide.includes(b.id), crew: info.inside ? b.crew : '' });
    }
    return out;
  }
  function plan(p) {
    const D = p.dispo; const days = [];
    D.days.forEach((x, i) => {
      const sd = x.dayId ? p.days.find((d) => d.id === x.dayId) : null;
      const prev = D.days[i - 1];
      const prevLod = lodgingOf(D, prev);
      const lod = prevLod.find((l) => l.addr || l.name);
      const prog = programOf(p, x, sd);
      const firstT = prog.filter((r) => !r.hidden).map((r) => toMin(r.time)).find((v) => v != null);
      const start = toMin(x.start) != null ? toMin(x.start) : firstT != null ? firstT : null;
      if (!x.stay || typeof x.stay !== "object") x.stay = {};
      const departs = x.departs.map((g) => {
        if (!Array.isArray(g.crew)) g.crew = [];
        if (g.car == null) g.car = "";
        const auto = !g.from;
        // riders of this car: where did they sleep? (one hotel → leave from there; several → warning)
        const riders = g.crew.length ? g.crew : [];
        const slept = prev ? [...new Set(riders.map((id) => prev.stay[id]).filter((hid) => hid && D.hotels.some((h) => h.id === hid)))] : [];
        const fromHotel = slept.length ? D.hotels.find((h) => h.id === slept[0]) : null;
        const mixed = slept.length > 1 || (slept.length === 1 && riders.some((id) => !prev.stay[id]));
        const from = g.from || (fromHotel ? fromHotel.addr : lod && lod.addr ? lod.addr : D.base), fromName = g.fromName || (auto ? (fromHotel ? fromHotel.name : lod && lod.addr ? lod.name : D.baseName) : '');
        const car = D.cars.find((c) => c.id === g.car);
        const to = g.to || D.placeAddr, toName = g.toName || (g.to ? '' : D.placeName);
        const key = routeKey(from, to), same = !!from && norm(from) === norm(to);
        const route = g.route && (g.route.manual || g.route.key === key) ? g.route : null;
        const own = toMin(g.time), target = start != null ? start - (D.reserve || 0) : null;
        // arrival: typed by hand, else (zraz typed by hand) zraz + drive, else start of production − reserve
        const arrive = toMin(g.arrive) != null ? toMin(g.arrive) : own != null && (route || same) ? own + (same ? 0 : route.min) : target;
        const late = arrive != null && target != null && toMin(g.arrive) == null && arrive > target ? arrive - target : 0;
        const zraz = own != null ? own : arrive != null ? (same ? arrive : route ? Math.floor((arrive - route.min) / 5) * 5 : null) : null;
        const names = riders.map((id) => crewName(D, id)).filter(Boolean);
        const who = [g.who, names.join(', ')].filter(Boolean).join(g.who && names.length ? ', ' : '');
        const carTxt = car ? [car.name, car.plate].filter(Boolean).join(' ') + (car.driver ? ' – ' + TL('vodič') + ' ' + crewName(D, car.driver) : '') : '';
        const mixedTxt = mixed ? TL('POZOR') + ': ' + slept.map((hid) => `${(D.hotels.find((h) => h.id === hid) || {}).name}: ${riders.filter((id) => prev.stay[id] === hid).map((id) => crewName(D, id)).join(', ')}`).join(' · ') + (riders.some((id) => !prev.stay[id]) ? ' · ' + TL('bez ubytovania') + ': ' + riders.filter((id) => !prev.stay[id]).map((id) => crewName(D, id)).join(', ') : '') : '';
        return { g, from, fromName, to, toName, key, same, route, arrive, late, zraz, ownTime: own != null, needsRoute: !same && !!from && !!to && !route, fromLodging: auto && !!(fromHotel || (lod && lod.addr)), who, car, carTxt, mixed, mixedTxt };
      });
      const tonight = lodgingOf(D, x);
      const ret = x.ret != null ? x.ret : !tonight.length;
      const retFrom = (departs[0] && departs[0].to) || D.placeAddr;
      const retTo = x.retTo || D.base, retName = x.retName || (x.retTo ? '' : D.baseName);
      const retKey = routeKey(retFrom, retTo);
      const retRoute = x.retRoute && (x.retRoute.manual || x.retRoute.key === retKey) ? x.retRoute : null;
      const end = toMin(x.end);

      // rows in order: departures, own rows at the start, program (+ own rows after a scene), own rows at the end, end, return
      const rows = [];
      const own = (after) => x.rows.filter((r) => r.after === after).map((r) => ({ kind: 'own', id: r.id, row: r, time: r.time, text: r.text, who: r.who, shade: r.shade, note: r.kind === 'note' }));
      for (const dp of departs) {
        const place = [dp.fromName, dp.from].filter(Boolean).join(', ');
        const sub = [dp.carTxt, dp.g.vehicle, dp.mixedTxt].filter(Boolean).join('\n');
        if (dp.same) { rows.push({ kind: 'zraz', dp, time: fmt(dp.zraz), text: `${TL('ZRAZ')} – ${place || TL('miesto nakrúcania')}`, sub, who: dp.who }); continue; }
        rows.push({ kind: 'zraz', dp, time: fmt(dp.zraz), text: `${TL('ZRAZ')} – ${place || TL('DOPLNIŤ odkiaľ sa vyráža')}`, sub, who: dp.who });
        rows.push({ kind: 'travel', dp, time: '', text: `${TL('PRESUN')}${dp.toName ? ' – ' + dp.toName : ''}${dp.route ? ' ' + travel(dp.route) : ''}`, sub: dp.route ? '' : (dp.from && dp.to ? TL('trasa ešte nie je vypočítaná') : TL('DOPLNIŤ adresu')) });
        if (dp.arrive != null) rows.push({ kind: 'arrive', dp, time: fmt(dp.arrive), text: `${TL('Príchod')} – ${dp.toName || dp.to || TL('miesto nakrúcania')}`, sub: [dp.toName && dp.to ? dp.to : '', dp.late ? `${TL('POZOR')}: ${TL('o {0} neskôr, ako treba').replace('{0}', dur(dp.late))}` : ''].filter(Boolean).join('\n') });
      }
      rows.push(...own(''));
      const ids = new Set(prog.map((r) => r.id));
      for (const r of prog) { rows.push(r); rows.push(...own(r.id)); }
      rows.push(...x.rows.filter((r) => r.after && r.after !== 'end' && !ids.has(r.after)).map((r) => ({ kind: 'own', id: r.id, row: r, time: r.time, text: r.text, who: r.who, shade: r.shade, note: r.kind === 'note' })));
      rows.push(...own('end'));
      if (end != null) rows.push({ kind: 'end', time: fmt(end), text: TL('Koniec výroby') });
      if (ret) {
        const sameRet = norm(retFrom) === norm(retTo);
        if (!sameRet) {
          rows.push({ kind: 'return', time: '', text: `${TL('PRESUN')} – ${retName || retTo || TL('DOPLNIŤ kam')}${retRoute ? ' ' + travel(retRoute) : ''}`, sub: retRoute ? '' : TL('trasa ešte nie je vypočítaná') });
          if (end != null && retRoute) rows.push({ kind: 'arrive', time: fmt(Math.ceil((end + retRoute.min) / 5) * 5), text: `${TL('Príchod')} – ${retName || retTo}` });
        }
      }
      days.push({ x, sd, label: x.label || (sd ? sd.label : TL('DEŇ')), title: sd ? sd.title : '', date: sd ? sd.date : x.date, start, departs, rows, ret, retFrom, retTo, retName, retKey, retRoute, needsRet: ret && !retRoute && !!retFrom && !!retTo && norm(retFrom) !== norm(retTo), lodging: tonight, prevLod });
    });
    return days;
  }
  function terms(p) {
    const D = p.dispo;
    if (D.terms.trim()) return D.terms.trim();
    return plan(p).filter((d) => d.date).map((d) => `${fd(d.date)} – ${d.label}${d.title ? ' (' + d.title.replace(/^[„"]|[“"]$/g, '') + ')' : ''}`).join('\n');
  }
  // výpisy at the end, po dňoch (RD.dayLists): technika, postavy, PP, rekvizity; which ones = zaškrtnuté v D.lists
  // výber v exporte: „S výpismi“ = zaškrtnuté výpisy (keď nie je zaškrtnutý žiadny, všetky), „Bez výpisov“ = žiadny, „Iba výpisy“ = všetky; bez voľby (PDF pri scenári, online) = zaškrtnuté
  function listsFor(p, o) {
    const m = (o && o.lists) || ''; if (m === 'without') return { people: false, tech: false, pp: false, props: false };
    const on = listsOf(p, m === 'only'); return m === 'with' && !Object.values(on).some(Boolean) ? listsOf(p, true) : on;
  }
  function listsOf(p, all) {
    const l = all ? {} : p.dispo.lists || {}, only = {};
    for (const k of ['people', 'tech', 'pp', 'props']) only[k] = l[k] !== false;
    return only;
  }
  function title(p) {
    const s = Number(p.season), e = Number(p.episode);
    return { a: `${TL('DISPOZÍCIE')} „${(p.show || '').toUpperCase()}“${p.season ? ' S' + (isFinite(s) ? String(s).padStart(2, '0') : p.season) : ''}`,
      b: [p.episode ? (isFinite(e) ? String(e).padStart(2, '0') : p.episode) : '', p.dispo.placeName || p.title].filter(Boolean).join(' / ') };
  }
  function fileBase(p) { return RD.fileBase(p).replace(/_(\d{8}_\d{4})$/, '_DISPOZICIE_$1'); }

  // ---------- routes: OpenStreetMap (Nominatim) for addresses, OSRM for driving distance and time; free, no key ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const store = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (_) { return {}; } };
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  let lastGeo = 0;
  async function geocode(addr) {
    const k = norm(addr); if (!k) return null;
    const cache = store('rd.geo'); if (cache[k]) return cache[k];
    const tries = [...new Set([addr, addr.replace(/\b\d{3}\s?\d{2}\b/g, ' ').replace(/\s+,/g, ',').replace(/\s+/g, ' ').trim(), addr.split(',').slice(-2).join(',').replace(/\b\d{3}\s?\d{2}\b/g, ' ').trim(), addr.split(',').slice(-1)[0].replace(/\b\d{3}\s?\d{2}\b/g, ' ').trim()])].filter((q) => q.length > 2);
    for (const q of tries) {
      const wait = 1100 - (Date.now() - lastGeo); if (wait > 0) await sleep(wait);       // Nominatim: at most 1 request per second
      lastGeo = Date.now();
      const r = await Host.http({ url: `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=sk&q=${encodeURIComponent(q)}`, headers: { 'User-Agent': 'RundownCompanion/1 (scenario editor)', Accept: 'application/json' } });
      if (r.status === 200) {
        let j = []; try { j = JSON.parse(r.text); } catch (_) {}
        if (j[0]) { const g = { lat: Number(j[0].lat), lon: Number(j[0].lon), name: j[0].display_name || '', approx: q !== addr }; cache[k] = g; keep('rd.geo', cache); return g; }
      } else if (r.status === 429 || r.status === 403) throw new Error('Mapová služba OpenStreetMap je preťažená – skúste o chvíľu.');
    }
    return null;
  }
  // Mapy.com (Seznam) – free API key (Basic tariff, paid use is off unless you turn it on) → precise Slovak addresses;
  // without a key (or when it fails) OpenStreetMap
  let mapyKey = '';
  async function mapyGeocode(q) {
    const ck = 'm|' + norm(q), cache = store('rd.geo'); if (cache[ck]) return cache[ck];
    const r = await Host.http({ url: `https://api.mapy.com/v1/geocode?lang=sk&limit=1&query=${encodeURIComponent(q)}&apikey=${encodeURIComponent(mapyKey)}`, headers: { Accept: 'application/json' } });
    if (r.status !== 200) throw new Error('Mapy.com: chyba ' + r.status + (r.status === 401 || r.status === 403 ? ' (skontrolujte kľúč v Nastaveniach)' : ''));
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    const it = j.items && j.items[0];
    if (!it || !it.position) return null;
    const g = { lat: it.position.lat, lon: it.position.lon, name: [it.name, it.location].filter(Boolean).join(', '), approx: !/address|street/i.test(it.type || '') };
    cache[ck] = g; keep('rd.geo', cache); return g;
  }
  // coordinates of an address: Mapy.com when it is on (falls back to OpenStreetMap), otherwise OpenStreetMap
  async function locate(addr) {
    if (mapyKey) { try { const g = await mapyGeocode(addr); if (g) return g; } catch (_) {} }
    return geocode(addr);
  }
  async function routeMapy(from, to) {
    const gc = mapyGeocode;
    const a = await gc(from); if (!a) throw new Error(`Adresu „${from}“ sa nepodarilo nájsť na mape.`);
    const b = await gc(to); if (!b) throw new Error(`Adresu „${to}“ sa nepodarilo nájsť na mape.`);
    const r = await Host.http({ url: `https://api.mapy.com/v1/routing/route?routeType=car_fast&lang=sk&start=${a.lon},${a.lat}&end=${b.lon},${b.lat}&apikey=${encodeURIComponent(mapyKey)}`, headers: { Accept: 'application/json' } });
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    if (r.status !== 200 || j.length == null) throw new Error(`Mapy.com: trasu ${from} → ${to} sa nepodarilo vypočítať.`);
    return { km: Math.round(j.length / 1000), min: Math.ceil(j.duration / 60), approx: !!(a.approx || b.approx), src: 'mapy', a, b };
  }
  // našepkávač: places and addresses while typing (Mapy.com suggest; needs the key)
  // without Mapy.com: Photon (komoot) – OpenStreetMap search made for typing, free, no key
  async function suggestOsm(q) {
    const r = await Host.http({ url: `https://photon.komoot.io/api/?limit=6&lat=48.7&lon=19.5&q=${encodeURIComponent(q)}`, headers: { Accept: 'application/json', 'User-Agent': 'RundownCompanion/1 (scenario editor)' } });
    if (r.status !== 200) return [];
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    const cache = store('rd.geo');
    const out = (j.features || []).map((f) => {
      const o = f.properties || {}, c = (f.geometry || {}).coordinates || [];
      const town = o.city || o.town || o.village || o.district || '';
      const street = o.street ? o.street + (o.housenumber ? ' ' + o.housenumber : '') : o.housenumber ? (town + ' ' + o.housenumber) : '';
      const isPlace = /^(city|town|village|district|county|state|country|locality)$/.test(o.type || '') && !o.street;
      const name = isPlace ? '' : o.name && o.name !== street ? o.name : '';
      const tz = town ? (o.postcode ? o.postcode + ' ' : '') + town : '';
      const addr = [street, tz].filter(Boolean).join(', ') || [o.name, o.county || o.state].filter(Boolean).join(', ');
      const res = { lat: c.length === 2 ? c[1] : null, lon: c.length === 2 ? c[0] : null, name, addr, label: (o.name || street || town) + ([o.name ? town : '', o.county || o.state, o.country !== 'Slovensko' && o.country !== 'Slovakia' ? o.country : ''].filter(Boolean).length ? ' – ' + [o.name ? town : '', o.county || o.state, o.country !== 'Slovensko' && o.country !== 'Slovakia' ? o.country : ''].filter(Boolean).join(', ') : ''), kind: o.osm_value || '' };
      if (c.length === 2) cache[norm(addr)] = { lat: c[1], lon: c[0], name: res.label, approx: false };
      return res;
    }).filter((x) => x.addr);
    keep('rd.geo', cache);
    return out;
  }
  async function suggest(q) {
    if (String(q || '').trim().length < 3) return [];
    if (!mapyKey) return suggestOsm(q);
    const r = await Host.http({ url: `https://api.mapy.com/v1/suggest?lang=sk&limit=6&query=${encodeURIComponent(q)}&apikey=${encodeURIComponent(mapyKey)}`, headers: { Accept: 'application/json' } });
    if (r.status !== 200) return [];
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    const cache = store('rd.geo');
    const out = (j.items || []).map((it) => {
      const rs = it.regionalStructure || [];
      const part = (t) => (rs.find((x) => x.type === t) || {}).name || '';
      const street = part('regional.address') || [part('regional.street'), ''].join('').trim();
      const town = part('regional.municipality_part') && part('regional.municipality') !== part('regional.municipality_part') ? part('regional.municipality_part') + ', ' + part('regional.municipality') : part('regional.municipality');
      const poi = /^poi/.test(it.type || '');
      const first = poi ? street : (it.name || street);
      const tz = town ? (it.zip ? it.zip + ' ' : '') + town : '';
      let addr = [first, tz && first !== town ? tz : ''].filter(Boolean).join(', ');
      if (!addr) addr = [it.name, it.location].filter(Boolean).join(', ');
      const o = { lat: it.position ? it.position.lat : null, lon: it.position ? it.position.lon : null, name: poi ? it.name : '', addr, label: it.name + (it.location ? ' – ' + it.location : ''), kind: it.label || '' };
      if (it.position) cache['m|' + norm(addr)] = { lat: it.position.lat, lon: it.position.lon, name: o.label, approx: false };
      return o;
    });
    keep('rd.geo', cache);
    return out;
  }
  // link to show the route in Mapy.com (no key needed)
  async function mapsUrl(from, to) {
    const ga = await geocode(from).catch(() => null), gb = await geocode(to).catch(() => null);
    if (ga && gb) return `https://mapy.com/fnc/v1/route?mapset=traffic&routeType=car_fast&start=${ga.lon},${ga.lat}&end=${gb.lon},${gb.lat}`;
    return `https://mapy.com/fnc/v1/search?query=${encodeURIComponent(to || from || '')}`;
  }
  async function route(from, to) {
    const ck = (mapyKey ? 'm|' : '') + routeKey(from, to), cache = store('rd.route');
    if (cache[ck]) return cache[ck];
    if (mapyKey) {
      try { const out = await routeMapy(from, to); delete out.a; delete out.b; cache[ck] = out; keep('rd.route', cache); return out; }
      catch (e) { if (/nájsť/.test(e.message)) throw e; /* quota or service down → OpenStreetMap */ }
    }
    const a = await geocode(from); if (!a) throw new Error(`Adresu „${from}“ sa nepodarilo nájsť na mape.`);
    const b = await geocode(to); if (!b) throw new Error(`Adresu „${to}“ sa nepodarilo nájsť na mape.`);
    const r = await Host.http({ url: `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false&alternatives=false` });
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    if (j.code !== 'Ok' || !j.routes || !j.routes[0]) throw new Error(`Trasu ${from} → ${to} sa nepodarilo vypočítať.`);
    const out = { km: Math.round(j.routes[0].distance / 1000), min: Math.ceil(j.routes[0].duration / 60), approx: !!(a.approx || b.approx) };
    cache[ck] = out; keep('rd.route', cache);
    return out;
  }
  // compute every missing route; returns { done, errors, approx }
  async function updateRoutes(p, onStep, force) {
    const res = { done: 0, errors: [], approx: [] };
    const jobs = [];
    for (const d of plan(p)) {
      for (const dp of d.departs) if (!dp.same && dp.from && dp.to && (force ? !(dp.g.route && dp.g.route.manual) : dp.needsRoute)) jobs.push({ from: dp.from, to: dp.to, set: (r) => { dp.g.route = r; } });
      if (d.ret && d.retFrom && d.retTo && norm(d.retFrom) !== norm(d.retTo) && (force ? !(d.x.retRoute && d.x.retRoute.manual) : d.needsRet)) jobs.push({ from: d.retFrom, to: d.retTo, set: (r) => { d.x.retRoute = r; } });
    }
    if (force) { const c = store('rd.route'); for (const j of jobs) { delete c[routeKey(j.from, j.to)]; delete c['m|' + routeKey(j.from, j.to)]; } keep('rd.route', c); }
    for (const [i, j] of jobs.entries()) {
      if (onStep) onStep(i, jobs.length, j);
      try { const r = await route(j.from, j.to); j.set({ key: routeKey(j.from, j.to), km: r.km, min: r.min, manual: false }); res.done++; if (r.approx) res.approx.push(`${j.from} → ${j.to}`); }
      catch (e) { res.errors.push(e.message); }
    }
    return res;
  }

  // ---------- PDF (HTML) ----------
  const nl = (s) => esc(s || '').replace(/\n/g, '<br>');
  // looks like the scenario (print.js): Arial, the header colour of the scenario (#3B4D6B is replaced by RD.themeColor)
  const CSS = `
  *{box-sizing:border-box}
  body{margin:0;padding:0 1px;font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:7.5pt;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{color:#1a56c4}
  table{border-collapse:collapse;width:100%}
  .hdr td{border:1px solid #cfd3da;padding:3px 6px}
  .hdr .logo{background:#3B4D6B;width:100px;padding:3px;text-align:center;vertical-align:middle}
  .hdr .logo img{max-width:92px;max-height:52px;display:block;margin:auto}
  .hdr .ttl{background:#3B4D6B;color:#fff;text-align:center;vertical-align:middle;padding:5px}
  .hdr .show{color:#C9D3E3;font-size:10.5pt;font-weight:bold;letter-spacing:.5px}
  .hdr .name{font-size:15pt;font-weight:bold;line-height:1.15}
  .info{margin:0 0 8px}
  .info td{border:1px solid #cfd3da;padding:2px 6px;vertical-align:middle}
  .info td.l{background:#F1F2F4;font-weight:bold;text-align:right;width:100px}
  .info td.c{text-align:center}
  .info.lst th{background:#3B4D6B;color:#fff;font-size:8pt;padding:2px 6px;text-align:left;letter-spacing:.03em}
  .notice{color:#B01C1C;font-weight:bold;text-align:center;font-size:7.5pt;margin:8px 30px;white-space:pre-line}
  .day{margin-top:12px}.day.first{break-before:page;page-break-before:always}.dh{break-after:avoid;page-break-after:avoid}
  .dh{margin:0}.dh td{background:#3B4D6B;color:#fff;padding:3px 6px}
  .dh .l{font-size:9.5pt;font-weight:bold}
  .dh .d{font-size:8pt;color:#C9D3E3;font-weight:bold;text-align:right;white-space:nowrap}
  .t td,.t th{border:1px solid #cfd3da}
  .t th{background:#F1F2F4;font-size:7.5pt;padding:2px 5px;text-align:left}
  .t th small{display:block;font-weight:normal;color:#555}
  .t td{padding:2px 5px;vertical-align:top;line-height:1.3}
  .t.lsx td:first-child{width:30%}
  .t td.d{text-align:center;font-weight:bold;width:13%}
  .t td.tm{text-align:center;width:9%;font-weight:bold}
  .t td.w{width:26%;background:#F1F2F4}
  .t tr.zraz td.v{font-weight:bold}
  .t tr.zraz td.tm{color:#B01C1C}
  .t tr.travel td.v{color:#3B4D6B}
  .t tr.shade td{background:#F4F5F7}
  .t tr.lod td{background:#F4F5F7}
  .t tr.lod td.tm{font-size:7pt;font-weight:normal}
  .t .sub{color:#555;font-size:7pt}
  .t .addr{font-style:italic;color:#555}
  .t .crewA{color:#1E6E8C;font-weight:bold}.t .crewB{color:#B4580F;font-weight:bold}
  tr{break-inside:avoid}`;
  const noteCss = () => { const n = RD.blockColor ? RD.blockColor('note') : '#6B7280'; return `.t tr.dnote td{background:${RD.tint(n, 0.88)}}.t tr.dnote td.v{border-left:3px solid ${n};font-style:italic}`; };
  const dcol = (p) => (p && /^#[0-9a-f]{6}$/i.test(p.dispoColor || '') ? p.dispoColor : RD.themeColor ? RD.themeColor(p) : '#3B4D6B');
  const themed = (p, out) => { const c = dcol(p); return !c || c.toUpperCase() === '#3B4D6B' ? out : out.replace(/#3B4D6B/gi, c).replace(/#C9D3E3/gi, RD.tint(c, 0.72)); };
  // o.lists: 'with' (default) = program + výpisy, 'without' = bez výpisov, 'only' = iba výpisy
  function html(p, o) { curTL = (p && p.tl) || {}; try { const h = papered(html0(p, o)); return o && o.comments ? h.replace('</body>', () => cmPart(p) + '</body>') : h; } finally { curTL = {}; } }
  // komentáre z pripomienkovania na konci dispozícií (iba na vyžiadanie)
  function cmPart(p) {
    const items = [];
    for (const d of plan(p)) {
      const where = [d.x.label, d.date ? RD.fmtDate(d.date) : ''].filter(Boolean).join(' · ');
      for (const c of RD.commentsOf(p, 'd:' + d.x.id)) items.push([where, c]);
      for (const r of d.rows) if (r.id) for (const c of RD.commentsOf(p, 'd:' + r.id)) items.push([`${where} · ${[r.time, String(r.text || '').split('\n')[0]].filter(Boolean).join(' ')}`, c]);
    }
    return items.length ? `<div style="margin-top:10pt;font-family:Helvetica,Arial,sans-serif;font-size:8.5pt"><b style="color:#B45F06">KOMENTÁRE</b>${items.map(([w, c]) => `<div style="border-left:3pt solid #F08C00;padding:2pt 7pt;margin-top:4pt;break-inside:avoid"><div style="color:#64748b">${esc(w)}</div>${RD.commentLines(c).map((l) => `<div style="color:#${l.color};white-space:pre-wrap">${esc(l.t)}</div>`).join('')}</div>`).join('')}</div>` : '';
  }
  // úspora papiera (Nastavenia › Export), rovnako ako v print.js; save = doterajší vzhľad
  let paper = 'save'; const setPaper = (v) => { paper = ['max', 'save', 'none'].includes(v) ? v : 'save'; };
  const papered = (t) => (paper === 'save' ? t : t.replace('</style>', () => (paper === 'max' ? '.day.first,.cs{break-before:auto !important;page-break-before:auto !important}.cs+.cs{margin-top:14px}' : '.day{break-before:page;page-break-before:always}') + '</style>')
    .replace('<style>', () => (paper === 'max' ? `<meta name="rd-print" content='{"fit":2}'>` : '') + '<style>'));
  // dizajn PDF dispozícií: modern (doterajší), standard = medzinárodný call sheet (jeden deň = jedna strana)
  let design = 'modern';
  const setDesign = (v) => { design = v === 'standard' ? 'standard' : 'modern'; };
  const SCSS = `
  .cs{break-before:page;page-break-before:always;font-size:7.6pt}.cs:first-of-type{break-before:auto;page-break-before:auto}
  .cs table{margin:0 0 5px}.cs td,.cs th{border:1px solid #222;padding:2.5px 5px;vertical-align:top;line-height:1.28;text-align:left}
  .cs th{background:#E6E6E6;font-size:6.6pt;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
  .cs .bar{background:#111;color:#fff;font-weight:bold;font-size:7.4pt;letter-spacing:.08em;text-transform:uppercase}
  .cs .top td{border-width:1.5px;padding:6px 8px}.cs .top .m{text-align:center;width:38%}.cs .top .l,.cs .top .r{width:31%}
  .cs .show{font-size:8.5pt;letter-spacing:.06em}.cs .name{font-size:14pt;font-weight:bold;line-height:1.15;margin:1px 0 5px}
  .cs .gc{border-top:1.5px solid #111;padding-top:4px;font-size:7pt;letter-spacing:.1em;text-transform:uppercase}.cs .gc b{display:block;font-size:21pt;letter-spacing:0;line-height:1.05}
  .cs .top img{max-width:88px;max-height:40px;display:block;margin-bottom:4px;filter:grayscale(1)}
  .cs .dn{font-size:12pt;font-weight:bold}.cs .kv{display:flex;justify-content:space-between;gap:8px}.cs .kv b{white-space:nowrap}
  .cs .nt{border:1.5px solid #111;text-align:center;font-weight:bold;padding:4px 10px;margin:0 0 5px;white-space:pre-line}
  .cs .c{text-align:center;white-space:nowrap}.cs .tm{font-weight:bold;white-space:nowrap;text-align:center;width:44px}
  .cs tr.gr td{background:#EFEFEF;font-style:italic}.cs .sub{color:#444;font-size:6.9pt}
  .cs .two{display:grid;grid-template-columns:1fr 1fr;gap:0 6px;align-items:start}.cs .cl{overflow-wrap:anywhere}`;
  function sheetHtml(p, o) {
    const D = p.dispo, T = title(p), days = plan(p), on = listsFor(p, o), DL = RD.dayLists(p);
    const cast = p.people.filter((q) => q.name && !q.absent), num = new Map(cast.map((q, i) => [q.id, i + 1]));
    const no = new Map(); for (const sd of p.days) for (const b of sd.blocks) if (b.type === 'scene') no.set(b.id, no.size + 1);
    const contacts = D.contacts.filter((c) => c.name || c.phone);
    const bar = (t, n) => `<tr><td class="bar" colspan="${n}">${esc(TL(t))}</td></tr>`, th = (...a) => `<tr>${a.map((t) => `<th>${esc(TL(t))}</th>`).join('')}</tr>`;
    let h = '';
    days.forEach((d, i) => {
      const rows = d.rows.filter((r) => !r.hidden), first = d.departs.map((g) => g.arrive).filter((v) => v != null).sort((a, b) => a - b)[0];      // nástup = kedy má byť štáb na place; kto ide autom, má svoj zraz
      const call = first != null ? first : d.start, wrap = rows.find((r) => r.kind === 'end');
      const here = D.crew.filter((c) => c.name && (!(c.days || []).filter((id) => D.days.some((x) => x.id === id)).length || c.days.includes(d.x.id)));
      const L = (d.sd && DL.find((x) => x.id === d.sd.id)) || null;
      h += `<div class="cs"><table class="top"><tr><td class="l">${p.logo ? `<img src="${esc(p.logo)}">` : ''}<b>${esc(D.client || p.show || '')}</b>${contacts.map((c) => `<div class="kv"><span>${esc([c.role, c.name].filter(Boolean).join(': '))}</span><b>${esc(c.phone)}</b></div>`).join('')}</td>
        <td class="m"><div class="show">${esc(T.a)}</div><div class="name">${esc(T.b)}</div><div class="gc">${esc(TL('Nástup štábu'))}<b>${call != null ? fmt(call) : '–'}</b></div></td>
        <td class="r"><div class="dn">${esc(d.label)}${days.length > 1 ? ` <span class="sub">(${i + 1}/${days.length})</span>` : ''}</div>${d.title ? `<b>${esc(d.title)}</b>` : ''}<div>${d.date ? esc(fd(d.date)) : ''}</div>
        <div class="kv" style="margin-top:4px"><span>${esc(TL('Začiatok nakrúcania'))}</span><b>${d.start != null ? fmt(d.start) : '–'}</b></div>${wrap ? `<div class="kv"><span>${esc(TL('Koniec výroby'))}</span><b>${esc(wrap.time)}</b></div>` : ''}</td></tr></table>`;
      const nt = [D.notice.trim(), L && L.note].filter(Boolean).join('\n'); if (nt) h += `<div class="nt">${esc(nt)}</div>`;
      h += `<table>${th('Lokácia', 'Adresa', 'Parkovanie a poznámky', 'Najbližšia nemocnica')}<tr><td><b>${esc(D.placeName)}</b></td><td>${esc(D.placeAddr)}</td><td>${nl(D.placeNote)}</td><td>${nl(D.hospital)}</td></tr></table>`;
      const wx = wxItems(d); if (wx.length) h += `<table><tr><td style="width:12%;background:#e6e6e6;vertical-align:middle;font-weight:bold;font-size:.92em;letter-spacing:.4px;text-transform:uppercase">${esc(TL('Počasie'))}</td><td>${wx.map(wxHtml).join('')}</td></tr></table>`;
      const prog = rows.filter((r) => ['scene', 'own'].includes(r.kind));
      h += `<table>${bar('Program', 6)}${th('Čas', 'Scéna', 'Názov a popis', 'Účinkujúci', 'Lokácia', 'Zodpovedný')}`;
      for (const r of prog) {
        const b = r.block;
        if (!b || b.type !== 'scene') { const o = r.kind === 'own' ? `r:${r.id}` : '';
          h += `<tr class="gr"><td class="tm">${o && r.time ? Es(`${o}:time`, esc(r.time)) : esc(r.time || '')}</td><td></td><td colspan="3">${o ? Es(`${o}:text`, nl(r.text)) : nl(r.text)}${r.sub ? `<div class="sub">${nl(r.sub)}</div>` : ''}</td><td>${o ? Es(`${o}:who`, nl(r.who || '')) : nl(r.who || '')}</td></tr>`; continue; }
        const ids = (b.people || []).map((id) => num.get(id)).filter(Boolean).sort((x, y) => x - y);
        const name = edit && b.title && r.text.endsWith(b.title) ? nl(r.text.slice(0, -b.title.length)) + Es(`b:${b.id}:title`, nl(b.title)) : nl(r.text);
        h += `<tr><td class="tm">${r.time ? Es(`b:${b.id}:time`, esc(r.time)) : ''}</td><td class="c">${no.get(b.id) || ''}</td><td><b>${name}</b></td><td>${ids.join(', ')}</td><td>${Es(`b:${b.id}:location`, esc(b.location || ''))}</td><td>${Es(`w:${d.x.dayId}:${b.id}`, nl(r.who || ''))}</td></tr>`;
      }
      if (!prog.length) h += '<tr><td colspan="6">&nbsp;</td></tr>';
      h += '</table>';
      const sc = prog.filter((r) => r.block), act = cast.map((q) => ({ q, s: sc.filter((r) => (r.block.people || []).includes(q.id)) })).filter((x) => x.s.length);
      if (act.length && on.people !== false) h += `<table>${bar('Účinkujúci', 6)}${th('č.', 'Meno', 'Rola', 'Nástup na plac', 'Scény', 'Poznámka')}${act.map(({ q, s }) => { const it = L && L.people.find((x) => x.name === q.name); return `<tr><td class="c">${num.get(q.id)}</td><td><b>${esc(q.name)}</b></td><td>${esc(q.role || '')}</td><td class="tm">${esc((s.find((r) => r.time) || {}).time || '')}</td><td>${s.map((r) => no.get(r.block.id)).filter(Boolean).join(', ')}</td><td>${nl((it && it.note) || '')}</td></tr>`; }).join('')}</table>`;
      if (L) {
        const X = [];
        if (on.tech) { if (L.cams.length || L.camCount) X.push(['KAMERY', [L.camCount && !L.cams.length ? L.camCount + '× CAM' : '', ...L.cams.map((c) => c.name)].filter(Boolean).join(', ')]); if (L.sound.length) X.push(['ZVUK', L.sound.map((c) => c.name).join(', ')]); if (L.techNote) X.push(['Poznámka', L.techNote]); }
        const it = (a) => a.map((x) => { const n = x.uses.map((u) => no.get(u.id)).filter(Boolean); return x.name + (n.length ? ` (${TL('sc.')} ${n.join(', ')})` : ''); }).join('; ');
        if (on.props && L.props.length) X.push(['REKVIZITY', it(L.props)]); if (on.pp && L.pp.length) X.push(['PP', it(L.pp)]);
        if (X.length) h += `<table>${bar('Požiadavky zložiek', 2)}${X.map(([k, v]) => `<tr><td style="width:20%"><b>${esc(TL(k))}</b></td><td>${nl(v)}</td></tr>`).join('')}</table>`;
      }
      const dep = d.departs.filter((g) => g.from || g.who || g.zraz != null);
      if (dep.length) h += `<table>${bar('Doprava', 5)}${th('Zraz', 'Odkiaľ – kam', 'Auto', 'Osoby', 'Príchod')}${dep.map((g) => `<tr><td class="tm">${g.zraz != null ? fmt(g.zraz) : ''}</td><td>${esc(g.fromName || g.from || '')}${g.same ? '' : ' – ' + esc(g.toName || g.to || '')}${g.route ? ' ' + travel(g.route) : ''}</td><td>${esc([g.carTxt, g.g.vehicle].filter(Boolean).join(', '))}</td><td>${esc(g.who)}${g.mixedTxt ? `<div class="sub">${esc(g.mixedTxt)}</div>` : ''}</td><td class="tm">${g.arrive != null ? fmt(g.arrive) : ''}</td></tr>`).join('')}</table>`;
      if (here.length) {
        const cr = here.map((c) => { const g = d.departs.find((x) => x.g.crew.includes(c.id) && x.zraz != null); return `<tr><td>${esc(c.role)}</td><td class="cl"><b>${esc(c.name)}</b>${c.note ? `<div class="sub">${nl(c.note)}</div>` : ''}</td><td class="c">${esc(c.phone)}</td><td class="tm">${g ? fmt(g.zraz) : call != null ? fmt(call) : ''}</td></tr>`; });
        const half = here.length > 6 ? Math.ceil(cr.length / 2) : cr.length, tb = (a) => `<table>${th('Funkcia', 'Meno', 'Telefón', 'Nástup')}${a.join('')}</table>`;
        h += `<table style="margin:0">${bar('Štáb', 1)}</table>` + (half < cr.length ? `<div class="two">${tb(cr.slice(0, half))}${tb(cr.slice(half))}</div>` : tb(cr));
      }
      if (d.lodging.length) h += `<table>${bar('Ubytovanie', 3)}${d.lodging.map((l) => `<tr><td><b>${esc(l.name)}</b></td><td>${esc(l.addr)}</td><td>${nl(l.who)}</td></tr>`).join('')}</table>`;
      const nx = days[i + 1];
      if (nx) { const s = nx.rows.filter((r) => !r.hidden && r.block && r.block.type === 'scene'); h += `<table>${bar('Predbežný plán na ďalší deň', 5)}<tr><td colspan="5"><b>${esc(nx.label)}${nx.title ? ' – ' + esc(nx.title) : ''}</b>${nx.date ? ' · ' + esc(fd(nx.date)) : ''}</td></tr>${s.map((r) => `<tr><td class="tm">${esc(r.time || '')}</td><td class="c" style="width:44px">${no.get(r.block.id) || ''}</td><td>${nl(r.text)}</td><td>${(r.block.people || []).map((id) => num.get(id)).filter(Boolean).sort((x, y) => x - y).join(', ')}</td><td>${esc(r.block.location || '')}</td></tr>`).join('')}</table>`; }
      h += '</div>';
    });
    return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><style>${CSS}${SCSS}</style></head><body>${h}</body></html>`;
  }
  // počasie dňa (iba keď platí pre aktuálny dátum dňa – pri zmene dátumu sa načíta znova)
  const wxItems = (d) => (d.x.wx && d.x.wx.on && d.x.wx.date === d.date && root.RDWeather ? d.x.wx.items : []);
  const wxHtml = (w) => root.RDWeather.line(w, TL);
  // iPhone (DocView): o.edit → texty dostanú data-e="kam patrí" a dajú sa prepísať; bez o.edit je výstup rovnaký
  let edit = false;
  const Es = (path, html) => (edit && path ? `<span data-e="${path}">${html}</span>` : html);
  function html0(p, o) {
    edit = !!(o && o.edit);
    if (((o && o.design) || design) === 'standard' && (!o || o.lists !== 'only') && p.dispo.days.length) return sheetHtml(p, o);
    const D = p.dispo, T = title(p), days = plan(p), mode = (o && o.lists) || 'with';
    let h = `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><style>${CSS}${noteCss()}</style></head><body>`;
    h += `<table class="hdr"><tr>${p.logo ? `<td class="logo"><img src="${esc(p.logo)}"></td>` : ''}<td class="ttl"><div class="show">${esc(mode === 'only' ? T.a.replace(/^[^„]*(?=„)/, TL('VÝPISY') + ' ') : T.a)}</div><div class="name">${esc(T.b)}</div></td></tr></table>`;
    if (mode !== 'only') {
    h += `<table class="info">`;
    h += `<tr><td class="l">${esc(TL('Relácia:'))}</td><td colspan="3">${esc(D.client || p.show || '')}</td></tr>`;
    h += `<tr><td class="l">${esc(TL('Termín'))}</td><td colspan="3"><b>${nl(terms(p))}</b></td></tr>`;
    h += `<tr><td class="l">${esc(TL('Miesto:'))}</td><td colspan="3"><b>${esc(D.placeName)}</b>${D.placeAddr ? ', ' + esc(D.placeAddr) : ''}${D.placeNote ? '<br>' + nl(D.placeNote) : ''}</td></tr>`;
    if (D.baseName || D.base) h += `<tr><td class="l">${esc(TL('Odchod z:'))}</td><td colspan="3">${esc([D.baseName, D.base].filter(Boolean).join(', '))}</td></tr>`;
    let lastRole = null;
    for (const c of D.contacts.filter((c) => c.name || c.phone || c.email)) {
      h += `<tr><td class="l">${c.role && c.role !== lastRole ? esc(c.role) + ':' : ''}</td><td class="c">${Es(`c:${D.contacts.indexOf(c)}:name`, esc(c.name))}</td><td class="c">${Es(`c:${D.contacts.indexOf(c)}:phone`, esc(c.phone))}</td><td>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}</td></tr>`;
      lastRole = c.role;
    }
    h += `</table>`;
    const crew = D.crew.filter((c) => c.name);
    if (crew.length) h += `<table class="info lst"><tr><th colspan="3">${esc(TL('ŠTÁB'))}</th></tr>${crew.map((c) => { const dd = crewDays(D, c); return `<tr><td class="c">${esc(c.role)}</td><td class="c"><b>${esc(c.name)}</b>${dd ? `<div class="sub">${esc(dd)}</div>` : ''}${c.note ? `<div class="sub">${nl(c.note)}</div>` : ''}</td><td class="c">${esc(c.phone)}${c.email ? '<br>' + esc(c.email) : ''}</td></tr>`; }).join('')}</table>`;
    const cars = D.cars.filter((c) => c.name || c.plate);
    if (cars.length) h += `<table class="info lst"><tr><th colspan="4">${esc(TL('AUTÁ'))}</th></tr>${cars.map((c) => `<tr><td class="c"><b>${esc(c.name)}</b></td><td class="c">${esc(c.plate)}</td><td class="c">${c.seats ? esc(c.seats) + ' ' + TL('miest') : ''}</td><td class="c">${c.driver ? TL('vodič') + ': ' + esc(crewName(D, c.driver)) : ''}</td></tr>`).join('')}</table>`;
    const hotels = D.hotels.filter((x) => x.name || x.addr);
    if (hotels.length) h += `<table class="info lst"><tr><th colspan="3">${esc(TL('UBYTOVANIE'))}</th></tr>${hotels.map((x) => `<tr><td class="c"><b>${esc(x.name)}</b></td><td class="c">${esc(x.addr)}</td><td class="c">${esc(x.note)}</td></tr>`).join('')}</table>`;
    if (D.notice.trim()) h += `<div class="notice">${Es('D::notice', esc(D.notice.trim()))}</div>`;
    for (const d of days) {
      h += `<div class="day"><table class="dh"><tr><td class="l">${esc(d.label)}${d.title ? ' – ' + esc(d.title) : ''}</td><td class="d">${d.date ? esc(fd(d.date)) : ''}</td></tr></table><table class="t"><thead><tr><th colspan="2">${esc(TL('Kedy'))}<small>${esc(TL('dátum'))}&nbsp;&nbsp;&nbsp;&nbsp;${esc(TL('čas'))}</small></th><th>${esc(TL('Výkon'))}</th><th>${esc(TL('Zodpovedný'))}</th></tr></thead><tbody>`;
      const rows = d.rows.filter((r) => !r.hidden);
      const dl = d.date ? fd(d.date).split(' ') : [];
      const dateCell = d.date ? `${dl.slice(1).join(' ').replace(/ /g, '&nbsp;')}<br><br>${esc(dl[0])}` : '';
      rows.forEach((r, i) => {
        const cls = [r.kind, r.shade ? 'shade' : '', r.note ? 'dnote' : '', r.kind === 'end' ? 'end' : ''].filter(Boolean).join(' ');
        const k = r.kind === 'own' ? `r:${r.id}` : r.kind === 'scene' && r.block && r.block.type === 'scene' ? `b:${r.id}` : '';
        // pri scéne sa prepisuje iba jej názov (nie „ŠTÁB A –“ pred ním)
        let t1 = nl(r.text);
        if (edit && k) t1 = r.kind === 'own' ? Es(`${k}:text`, t1) : r.block.title && r.text.endsWith(r.block.title) ? nl(r.text.slice(0, -r.block.title.length)) + Es(`${k}:title`, nl(r.block.title)) : t1;
        const txt = `${r.crew ? `<span class="crew${esc(r.crew)}">` : ''}${t1}${r.crew ? '</span>' : ''}${r.sub ? `<div class="sub">${nl(r.sub)}</div>` : ''}`;
        const who = !edit || !k ? nl(r.who || '') : Es(r.kind === 'own' ? `${k}:who` : `w:${d.x.dayId}:${r.id}`, nl(r.who || ''));
        h += `<tr class="${cls}"><td class="d">${i === 0 ? dateCell : ''}</td><td class="tm">${k && r.time ? Es(`${k}:time`, esc(r.time)) : esc(r.time || '')}</td><td class="v">${txt}</td><td class="w">${who}</td></tr>`;
      });
      for (const l of d.lodging) h += `<tr class="lod"><td class="d"></td><td class="tm">${nl(l.who)}</td><td class="v"><b>${esc(l.name)}</b>${l.addr ? `<div class="addr">${esc(l.addr)}</div>` : ''}</td><td class="w"></td></tr>`;
      { const wx = wxItems(d); if (wx.length) h += `<tr class="wx"><td class="d"></td><td class="tm" style="vertical-align:middle">${esc(TL('Počasie'))}</td><td class="v" colspan="2">${wx.map(wxHtml).join('')}</td></tr>`; }
      h += `</tbody></table></div>`;
    }
    }
    if (mode !== 'without') { const L = root.RDPrint.listsPart(p, listsFor(p, o)); if (L) h += `<div class="day"${mode === 'only' ? '' : ' style="break-before:page !important;page-break-before:always !important;margin-top:0"'}><table class="dh"><tr><td class="l">${esc(TL('VÝPISY PO DŇOCH'))}</td></tr></table><style>${root.RDPrint.LCSS}</style><div class="lists" style="margin-top:4px">${L}</div></div>`; }
    return themed(p, h + '</body></html>');
  }

  // ---------- Excel (.xlsx) ----------
  function xlsx(p, o) { curTL = (p && p.tl) || {}; try { return xlsx0(p, o); } finally { curTL = {}; } }
  function xlsx0(p, o) {
    const D = p.dispo, T = title(p), mode = (o && o.lists) || 'with', days = mode === 'only' ? [] : plan(p);
    const x = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rows = [], merges = [], heights = {};
    let r = 0;
    const cell = (col, v, st) => `<c r="${col}${r}" s="${st || 0}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    const put = (cells, ht) => { r++; rows.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cells(r)}</row>`); };
    const full = (v, st, ht) => { put(() => cell('A', v, st) + cell('B', '', st) + cell('C', '', st) + cell('D', '', st), ht); merges.push(`A${r}:D${r}`); };
    const lines = (s) => Math.max(1, String(s || '').split('\n').length);
    // styles: 1 title, 2 label, 3 text, 4 notice, 5 head, 6 date, 7 time, 8 výkon, 9 bold výkon, 10 shade, 11 day title, 12 italic shade, 13 text center
    full(T.a, 1, 22); full(T.b, 1, 22);
    if (mode !== 'only') {
    put(() => cell('A', TL('Relácia:'), 2) + cell('B', D.client || p.show || '', 3) + cell('C', '', 3) + cell('D', '', 3)); merges.push(`B${r}:D${r}`);
    const tm = terms(p); put(() => cell('A', TL('Termín'), 2) + cell('B', tm, 3) + cell('C', '', 3) + cell('D', '', 3), 15 * lines(tm)); merges.push(`B${r}:D${r}`);
    const pl = [D.placeName, D.placeAddr].filter(Boolean).join(', ') + (D.placeNote ? '\n' + D.placeNote : '');
    put(() => cell('A', TL('Miesto:'), 2) + cell('B', pl, 3) + cell('C', '', 3) + cell('D', '', 3), 15 * lines(pl)); merges.push(`B${r}:D${r}`);
    if (D.baseName || D.base) { put(() => cell('A', TL('Odchod z:'), 2) + cell('B', [D.baseName, D.base].filter(Boolean).join(', '), 3) + cell('C', '', 3) + cell('D', '', 3)); merges.push(`B${r}:D${r}`); }
    let lastRole = null;
    for (const c of D.contacts.filter((c) => c.name || c.phone || c.email)) { put(() => cell('A', c.role && c.role !== lastRole ? c.role + ':' : '', 2) + cell('B', c.name, 13) + cell('C', c.phone, 13) + cell('D', c.email, 3)); lastRole = c.role; }
    const crewL = D.crew.filter((c) => c.name), carsL = D.cars.filter((c) => c.name || c.plate), hotL = D.hotels.filter((x) => x.name || x.addr);
    if (crewL.length) { put(() => ''); full(TL('ŠTÁB'), 5); for (const c of crewL) put(() => cell('A', c.role, 3) + cell('B', [crewDays(D, c), c.note].filter(Boolean).join('\n'), 3) + cell('C', c.name, 9) + cell('D', [c.phone, c.email].filter(Boolean).join('\n'), 13), c.phone && c.email ? 32 : 0); }
    if (carsL.length) { put(() => ''); full(TL('AUTÁ'), 5); for (const c of carsL) put(() => cell('A', c.name, 9) + cell('B', c.seats ? c.seats + ' ' + TL('miest') : '', 13) + cell('C', c.plate, 3) + cell('D', c.driver ? TL('vodič') + ': ' + crewName(D, c.driver) : '', 3)); }
    if (hotL.length) { put(() => ''); full(TL('UBYTOVANIE'), 5); for (const x of hotL) put(() => cell('A', x.name, 9) + cell('B', '', 3) + cell('C', x.addr, 3) + cell('D', x.note, 3)); }
    if (D.notice.trim()) { put(() => ''); full(D.notice.trim(), 4, 15 * Math.ceil(D.notice.length / 95 + 1)); }
    }
    for (const d of days) {
      put(() => ''); full(d.label + (d.title ? ' – ' + d.title : ''), 11, 18);
      put(() => cell('A', TL('dátum'), 5) + cell('B', TL('čas'), 5) + cell('C', TL('Výkon'), 5) + cell('D', TL('Zodpovedný'), 5));
      d.rows.filter((q) => !q.hidden).forEach((q, i) => {
        const v = q.text + (q.sub ? '\n' + q.sub : '');
        const shade = q.shade || q.note;
        put(() => cell('A', i === 0 && d.date ? fd(d.date) : '', shade ? 10 : 6) + cell('B', q.time || '', shade ? 10 : 7) + cell('C', v, shade ? 10 : q.kind === 'zraz' ? 9 : 8) + cell('D', q.who || '', shade ? 10 : 8), 15 * Math.max(lines(v), lines(q.who)) + 3);
      });
      for (const l of d.lodging) put(() => cell('A', '', 10) + cell('B', l.who, 10) + cell('C', l.name + (l.addr ? '\n' + l.addr : ''), 12) + cell('D', '', 10), 32);
      wxItems(d).forEach((w, i) => put(() => cell('A', '', 8) + cell('B', i ? '' : TL('Počasie'), 7) + cell('C', w.place + '\n' + root.RDWeather.text(w, TL), 8) + cell('D', '', 8), 45));
    }
    if (mode !== 'without') {
      const on = listsFor(p, o), two = (a, c, sa) => { put(() => cell('A', a, sa || 9) + cell('B', '', 8) + cell('C', c, 8) + cell('D', '', 8), 15 * Math.max(1, lines(c)) + 3); merges.push(`A${r}:B${r}`, `C${r}:D${r}`); };
      const uses = (it) => it.uses.map((u) => (u.time ? u.time + ' ' : '') + u.title).concat(it.note ? [TL('Poznámka') + ': ' + it.note] : []).join('\n');
      for (const x of RD.dayLists(p)) {
        put(() => ''); full(TL('VÝPISY') + ' – ' + x.label + (x.title ? ' – ' + x.title : '') + (x.date ? ' · ' + fd(x.date) : ''), 11, 18);
        if (x.note) two(TL('Poznámka'), x.note);
        if (on.tech) { if (x.cams.length || x.camCount) two(TL('KAMERY'), [x.camCount && !x.cams.length ? x.camCount + '× CAM' : '', ...x.cams.map((c) => c.name)].filter(Boolean).join(', ')); if (x.sound.length) two(TL('ZVUK'), x.sound.map((c) => c.name).join(', ')); if (x.techNote) two(TL('Poznámka'), x.techNote); }
        for (const [k, t] of [['people', 'POSTAVY'], ['pp', 'PP'], ['props', 'REKVIZITY']]) if (on[k] && x[k].length) { put(() => cell('A', TL(t), 5) + cell('B', '', 5) + cell('C', '', 5) + cell('D', '', 5)); merges.push(`A${r}:D${r}`); for (const it of x[k]) two(it.name, uses(it)); }
      }
    }
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="21" customWidth="1"/><col min="2" max="2" width="10" customWidth="1"/><col min="3" max="3" width="52" customWidth="1"/><col min="4" max="4" width="34" customWidth="1"/></cols><sheetData>${rows.join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`;
    const B = '<border>' + ['left', 'right', 'top', 'bottom'].map((k) => `<${k} style="thin"><color rgb="FFB8BEC8"/></${k}>`).join('') + '<diagonal/></border>';
    const XC = dcol(p).replace('#', '').toUpperCase();
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="7"><font><sz val="9"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="9"/><name val="Arial"/></font><font><b/><sz val="9"/><color rgb="FFB01C1C"/><name val="Arial"/></font><font><i/><sz val="9"/><color rgb="FF555555"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4F5F7"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${XC}"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1F2F4"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${B}</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="14"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf fontId="6" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>
<xf fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf fontId="0" fillId="2" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf fontId="5" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Dispozície" sheetId="1" r:id="rId1"/></sheets></workbook>`;
    const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
    return root.RDDocx.zip([{ name: '[Content_Types].xml', data: types }, { name: '_rels/.rels', data: rootRels }, { name: 'xl/workbook.xml', data: wb },
      { name: 'xl/_rels/workbook.xml.rels', data: wbRels }, { name: 'xl/styles.xml', data: styles }, { name: 'xl/worksheets/sheet1.xml', data: sheet }]);
  }

  root.RDDisp = { LABELS, setDesign, setPaper, suggest, listsOf, setMapyKey: (k) => { mapyKey = String(k || '').trim(); }, usesMapy: () => !!mapyKey, mapsUrl, lodgingOf, crewName, ensure, sync, plan, terms, title, fileBase, html, xlsx, geocode, locate, route, updateRoutes, routeKey, toMin, fmt, dur, travel };
})(typeof window !== 'undefined' ? window : globalThis);
