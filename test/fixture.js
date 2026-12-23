// Vymyslený scenár pre testy aktualizácie (žiadne skutočné údaje).
'use strict';
const RD = require('../web/model.js');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const T = Date.UTC(2026, 0, 10, 10, 0, 0);
module.exports = function fixture() {
  const b = (id, title, x) => RD.newBlock('scene', Object.assign({ id, title, m: T, text: `<div>Text scény ${title}.</div>` }, x || {}));
  const p = RD.normalize({ format: RD.FORMAT, version: 1, id: 'r-test', m: T, kind: 'scen', show: 'TESTOVACIA RELÁCIA', title: 'Penzión Skúška', dispoColor: '#AA3344', presColor: '#4466AA', work: true, workAt: T, by: { n: 'Autor', at: T },
    header: [{ label: 'MIESTO', value: 'Horná Ves' }], intro: '<div>Úvod <u>podčiarknutý</u></div>',
    people: [{ id: 'p1', name: 'Peter', age: '45', role: 'majiteľ', desc: 'Popis Petra.', photo: PNG, videos: [{ id: 'v1', kind: 'video', url: 'https://example.com/v/1', title: 'Casting Peter', tr: 'prepis '.repeat(500) }] }, { id: 'p2', name: 'Jana', role: 'čašníčka', photo: PNG, videos: [] }],
    pres: { m: T, sub: '', slides: [{ id: 's1', kind: 'title', title: 'Penzión Skúška', text: '' }] }, venue: { m: T, fields: [{ id: 'f1', label: 'Miest', value: '40', note: '' }] },
    ignored: [{ t: 'nález', b: 'b2', m: T }], comments: [{ id: 'c1', at: 'b2', by: 'Režisér', created: T, text: 'Skrátiť.', state: '', m: T }, { id: 'c2', at: 'cold', by: 'Režisér', created: T, text: 'Dať na koniec.', state: '', m: T }],
    days: [
      { id: 'd1', label: 'DEŇ 1', title: 'PRÍCHOD', date: '2026-02-01', m: T, blocks: [b('cold', 'COLD OPENING'), b('dup', 'RÁNO V KUCHYNI', { text: '<div>Ráno <u>podčiarknuté</u>.</div><div>Druhý riadok.</div>' }), b('b2', 'OBHLIADKA', { people: ['p1'], cliff: '<div>Čo je za dverami?</div>', time: '9:00', media: [{ id: 'm1', kind: 'photo', url: 'https://example.com/f.jpg', thumb: PNG }], status: 'done', log: [{ tc: '10:00:00:00', label: 'A', note: 'ok' }] }), b('b3', 'OBED')] },
      { id: 'd2', label: 'DEŇ 2', title: 'ZMENA', date: '2026-02-02', m: T, blocks: [b('dup', 'PORADA'), b('b5', 'NÁKUP')] },
      { id: 'd3', label: 'DEŇ 3', title: 'FINÁLE', date: '2026-02-03', m: T, blocks: [b('b6', 'VEČERA'), b('b7', 'ROZLÚČKA')] }],
  });
  p.futureField = { keep: 1 };      // polia, ktoré táto verzia nepozná
  p.days[0].blocks[2].futureBlock = 'x';
  return p;
};
module.exports.T = T;
