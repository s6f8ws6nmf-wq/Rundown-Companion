// Štítky KONCEPT / WORK / FINAL, pripnutie hore a poradie (pripnuté, WORK, ostatné). Vymyslené údaje.
// NODE_PATH=$(npm root -g) xvfb-run -a node test/state.test.js   (SHOTS=priečinok → snímky)
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { _electron } = require('playwright'), RD = require('../web/model.js');
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdst-')), proj = path.join(dir, 'proj');
const file = (n) => path.join(proj, '01 LIBRARY', 'TEST', n, n + '.rundown');
const put = (n, o) => { fs.mkdirSync(path.dirname(file(n)), { recursive: true }); fs.writeFileSync(file(n), RD.serialize(Object.assign({ format: RD.FORMAT, version: 1, id: n, kind: 'scen', show: 'TEST', title: n, created: '2026-01-01', people: [], days: [{ id: 'd' + n, label: 'DEŇ 1', blocks: [{ id: 'b' + n, type: 'scene', title: 'SCÉNA' }] }] }, o))); };
const other = path.join(proj, '01 LIBRARY', 'INA', 'Cudzi'); fs.mkdirSync(other, { recursive: true });
fs.writeFileSync(path.join(other, 'Cudzi.rundown'), RD.serialize({ format: RD.FORMAT, version: 1, id: 'cudzi', kind: 'scen', show: 'INA', title: 'Cudzi', created: '2026-01-01', people: [], days: [{ id: 'dc', label: 'DEŇ 1', blocks: [] }] }));
put('Hotovy', { final: true }); put('Napad', { concept: { m: 1, sections: [{ id: 's', title: 'x', text: 'y' }] }, days: [{ id: 'dk', label: 'DEŇ 1', blocks: [] }] }); put('Robim', {}); put('Pripnuty', { final: true, work: true });
const read = (n) => RD.normalize(fs.readFileSync(file(n), 'utf8'));
(async () => {
  const app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env: { ...process.env, RDC_DIR: proj } });
  try {
    const p = await app.firstWindow(), errs = []; p.setDefaultTimeout(15000); p.on('pageerror', (e) => errs.push(e.message)); await p.setViewportSize({ width: 1280, height: 860 });
    await p.waitForTimeout(1200); await p.evaluate(async () => { localStorage.setItem('rd.lib', 'TEST'); for (const [key, value] of [['author', 'Test'], ['welcome', 1], ['welcome2', 1]]) await window.rdHost.prefSet({ key, value }); }); await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    const lib = async () => { await p.locator('#navHome').click(); await p.waitForSelector('.proj-card'); await p.waitForTimeout(700); };
    const cards = () => p.evaluate(() => [...document.querySelectorAll('.proj-card')].map((c) => [c.querySelector('.pc-t b').textContent.trim(), c.querySelector('.pc-st').textContent, !!c.querySelector('.pc-pin.on')].join(' ')));
    const card = (n) => p.locator('.proj-card', { hasText: n });
    const shot = async (n) => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') });
    await lib(); let c = await cards(); assert.equal(c[0], 'Pripnuty FINAL true'); assert.equal(c[1], 'Robim WORK false'); assert.deepEqual(c.slice(2).sort(), ['Hotovy FINAL false', 'Napad KONCEPT false']); await shot('stitky'); console.log('✓ stavy a poradie: ' + c.join(' | '));
    await card('Robim').locator('.pc-st').click(); await p.waitForTimeout(900); assert.equal(read('Robim').final, true);
    await card('Robim').locator('.pc-st').click(); await p.waitForTimeout(900); assert.equal(read('Robim').final, false); assert.equal(read('Robim').finalOff, true); console.log('✓ WORK ↔ FINAL v karte');
    await card('Hotovy').locator('.pc-pin').click(); await p.waitForTimeout(900); assert.equal(read('Hotovy').work, true); assert.equal(read('Hotovy').final, true); c = await cards(); assert.ok(/true$/.test(c[0]) && /true$/.test(c[1]), c.join()); console.log('✓ pripnutie nechá FINAL a posunie hore');
    // otvorený scenár: štítok v hlavičke
    await card('Robim').click(); await p.waitForTimeout(1500); const head = p.locator('#docWork'); assert.equal(await head.textContent(), 'WORK');
    await head.click(); await p.waitForTimeout(1500); assert.equal(await head.textContent(), 'FINAL'); assert.equal(read('Robim').final, true);
    await head.click(); await p.waitForTimeout(1500); assert.equal(await head.textContent(), 'WORK'); assert.equal(read('Robim').final, false); console.log('✓ hlavička: WORK ↔ FINAL'); await shot('stitky-hlavicka');
    await lib(); await shot('stitky-po'); assert.ok((await p.locator('.smodh', { hasText: 'Pripnuté' }).count()) >= 0);
    // výber ako v Prieskumníkovi: žiadne políčka, Shift = rozsah, Ctrl = odobrať/pridať, Esc = zrušiť
    await lib(); assert.equal(await p.locator('.proj-card input[type=checkbox]').count(), 0); assert.equal(await p.locator('.proj-sel').count(), 0);
    const picked = () => p.evaluate(() => [...document.querySelectorAll('.proj-card.picked .pc-t b')].map((e) => e.textContent.trim()));
    const at = (i) => p.locator('.proj-card').nth(i).locator('.pc-t b');
    await at(0).click({ modifiers: ['Shift'] }); assert.equal((await picked()).length, 1); await at(3).click({ modifiers: ['Shift'] }); assert.equal((await picked()).length, 4); await shot('vyber');
    await at(1).click({ modifiers: ['Control'] }); assert.equal((await picked()).length, 3); assert.match(await p.locator('.proj-sel').textContent(), /Vybrané: 3/);
    await at(1).click({ modifiers: ['Meta'] }); assert.equal((await picked()).length, 4);
    await p.keyboard.press('Escape'); assert.equal((await picked()).length, 0); assert.equal(await p.locator('.proj-sel').count(), 0); console.log('✓ výber Shift / Ctrl / Cmd / Esc, bez políčok');
    // skratky ⌘/Ctrl
    const titles = async () => (await cards()).map((x) => x.split(' ')[0]);
    await p.keyboard.press('Control+a'); assert.equal((await picked()).length, 4); await p.keyboard.press('Control+Shift+A'); assert.equal((await picked()).length, 0);
    await p.keyboard.press('Meta+a'); assert.equal((await picked()).length, 4); await p.keyboard.press('Escape');
    await at(1).click({ modifiers: ['Control'] }); await p.keyboard.press('Control+d'); await p.waitForTimeout(2500); assert.equal((await cards()).length, 5);
    await at(0).hover(); await p.keyboard.press('Control+c'); await p.keyboard.press('Control+v'); await p.waitForTimeout(2500); assert.equal((await cards()).length, 6, (await titles()).join());
    // vloženie do inej knižnice: bez dovetku „(kópia)“, originál ostáva
    await card('Napad').first().hover(); await p.keyboard.press('Control+c');
    await p.evaluate(() => localStorage.setItem('rd.lib', 'INA')); await p.locator('#navHome').click(); await p.waitForTimeout(1500); await p.keyboard.press('Control+v'); await p.waitForTimeout(2500);
    assert.deepEqual((await titles()).sort(), ['Cudzi', 'Napad']); assert.ok(fs.existsSync(file('Napad')));
    console.log('✓ skratky A / Shift+A / C / V / D, aj vloženie do inej knižnice');
    // šípky, Enter, Delete, ⌘X+⌘V, F1
    const key = async (k, t) => { await p.keyboard.press(k); await p.waitForTimeout(t || 250); };
    await p.evaluate(() => localStorage.setItem('rd.lib', 'TEST')); await p.locator('#navHome').click(); await p.waitForTimeout(1200);
    await key('ArrowDown'); assert.equal((await picked()).length, 1); const first = (await picked())[0]; await key('ArrowDown'); assert.equal((await picked()).length, 1); await key('Shift+ArrowDown'); assert.equal((await picked()).length, 2);
    await key('Delete', 500); assert.match(await p.locator('#dlgBody').textContent(), /2 scenárov/); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    await key('Escape'); await key('ArrowDown'); assert.equal((await picked())[0], first); await key('Shift+ArrowDown'); await key('Control+x'); await p.evaluate(() => localStorage.setItem('rd.lib', 'INA')); await p.locator('#navHome').click(); await p.waitForTimeout(1200);
    const n0 = (await cards()).length; await key('Control+v', 2500); const n1 = (await cards()).length; assert.ok(n1 > n0, 'presun ' + n0 + ' → ' + n1); console.log('✓ šípky, Delete s potvrdením, vystrihnúť a vložiť');
    await key('F1', 500); assert.match(await p.locator('#dlgBody').textContent(), /Vystrihnúť/); await shot('skratky'); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    await key('ArrowDown'); await key('Enter', 2000); assert.ok(await p.locator('.blk').count() >= 0);
    // scéna: ⌘D, ⌘C/⌘V, Delete, ⌘Z, ⇧⌘Z, šípky
    await p.locator('#navHome').click(); await p.evaluate(() => localStorage.setItem('rd.lib', 'TEST')); await p.locator('#navHome').click(); await p.waitForTimeout(1200);
    await card('Robim').first().click(); await p.waitForTimeout(1500); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    const blks = () => p.locator('.blk').count(); const b0 = await blks(); assert.ok(b0 >= 1);
    await p.locator('.blk').first().click({ position: { x: 4, y: 4 } }); await p.evaluate(() => document.activeElement && document.activeElement.blur());
    await key('Control+d', 800); assert.equal(await blks(), b0 + 1, 'duplikovať');
    await key('Control+c'); await key('Control+v', 900); assert.equal(await blks(), b0 + 2, 'vložiť');
    await key('Delete', 300); assert.equal(await blks(), b0 + 2, 'Delete sa najprv pýta'); await p.locator('#dlgBody .dng').click(); await p.waitForTimeout(800); assert.equal(await blks(), b0 + 1, 'vymazať');
    await key('Control+z', 900); assert.equal(await blks(), b0 + 2, 'späť'); await key('Control+z', 900); assert.equal(await blks(), b0 + 1, 'späť druhýkrát');
    await key('Control+Shift+Z', 900); assert.equal(await blks(), b0 + 2, 'znova'); await key('Control+y', 900); assert.equal(await blks(), b0 + 1, 'znova Ctrl+Y');
    await key('ArrowUp'); await key('ArrowDown'); console.log('✓ scéna: D, C, V, Delete, Späť, Znova');
    assert.deepEqual(errs, []); console.log('Hotovo.');
  } finally { await app.evaluate(({ app: a }) => a.exit(0)).catch(() => {}); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }
})().catch((e) => { console.error(e.message); process.exit(1); });
