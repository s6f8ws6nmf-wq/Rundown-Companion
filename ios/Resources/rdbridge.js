// Most medzi natívnou iPhone appkou a modelom (web/model.js, web/ai.js): text formát scenára a zostavenie zadania pre Claude.
// Všetky funkcie berú a vracajú reťazce (JSON), aby ich vedel volať Swift cez JavaScriptCore.
var RD_DEFAULT_TASK = 'Vytvor scenár epizódy podľa mustry, konceptu, prezentácie postáv, prepisov videí postáv a všetkých scenárov z archívu. Drž sa štýlu, štruktúry a rytmu vzorových scenárov. Z prepisov videí použi to, čo postavy skutočne hovoria (situácie, vzťahy, konflikty), nič nevymýšľaj.';
function rdNewScenario(show, title) { return RD.serialize(RD.newProject({ show: show, title: title, kind: 'scen' })); }
function rdEmpty(projText) { var p = RD.normalize(projText); return !p.days.some(function (d) { return d.blocks.length; }); }
function rdConceptText(p) {
  if (!p.concept) return '';
  return p.concept.sections.map(function (s) {
    if (s.kind === 'links') { var u = (s.urls || []).filter(function (x) { return x.url; }); return u.length ? '## ' + (s.title || 'ODKAZY') + '\n' + u.map(function (x) { return '- ' + (x.title ? x.title + ': ' : '') + x.url; }).join('\n') : ''; }
    if (s.kind === 'pres') return s.link ? '## ' + (s.title || 'PREZENTÁCIA') + '\n(prepojená prezentácia: ' + s.link.title + ')' : '';
    var its = (s.items || []).filter(function (i) { return i.text && i.text.trim(); }).map(function (i) { return '  '.repeat(i.lvl || 0) + '- ' + RD.htmlToText(i.text).trim(); });
    return its.length ? '## ' + (s.title || 'Pole') + '\n' + its.join('\n') : '';
  }).filter(Boolean).join('\n\n');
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
  if (on('pres') && o.pres) more += '\n\nPREZENTÁCIA:\n' + String(o.pres).slice(0, 20000);
  if (on('trans')) more += rdTransText(p, 90000, 15000);
  var sk = (A.skills || []).filter(function (x) { return x.on && x.text; });
  if (sk.length) more += '\n\nSKILLY (pravidlá a postupy, ktoré musíš dodržať):\n' + sk.map(function (x) { return '### ' + x.name + (x.desc ? ' – ' + x.desc : '') + '\n' + x.text; }).join('\n\n');
  return RDAI.CLAUDE_RULES + '\n\nÚLOHA: ' + task + '\n\nKONCEPT:\n' + (on('concept') ? (rdConceptText(p) || '(prázdny)') : '(nepoužiť)') +
    '\n\nPOSTAVY (casting):\n' + (on('people') ? (rdCastingText(p) || '(zatiaľ žiadne)') : '(nepoužiť)') +
    '\n\nDNI VÝROBY (zachovaj označenia a dátumy):\n' + days + '\n\nZOZNAMY V APLIKÁCII:\nKAMERY: ' + p.lists.cameras.join(', ') + '\nZVUK: ' + p.lists.sound.join(', ') + more;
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
function rdPresText(j) { try { var o = JSON.parse(j); var sl = (o.pres && o.pres.slides) || []; return sl.map(function (x) { return [x.title, RD.htmlToText(x.text || '')].filter(function (t) { return t && t.trim(); }).join(': '); }).filter(Boolean).join('\n'); } catch (e) { return ''; } }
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
