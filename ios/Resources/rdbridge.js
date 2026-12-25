// Most medzi natívnou iPhone appkou a modelom (web/model.js, web/ai.js): text formát scenára a zostavenie zadania pre Claude.
// Všetky funkcie berú a vracajú reťazce (JSON), aby ich vedel volať Swift cez JavaScriptCore.
var RD_DEFAULT_TASK = 'Vytvor scenár epizódy podľa mustry, konceptu, prezentácie postáv, prepisov videí postáv a všetkých scenárov z archívu. Drž sa štýlu, štruktúry a rytmu vzorových scenárov. Z prepisov videí použi to, čo postavy skutočne hovoria (situácie, vzťahy, konflikty), nič nevymýšľaj.';
function rdNewScenario(show, title) { return RD.serialize(RD.newProject({ show: show, title: title, kind: 'scen' })); }
function rdEmpty(projText) { var p = RD.normalize(projText); return !p.days.some(function (d) { return d.blocks.length; }); }
function rdConceptText(p) { return p.concept ? RDAI.conceptText(p.concept, RD.htmlToText) : ''; }
// koncept v iPhone: rovnaký tvar ako na Macu (vstup aj výstup JSON polí)
function rdShape(j) { return JSON.stringify(RDAI.shape(JSON.parse(j))); }
function rdBoxText(j) { return RDAI.boxText(JSON.parse(j)); }
function rdSetBoxText(j, text) { var s = JSON.parse(j); RDAI.setBoxText(s, text); return JSON.stringify(s); }
function rdWaFresh(secJ, msgsJ) { return JSON.stringify(RDAI.waFresh(JSON.parse(secJ), JSON.parse(msgsJ))); }
function rdWaAppend(secJ, msgsJ, name) { var s = JSON.parse(secJ), r = RDAI.waAppend(s, JSON.parse(msgsJ), name); return JSON.stringify({ sec: s, added: r.added, photos: r.photos }); }
function rdDocxText(xml) { return RDAI.docxText(xml); }
// videá z pripojených prezentácií s prepisom (ak je) → [{name, url, id, tr}]
function rdPresVideos(rawsJ, transJ) {
  var T = {}, out = [], seen = {};
  try { T = JSON.parse(transJ) || {}; } catch (e) {}
  JSON.parse(rawsJ).forEach(function (raw) {
    var o; try { o = JSON.parse(raw); } catch (e) { return; }
    var add = function (name, v) { if (!v || !v.url || seen[v.url]) return; seen[v.url] = 1; var t = v.title || v.cap; out.push({ name: String(name || 'video') + (t ? ' – ' + t : ''), url: String(v.url), id: RDTr.vimeoId(v.url), tr: String(v.tr || T[v.url] || '') }); };
    ((o.pres && o.pres.slides) || []).forEach(function (x) { (x.vids || []).forEach(function (v) { add(x.title || 'Prezentácia', v); }); });
    (o.people || []).forEach(function (q) { (q.videos || []).forEach(function (v) { add(q.name, v); }); });
  });
  return JSON.stringify(out);
}
function rdCastingText(p) {
  return p.people.filter(function (q) { return q.name; }).map(function (q) {
    return '- ' + q.name + (q.age ? ', ' + q.age : '') + (q.role ? ' – ' + q.role : '') + (q.host ? ' (moderátor)' : '') + (q.minor ? ' (vedľajšia)' : '') + (q.absent ? ' – NEÚČINKUJE' : '') +
      (q.desc ? '\n  ' + RD.htmlToText(q.desc).replace(/\n+/g, ' ') : '') + (q.limits ? '\n  Obmedzenia: ' + q.limits : '') + (q.story ? '\n  Príbeh: ' + RD.htmlToText(q.story).replace(/\n+/g, ' ') : '');
  }).join('\n');
}
function rdTransText(p, max, per) {
  var out = [], n = 0;
  p.people.forEach(function (q) { (q.videos || []).forEach(function (v) {
    if (!v.tr) return; var tr0 = String(v.tr).replace(/^\[\d+:\d{2}(?::\d{2})?\]\s*/gm, ''); var t = tr0.slice(0, per); if (n + t.length > max) return; n += t.length;
    out.push('### ' + q.name + (v.title ? ' – ' + v.title : '') + '\n' + t + (tr0.length > per ? ' […]' : ''));
  }); });
  return out.length ? '\n\nPREPISY VIDEÍ POSTÁV (čo postavy hovoria):\n' + out.join('\n\n') : '';
}
// inp = JSON {proj: text scenára, ai: obsah ai.json (alebo {}), mustra: obsah mustra.json (alebo null), archive: [texty starších scenárov, najnovší prvý], pres: text prezentácie}
function rdPrompt(inp) {
  var o = JSON.parse(inp), p = RD.normalize(o.proj), A = o.ai || {};
  var on = function (k) { return A[k] !== false; };
  var days = p.days.map(function (d) { return d.label + (d.title ? ' – ' + d.title : '') + (d.date ? ' | ' + d.date : ''); }).join('\n');
  var task = (A.task || RD_DEFAULT_TASK) + '\nRelácia „' + (p.show || '') + '“, scenár „' + (p.title || '') + '“. Výstup: kompletný scenár vo formáte RUNDOWN COMPANION (všetky dni, scény s textom a produkčnými poznámkami, delenie a zlúčenie štábu, kamery, zvuk, lokácie). Čo v podkladoch nie je, označ DOPLNIŤ / OVERIŤ.';
  if (on('concept') && p.concept && p.concept.sections.some(function (s) { return /whatsapp/i.test(s.title || ''); })) task += '\n' + RDAI.WHATSAPP_RULE;
  var more = '';
  if (on('arch') && o.archive && o.archive.length) {
    var out = [], n = 0, lim = 200000;
    for (var i = 0; i < o.archive.length; i++) {
      var ap; try { ap = RD.normalize(o.archive[i]); } catch (e) { continue; }
      var t = A.archMode === 'outline' ? RDAI.outline(ap) : RD.toText(ap, { logs: true });
      t = '### ' + (ap.title || '') + '\n' + t; if (n + t.length > lim) { if (!out.length) out.push(t.slice(0, lim)); break; }
      out.push(t); n += t.length;
    }
    if (out.length) more += '\n\nARCHÍV SCENÁROV KNIŽNICE (vzory; drž sa ich štýlu a rytmu, NEKOPÍRUJ mená ani fakty):\n' + out.join('\n\n');
  }
  if (on('mustra') && o.mustra && o.mustra.sections) {
    var mt = o.mustra.sections.map(function (x) { var its = (x.items || []).filter(function (i) { return i.text && i.text.trim(); }).map(function (i) { return '  '.repeat(i.lvl || 0) + '- ' + RD.htmlToText(i.text).trim(); }); return its.length ? '## ' + (x.title || 'Pole') + '\n' + its.join('\n') : ''; }).filter(Boolean).join('\n\n');
    if (mt) more += '\n\nMUSTRA – základný vzor výroby tejto knižnice (všeobecný scenár; drž sa jeho štruktúry a pravidiel):\n' + mt.slice(0, 30000);
  }
  var pres = o.pres || (p.pres && p.pres.slides && p.pres.slides.length ? rdPresText(JSON.stringify({ pres: p.pres }), JSON.stringify(o.trans || {})) : '');
  if (on('pres') && pres) more += '\n\nPREZENTÁCIA:\n' + String(pres).slice(0, 60000);
  var T = o.trans || {};
  p.people.forEach(function (q) { (q.videos || []).forEach(function (v) { if (!v.tr && T[v.url]) v.tr = T[v.url]; }); });
  if (on('trans')) more += rdTransText(p, 90000, 15000);
  if (on('concept') && o.pages) more += RDAI.webText(o.pages, 60000).text;
  var sk = (A.skills || []).filter(function (x) { return x.on && x.text; });
  if (sk.length) more += '\n\nSKILLY (pravidlá a postupy, ktoré musíš dodržať):\n' + sk.map(function (x) { return '### ' + x.name + (x.desc ? ' – ' + x.desc : '') + '\n' + x.text; }).join('\n\n');
  return RDAI.CLAUDE_RULES + '\n\nÚLOHA: ' + task + '\n\nKONCEPT:\n' + (on('concept') ? (rdConceptText(p) || '(prázdny)') : '(nepoužiť)') +
    '\n\nPOSTAVY (casting):\n' + (on('people') ? (rdCastingText(p) || '(zatiaľ žiadne)') : '(nepoužiť)') +
    '\n\nDNI VÝROBY (zachovaj označenia a dátumy):\n' + days + '\n\nZOZNAMY V APLIKÁCII:\nKAMERY: ' + p.lists.cameras.join(', ') + '\nZVUK: ' + p.lists.sound.join(', ') + more;
}
// prepisy videí: titulky / odpoveď Groq → text so značkami ako na Macu
function rdSrt(t) { return RDTr.srtToText(t); }
function rdSeg(j) { var o; try { o = JSON.parse(j); } catch (e) { return ''; } return o.segments && o.segments.length ? RDTr.segToText(o.segments) : String(o.text || '').trim(); }
// videá postáv a prezentácie bez prepisu (iba Vimeo) → [{name, url, id}]
function rdMissingTr(projText, presRaw, ai) {
  var A = {}; try { A = JSON.parse(ai) || {}; } catch (e) {}
  if (A.trans === false) return '[]';
  var p = RD.normalize(projText), o = {}, out = [], seen = {};
  try { o = JSON.parse(presRaw) || {}; } catch (e) {}
  var add = function (name, v) { var id = v && !v.tr ? RDTr.vimeoId(v.url) : ''; if (!id || seen[v.url]) return; seen[v.url] = 1; out.push({ name: String(name || 'video'), url: String(v.url), id: id }); };
  p.people.concat(o.people || []).forEach(function (q) { (q.videos || []).forEach(function (v) { add(q.name, v); }); });
  [o.pres, p.pres].forEach(function (pr) { ((pr && pr.slides) || []).forEach(function (x) { (x.vids || []).forEach(function (v) { add(x.title || 'Prezentácia', v); }); }); });
  return JSON.stringify(out);
}
// odkazy z konceptu, ktoré má appka stiahnuť
function rdLinks(inp) {
  var o = JSON.parse(inp);
  if ((o.ai || {}).concept === false) return JSON.stringify([]);
  return JSON.stringify(RDAI.webLinks(RD.normalize(o.proj)).read);
}
// fotky konceptu a vložené PDF, ktoré idú s textom zadania (inp ako pre rdPrompt)
function rdFiles(inp) {
  var o = JSON.parse(inp);
  if ((o.ai || {}).concept === false) return JSON.stringify({ images: [], docs: [] });
  return JSON.stringify(RDAI.attachments(RD.normalize(o.proj)));
}
// odpoveď Claude → scenár; vráti JSON {text: nový súbor, days, blocks} alebo {error}
function rdApply(answer, projText) {
  try {
    var t = String(answer).replace(/^```[a-z]*\n?|```\s*$/g, '').trim();
    var r = RD.fromText(t, RD.normalize(projText));
    if (!r || !r.days) return JSON.stringify({ error: 'Odpoveď AI nie je vo formáte scenára.' });
    return JSON.stringify({ text: RD.serialize(r.project), days: r.days, blocks: r.blocks });
  } catch (e) { return JSON.stringify({ error: String(e && e.message || e) }); }
}
function rdPresSlides(j) { try { var o = JSON.parse(j); var sl = (o.pres && o.pres.slides) || []; return sl.map(function (x) { return [x.title, RD.htmlToText(x.text || '')].filter(function (t) { return t && t.trim(); }).join(': '); }).filter(Boolean).join('\n'); } catch (e) { return ''; } }
// text snímok a prepisy videí z prezentácie (snímky „Videá“ a jej postavy)
function rdPresText(j, trans) {
  var text = rdPresSlides(j), o, T = {};
  try { T = JSON.parse(trans || '{}') || {}; } catch (e) {}
  try { o = JSON.parse(j); } catch (e) { return text; }
  var out = [], n = 0, seen = {};
  var add = function (name, v) {
    var tr = v && (v.tr || T[v.url]);
    if (!tr || seen[v.url]) return; seen[v.url] = 1;
    var t = String(tr).replace(/^\[\d+:\d{2}(?::\d{2})?\]\s*/gm, '').slice(0, 15000); if (n + t.length > 40000) return; n += t.length;
    out.push('### ' + name + (v.title || v.cap ? ' – ' + (v.title || v.cap) : '') + '\n' + t);
  };
  ((o.pres && o.pres.slides) || []).forEach(function (x) { (x.vids || []).forEach(function (v) { add(x.title || 'Prezentácia', v); }); });
  (o.people || []).forEach(function (q) { (q.videos || []).forEach(function (v) { add(q.name, v); }); });
  return text + (out.length ? '\n\nPREPISY VIDEÍ Z PREZENTÁCIE:\n' + out.join('\n\n') : '');
}
// ---- export kalendára (rovnaké rozloženie ako na Macu) ----
if (typeof TextEncoder === 'undefined') { this.TextEncoder = function () {}; this.TextEncoder.prototype.encode = function (s) { var b = unescape(encodeURIComponent(s)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }; }
function rdPlanOf(text) { var o = JSON.parse(text); return { p: RDPlan.norm(o.plan), t: o.title || 'Kalendár' }; }
function rdPlanGrid(text, year) { RDPlan.setYear(year); var x = rdPlanOf(text); return JSON.stringify(RDPlan.grid(x.p, { title: x.t })); }
function rdPlanXlsx(text, design, year) {
  RDPlan.setYear(year);
  var x = rdPlanOf(text), u = RDPlan.xlsx(x.p, { title: x.t, design: design }), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', r = [];
  for (var i = 0; i < u.length; i += 3) { var n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0); r.push(A[n >> 18] + A[(n >> 12) & 63] + (i + 1 < u.length ? A[(n >> 6) & 63] : '=') + (i + 2 < u.length ? A[n & 63] : '=')); }
  return r.join('');
}
// ---- úpravy kalendára v iPhone (rovnaké pravidlá ako na Macu: RDPlan.moveDays / removeDays) ----
// op = JSON {op:'move',prod,lbl,date} | {op:'add',id,name,place,code,team,color,note,date,days,lib} | {op:'edit',id,…,date,days,lock} | {op:'del',keys} | {op:'restore',plan}; `force` = aj proti podmienkam
// vráti {text, soft[]} | {problems[]} | {error}
// `others` = JSON pole prekrytých kalendárov (celé súbory) – kontrola tímov rovnako ako na Macu
function rdPlanEdit(text, opText, year, others) {
  try {
    var o = JSON.parse(text), op = JSON.parse(opText); if (!o.plan) return JSON.stringify({ error: 'Súbor nie je kalendár.' });
    RDPlan.setYear(Number(year) || 0);
    var P = RDPlan.norm(o.plan), soft = [], next = P; RDPlan.useHolidays(P.pubHol);
    var oth = JSON.parse(others || '[]').filter(function (x) { return x && x.plan; }).map(function (x) { return { name: x.title || 'Kalendár', plan: RDPlan.norm(x.plan) }; });
    var mv = function (pl, keys, key, date) { var r = RDPlan.moveDays(pl, keys, key, date, oth); if (!r.plan) throw new Error(r.problems[0]); if (!r.ok && !op.force) return r; soft = r.soft || []; return { plan: r.plan }; };
    var of = function (id) { return next.prods.filter(function (x) { return x.id === id; })[0]; };
    var set = function (q) { ['name', 'place', 'code', 'team', 'color', 'note'].forEach(function (k) { if (typeof op[k] === 'string' && (k !== 'color' || op[k])) q[k] = op[k]; }); };
    if (op.op === 'move') { var r = mv(P, op.keys || [], op.prod + '|' + op.lbl, op.date); if (r.problems) return JSON.stringify({ problems: r.problems }); next = r.plan; }
    else if (op.op === 'add') {
      if (of(op.id)) return JSON.stringify({ text: text, soft: [] });
      var sl = []; for (var i = 1; i <= Math.max(1, op.days || 1); i++) sl.push('D' + i);
      var q = { id: op.id, lib: op.lib || '', start: op.date, slots: sl, color: RDPlan.PALETTE[P.prods.length % RDPlan.PALETTE.length], code: 'R' + ('0' + (P.prods.length + 1)).slice(-2) };
      set(q); q = RDPlan.norm({ prods: [q] }).prods[0]; next.prods.push(q);
      var f0 = RDPlan.expand(next).entries.filter(function (x) { return x.prod === q.id; })[0]; if (f0 && f0.date !== op.date) { q.wk = false; q.hol = false; }      // zvolený víkend / sviatok platí
      if (!op.force) { var had = {}; RDPlan.warnings(RDPlan.norm(o.plan), oth).forEach(function (w) { had[w.key] = 1; }); var bad = RDPlan.warnings(next, oth).filter(function (w) { return !w.off && !had[w.key] && (w.kind === 'obmedzenie' || w.kind === 'tím'); }); if (bad.length) return JSON.stringify({ problems: bad.slice(0, 4).map(function (w) { return w.text; }) }); }
    }
    else if (op.op === 'edit') {
      var e = of(op.id); if (!e) return JSON.stringify({ error: 'Výroba už v kalendári nie je.' });
      set(e);
      if (typeof op.lock === 'boolean' && op.lock !== e.lock) {
        if (!op.lock) { e.manual = {}; RDPlan.expand(next).entries.forEach(function (x) { if (x.prod === e.id && !x.extra) e.manual[x.lbl] = x.date; }); }
        e.lock = op.lock;
      }
      var cur = RDPlan.slotsOf(e).length;
      if (op.days && op.days !== cur) RDPlan.setDayCount(e, (e.slots && e.slots.length ? e.slots.length : e.days) + op.days - cur);
      var mine = RDPlan.expand(next).entries.filter(function (x) { return x.prod === e.id && !x.extra; });
      if (!mine.length) e.start = op.date || e.start;
      else if (op.date && op.date !== mine[0].date) { var r2 = mv(next, mine.map(function (x) { return x.prod + '|' + x.lbl; }), e.id + '|' + mine[0].lbl, op.date); if (r2.problems) return JSON.stringify({ problems: r2.problems }); next = r2.plan; }
    }
    else if (op.op === 'del') next = RDPlan.removeDays(P, op.all ? RDPlan.expand(P).entries.filter(function (x) { return x.prod === op.all; }).map(function (x) { return x.prod + '|' + x.lbl; }) : op.keys || []);
    else if (op.op === 'restore') next = RDPlan.norm(op.plan);
    else return JSON.stringify({ error: 'Neznáma úprava.' });
    next.m = Math.max(Date.now(), (P.m || 0) + 1); RDPlan.bake(next); o.plan = next; o.m = next.m;
    return JSON.stringify({ text: JSON.stringify(o, null, 1), soft: soft });
  } catch (x) { return JSON.stringify({ error: String(x && x.message || x) }); }
}
