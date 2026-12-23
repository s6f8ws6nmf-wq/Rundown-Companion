// Okno WhatsAppu: dokument aj service worker sa hlásia ako čistý Chrome; prihlásenie (localStorage) prežije. Stránka = napodobenina, ktorá odmieta to isté čo WhatsApp.
// NODE_PATH=$(npm root -g) xvfb-run -a node test/wa.test.js
'use strict';
const assert = require('assert'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { _electron } = require('playwright');
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdwa-')), seen = [];
const CLEAN = /^Mozilla\/5\.0 \([^)]+\) AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) Chrome\/[\d.]+ Safari\/[\d.]+$/; let bad = 0, drop = 0;
const srv = http.createServer((q, r) => {
  const ua = q.headers['user-agent']; seen.push([q.url, ua]); r.setHeader('cache-control', 'no-store');
  if (q.url === '/sw.js') { r.setHeader('content-type', 'text/javascript'); return r.end("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',(e)=>e.waitUntil(clients.claim().then(()=>fetch('/zo-sw?'+encodeURIComponent(navigator.userAgent)))))"); }
  r.setHeader('content-type', 'text/html; charset=utf-8');
  if (q.url === '/' && drop > 0) { drop--; return q.socket.destroy(); }
  if (q.url === '/' && bad > 0) { bad--; return r.end('<body>WhatsApp funguje v prehliadači Google Chrome 100 a novších verziách.'); }
  r.end(CLEAN.test(ua) ? "<body><canvas></canvas>QR<script>localStorage.n=(+localStorage.n||0)+1;navigator.serviceWorker.register('/sw.js')</script>" : '<body>WhatsApp funguje v prehliadači Google Chrome 100 a novších verziách.');
}).listen(0, '127.0.0.1', async () => {
  const env = { ...process.env, RDC_DIR: path.join(dir, 'p'), RDC_WA_URL: `http://localhost:${srv.address().port}/`, NO_PROXY: 'localhost' };
  let app;
  const open = async (ms) => { app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env }); const p = await app.firstWindow(); await p.waitForTimeout(1500); await p.evaluate(() => window.rdHost.waOpen()); await p.waitForTimeout(ms || 3500); const w = app.windows().find((x) => /localhost/.test(x.url())); return { t: await w.locator('body').innerText(), n: await w.evaluate(() => localStorage.n), ua: await w.evaluate(() => navigator.userAgent) }; };
  try {
    let r = await open(); assert.match(r.t, /QR/); assert.match(r.ua, CLEAN); assert.ok(seen.some((x) => x[0].startsWith('/zo-sw')), 'worker beží');
    for (const [u, ua] of seen) { assert.match(ua, CLEAN, u); if (u.startsWith('/zo-sw')) assert.match(decodeURIComponent(u.split('?')[1]), CLEAN); } console.log('✓ dokument aj worker: ' + r.ua); await app.close();
    bad = 1; r = await open(); assert.match(r.t, /QR/); assert.equal(r.n, '2'); console.log('✓ stará stránka „aktualizujte Chrome“ sa sama načíta nanovo, prihlásenie ostalo'); await app.close();
    drop = 2; r = await open(9000); assert.match(r.t, /QR/); assert.equal(r.n, '3'); console.log('✓ výpadok siete: okno sa načíta samo znova');
    // zoznam, ktorý reaguje iba na pointerdown, a hlavička s pomocným textom pred názvom
    const w = app.windows().find((x) => /localhost/.test(x.url()));
    const o = await w.evaluate(async (code) => {
      document.body.innerHTML = '<div id="pane-side"><div role="listitem"><div title="Iný chat">Iný chat</div></div><div role="listitem"><div title="Štáb TEST">Štáb TEST</div></div></div><div id="main"></div>';
      document.querySelectorAll('[role=listitem]').forEach((x) => x.addEventListener('pointerdown', () => { document.querySelector('#main').innerHTML = '<header><span dir="auto">kliknite sem pre info o skupine</span><span dir="auto">' + x.textContent + '</span></header>'; }));
      (0, eval)(code); const a = window.rdwa.open('Štáb TEST'); return [a, window.rdwa.open('Štáb TEST'), document.querySelector('#main').textContent];
    }, fs.readFileSync(path.join(repo, 'web/wacollect.js'), 'utf8'));
    assert.equal(o[0], false); assert.equal(o[1], true); assert.match(o[2], /Štáb TEST/); console.log('✓ otvorenie skupiny podľa názvu');
    console.log('Hotovo.'); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
  } catch (e) { console.error(e.message, seen); try { await app.close(); } catch (_) {} process.exit(1); }
});
