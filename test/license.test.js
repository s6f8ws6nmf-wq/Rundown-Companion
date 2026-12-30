'use strict';
const assert = require('assert');
const L = require('../web/license.js');
let s = L.empty();
assert.strictEqual(L.access('pre', 'a', s, false), 'full');       // zatiaľ všetko zadarmo
for (const m of ['scen', 'cast', 'log']) assert.strictEqual(L.access(m, 'a', s, true), 'full');
assert.strictEqual(L.access('pre', 'a', s, true), 'offer');
s = L.startTrial('pre', 'a', s);
assert.strictEqual(L.access('pre', 'a', s, true), 'trial');
assert.strictEqual(L.access('plan', 'a', s, true), 'trial');      // export kalendára = ten istý modul
assert.strictEqual(L.access('pre', 'b', s, true), 'locked');
assert.strictEqual(L.access('prod', 'b', s, true), 'offer');      // každý modul má vlastný skúšobný projekt
s = L.startTrial('pre', 'b', s);
assert.strictEqual(s.trial.plan, 'a');                             // skúšobný projekt sa nedá presunúť
s = L.own([L.PAID.plan.product], s);
assert.strictEqual(L.access('pre', 'b', s, true), 'full');
assert.ok(L.stamp('<html><body><p>x</p></body></html>').includes(L.MARK));
assert.strictEqual(L.header('NA NOŽE'), L.MARK + ' · NA NOŽE');
console.log('license: OK');
