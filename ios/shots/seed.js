// Ukážkové (vymyslené) údaje pre snímky do App Store: node seed.js <priečinok>
const fs = require('fs'), path = require('path'), RD = require('../../web/model.js');
const L = path.join(process.argv[2], 'RUNDOWN APPS', '01 LIBRARY', 'EXPERIMENT');
const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const put = (n, o) => { const s = RD.normalize(Object.assign({ show: 'EXPERIMENT' }, o)); fs.mkdirSync(path.join(L, n), { recursive: true }); fs.writeFileSync(path.join(L, n, n + '.rundown'), RD.serialize(s)); };
const sc = (id, time, title, text, note) => ({ id, type: 'scene', time, title, text, note: note || '' });
const people = [
  { id: 'h', name: 'Martin Kováč', host: true, role: 'moderátor', story: 'Sprevádza celou epizódou.' },
  { id: 'a', name: 'Peter Hudák', age: '52', role: 'majiteľ', story: 'Hostinec prevzal po otcovi. Zmeny odkladá už tretí rok.' },
  { id: 'b', name: 'Jana Hudáková', age: '48', role: 'prevádzkarka', story: 'Drží účty aj ľudí. Chce zmenu hneď.' },
  { id: 'c', name: 'Tomáš Bielik', age: '29', role: 'šéfkuchár', story: 'Talentovaný, ale sám na celú kuchyňu.' }];
const days = [
  { id: 'd1', label: 'DEŇ 1', title: 'DIAGNÓZA', date: iso(2), blocks: [
    Object.assign(sc('b1', '8:00', 'PRÍCHOD DO PODNIKU', 'Moderátor prichádza k hostincu a prvý raz vidí jedáleň. Majiteľ čaká pri bare.', 'Kamera A na príchod, kamera B čaká vnútri.'), { people: ['h', 'a'] }),
    Object.assign(sc('b2', '10:00', 'OCHUTNÁVKA', 'Kuchár prinesie tri jedlá z aktuálneho menu. Prvé reakcie bez prípravy.', 'Detaily tanierov nakrútiť pred ochutnávkou.'), { people: ['h', 'c'] }),
    Object.assign(sc('b3', '12:30', 'PLNÁ PREVÁDZKA', 'Obedový nápor. Sledujeme kuchyňu aj plac naraz.', 'Delený štáb: kuchyňa a plac.'), { people: ['b', 'c'] }),
    Object.assign(sc('b4', '17:00', 'ROZHOVOR S MAJITEĽOM', 'Majiteľ pri stole po zatvorení: čo sa pokazilo a kedy.', 'Tichá miestnosť, dva porty.'), { people: ['h', 'a'] })] },
  { id: 'd2', label: 'DEŇ 2', title: 'ZMENA', date: iso(3), blocks: [
    Object.assign(sc('b5', '9:00', 'PORADA TÍMU', 'Moderátor predstaví plán zmien celému tímu.', ''), { people: ['h', 'a', 'b', 'c'] }),
    Object.assign(sc('b6', '11:00', 'NOVÉ MENU', 'Kuchár skúša nové jedlá, prevádzkarka počíta náklady.', ''), { people: ['c', 'b'] })] }];
put('Hostinec U Lipy', { id: 's1', kind: 'scen', title: 'Hostinec U Lipy', season: '1', episode: '3', people, days });
put('Hostinec U Lipy – dispozícia', { id: 'x1', kind: 'dispo', title: 'Hostinec U Lipy', season: '1', episode: '3', link: { id: 's1', title: 'Hostinec U Lipy' }, people, days,
  dispo: { notice: '', placeName: 'Hostinec U Lipy', placeAddr: 'Hlavná 12, Lipová', hospital: 'Nemocnica Lipová, Nemocničná 1', baseName: 'Štúdio', base: 'Štúdiová 5',
    contacts: [{ role: 'výkonná produkcia', name: 'Eva Malá', phone: '0900 000 001' }, { role: 'réžia', name: 'Juraj Novák', phone: '0900 000 002' }],
    crew: [{ id: 'c1', name: 'Juraj Novák', role: 'režisér' }, { id: 'c2', name: 'Eva Malá', role: 'produkcia' }, { id: 'c3', name: 'Adam Šimko', role: 'kameraman A' }, { id: 'c4', name: 'Lucia Vargová', role: 'zvuk' }],
    days: [{ id: 'x-d1', dayId: 'd1', label: 'DEŇ 1', date: iso(2), start: '8:00', end: '18:00', departs: [{ id: 'g', time: '6:30', who: 'Štáb', vehicle: 'Dodávka 1', fromName: 'Štúdio', from: 'Štúdiová 5', toName: 'Hostinec U Lipy', to: 'Hlavná 12, Lipová', arrive: '7:30' }], rows: [{ id: 'r1', after: 'b3', time: '14:00', text: 'OBED', kind: 'meal' }] },
      { id: 'x-d2', dayId: 'd2', label: 'DEŇ 2', date: iso(3), start: '9:00', end: '16:00' }] } });
put('Hostinec U Lipy – prezentácia', { id: 'p1', kind: 'pres', title: 'Hostinec U Lipy', link: { id: 's1', title: 'Hostinec U Lipy' }, people,
  pres: { m: 1, sub: 'HOSTINEC', slides: [
    { id: 'p0', kind: 'title', title: 'HOSTINEC U LIPY', text: 'Rodinný podnik pred rozhodnutím', nomap: true },
    { id: 'p1a', kind: 'text', title: 'O PODNIKU', text: 'Hostinec stojí pri hlavnej ceste už 30 rokov. Obedy fungujú, večery sú prázdne a kuchyňa nestíha.' },
    { id: 'p2a', kind: 'people', title: 'POSTAVY', people: ['a', 'b', 'c'] }] } });
put('Penzión Javor', { id: 's2', kind: 'scen', title: 'Penzión Javor', season: '1', episode: '2', final: true, people, days });
put('Reštaurácia Pri Moste', { id: 's3', kind: 'scen', title: 'Reštaurácia Pri Moste', season: '1', episode: '4', people, days });
const lines = (t) => t.split('\n').map((text, i) => ({ id: 'i' + i, text, lvl: 0 }));
put('Nina a Tomáš – pár č. 3', { id: 's5', kind: 'scen', title: 'Nina a Tomáš – pár č. 3', concept: { sections: [
  { id: 'k1', title: 'Koncept', kind: '', items: lines('Stretnú sa prvýkrát až na obrade.\nOna plánuje všetko dopredu, on žije zo dňa na deň.\nSilný moment: prvý pohľad pred matrikárkou.'), photos: [] },
  { id: 'k2', title: 'Nápady na scény', kind: '', items: lines('Ráno v dvoch izbách: šaty vs. požičaný oblek.\nJej mama ho prvýkrát vidí.\nPrvé raňajky na svadobnej ceste.\nPo týždni: spoločný byt a prvá hádka.'), photos: [] },
  { id: 'k3', title: 'Obhliadka', kind: '', items: lines('Záhrada za kaštieľom, obrad o 16:00.\nProtisvetlo od 17:30, druhú kameru za hostí.\nMikroporty obom ešte pred príchodom.'), photos: [] }] } });
const P = [['a', 'Penzión Javor', '#5B5BD6', 0], ['b', 'Hostinec U Lipy', '#E0793F', 6], ['c', 'Reštaurácia Pri Moste', '#12A9A0', 12]], e = [];
for (const [id, , , s] of P) for (let i = 0; i < 4; i++) e.push([iso(s - 4 + i), id, i ? 'D' + i : 'D0']);
const f = path.join(L, 'Kalendár'); fs.mkdirSync(f, { recursive: true });
fs.writeFileSync(path.join(f, 'Kalendár.rundown'), JSON.stringify({ format: 'rundown-companion', version: 1, id: 'k1', kind: 'plan', title: 'Kalendár', show: 'HOSTINEC',
  plan: { teams: [{ id: 't', name: 'Tím A' }], disp: { team: true, name: true, code: true }, prods: P.map(([id, name, color, s], i) => ({ id, name, code: 'E0' + (i + 2), color, team: i ? '' : 't', start: iso(s - 4), slots: ['D0', 'D1', 'D2', 'D3'], wk: false })), marks: [{ id: 'm', from: iso(16), to: iso(18), text: 'Strižňa', color: '#C9D24A' }], cache: { e, hd: {} } } }));
