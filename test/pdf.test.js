// Dlhý scenár s veľa fotkami: náhľad a export PDF s priebehom, zrušenie, veľkosť do 15 MB. Vymyslené údaje.
// NODE_PATH=$(npm root -g) xvfb-run -a node test/pdf.test.js [dni] [scény] [fotky na scénu] [šírka fotky]
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { _electron } = require('playwright'), RD = require('../web/model.js'), { PDFDocument } = require('pdf-lib');
const [D, B, N, PX] = [6, 10, 1, 1400].map((v, i) => Number(process.argv[2 + i] || v)), repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdpdf-')), out = path.join(dir, 'out'), proj = path.join(dir, 'proj');
const file = path.join(proj, '01 LIBRARY', 'TEST', 'Dlhý', 'dlhy.rundown'); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.mkdirSync(out);
const ok = (t) => console.log('✓ ' + t); let app; const errs = [];
(async () => {
  const env = { ...process.env, RDC_DIR: proj, RDC_EXPORT_DIR: out, TMPDIR: path.join(dir, 'tmp') };
  fs.mkdirSync(env.TMPDIR);
  app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env });
  const p = await app.firstWindow(); p.setDefaultTimeout(40000); p.on('pageerror', (e) => errs.push(e.message)); await p.setViewportSize({ width: 1280, height: 860 }); await p.waitForTimeout(1000);
  const ph = await p.evaluate((PX) => [1, 2, 3, 4].map((s) => { const c = document.createElement('canvas'); c.width = PX; c.height = PX * 3 / 4; const x = c.getContext('2d'), im = x.createImageData(c.width, c.height); for (let i = 0; i < im.data.length; i += 4) { const v = (Math.sin(i / 977 + s) * 60 + 128 + Math.random() * 40) | 0; im.data[i] = v; im.data[i + 1] = (v * s) % 255; im.data[i + 2] = 200 - v / 2; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', 0.88); }), PX);
  // fotky postáv sú pri každej scéne: predtým sa v HTML opakovali a scenár s pár MB prekročil limit 512 MB („Invalid string length“)
  const pp = await p.evaluate(() => Array.from({ length: 24 }, (_, s) => { const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d'), im = x.createImageData(700, 700); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = Math.random() * 255; im.data[i + 1] = s * 10; im.data[i + 2] = Math.random() * 255; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', 0.85); }));
  const people = pp.map((photo, i) => ({ id: 'p' + i, name: 'Osoba ' + (i + 1), photo }));
  let n = 0; const lor = 'Moderátor prichádza do penziónu a rozpráva sa s majiteľom o tom, čo sa pokazilo. ';
  const days = Array.from({ length: D }, (_, d) => ({ id: 'd' + d, label: 'DEŇ ' + (d + 1), title: 'TEST', blocks: Array.from({ length: B }, (_, b) => ({ id: `b${d}_${b}`, type: 'scene', title: 'SCÉNA ' + (b + 1), text: lor.repeat(3 + b % 4), people: people.map((q) => q.id), media: Array.from({ length: N }, (_, k) => ({ id: `m${d}_${b}_${k}`, kind: 'photo', thumb: ph[n % 4].slice(0, -4) + Buffer.from('u' + (10000 + n++)).toString('base64').slice(0, 8) })) })) }));
  fs.writeFileSync(file, RD.serialize({ format: RD.FORMAT, version: 1, id: 'dlhy', kind: 'scen', show: 'TEST', title: 'Dlhý', created: '2026-01-01', people, days }));
  console.log(`scenár ${(fs.statSync(file).size / 1048576).toFixed(0)} MB, ${n} fotiek`);
  await p.evaluate(async () => { localStorage.setItem('rd.lib', 'TEST'); for (const [key, value] of [['author', 'Test'], ['welcome', 1], ['welcome2', 1]]) await window.rdHost.prefSet({ key, value }); });
  await p.reload(); await p.waitForTimeout(3000); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
  await p.locator('#navHome').click(); await p.locator('.proj-card.kc-scen').first().click(); await p.waitForSelector('.blk');
  const shot = async (k) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, k + '.png') }); };
  const watch = () => p.evaluate(() => { window.__p = []; clearInterval(window.__t); window.__t = setInterval(() => { const e = document.querySelector('.prog'); if (e) { const t = e.innerText.trim(), w = parseFloat(e.querySelector('.pbar').style.width) || 0; const l = window.__p[window.__p.length - 1]; if (!l || l[0] !== t) window.__p.push([t, w]); } }, 15); });
  const steps = () => p.evaluate(() => window.__p);
  // náhľad
  await watch(); let t = Date.now(); await p.locator('#btnPreview').first().click(); await p.waitForSelector('.pv-wrap .prog'); await p.waitForTimeout(700); await shot('pdf-nahlad'); await p.waitForSelector('.pv-wrap iframe'); let S = await steps();
  assert.ok(S.some((x) => /Vkladám fotky/.test(x[0])), JSON.stringify(S)); assert.ok(S.every((x, i) => !i || x[1] >= S[i - 1][1] - 1), 'priebeh neklesá ' + JSON.stringify(S)); assert.match(await p.locator('.pv-wrap iframe').getAttribute('src'), /^blob:/); ok(`náhľad s priebehom, ${((Date.now() - t) / 1000).toFixed(1)} s, ${await p.locator('.pv-wrap small').textContent()}`);
  await p.locator('#dlgClose').first().click();
  // export
  const exp = async () => { await p.locator('#btnExport').click(); for (let i = 0; i < 4 && !(await p.locator('.expbox').count()); i++) { const pdf = p.locator('#dlg button b', { hasText: /^PDF$/ }); if (await pdf.count()) await pdf.first().click(); else await p.locator('#dlg .exp button').first().click(); await p.waitForTimeout(150); } };
  await watch(); t = Date.now(); await exp(); await p.waitForSelector('.expbox'); await p.waitForTimeout(700); await shot('pdf-export'); await p.waitForFunction(() => !document.querySelector('.expbox')); S = await steps();
  const f = fs.readdirSync(out).filter((x) => x.endsWith('.pdf')); assert.equal(f.length, 1, 'PDF je uložené: ' + await p.locator('#toast').textContent()); const buf = fs.readFileSync(path.join(out, f[0])), pages = (await PDFDocument.load(buf)).getPageCount();
  if (process.env.SHOTS) fs.writeFileSync(path.join(process.env.SHOTS, 'dlhy.pdf'), buf);
  assert.ok(buf.length < 15 * 1048576); assert.ok(buf.length > n * 5000, 'fotky sú v PDF'); assert.ok(pages >= D); ok(`export s priebehom, ${((Date.now() - t) / 1000).toFixed(1)} s, ${(buf.length / 1048576).toFixed(1)} MB, ${pages} strán, kroky: ${S.length}`);
  // Word
  await p.locator('#btnExport').click(); for (let i = 0; i < 3 && !(await p.locator('#dlg button b', { hasText: /^Word/ }).count()); i++) { await p.locator('#dlg .exp button').first().click(); await p.waitForTimeout(150); }
  await p.locator('#dlg button b', { hasText: /^Word/ }).first().click(); await p.waitForSelector('.expbox'); await p.waitForFunction(() => !document.querySelector('.expbox'));
  const w = fs.readdirSync(out).filter((x) => x.endsWith('.docx')); assert.equal(w.length, 1, 'Word: ' + await p.locator('#toast').textContent()); ok(`Word ${(fs.statSync(path.join(out, w[0])).size / 1048576).toFixed(1)} MB`); fs.unlinkSync(path.join(out, w[0]));
  // zrušenie
  fs.unlinkSync(path.join(out, f[0])); await exp(); await p.locator('.expbox button').click(); await p.waitForFunction(() => !document.querySelector('.expbox')); await p.waitForTimeout(300); assert.match(await p.locator('#toast').textContent(), /zrušený/); assert.equal(fs.readdirSync(out).length, 0); ok('zrušenie exportu');
  // preklad: názov súboru sa končí skratkou jazyka (AI = napodobenina, vráti rovnaké pole s „X “)
  await app.evaluate(({ ipcMain }) => { ipcMain.removeHandler('rd:http'); ipcMain.handle('rd:http', async (e, a) => { await new Promise((r) => setTimeout(r, 300)); const B = JSON.parse(a.body || '{}'), all = JSON.stringify(B.messages ? B.messages[B.messages.length - 1].content : B.contents), src = B.messages ? B.messages[B.messages.length - 1].content : (B.contents || [{ parts: [{ text: '[]' }] }])[0].parts.map((x) => x.text).join(''); const m = /\[[\s\S]*\]/.exec(src || all); const t = JSON.stringify(JSON.parse(m ? m[0] : '[]').map((x) => 'X ' + x)); return { status: 200, headers: {}, text: JSON.stringify({ choices: [{ message: { content: t } }], candidates: [{ content: { parts: [{ text: t }] } }] }) }; }); });
  for (const [lang, suf, fmt, ext] of [['English', 'EN', /^PDF$/, 'pdf'], ['Polish', 'PL', /^Word/, 'docx']]) {
    await p.locator('#btnExport').click(); await p.locator('#dlg .exp button').first().click(); await p.locator('#dlg select').last().selectOption(lang); await p.locator('#dlg button b', { hasText: fmt }).first().click(); await p.waitForSelector('.expbox'); if (suf === 'EN') await shot('preklad');
    for (let i = 0; i < 80 && !fs.readdirSync(out).length; i++) await p.waitForTimeout(500);
    const g = fs.readdirSync(out); assert.equal(g.length, 1, 'preklad: ' + await p.locator('#toast').textContent()); assert.match(g[0], new RegExp(`_\\d{8}_\\d{4}_${suf}\\.${ext}$`)); ok('preklad: ' + g[0]); await p.waitForFunction(() => !document.querySelector('.expbox')); fs.unlinkSync(path.join(out, g[0]));
  }
  // Nastavenia › Všeobecné: bez kľúča pre aktualizácie
  await p.locator('#btnSettings').click(); await p.locator('.set-tabs button', { hasText: 'Všeobecné' }).click(); await p.locator('.set-main h3', { hasText: 'Aktualizácie' }).scrollIntoViewIfNeeded(); assert.equal(await p.locator('.set-main input[type=password]').count(), 0); await p.locator('.set-main button', { hasText: 'Skontrolovať aktualizácie' }).waitFor(); await shot('nastavenia'); ok('nastavenia bez kľúča');
  assert.equal(fs.readdirSync(env.TMPDIR).filter((x) => x.startsWith('rdc-pdf-')).length, 0, 'dočasné súbory sú preč'); 
  // „+“ v prehliadači knižníc → prepojená dispozícia; hlavička dispozícií má v tmavom režime farbu karty
  await p.locator('#dlgClose').click(); await p.emulateMedia({ colorScheme: 'dark' }); await p.locator('#navHome').click(); await p.waitForSelector('.pr-add'); await shot('kniznica-plus'); assert.equal(await p.locator('.pr-add').count(), 2); await p.locator('.k-dispo .pr-add').click(); await p.waitForSelector('.dbar'); await p.waitForTimeout(2500); await shot('dispo-hlavicka');
  assert.ok(await p.evaluate(() => getComputedStyle(document.querySelector('.dbar')).backgroundColor === getComputedStyle(document.querySelector('.card.dtop')).backgroundColor), 'čierny pás');
  await p.locator('#navHome').click(); await p.waitForSelector('.proj-card.kc-dispo'); assert.equal(await p.locator('.pr-row.linked .proj-card.kc-dispo').count(), 1); ok('dispozícia cez „+“ je prepojená so scenárom');
  await p.locator('.k-pres .pr-add').click(); await p.waitForFunction(() => /prezentácia/i.test(document.getElementById('toast').textContent)); await p.waitForTimeout(3000); await shot('prezentacia-nova'); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
  await p.locator('#navHome').click(); await p.waitForSelector('.proj-card.kc-pres'); await p.waitForTimeout(500); assert.equal(await p.locator('.pr-row.linked').count(), 1); assert.equal(await p.locator('.pr-row.linked .proj-card').count(), 3); assert.equal(await p.locator('.pr-add').count(), 0); await shot('kniznica-po');
  const F = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) w(q); else if (q.endsWith('.rundown')) F.push(JSON.parse(fs.readFileSync(q, 'utf8'))); } })(path.join(proj, '01 LIBRARY'));
  const pr = F.find((x) => x.kind === 'pres'), sc = F.find((x) => x.id === 'dlhy'); assert.equal(pr.link.id, 'dlhy'); assert.equal(pr.people.length, 24); assert.ok(pr.people[0].photo && pr.pres.slides.length > 3); assert.equal(sc.days.length, D); assert.equal(sc.days[0].blocks.length, B); ok('prezentácia cez „+“ má postavy a snímky, scenár ostal celý');
  assert.deepEqual(errs, []);
  console.log('Hotovo.'); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
})().catch(async (e) => { console.error(String(e.stack || e).slice(0, 1500)); console.error('Chyby v okne:', errs); try { const w = await app.firstWindow(); if (process.env.SHOTS) await w.screenshot({ path: path.join(process.env.SHOTS, 'chyba.png') }); await app.close(); } catch (_) {} fs.rmSync(dir, { recursive: true, force: true }); process.exit(1); });
