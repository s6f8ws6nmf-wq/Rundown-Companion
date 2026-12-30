// Zberač WhatsAppu na napodobeninách stránky: zoznam konverzácií vo viacerých tvaroch a čakanie na fotky.
// NODE_PATH=$(npm root -g) node test/wacollect.test.js
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const code = fs.readFileSync(path.join(__dirname, '..', 'web', 'wacollect.js'), 'utf8');
const names = Array.from({ length: 60 }, (_, i) => 'Chat ' + (i + 1));
const SHAPES = {
  'listitem + title': (n) => `<div role="listitem" style="height:72px"><span title="${n}" dir="auto">${n}</span></div>`,
  'row bez title': (n) => `<div role="row" style="height:72px"><div role="gridcell"><span dir="auto">${n}</span></div><span dir="auto">posledná správa</span></div>`,
  'iba data-testid': (n) => `<div data-testid="cell-frame-container" style="height:72px"><div data-testid="cell-frame-title">${n}</div><span dir="auto" title="posledná správa">posledná správa</span></div>`,
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [shape, row] of Object.entries(SHAPES)) {
    await p.setContent(`<div id="pane-side" style="height:500px;overflow-y:auto">${names.map(row).join('')}</div>`);
    await p.evaluate(() => { delete window.rdwa; });
    await p.addScriptTag({ content: code });
    let r = JSON.parse(await p.evaluate(() => window.rdwa.chats(true)));
    for (let i = 0; i < 80 && !r.end; i++) { r = JSON.parse(await p.evaluate(() => window.rdwa.chats())); await p.waitForTimeout(10); }
    assert.ok(r.end, shape); assert.deepStrictEqual(r.names, names, shape);
    console.log('✓ zoznam: ' + shape);
    assert.ok(!/Chat \d|posledná/.test(await p.evaluate(() => window.rdwa.shape())), 'diagnostika bez textov');
  }
  const png = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  await p.setContent(`<div id="main"><header><span dir="auto">Štáb</span></header><div style="height:500px;overflow:auto">
    <div data-id="a"><div data-pre-plain-text="[10:00, 1. 12. 2026] A: "><a href="https://x.test"><img src="${png}" style="width:200px;height:50px"></a><span class="selectable-text">odkaz</span></div></div>
    <div data-id="b"><span data-icon="media-play"></span><img src="${png}" style="width:200px;height:50px"></div>
    <div data-id="c"><img src="${png}" style="width:200px;height:50px"></div></div></div>`);
  await p.evaluate(() => { delete window.rdwa; });
  await p.addScriptTag({ content: code });
  const left = [];
  for (let i = 0; i < 12; i++) left.push(await p.evaluate(() => window.rdwa.pending()));
  assert.strictEqual(left[0], 1, 'čaká sa iba na skutočnú fotku, nie na náhľad odkazu a video');
  assert.strictEqual(left[11], 0, 'po niekoľkých pokusoch sa nečaká');
  console.log('✓ čakanie na fotky: ' + left.join(' '));
  assert.ok(!/Štáb|odkaz|x\.test/.test(await p.evaluate(() => window.rdwa.shape())));
  console.log('Hotovo.'); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
