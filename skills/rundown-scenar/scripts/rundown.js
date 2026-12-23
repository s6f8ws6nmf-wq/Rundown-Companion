#!/usr/bin/env node
// Rundown Companion – converter for Claude (no dependencies, Node 16+).
//   node rundown.js build  scenar.txt [-o OUT.rundown] [--base stary.rundown]   text format → .rundown (+ kontrola)
//   node rundown.js text   scenar.rundown [-o OUT.txt] [--day "DEŇ 1"] [--logs]  .rundown → text (na úpravu)
//   node rundown.js check  scenar.rundown|scenar.txt                              kontrola (štáby, kamery, časy, postavy)
//   node rundown.js name   scenar.rundown|scenar.txt                              názov súboru NANOZE_<Nazov>_RRRRMMDD_HHMM
'use strict';
const fs = require('fs'), path = require('path');
const RD = require(path.join(__dirname, 'rundown-model.js'));
const [cmd, input, ...rest] = process.argv.slice(2);
const opt = (k) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null; };
const flag = (k) => rest.includes(k);
const die = (m) => { console.error('CHYBA: ' + m); process.exit(1); };
if (!cmd || !input) die(`použitie:
  node rundown.js text  scenar.rundown [-o scenar.txt] [--day "DEŇ 1"] [--logs]
  node rundown.js diff  povodny.rundown novy.txt [--partial]              čo sa zmenilo (nič nezapisuje)
  node rundown.js build novy.txt --base povodny.rundown [-o vystup]       ten istý súbor, zmenené iba to, čo sa zmenilo v texte
        [--partial]  text obsahuje iba zmenené scény (chýbajúce sa nemažú; „## PO {id}“ = miesto novej scény, „## ZMAZAŤ {id}“)
        [--full]     staré správanie: celý scenár sa postaví znova z textu
  node rundown.js build novy.txt [-o vystup]                              úplne nový scenár
  node rundown.js check|name subor`);
const raw = fs.readFileSync(input, 'utf8');
const load = () => (raw.trim().startsWith('{') ? RD.normalize(raw) : RD.fromText(raw, flag('--base') || opt('--base') ? RD.normalize(fs.readFileSync(opt('--base'), 'utf8')) : null).project);
// time in Europe/Bratislava for the file name
function brDate() {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const o = {}; for (const x of f.formatToParts(new Date())) o[x.type] = x.value;
  return new Date(Number(o.year), Number(o.month) - 1, Number(o.day), Number(o.hour) % 24, Number(o.minute));
}
function report(p) {
  const blocks = p.days.reduce((a, d) => a + d.blocks.length, 0);
  console.log(`Scenár: ${p.show} – ${p.title} · ${p.days.length} dní · ${blocks} blokov · ${p.people.length} postáv`);
  for (const d of p.days) console.log(`  ${d.label}${d.title ? ' – ' + d.title : ''}${d.date ? ' (' + d.date + ')' : ''}: ${d.blocks.map((b) => b.type === 'scene' ? b.title : RD.BLOCK_TYPES[b.type].short + (b.title && b.type !== 'split' && b.type !== 'merge' ? ' ' + b.title : '')).join(' · ')}`);
  const c = RD.checks(p);
  if (c.length) { console.log(`Kontrola (${c.length}):`); for (const x of c) console.log(`  [${x.level === 'error' ? 'CHYBA' : x.level === 'warn' ? 'POZOR' : 'info'}] ${x.where}: ${x.msg}`); }
  else console.log('Kontrola: bez nálezov.');
  return c;
}
// zoznam zmien (rovnaký ako náhľad v appke)
const KIND = { 'block-add': 'PRIDANÁ', 'block-chg': 'ZMENENÁ', 'block-move': 'PRESUNUTÁ', 'block-del': 'ZMAZANÁ', order: 'PORADIE', 'day-add': 'NOVÝ DEŇ', 'day-chg': 'DEŇ', 'day-del': 'ZMAZANÝ DEŇ', head: 'HLAVIČKA', 'head-row': 'HLAVIČKA', list: 'ZOZNAM', 'person-add': 'NOVÁ POSTAVA', 'person-chg': 'POSTAVA', 'person-del': 'ZMAZANÁ POSTAVA' };
function listChanges(diff, all) {
  const cut = (t) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 90 ? t.slice(0, 90) + '…' : t; };
  if (!diff.changes.length) console.log('Žiadne zmeny.');
  for (const c of diff.changes) {
    console.log(`${KIND[c.kind]}: ${c.title}${c.where && c.where !== c.title ? '  [' + c.where + (c.to ? ' → ' + c.to : '') + ']' : ''}${c.ref ? '  {' + c.ref.id + '}' : ''}${c.locked ? '  – deň je uzamknutý, nemení sa' : c.on || c.conflict ? '' : '  – iba návrh, nepoužije sa'}`);
    if (c.kind !== 'block-add' || all) for (const x of c.details) console.log(`    ${x.label}: ${cut(x.old) || '—'} → ${cut(x.new) || '—'}`);
  }
  if (diff.info.missingDays.length) console.log(`Dni, ktoré v texte nie sú (ostávajú bez zmeny): ${diff.info.missingDays.join(' · ')}`);
}
const readBase = (f) => { const p = JSON.parse(fs.readFileSync(f, 'utf8')); if (!p || !Array.isArray(p.days)) die('„' + f + '“ nie je scenár .rundown.'); return p; };      // bez normalize – nič sa nezahodí
if (cmd === 'diff') {
  const f2 = rest[0]; if (!f2 || f2.startsWith('-')) die('použitie: node rundown.js diff povodny.rundown novy.txt');
  listChanges(RD.patchDiff(readBase(input), fs.readFileSync(f2, 'utf8'), { partial: flag('--partial') }), true);
} else if (cmd === 'build' && opt('--base') && !flag('--full')) {
  const p = readBase(opt('--base')), from = RD.stateAt(p);
  const diff = RD.patchDiff(p, raw, { partial: flag('--partial') });
  const res = RD.patchApply(p, diff, diff.changes.filter((c) => c.on || c.conflict).map((c) => c.key));
  if (res.done) p.patch = { from };      // k akému stavu scenára úprava patrí – appka podľa toho pri aktualizácii nájde konflikty
  const out = opt('-o') || path.join(path.dirname(input), RD.fileBase(p, brDate()) + '.rundown');
  if (path.resolve(out) === path.resolve(opt('--base'))) die('výstup by prepísal pôvodný súbor – zadajte iné -o.');
  fs.writeFileSync(out, JSON.stringify(p, null, 1));
  listChanges(diff);
  console.log('Použité zmeny: ' + res.done);
  report(RD.normalize(JSON.parse(JSON.stringify(p))));
  console.log('Uložené: ' + out);
} else if (cmd === 'build') {
  const p = load();
  if (!p.days.length) die('v texte nie je žiadny deň („# DEŇ …“).');
  const out = opt('-o') || path.join(path.dirname(input), RD.fileBase(p, brDate()) + '.rundown');
  fs.writeFileSync(out, RD.serialize(p));
  report(p);
  console.log('Uložené: ' + out);
} else if (cmd === 'text') {
  const p = load();
  const day = opt('--day'); const d = day ? p.days.find((x) => x.label.toLowerCase() === day.toLowerCase()) : null;
  const t = RD.toText(p, { day: d ? d.id : '', logs: flag('--logs'), stamp: true });
  if (opt('-o')) fs.writeFileSync(opt('-o'), t); else process.stdout.write(t);
} else if (cmd === 'check') {
  const c = report(load());
  process.exit(c.some((x) => x.level === 'error') ? 2 : 0);
} else if (cmd === 'name') {
  console.log(RD.fileBase(load(), brDate()));
} else die('neznámy príkaz ' + cmd);
