// Vymyslené údaje pre snímky z Apple TV (nadväzuje na ios/shots/seed.js): node seed.js <priečinok>
const fs = require('fs'), path = require('path'), zlib = require('zlib'), RD = require('../../web/model.js');
const L = path.join(process.argv[2], 'RUNDOWN APPS', '01 LIBRARY', 'UKÁŽKA');
// malý farebný obrázok (PNG) bez knižníc
const crc = (b) => { let c, r = 0xffffffff; for (const x of b) { c = (r ^ x) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; r = (r >>> 8) ^ c; } return (r ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const h = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); h.copy(o, 4); o.writeUInt32BE(crc(h), 8 + d.length); return o; };
function pic(a, b) {
  const w = 320, h = 220, raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let i = 0; i < 3; i++) raw[y * (1 + w * 3) + 1 + x * 3 + i] = Math.round(a[i] + (b[i] - a[i]) * (x / w + y / h) / 2);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return 'data:image/png;base64,' + Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}
const P = [pic([224, 164, 110], [110, 90, 50]), pic([110, 190, 205], [50, 50, 120]), pic([205, 130, 190], [120, 50, 60]), pic([150, 200, 120], [40, 90, 80])];
const ph = (i) => ({ id: 'ph' + i + Math.random().toString(36).slice(2, 6), kind: 'photo', thumb: P[i] });
const people = [['Peter Vzorný', 'majiteľ', 0], ['Jana Vzorná', 'manažérka', 2], ['Marek Príklad', 'šéfkuchár', 1], ['Eva Skúšobná', 'čašníčka', 3]].map(([name, role, i], n) => ({ id: 'q' + n, name, role, age: String(30 + n * 7), desc: 'Krátky opis postavy.', photo: P[i] }));
const sc = (id, time, title, text, extra) => Object.assign({ id, type: 'scene', time, title, text, note: 'Scéna sa nakrúca na jeden záber.', notes: 'Skontrolovať mikrofóny pred scénou. Majiteľa nepúšťať do kuchyne.', people: ['q0', 'q1'], cams: ['CAM A', 'CAM B'], sound: ['ZVUK A'] }, extra);
const days = [
  { id: 'd1', label: 'DEŇ 1', title: 'DIAGNÓZA', date: '2027-01-12', blocks: [
    sc('b1', '8:00', 'PRÍCHOD', '<div>Moderátor prichádza do podniku a obzerá si vstupnú halu.</div><div>Majiteľ ho víta pri recepcii.</div>', { location: 'Recepcia', media: [ph(0), ph(1)], cliff: 'Majiteľ netuší, čo ho čaká.' }),
    { id: 'b2', type: 'split', time: '9:30', crews: [{ id: 'A', who: 'réžia, kamera 1' }, { id: 'B', who: 'kamera 2, zvuk' }] },
    sc('b3', '10:00', 'OCHUTNÁVKA', '<div>Šéfkuchár prinesie tri jedlá.</div>', { location: 'Jedáleň', media: [ph(2)] }),
    sc('b4', '14:00', 'PORADA', '<div>Zhodnotenie prvého dňa s celou rodinou.</div>', { location: 'Salónik' })] },
  { id: 'd2', label: 'DEŇ 2', title: 'ZMENA', date: '2027-01-13', blocks: [
    { id: 'b6', type: 'band', color: 'red', title: 'STOPTRIK' },
    { id: 'b7', type: 'note', title: 'POZNÁMKA', text: 'Obed pre štáb o 12:30.' },
    { id: 'b8', type: 'band', color: 'dot', title: 'Detaily kuchyne' },
    { id: 'b9', type: 'split', time: '9:30', crews: [{ id: 'A', who: 'réžia, kamera 1' }, { id: 'B', who: 'kamera 2, zvuk' }] },
    Object.assign(sc('b10', '10:00', 'OCHUTNÁVKA V KUCHYNI', 'Šéfkuchár prinesie tri jedlá.'), { crew: 'A' }),
    sc('b5', '11:00', 'PREMENA JEDÁLNE', 'Začína sa prerábať.')] }];
const put = (n, o) => { const s = RD.normalize(Object.assign({ show: 'UKÁŽKA' }, o)); fs.mkdirSync(path.join(L, n), { recursive: true }); fs.writeFileSync(path.join(L, n, n + '.rundown'), RD.serialize(s)); };
put('Penzión Vzor', { id: 's1', kind: 'scen', title: 'Penzión Vzor', work: true, workAt: Date.now(), final: true, season: '6', days, people });
put('Penzión Vzor – log', { id: 'l1', kind: 'log', title: 'Penzión Vzor', link: { id: 's1', title: 'Penzión Vzor' }, days });
put('Chata Príklad', { id: 's2', kind: 'scen', title: 'Chata Príklad', season: '6', days, people });
put('Chata Príklad – prezentácia', { id: 'p2', kind: 'pres', title: 'Chata Príklad', link: { id: 's2', title: 'Chata Príklad' }, people });
put('Hotel Ukážkový', { id: 's3', kind: 'scen', title: 'Hotel Ukážkový', days, people });
put('Penzión Vzor – prezentácia', { id: 'p1', kind: 'pres', title: 'Penzión Vzor', link: { id: 's1', title: 'Penzión Vzor' }, people, pres: { m: 1, sub: '', slides: [
  { id: 'sl1', kind: 'title', title: 'PENZIÓN VZOR', text: 'Rodinný penzión, ktorý funguje tretí rok.', photos: [ph(1)] },
  { id: 'sl2', kind: 'people', title: 'KTO JE KTO', photos: [] },
  { id: 'sl3', kind: 'photos', title: 'FOTOGALÉRIA', photos: [ph(0), ph(1), ph(2), ph(3)] }] } });
// dispozície so štábom (vymyslené mená)
globalThis.RD = RD; require('vm').runInThisContext(fs.readFileSync(path.join(__dirname, '../../web/disp.js'), 'utf8'));
const x1 = RD.normalize({ show: 'UKÁŽKA', id: 'x1', kind: 'dispo', title: 'Penzión Vzor', link: { id: 's1', title: 'Penzión Vzor' }, days });
RDDisp.ensure(x1);
x1.dispo.crew = [['Réžia', 'Adam Ukážka'], ['Kamera A', 'Beata Vzorová'], ['Kamera B', 'Cyril Skúšobný'], ['Zvuk', 'Dana Príkladová'], ['Produkcia', 'Emil Testovací']].map(([role, name], i) => ({ id: 'c' + i, role, name }));
fs.mkdirSync(path.join(L, 'Penzión Vzor – dispozícia'), { recursive: true });
fs.writeFileSync(path.join(L, 'Penzión Vzor – dispozícia', 'Penzión Vzor – dispozícia.rundown'), RD.serialize(x1));
// knižnica s dlhým názvom a knižnica s logom
const lib = (n, meta) => { const d = path.join(L, '..', n); fs.mkdirSync(d, { recursive: true }); if (meta) fs.writeFileSync(path.join(d, 'library.json'), JSON.stringify(meta)); return d; };
lib('REŠTAURÁCIA NA KONCI SVETA CZ', {});
fs.writeFileSync(path.join(lib('HOTEL S LOGOM', { logo: 'logo.png' }), 'logo.png'), Buffer.from(P[1].split(',')[1], 'base64'));
// moje udalosti z iPhonu (vymyslené)
const iso = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
fs.writeFileSync(path.join(process.argv[2], 'Rundown – môj kalendár.json'), JSON.stringify({ days: {
  [iso(0)]: [{ t: 'Porada štábu', h: '9:00–10:00', c: '#34C759' }], [iso(1)]: [{ t: 'Zubár', h: '14:30–15:00', c: '#FF9500' }],
  [iso(3)]: [{ t: 'Narodeniny', h: '', c: '#AF52DE' }], [iso(-6)]: [{ t: 'Obhliadka', h: '11:00–12:00', c: '#34C759' }] } }));
