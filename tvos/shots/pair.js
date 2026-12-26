// Skúška prihlásenia cez QR: zašifruje prihlásenie kľúčom z odkazu a pošle ho Apple TV v simulátore
const fs = require('fs'), crypto = require('crypto');
const u = new URL(fs.readFileSync(process.argv[2], 'utf8'));
const key = Buffer.from(u.searchParams.get('k'), 'base64url'), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([c.update(JSON.stringify({ server: 'http://127.0.0.1:8899', user: 'test', key: 'pw' })), c.final()]);
const url = `http://${u.searchParams.get('ip')}:${u.searchParams.get('port')}/pair`;
const bad = Buffer.concat([iv, enc, crypto.randomBytes(16)]);
(async () => {
  const send = async (body) => (await fetch(url, { method: 'POST', body, signal: AbortSignal.timeout(10000) })).status;
  console.log('SHOTS zlý kľúč →', await send(bad));
  console.log('SHOTS správny →', await send(Buffer.concat([iv, enc, c.getAuthTag()])));
})().catch((e) => console.log('SHOTS pair chyba', e.message));
