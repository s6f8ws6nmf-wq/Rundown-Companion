// Skúšobná knižnica pre snímky obrazovky v simulátore (vymyslené údaje): node seed.js <priečinok>
const fs = require('fs'), path = require('path'), RD = require('../../web/model.js');
const L = path.join(process.argv[2], 'RUNDOWN APPS', '01 LIBRARY', 'UKÁŽKA');
const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const put = (n, o) => { const s = RD.normalize(Object.assign({ show: 'UKÁŽKA' }, o)); fs.mkdirSync(path.join(L, n), { recursive: true }); fs.writeFileSync(path.join(L, n, n + '.rundown'), RD.serialize(s)); };
const sc = (id, time, title, text) => ({ id, type: 'scene', time, title, text, note: 'Produkčná poznámka k scéne.' });
const days = [{ id: 'd1', label: 'DEŇ 1', title: 'DIAGNÓZA', date: iso(2), blocks: [sc('b1', '8:00', 'PRÍCHOD', 'Moderátor prichádza do podniku.'), sc('b2', '10:00', 'OCHUTNÁVKA', 'Kuchár prinesie tri jedlá.')] },
  { id: 'd2', label: 'DEŇ 2', title: 'ZMENA', date: iso(3), blocks: [sc('b3', '9:00', 'PORADA', 'Rozhovor s majiteľom.')] }];
put('Penzión Vzor', { id: 's1', kind: 'scen', title: 'Penzión Vzor', work: true, workAt: Date.now(), days });
put('Penzión Vzor – prezentácia', { id: 'p1', kind: 'pres', title: 'Penzión Vzor', link: { id: 's1', title: 'Penzión Vzor' } });
put('Penzión Vzor – dispozícia', { id: 'x1', kind: 'dispo', title: 'Penzión Vzor', link: { id: 's1', title: 'Penzión Vzor' }, days });
put('Reštaurácia Príklad', { id: 's2', kind: 'scen', title: 'Reštaurácia Príklad', days });
put('Hotel Skúška', { id: 's3', kind: 'scen', title: 'Hotel Skúška', final: true, days });
put('Bistro Nápad', { id: 's4', kind: 'scen', title: 'Bistro Nápad', concept: { blocks: [], text: 'Poznámky k podniku.' } });
const P = [['a', 'Penzión Vzor', '#5B5BD6', 0], ['b', 'Reštaurácia Príklad', '#E0793F', 6], ['c', 'Hotel Skúška', '#12A9A0', 12]], e = [];
for (const [id, , , s] of P) for (let i = 0; i < 4; i++) e.push([iso(s - 8 + i), id, i ? 'D' + i : 'D0']);
const f = path.join(L, 'Kalendár'); fs.mkdirSync(f, { recursive: true });
fs.writeFileSync(path.join(f, 'Kalendár.rundown'), JSON.stringify({ format: 'rundown-companion', version: 1, id: 'k1', kind: 'plan', title: 'Kalendár', show: 'UKÁŽKA',
  plan: { teams: [{ id: 't', name: 'Tím A' }], disp: { team: true, name: true, code: true }, prods: P.map(([id, name, color, s], i) => ({ id, name, code: 'R0' + (i + 1), color, team: i ? '' : 't', start: iso(s - 8), slots: ['D0', 'D1', 'D2', 'D3'], wk: false })), marks: [{ id: 'm', from: iso(16), to: iso(18), text: 'Obmedzenie', color: '#C9D24A' }], cache: { e, hd: { [iso(3)]: 'Sviatok' } } } }));

const lg = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABwAAAAOCAIAAACzcetTAAAAI0lEQVR4nGN48eIN1RHDqKFwpKSkQTYaNXSoGzp00umgNhQAtuAajqIc8EEAAAAASUVORK5CYII=', 'base64');
fs.writeFileSync(path.join(L, 'logo.png'), lg);

// druhá knižnica s kalendárom – skúška prekrytia
const B = path.join(process.argv[2], 'RUNDOWN APPS', '01 LIBRARY', 'VZOR B', 'Kalendár B'); fs.mkdirSync(B, { recursive: true });
fs.writeFileSync(path.join(B, 'Kalendár B.rundown'), JSON.stringify({ format: 'rundown-companion', version: 1, id: 'k2', kind: 'plan', title: 'Kalendár B', show: 'VZOR B',
  plan: { teams: [{ id: 'z', name: 'Tím A' }], prods: [{ id: 'x', name: 'Cudzia výroba', code: 'X1', color: '#B4A7D6', team: 'z', start: iso(2), slots: ['D1', 'D2'], wk: false }], cache: { e: [[iso(2), 'x', 'D1'], [iso(3), 'x', 'D2']], hd: {} } } }));
