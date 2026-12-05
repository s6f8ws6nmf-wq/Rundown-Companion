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
if (!cmd || !input) die('použitie: node rundown.js build|text|check|name <súbor> [-o výstup] [--base starý.rundown]');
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
if (cmd === 'build') {
  const p = load();
  if (!p.days.length) die('v texte nie je žiadny deň („# DEŇ …“).');
  const out = opt('-o') || path.join(path.dirname(input), RD.fileBase(p, brDate()) + '.rundown');
  fs.writeFileSync(out, RD.serialize(p));
  report(p);
  console.log('Uložené: ' + out);
} else if (cmd === 'text') {
  const p = load();
  const day = opt('--day'); const d = day ? p.days.find((x) => x.label.toLowerCase() === day.toLowerCase()) : null;
  const t = RD.toText(p, { day: d ? d.id : '', logs: flag('--logs') });
  if (opt('-o')) fs.writeFileSync(opt('-o'), t); else process.stdout.write(t);
} else if (cmd === 'check') {
  const c = report(load());
  process.exit(c.some((x) => x.level === 'error') ? 2 : 0);
} else if (cmd === 'name') {
  console.log(RD.fileBase(load(), brDate()));
} else die('neznámy príkaz ' + cmd);
