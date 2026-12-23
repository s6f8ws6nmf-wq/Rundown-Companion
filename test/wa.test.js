// Okno WhatsAppu: dokument aj service worker sa hlásia ako čistý Chrome; prihlásenie (localStorage) prežije. Stránka = napodobenina, ktorá odmieta to isté čo WhatsApp.
// NODE_PATH=$(npm root -g) xvfb-run -a node test/wa.test.js
'use strict';
const assert = require('assert'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { _electron } = require('playwright');
const repo = path.join(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdwa-')), seen = [];
const CLEAN = /^Mozilla\/5\.0 \([^)]+\) AppleWebKit\/[\d.]+ \(KHTML, like Gecko\) Chrome\/[\d.]+ Safari\/[\d.]+$/; let bad = 0;
const srv = http.createServer((q, r) => {
  const ua = q.headers['user-agent']; seen.push([q.url, ua]); r.setHeader('cache-control', 'no-store');
  if (q.url === '/sw.js') { r.setHeader('content-type', 'text/javascript'); return r.end("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',(e)=>e.waitUntil(clients.claim().then(()=>fetch('/zo-sw?'+encodeURIComponent(navigator.userAgent)))))"); }
  r.setHeader('content-type', 'text/html; charset=utf-8');
  if (q.url === '/' && bad > 0) { bad--; return r.end('<body>WhatsApp funguje v prehliadači Google Chrome 100 a novších verziách.'); }
  r.end(CLEAN.test(ua) ? "<body><canvas></canvas>QR<script>localStorage.n=(+localStorage.n||0)+1;navigator.serviceWorker.register('/sw.js')</script>" : '<body>WhatsApp funguje v prehliadači Google Chrome 100 a novších verziách.');
}).listen(0, '127.0.0.1', async () => {
  const env = { ...process.env, RDC_DIR: path.join(dir, 'p'), RDC_WA_URL: `http://localhost:${srv.address().port}/`, NO_PROXY: 'localhost' };
  let app;
  const open = async () => { app = await _electron.launch({ executablePath: path.join(repo, 'node_modules/.bin/electron'), args: [repo, '--no-sandbox', '--user-data-dir=' + path.join(dir, 'ud')], env }); const p = await app.firstWindow(); await p.waitForTimeout(1500); await p.evaluate(() => window.rdHost.waOpen()); await p.waitForTimeout(3500); const w = app.windows().find((x) => /localhost/.test(x.url())); return { t: await w.locator('body').innerText(), n: await w.evaluate(() => localStorage.n), ua: await w.evaluate(() => navigator.userAgent) }; };
  try {
    let r = await open(); assert.match(r.t, /QR/); assert.match(r.ua, CLEAN); assert.ok(seen.some((x) => x[0].startsWith('/zo-sw')), 'worker beží');
    for (const [u, ua] of seen) { assert.match(ua, CLEAN, u); if (u.startsWith('/zo-sw')) assert.match(decodeURIComponent(u.split('?')[1]), CLEAN); } console.log('✓ dokument aj worker: ' + r.ua); await app.close();
    bad = 1; r = await open(); assert.match(r.t, /QR/); assert.equal(r.n, '2'); console.log('✓ stará stránka „aktualizujte Chrome“ sa sama načíta nanovo, prihlásenie ostalo'); console.log('Hotovo.'); await app.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
  } catch (e) { console.error(e.message, seen); try { await app.close(); } catch (_) {} process.exit(1); }
});
