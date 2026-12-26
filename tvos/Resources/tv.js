// Apple TV: dokument Rundown Companion → jednoduché údaje na zobrazenie (rovnaký model ako na Macu).
'use strict';
function tvDoc(text) {
  var p = RD.normalize(JSON.parse(text));
  var plain = function (h) { return RD.htmlToText(h || ''); };
  var pic = function (m) { return { thumb: m.thumb || '', url: m.url || '', cap: m.cap || m.title || '' }; };
  var photos = function (list) { return (list || []).filter(function (m) { return m.kind === 'photo'; }).map(pic).filter(function (m) { return m.thumb || m.url; }); };
  var days = p.days.map(function (d, i) {
    return {
      id: String(d.id || i), label: d.label || ('DEŇ ' + (i + 1)), title: d.title || '', date: d.date ? RD.fmtDate(d.date) : '',
      blocks: d.blocks.map(function (b, j) {
        var parts = [];
        var add = function (label, v) { var t = plain(v).trim(); if (t) parts.push({ label: label, text: t }); };
        add('', b.text);
        if (b.type === 'split') (b.crews || []).forEach(function (c) { add('ŠTÁB ' + c.id + (c.name ? ' – ' + c.name : ''), c.who); });
        if (b.type === 'sync') RD.syncItems(p, b).forEach(function (s) { add(s.name || 'Postava', s.text); });
        (b.fields || []).forEach(function (f) { add(f.label, f.text); });
        add('CIEĽ', b.goal); add('POZNÁMKY', b.notes); add('PRODUKCIA', b.note); add('REKVIZITY', b.props); add('PRODUCT PLACEMENT', b.pp);
        var kind = (RD.BLOCK_TYPES[b.type] || {}).short || '';
        return {
          id: String(b.id || j), kind: b.type, name: kind, title: b.title || kind, time: b.time || '', location: b.location || '',
          tech: RD.techSummary(b) || '', crew: b.crew || '', cliff: plain(b.cliff).trim(), parts: parts, photos: photos(b.media)
        };
      })
    };
  });
  var person = function (q) { return { id: q.id, name: q.name, role: q.role || '', age: q.age || '', desc: [plain(q.desc), plain(q.story)].filter(Boolean).join('\n\n'), photo: q.photo || '', host: !!q.host }; };
  var people = p.people.filter(function (q) { return q.name && !q.absent; }).map(person);
  var slides = ((p.pres && p.pres.slides) || []).map(function (s) {
    var ids = s.people || [];
    var who = s.kind === 'people' ? people.filter(function (q) { return !ids.length || ids.indexOf(q.id) >= 0; }) : [];
    var lines = [plain(s.text).trim()];
    (s.vids || []).forEach(function (v) { lines.push('Video: ' + (v.title || v.cap || v.url)); });
    (s.docs || []).forEach(function (v) { lines.push('Dokument: ' + (v.title || v.cap || v.url)); });
    ((s.reviews && s.reviews.items) || []).filter(function (r) { return r.on; }).slice(0, 8).forEach(function (r) { lines.push('★ ' + r.rating + '  ' + r.author + ': ' + r.text); });
    return { id: s.id, title: s.title || '', text: lines.filter(Boolean).join('\n\n'), photos: photos(s.photos), people: who };
  });
  var dispo = [];
  if (p.kind === 'dispo' && !p.dispo) RDDisp.ensure(p);      // dispozície bez vlastných údajov – postavia sa zo scén
  if (p.dispo) {
    dispo = RDDisp.plan(p).map(function (d, i) {
      return {
        id: String(d.x.id || i), label: d.label, title: d.title || '', date: d.date ? RD.fmtDate(d.date) : '',
        rows: d.rows.filter(function (r) { return !r.hidden; }).map(function (r, j) { return { id: String(j), time: r.time || '', text: plain(r.text), sub: r.sub || '', who: r.who || '' }; })
      };
    });
  }
  return JSON.stringify({ title: p.title || '', show: p.show || '', tagline: p.tagline || '', days: days, people: people, slides: slides, dispo: dispo });
}
