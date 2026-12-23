// Prehliadač knižníc: samostatná prezentácia / dispozícia má „+“ na scenár aj na druhý dokument. Vymyslené údaje.
// NODE_PATH=$(npm root -g) xvfb-run -a node test/lib.test.js   (SHOTS=priečinok → snímky)
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { _electron } = require('playwright'), RD = require('../web/model.js');
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdlib-')), proj = path.join(dir, 'proj');
const put = (name, o) => { const f = path.join(proj, '01 LIBRARY', 'TEST', name, name + '.rundown'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, RD.serialize(Object.assign({ format: RD.FORMAT, version: 1, show: 'TEST', title: name, created: '2026-01-01', people: [{ id: 'a', name: 'Osoba 1' }], days: [] }, o))); };
put('Penzion', { id: 'pr1', kind: 'pres' });
put('Bistro', { id: 'ds1', kind: 'dispo', days: [{ id: 'd1', label: 'DEŇ 1', title: 'TEST', blocks: [{ id: 'b1', type: 'scene', title: 'SCÉNA 1', time: '10:00' }] }] });
const all = () => { const F = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) w(q); else if (q.endsWith('.rundown') && !q.includes('.verzie')) F.push(Object.assign(JSON.parse(fs.readFileSync(q, 'utf8')), { path: q.slice(proj.length) })); } })(proj); return F; };
(async () => {
  const app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env: { ...process.env, RDC_DIR: proj } });
  try {
    const p = await app.firstWindow(), errs = []; p.setDefaultTimeout(20000); p.on('pageerror', (e) => errs.push(e.message)); await p.setViewportSize({ width: 1280, height: 800 });
    await p.waitForTimeout(1200); await p.evaluate(async () => { localStorage.setItem('rd.lib', 'TEST'); for (const [key, value] of [['author', 'Test'], ['welcome', 1], ['welcome2', 1]]) await window.rdHost.prefSet({ key, value }); }); await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    const lib = async () => { await p.locator('#navHome').click(); await p.waitForSelector('.pr-add'); await p.waitForTimeout(500); };
    const shot = async (n) => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') });
    const titles = () => p.evaluate(() => [...document.querySelectorAll('.pr-add')].map((b) => b.title).sort());
    await lib(); assert.equal((await titles()).length, 4, JSON.stringify(await titles())); await shot('lib-pred');
    // prezentácia → „+“ scenár
    await p.locator('.pr-add[title="Pridať scenár k prezentácii „Penzion“"]').click(); await p.waitForTimeout(2500);
    let F = all(); const s1 = F.find((x) => x.kind === 'scen' && x.title === 'Penzion'); assert.ok(s1, 'scenár vznikol'); assert.equal(F.find((x) => x.id === 'pr1').link.id, s1.id); assert.equal(s1.people.length, 1); console.log('✓ scenár z prezentácie');
    // dispozícia → „+“ prezentácia (založí aj scenár)
    await lib(); await p.locator('.pr-add[title="Pridať scenár a prezentáciu k dispozíciám „Bistro“"]').click(); await p.waitForTimeout(6000);
    F = all(); const s2 = F.find((x) => x.kind === 'scen' && x.title === 'Bistro'); assert.ok(s2, 'scenár vznikol'); assert.equal(s2.days[0].blocks[0].title, 'SCÉNA 1'); assert.equal(F.find((x) => x.id === 'ds1').link.id, s2.id);
    assert.ok(F.some((x) => x.kind === 'pres' && x.link && x.link.id === s2.id), 'prezentácia je prepojená'); console.log('✓ scenár (s dňami) a prezentácia z dispozície');
    await lib(); await shot('lib-po'); assert.equal(await p.locator('.pr-row.linked').count(), 2); assert.equal(await p.locator('.pr-row.solo').count(), 0); assert.equal(F.length, 5, JSON.stringify(F.map((x) => [x.kind, x.title, x.id, x.path, x.link && x.link.id])));
    // WORK / FINAL sú pod názvom ako KONCEPT a LOG; po anglicky je Koncept = Draft
    assert.equal(await p.locator('.pc-acts .pc-work').count(), 0); assert.equal(await p.locator('.pc-meta .pc-work').count(), 5);
    await p.locator('.kc-scen .pc-work').first().click(); await p.waitForSelector('.pc-meta .pc-work.on'); put('Napad', { id: 'kc', kind: 'scen', concept: { m: 1, sections: [{ id: 's', title: 'A', text: 'B' }] } }); put('Hotovy', { id: 'fin', kind: 'scen', final: true });
    await p.locator('button[title="Nový"]').first().waitFor(); await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => { document.getElementById('dlg').hidden = true; }); await lib(); await shot('lib-stitky'); console.log('✓ štítky WORK / FINAL pod názvom');
    assert.deepEqual(errs, []); console.log('Hotovo.');
  } finally { await app.evaluate(({ app: a }) => a.exit(0)).catch(() => {}); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }
})().catch((e) => { console.error(e.message); process.exit(1); });
