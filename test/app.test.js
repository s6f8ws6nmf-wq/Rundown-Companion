// Skúška v skutočnom okne appky (Electron + Playwright): export → úprava textu → Import › Aktualizovať → kontrola uloženého súboru; AI podľa komentárov (napodobená odpoveď); duplikovanie.
// Spustenie na Linuxe: NODE_PATH=$(npm root -g) xvfb-run -a node test/app.test.js   (SHOTS=<priečinok> uloží snímky)
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { _electron } = require('playwright'), RD = require('../web/model.js'), fixture = require('./fixture.js'), T = fixture.T;
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdapp-')), proj = path.join(dir, 'proj'), lib = path.join(proj, '01 LIBRARY', 'TESTOVACIA RELÁCIA');
const file = path.join(lib, 'Penzión Skúška', 'test.rundown'), dfile = path.join(lib, 'Penzión Skúška – dispozícia', 'dispo.rundown'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (f, p) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, RD.serialize(p)); };
const wait = async (fn, what) => { for (let i = 0; i < 100; i++) { try { if (await fn()) return; } catch (_) {} await new Promise((r) => setTimeout(r, 100)); } throw new Error('Nedočkal som sa: ' + what); };
const block = (p, t) => p.days.flatMap((d) => d.blocks).find((b) => b.title === t), ok = (t) => console.log('✓ ' + t);
let app;
(async () => {
  const base = fixture(); put(file, base);
  put(dfile, RD.normalize({ format: RD.FORMAT, version: 1, id: 'r-dispo', m: T, kind: 'dispo', show: base.show, title: base.title, link: { id: base.id, title: base.title }, dispo: { m: T, client: 'X' }, days: [{ id: 'd1', label: 'DEŇ 1', blocks: [] }] }));
  app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env: { ...process.env, RDC_DIR: proj, RDC_EXPORT_DIR: dir } });
  const p = await app.firstWindow(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.setViewportSize({ width: 1280, height: 860 });
  await p.evaluate(async () => { localStorage.setItem('rd.lib', 'TESTOVACIA RELÁCIA'); localStorage.setItem('rd.cm', '1'); for (const [key, value] of [['author', 'Test'], ['welcome', 1], ['welcome2', 1]]) await window.rdHost.prefSet({ key, value }); });
  await p.reload(); await p.waitForTimeout(2000); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') }); };
  const lib0 = async () => { await p.locator('#navHome').click(); await p.waitForSelector('.proj-card.kc-scen'); };
  await lib0(); await p.locator('.proj-card.kc-scen').first().click(); await p.waitForSelector('.blk'); await p.waitForTimeout(600);
  const clean = JSON.parse(RD.serialize(RD.normalize(read(file))));      // tak, ako scenár načíta appka

  // export textu → úprava dvoch scén, z toho jedna má id, ktoré je aj v inom dni; COLD OPENING sa presunie do Dňa 3
  const t0 = RD.toText(RD.normalize(clean), { stamp: true }), i = t0.indexOf('## SCÉNA: COLD OPENING'), j = t0.indexOf('\n## ', i) + 1;
  const txt = (t0.slice(0, i) + t0.slice(j) + '\n' + t0.slice(i, j)).replace('Text scény OBED.', 'Obed je presolený a **Peter** odchádza.').replace('Text scény PORADA.', 'Porada je krátka.');
  await p.locator('#btnImport').click(); await p.locator('.exp button', { hasText: 'Aktualizovať tento scenár' }).click();
  await p.locator('#dlg textarea').fill(txt); await p.locator('#dlg button', { hasText: 'Ukázať zmeny' }).click(); await p.waitForSelector('.pch-r');
  assert.deepEqual((await p.locator('.pch-k').allTextContents()).sort(), ['Presunutá', 'Zmenená', 'Zmenená']); await p.locator('.pch-r.chg .ib').first().click(); await shot('nahlad');
  await p.locator('.pch-end .pri').click(); await wait(() => block(read(file), 'OBED').text.includes('presolený'), 'uloženie');
  const now = read(file), touched = now.days.flatMap((d) => d.blocks).filter((b) => b.m !== T).map((b) => b.title).sort();
  assert.deepEqual(touched, ['COLD OPENING', 'OBED', 'PORADA']); ok('nové m majú iba zmenené scény');
  for (const k of ['pres', 'venue', 'dispoColor', 'presColor', 'kind', 'people', 'ignored', 'intro', 'header']) assert.deepEqual(now[k], clean[k], k);
  assert.deepEqual(now.comments.find((c) => c.id === 'c1'), clean.comments.find((c) => c.id === 'c1')); assert.deepEqual(block(now, 'OBHLIADKA'), block(clean, 'OBHLIADKA')); ok('fotky, videá postáv, prezentácia a komentáre sú nezmenené');
  assert.deepEqual(block(now, 'RÁNO V KUCHYNI'), block(clean, 'RÁNO V KUCHYNI')); assert.equal(block(now, 'PORADA').id, 'dup'); assert.match(block(now, 'PORADA').text, /krátka/); ok('rovnaké id v dvoch dňoch nekoliduje');
  const cold = (q) => q.days.flatMap((d) => d.blocks.filter((b) => b.title === 'COLD OPENING').map(() => d.id)); assert.deepEqual(cold(now), ['d3']); assert.deepEqual(cold(RD.merge(RD.normalize(now), RD.normalize(clean))), ['d3']); assert.deepEqual(cold(RD.merge(RD.normalize(clean), RD.normalize(now))), ['d3']); ok('presun medzi dňami nevyrobí duplicitu');
  const vers = path.join(proj, '00 SYSTEM', '.verzie', 'r-test'); assert.ok(fs.readdirSync(vers).some((n) => cold(read(path.join(vers, n)))[0] === 'd1')); ok('záloha pred aktualizáciou je vo Verziách');
  await p.locator('#toast button', { hasText: 'Späť' }).click(); await wait(() => cold(read(file))[0] === 'd1', 'Späť'); assert.match(block(read(file), 'OBED').text, /Text scény OBED/); ok('Späť vráti pôvodný stav');

  // konflikt: scéna zmenená v appke po exporte
  await p.evaluate(() => { const e = document.querySelector('.blk[data-id="b3"] .rt'); e.focus(); e.innerHTML = '<div>Moja nová verzia.</div>'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(() => /Moja nová/.test(block(read(file), 'OBED').text), 'úprava v appke');
  await p.evaluate(() => document.activeElement.blur()); await p.locator('#btnImport').click(); await p.locator('.exp button', { hasText: 'Aktualizovať tento scenár' }).click(); await p.locator('#dlg textarea').fill(t0.replace('Text scény OBED.', 'Obed z textu.')); await p.locator('#dlg button', { hasText: 'Ukázať zmeny' }).click();
  await p.waitForSelector('.pch-r.conf'); assert.ok(await p.locator('.pch-end .pri').isDisabled()); await p.locator('.pch-r.conf .pch-t').click(); await shot('konflikt'); await p.locator('.pch-c button', { hasText: 'Použiť novú' }).click(); await p.locator('.pch-end .pri').click(); await wait(() => /Obed z textu/.test(block(read(file), 'OBED').text), 'konflikt'); ok('konflikt sa ukáže a dá sa vybrať');

  // AI podľa komentárov – odpoveď AI je napodobená
  await app.evaluate(({ ipcMain }) => { ipcMain.removeHandler('rd:http'); ipcMain.handle('rd:http', (e, a) => { global.asked = a.body; const text = '# DEŇ 1 – PRÍCHOD\n\n## SCÉNA: OBHLIADKA {b2}\nčas: 9:00\npostavy: Peter\ntext:\nKratšia obhliadka.\ncliffhanger:\nČo je za dverami?\n\n=== KOMENTÁRE ===\n[K1] NEDÁ SA: nie je jasné, kam\n[K2] OK: text je kratší'; return { status: 200, headers: {}, text: JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }) }; }); });
  await p.waitForTimeout(300); await p.locator('#main').evaluate((m) => { m.scrollTop = 0; }); await shot('tlacidlo'); await p.locator('.cm-ai').first().click(); await p.waitForSelector('.cmai-c'); assert.equal(await p.locator('.cmai-c').count(), 2); await shot('ai');
  await p.locator('.cmai .pri').click(); await p.waitForSelector('.cmai-r'); assert.deepEqual(await p.locator('.pch-k').allTextContents(), ['Zmenená']); await p.locator('.cmai-re textarea').fill('Ešte kratšie.'); await shot('ai-nahlad'); assert.doesNotMatch(await app.evaluate(() => global.asked), /PREDOŠLÝ NÁVRH/);
  await p.locator('.cmai-re button').click(); await p.waitForSelector('.cmai-q'); assert.match(await app.evaluate(() => global.asked), /PREDOŠLÝ NÁVRH[\s\S]*Kratšia obhliadka[\s\S]*Ešte kratšie\./); assert.deepEqual(await p.locator('.pch-k').allTextContents(), ['Zmenená']); await shot('ai-znova'); ok('ďalší pokyn pre AI prerobí návrh');
  assert.match(await app.evaluate(() => global.asked), /Skrátiť\./); await p.locator('.pch-end .pri').click(); await wait(() => /Kratšia/.test(block(read(file), 'OBHLIADKA').text), 'AI');
  const ai = read(file), c1 = ai.comments.find((c) => c.id === 'c1'), c2 = ai.comments.find((c) => c.id === 'c2'), ob = block(ai, 'OBHLIADKA'); assert.equal(c1.state, 'ok'); assert.equal(c2.state, ''); assert.match(c2.note, /nie je jasné/); assert.equal(ob.log.length, 1); assert.equal(ob.media.length, 1); assert.match(ob.cliff, /dverami/); assert.equal(ai.days.flatMap((d) => d.blocks).length, 8); ok('AI upraví iba scénu z komentára, komentár označí, zvyšok nemení');

  // duplikovanie celého riadku
  await lib0(); await p.waitForTimeout(500); await p.locator('.proj-card.kc-scen').first().hover(); await shot('kniznica'); await p.locator('.proj-card.kc-scen button[title^="Duplikovať"]').first().click(); await p.locator('#dlg button', { hasText: 'Duplikovať celý riadok' }).click();
  await p.waitForFunction(() => document.querySelectorAll('.proj-card.kc-scen').length === 2 && document.querySelectorAll('.proj-card.kc-dispo').length === 2, null, { timeout: 10000 }); await shot('kopia');
  const k = fs.readdirSync(lib).filter((n) => /kópia/.test(n.normalize('NFC'))).map((n) => read(path.join(lib, n, fs.readdirSync(path.join(lib, n)).find((x) => x.endsWith('.rundown'))))), ks = k.find((x) => x.kind === 'scen'), kd = k.find((x) => x.kind === 'dispo');
  const src = read(file); assert.notEqual(ks.id, src.id); assert.equal(kd.link.id, ks.id); assert.equal(ks.title, 'Penzión Skúška (kópia)'); for (const x of ['people', 'pres', 'comments', 'days', 'venue']) assert.deepEqual(ks[x], src[x]); assert.equal(read(dfile).link.id, src.id); ok('duplikovanie: úplná kópia, prepojenie ide na kópiu');
  assert.deepEqual(errs, []); console.log('Hotovo.'); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
})().catch(async (e) => { console.error(e); try { const w = await app.firstWindow(); if (process.env.SHOTS) await w.screenshot({ path: path.join(process.env.SHOTS, 'chyba.png') }); await app.close(); } catch (_) {} process.exit(1); });
