// Aktualizácia existujúceho scenára – jadro a skript (bez okna). Spustenie: node test/patch.test.js
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const RD = require('../web/model.js'), fixture = require('./fixture.js'), T = fixture.T;
const copy = (x) => JSON.parse(JSON.stringify(x)), text = (p, o) => RD.toText(p, Object.assign({ stamp: true }, o));
const all = (d) => d.changes.filter((c) => c.on || c.conflict).map((c) => c.key), kinds = (d) => d.changes.map((c) => c.kind).sort().join(',');
const blocks = (p) => p.days.flatMap((d) => d.blocks.map((b) => [d.id, b]));
const test = (name, fn) => { fn(); console.log('✓ ' + name); };
const base = copy(fixture());
const cut = (t, id) => { const a = t.indexOf('## ', t.lastIndexOf('\n', t.indexOf(`{${id}}`))), z = t.indexOf('\n## ', a + 3), y = t.indexOf('\n# ', a + 3), e = Math.min(...[z, y, t.length].filter((x) => x > 0)); return [t.slice(a, e + 1), t.slice(0, a) + t.slice(e + 1)]; };

test('nezmenený text = žiadne zmeny', () => { assert.equal(RD.patchDiff(base, text(base)).changes.length, 0); assert.equal(RD.patchDiff(base, RD.serialize(base)).changes.length, 0); });
test('dve upravené scény: nové m majú iba ony, všetko ostatné je bajt po bajte rovnaké', () => {
  const p = copy(base), d = RD.patchDiff(p, text(base).replace('Text scény OBED.', 'Obed je presolený.').replace('Text scény PORADA.', 'Porada je krátka.'));
  assert.equal(kinds(d), 'block-chg,block-chg'); RD.patchApply(p, d, all(d));
  const ch = blocks(p).filter(([, b]) => b.m !== T).map(([k, b]) => k + '/' + b.id); assert.deepEqual(ch, ['d1/b3', 'd2/dup']);
  const o = copy(base); o.days[0].blocks[3] = p.days[0].blocks[3]; o.days[1].blocks[0] = p.days[1].blocks[0]; o.m = p.m; o.gone = p.gone; assert.deepEqual(p, o);
  assert.equal(p.days[0].blocks[1].text, base.days[0].blocks[1].text);
});
test('zmenený blok si nechá neznáme polia, fotky, log aj Cliffhanger', () => {
  const p = copy(base), d = RD.patchDiff(p, text(base).replace('čas: 9:00', 'čas: 10:30')); RD.patchApply(p, d, all(d)); const b = p.days[0].blocks[2];
  assert.deepEqual(Object.assign({}, b, { m: T, time: '9:00' }), base.days[0].blocks[2]); assert.equal(b.time, '10:30');
});
test('nezmenené riadky upravenej scény si nechajú formátovanie', () => { const p = copy(base), d = RD.patchDiff(p, text(base).replace('Druhý riadok.', 'Nový riadok.')); RD.patchApply(p, d, all(d)); assert.equal(p.days[0].blocks[1].text, '<div>Ráno <u>podčiarknuté</u>.</div><div>Nový riadok.</div>'); });
test('presun medzi dňami: nové id, náhrobok, komentár ide so scénou, merge so starou kópiou bez duplicity', () => {
  const p = copy(base), [bl, rest] = cut(text(base), 'cold'), d = RD.patchDiff(p, rest + '\n' + bl); assert.equal(kinds(d), 'block-move'); RD.patchApply(p, d, all(d));
  const chk = (q) => { const l = blocks(q).filter(([, b]) => b.title === 'COLD OPENING'); assert.equal(l.length, 1); assert.equal(l[0][0], 'd3'); assert.notEqual(l[0][1].id, 'cold'); assert.equal(q.comments.find((c) => c.id === 'c2').at, l[0][1].id); };
  chk(p); assert.ok(p.gone.cold); chk(RD.merge(copy(p), copy(base))); chk(RD.merge(copy(base), copy(p))); chk(RD.normalize(RD.serialize(p)));
});
test('rovnaké id v dvoch dňoch: presun jednej nezmaže druhú ani po merge', () => {
  const p = copy(base), t = text(base), i = t.indexOf('## SCÉNA: RÁNO'), j = t.indexOf('\n## ', i), d = RD.patchDiff(p, t.slice(0, i) + t.slice(j + 1) + '\n' + t.slice(i, j)); assert.equal(kinds(d), 'block-move'); RD.patchApply(p, d, all(d));
  for (const q of [p, RD.merge(copy(p), copy(base)), RD.merge(copy(base), copy(p))]) { assert.equal(blocks(q).filter(([, b]) => b.title === 'RÁNO V KUCHYNI').length, 1); const x = blocks(q).filter(([, b]) => b.title === 'PORADA'); assert.equal(x.length, 1); assert.deepEqual(x[0][1], base.days[1].blocks[0]); assert.equal(blocks(q).length, 8); }
});
test('pridaná a zmazaná scéna, poradie, výber iba niektorých', () => {
  const p = copy(base), t = cut(text(base), 'b5')[1].replace('## SCÉNA: OBED {b3}', '## SCÉNA: NOVÁ SCÉNA\ntext:\nNiečo nové.\n\n## SCÉNA: OBED {b3}'), d = RD.patchDiff(p, t); assert.equal(kinds(d), 'block-add,block-del');
  const q = copy(base); RD.patchApply(q, d, d.changes.filter((c) => c.kind === 'block-add').map((c) => c.key)); assert.deepEqual(q.days[0].blocks.map((b) => b.title), ['COLD OPENING', 'RÁNO V KUCHYNI', 'OBHLIADKA', 'NOVÁ SCÉNA', 'OBED']); assert.equal(q.days[1].blocks.length, 2);
  RD.patchApply(p, d, all(d)); assert.ok(p.gone.b5); assert.equal(RD.merge(copy(base), copy(p)).days[1].blocks.length, 1);
  const [b2, r2] = cut(text(base), 'b7'), o = RD.patchDiff(base, r2.replace('## SCÉNA: VEČERA', b2 + '\n## SCÉNA: VEČERA')); assert.equal(kinds(o), 'order'); const z = copy(base); RD.patchApply(z, o, all(o)); assert.deepEqual(z.days[2].blocks.map((b) => b.id), ['b7', 'b6']);
});
test('konflikt: blok upravený v appke po exporte', () => {
  const p = copy(base), t = text(base).replace('Text scény OBED.', 'Z textu.'); p.days[0].blocks[3].text = '<div>Moje.</div>'; p.days[0].blocks[3].m = T + 5000; p.days[1].blocks.push(RD.newBlock('scene', { id: 'nova', title: 'V APPKE', m: T + 5000 }));
  const d = RD.patchDiff(p, t); assert.deepEqual(d.changes.map((c) => [c.kind, c.conflict, c.on]), [['block-chg', true, false], ['block-del', true, false]]);
});
test('uzamknutý deň sa nemení', () => { const p = copy(base); p.days[0].done = p.days[0].lock = true; const d = RD.patchDiff(p, text(base).replace('Text scény OBED.', 'X')); assert.ok(d.changes[0].locked); assert.equal(RD.patchApply(p, d, ['c0']).done, 0); });
test('postavy: zmena, nová postava v scéne, chýbajúca sa sama nezmaže', () => {
  const p = copy(base), t = text(base).replace('Popis Petra.', 'Nový popis.').replace('- Jana – čašníčka', '- Eva (30) – kuchárka').replace('postavy: Peter', 'postavy: Peter, Eva'), d = RD.patchDiff(p, t); assert.equal(kinds(d), 'block-chg,person-add,person-chg,person-del'); RD.patchApply(p, d, all(d));
  assert.equal(p.people.length, 3); assert.equal(p.people[0].videos[0].tr.length, base.people[0].videos[0].tr.length); assert.equal(p.people[0].photo, base.people[0].photo); assert.deepEqual(p.days[0].blocks[2].people, ['p1', p.people[2].id]);
});
test('iba zmenené scény (partial): nič sa nemaže, PO a ZMAZAŤ', () => {
  const p = copy(base), t = '# DEŇ 2\n\n## PO {dup}\n\n## SCÉNA: HÁDKA\ntext:\nHádajú sa.\n\n## ZMAZAŤ {b5}\n\n# DEŇ 3\n\n## SCÉNA: VEČERA {b6}\ntext:\nInak.\n', d = RD.patchDiff(p, t, { partial: true }); assert.equal(kinds(d), 'block-add,block-chg,block-del'); RD.patchApply(p, d, all(d));
  assert.deepEqual(p.days[1].blocks.map((b) => b.title), ['PORADA', 'HÁDKA']); assert.equal(p.days[1].title, 'ZMENA'); assert.equal(p.days[2].blocks.length, 2);
});
test('.rundown bez novších polí (starý skript) nič nezahodí', () => {
  const p = copy(base), inc = copy(base); for (const k of ['pres', 'venue', 'comments', 'dispoColor', 'presColor', 'kind', 'work', 'workAt', 'by', 'final', 'ignored']) delete inc[k]; for (const q of inc.people) delete q.videos; for (const [, b] of blocks(inc)) { delete b.cliff; b.m = T + 9e6; } inc.days[2].blocks[0].text = '<div>Zmena.</div>';
  const d = RD.patchDiff(p, inc); assert.equal(kinds(d), 'block-chg'); RD.patchApply(p, d, all(d)); assert.deepEqual(p.comments, base.comments); assert.deepEqual(p.people, base.people); assert.deepEqual(p.pres, base.pres);
});
test('dva dni s rovnakým označením', () => { const p = copy(base); p.days[1].label = 'DEŇ 1'; assert.equal(RD.patchDiff(p, text(p)).changes.length, 0); });
test('skript: text → diff → build --base zachová neznáme polia; appka rozozná, čo sa v súbore menilo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdpatch-')), f = (n) => path.join(dir, n), js = path.join(__dirname, '../skills/rundown-scenar/scripts/rundown.js'), run = (...a) => execFileSync('node', [js, ...a], { encoding: 'utf8' });
  assert.equal(fs.readFileSync(path.join(__dirname, '../web/model.js'), 'utf8'), fs.readFileSync(path.join(path.dirname(js), 'rundown-model.js'), 'utf8'), 'kópia modelu v skille je zastaraná');
  const src = JSON.stringify(base, null, 1); fs.writeFileSync(f('a.rundown'), src); run('text', f('a.rundown'), '-o', f('a.txt')); assert.match(run('diff', f('a.rundown'), f('a.txt')), /Žiadne zmeny/);
  fs.writeFileSync(f('b.txt'), fs.readFileSync(f('a.txt'), 'utf8').replace('Text scény NÁKUP.', 'Nakúpia na trhu.')); assert.match(run('diff', f('a.rundown'), f('b.txt')), /ZMENENÁ: SCÉNA: NÁKUP/);
  run('build', f('b.txt'), '--base', f('a.rundown'), '--patch', '-o', f('c.rundown')); assert.equal(fs.readFileSync(f('a.rundown'), 'utf8'), src);
  const c = JSON.parse(fs.readFileSync(f('c.rundown'), 'utf8')), o = copy(base); assert.deepEqual(c.patch, { from: T }); delete c.patch; o.days[1].blocks[1] = c.days[1].blocks[1]; o.m = c.m; assert.deepEqual(c, o); assert.ok(c.m > T);
  const app = copy(base); app.days[0].blocks[3].text = '<div>Medzitým v appke.</div>'; app.days[0].blocks[3].m = T + 5000; assert.equal(RD.patchDiff(app, fs.readFileSync(f('c.rundown'), 'utf8')).changes.length, 1);
  fs.rmSync(dir, { recursive: true });
});
console.log('Hotovo.');
