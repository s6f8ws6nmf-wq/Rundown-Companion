// Apple TV: dokument Rundown Companion → jednoduché údaje na zobrazenie (rovnaký model ako na Macu).
'use strict';
function tvDoc(text) {
  var p = RD.normalize(JSON.parse(text));
  var plain = function (h) { return RD.htmlToText(h || ''); };
  var pic = function (m) { return { thumb: m.thumb || '', url: m.url || '', cap: m.cap || m.title || '' }; };
  var photos = function (list) { return (list || []).filter(function (m) { return m.kind === 'photo'; }).map(pic).filter(function (m) { return m.thumb || m.url; }); };
  var days = p.days.map(function (d, i) {
    var cm = RD.crewMap(d);
    return {
      id: String(d.id || i), label: d.label || ('DEŇ ' + (i + 1)), title: d.title || '', date: d.date ? RD.fmtDate(d.date) : '',
      blocks: d.blocks.map(function (b, j) {
        var parts = [];
        var add = function (label, v) { var t = plain(v).trim(); if (t) parts.push({ label: label, text: t, color: '' }); };
        if (b.type !== 'split') add('', b.text);
        var crewName = function (c) { return 'ŠTÁB ' + c.id + (c.name ? ' – ' + c.name : ''); };
        // pravý panel pre produkciu – to isté, čo je v pravom stĺpci na Macu a v PDF
        var side = [];
        var put = function (label, v, c) { var t = plain(v).trim(); if (t) side.push({ label: label, text: t, color: c || '' }); };
        var names = function (ids) { return (ids || []).map(function (id) { return (p.people.find(function (q) { return q.id === id; }) || {}).name; }).filter(Boolean).join(', '); };
        var mi = RD.mapInfo(b.map);
        // účinkujúci scény s okrúhlymi fotkami
        var cast = (b.people || []).map(function (id) { return p.people.find(function (q) { return q.id === id; }); }).filter(function (q) { return q && q.name; })
          .map(function (q) { return { name: q.name, role: q.role || '', photo: q.photo || '' }; });
        put('LOKÁCIA', b.location); put('ŠTÁB', b.crew); put('TECHNIKA', RD.techSummary(b));
        put('PRODUKČNÁ POZNÁMKA', b.notes); put('CIEĽ', b.goal);
        if (b.type === 'split') (b.crews || []).forEach(function (c) {
          add(crewName(c), c.who);
          put(crewName(c), [names(c.people), RD.techSummary({ cams: c.cams, sound: c.sound }), plain(c.notes).trim()].filter(Boolean).join('\n'), RD.CREW_COLORS[c.id]);
        });
        if (mi) put('TRASA', mi.pts.map(function (q) { return q.l + '  ' + q.name; }).concat(mi.total.txt, mi.back.legs.map(function (g) { return g.txt; }), mi.back.total.txt, mi.round.txt).join('\n'));
        put('ODKAZY', (b.media || []).filter(function (m) { return m.kind === 'link'; }).map(function (m) { return m.title || m.url; }).join('\n'));
        if (b.type === 'sync') RD.syncItems(p, b).forEach(function (s) { add(s.name || 'Postava', s.text); });
        (b.fields || []).forEach(function (f) { add(f.label, f.text); });
        add('POZNÁMKA', b.note); add('REKVIZITY', b.props); add('PRODUCT PLACEMENT', b.pp);
        var kind = (RD.BLOCK_TYPES[b.type] || {}).short || '';
        // farby ako na Macu: pás (aj DOTÁČANIE / PREDTÁČANIE), playout, poznámka, klapka, štáby
        var color = '', tag = '', solid = false, title = b.title || kind;
        var inCrew = (cm.get(b.id) || {}).inside && b.crew && RD.CREW_COLORS[b.crew];
        if (b.type === 'band') {
          color = RD.bandColor(b); title = RD.bandText(p, b) || kind; solid = !RD.sceneLike(b); tag = RD.bandLabel(b);
        } else if (b.type === 'tmz' || b.type === 'note' || b.type === 'slate') { color = RD.blockColor(b.type); tag = kind; }
        if (inCrew) { color = RD.CREW_COLORS[b.crew]; tag = 'ŠTÁB ' + b.crew; }
        if (b.status === 'cut') tag = 'ZRUŠENÁ';
        var crews = b.type !== 'split' ? [] : (b.crews || []).filter(function (c) { return c.who || c.name || c.cams.length || c.sound.length || c.people.length || c.notes; })
          .map(function (c) { return { label: crewName(c), color: RD.CREW_COLORS[c.id] || '#DDDDDD', text: [c.who, names(c.people), RD.techSummary({ cams: c.cams, sound: c.sound }), plain(c.notes).trim()].filter(Boolean).join('\n') }; });
        return {
          color: color, tag: tag, solid: solid, crews: crews,
          id: String(b.id || j), kind: b.type, name: kind, title: title, time: b.time || '', cast: cast, side: side, map: (b.map && b.map.img) || '', cliff: ((b.text || '').match(/<div class="clif">[\s\S]*?<\/div>/g) || []).map(function (x) { return plain(x).replace(/^CLIFFHANGER:\s*/, ''); }).join(' · '), parts: parts, photos: photos(b.media)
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
    var clock = function (m) { return m == null ? '' : Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };
    dispo = RDDisp.plan(p).map(function (d, i) {
      var D = p.dispo;
      // štáb na mieste v ten deň (rovnaké pravidlo ako v PDF dispozícií)
      var crew = (D.crew || []).filter(function (c) {
        return c.name && (!(c.days || []).filter(function (id) { return D.days.some(function (x) { return x.id === id; }); }).length || c.days.indexOf(d.x.id) >= 0);
      }).map(function (c, j) {
        var g = (d.departs || []).find(function (x) { return x.g.crew.indexOf(c.id) >= 0 && x.zraz != null; });
        return { id: String(j), role: c.role || '', name: c.name, call: g ? clock(g.zraz) : '' };
      });
      return {
        crew: crew,
        id: String(d.x.id || i), label: d.label, title: d.title || '', date: d.date ? RD.fmtDate(d.date) : '',
        rows: d.rows.filter(function (r) { return !r.hidden; }).map(function (r, j) { return { id: String(j), time: r.time || '', text: plain(r.text), sub: r.sub || '', who: r.who || '' }; })
      };
    });
  }
  return JSON.stringify({ title: p.title || '', show: p.show || '', tagline: p.tagline || '', days: days, people: people, slides: slides, dispo: dispo });
}
