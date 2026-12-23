// Aktualizácia v stavovom riadku: ponuka → Neskôr → ponuka → sťahovanie → Reštartovať / chyba. Sieť, rozbalenie a reštart sú napodobené (cesta pre Mac).
// NODE_PATH=$(npm root -g) xvfb-run -a node test/upd.test.js   (SHOTS=priečinok → snímky)
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { _electron } = require('playwright');
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdupd-'));
(async () => {
  const app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env: { ...process.env, RDC_DIR: path.join(dir, 'p'), RDC_UPD_WAIT: '6' } });
  try {
    const p = await app.firstWindow(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.setViewportSize({ width: 1280, height: 800 });
    await p.waitForTimeout(1200); await p.evaluate(async () => { localStorage.setItem('rd.welcome2', '1'); for (const [key, value] of [['author', 'Test'], ['welcome', 1], ['welcome2', 1]]) await window.rdHost.prefSet({ key, value }); }); await p.reload(); await p.waitForTimeout(1500); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    await app.evaluate(({ app: a, net, powerMonitor }, work) => {
      powerMonitor.getSystemIdleTime = () => global.T.idle || 0;
      const fsx = process.getBuiltinModule('fs'), px = process.getBuiltinModule('path'), cp = process.getBuiltinModule('child_process');
      global.T = { spawned: null, quit: 0, fail: false, hold: null };
      net.fetch = async (url) => {
        if (/releases\/latest/.test(url) && !/download/.test(url)) return new Response(JSON.stringify({ tag_name: 'v9.9.9-abc', assets: [] }), { headers: { 'content-type': 'application/json' } });
        if (/CHANGELOG/.test(url)) return new Response('# Zmeny\n\n## 9.9.9\n- Nová **vec**.\n\n## 0.0.1\n- Staré.\n');
        if (/version\.json/.test(url)) return new Response(JSON.stringify({ version: '9.9.9', notes: 'Skúšobné novinky.' }));
        if (global.T.fail) return new Response('x', { status: 404 });
        const half = new Uint8Array(42e6), rest = new Uint8Array(58e6);
        return new Response(new ReadableStream({ async start(c) { c.enqueue(half); await new Promise((ok) => { global.T.hold = ok; }); c.enqueue(rest); c.close(); } }), { headers: { 'content-length': '100000000' } });
      };
      Object.defineProperty(process, 'platform', { value: 'darwin' });
      const appDir = px.join(work, 'Rundown Companion.app'); const gp = a.getPath.bind(a); a.getPath = (n) => (n === 'exe' ? px.join(appDir, 'Contents', 'MacOS', 'x') : gp(n));
      cp.execFile = (cmd, args, ...r) => { const cb = r[r.length - 1]; if (/ditto$/.test(cmd)) { const n = px.join(args[3], 'Rundown Companion.app', 'Contents'); fsx.mkdirSync(px.join(n, 'MacOS'), { recursive: true }); fsx.mkdirSync(px.join(n, 'Resources', 'app'), { recursive: true }); fsx.writeFileSync(px.join(n, 'Resources', 'app', 'package.json'), '{"version":"9.9.9"}'); } cb(null, '', ''); };
      cp.spawn = (cmd, args) => { global.T.spawned = [cmd, fsx.readFileSync(args[0], 'utf8')]; return { unref() {} }; };
      a.quit = () => { global.T.quit++; };
    }, dir);
    const sb = p.locator('#sbUpd'), btn = (t) => sb.locator('button', { hasText: t }), shot = async (n) => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') });
    const check = () => p.evaluate(() => window.rdHost.checkUpdate()), shown = () => sb.textContent();
    await check(); await btn('Aktualizovať teraz').waitFor(); assert.match(await shown(), /Je dostupná nová verzia 9\.9\.9/); await shot('upd-ponuka');
    assert.match(await shown(), /aktualizuje sa o \d s/); await btn('Čo je nové').click(); const log = await p.locator('#dlgBody').textContent(); assert.match(log, /9\.9\.9.*Nová vec\./); assert.doesNotMatch(log, /Staré/); await shot('upd-zmeny'); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    await btn('Neskôr').click(); await sb.waitFor({ state: 'hidden' });
    await app.evaluate(() => { global.T.fail = true; }); await check(); await btn('Aktualizovať teraz').click(); await btn('Skúsiť znova').waitFor(); assert.match(await shown(), /nepodarila.*404/); await shot('upd-chyba');
    await app.evaluate(() => { global.T.fail = false; }); await btn('Skúsiť znova').click(); await btn('Aktualizovať teraz').waitFor();      // a nikto neklikne → po chvíli sa sťahuje sama
    await p.waitForFunction(() => /42 %/.test(document.getElementById('sbUpd').textContent)); await shot('upd-stahovanie');
    await check(); assert.match(await shown(), /42 %/);      // ručná kontrola počas sťahovania nič nepokazí
    await app.evaluate(() => global.T.hold()); await btn('Reštartovať').waitFor(); assert.equal(await app.evaluate(() => global.T.quit), 0); await shot('upd-restart');
    await shot('upd-pripravena');
    // nikto neklikne: kým pracujete, nereštartuje; po nečinnosti sa reštartuje sama
    await p.waitForTimeout(7000); assert.equal(await app.evaluate(() => global.T.quit), 0, 'pri práci nereštartuje');
    await app.evaluate(() => { global.T.idle = 999; }); await p.waitForTimeout(8000);
    const t = await app.evaluate(() => global.T); assert.equal(t.quit, 1); assert.equal(t.spawned[0], '/bin/sh'); assert.match(t.spawned[1], /Rundown Companion\.app/);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'ud', 'prefs.json'), 'utf8')).updateTo, '9.9.9');
    console.log('✓ ponuka, Neskôr, chyba a nový pokus, sťahovanie, samočinný reštart až pri nečinnosti');
    await p.reload(); await p.waitForTimeout(1500); await p.evaluate(() => { document.getElementById('dlg').hidden = true; });
    assert.match(await shown(), /je pripravená/); console.log('✓ nové / obnovené okno ukáže stav');
    await shot('upd-pripravena');
    await btn('Reštartovať').waitFor(); assert.deepEqual(errs, []); console.log('Hotovo.');
  } finally { await app.evaluate(({ app: a }) => a.exit(0)).catch(() => {}); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }
})().catch((e) => { console.error(e.message); process.exit(1); });
