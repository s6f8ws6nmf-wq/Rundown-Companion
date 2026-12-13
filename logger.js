// Rotating log file for diagnostics (Mac ~/Library/Logs/Rundown Companion/app.log, Windows %APPDATA%\Rundown Companion\logs) – as in Timecode Logger.
// Only events, states and errors: never keys, passwords or the text of scenarios.
'use strict';
const fs = require('fs');
const path = require('path');

const SECRET = [/\b(sk|gsk|xai)-[A-Za-z0-9_\-]{8,}/g, /github_pat_[A-Za-z0-9_]{10,}/g, /\bgh[pousr]_[A-Za-z0-9]{10,}/g, /(Bearer|Basic)\s+[A-Za-z0-9._\-+/=]{8,}/gi, /([?&](key|token|apikey|access_token)=)[^&\s]+/gi];
const clean = (s) => SECRET.reduce((t, re) => t.replace(re, (m, a) => (/^[?&]/.test(a || '') ? a + '***' : String(m).slice(0, 4) + '***')), String(s == null ? '' : s));
function createLogger(dir) {
  const file = path.join(dir, 'app.log');
  const MAX = 4 * 1024 * 1024;
  try { fs.mkdirSync(dir, { recursive: true }); } catch (_) {}
  let size = 0; try { size = fs.statSync(file).size; } catch (_) {}
  const recent = new Map();     // the same message repeated within 30 s is written once
  function write(level, area, msg) {
    msg = clean(msg).slice(0, 4000);
    const key = level + area + msg, now = Date.now();
    if (recent.has(key) && now - recent.get(key) < 30000) return;
    recent.set(key, now); if (recent.size > 500) recent.clear();
    const line = `${new Date().toISOString()} ${level.toUpperCase().padEnd(5)} [${area}] ${msg}\n`;
    try {
      if (size + line.length > MAX) { try { fs.renameSync(file, path.join(dir, 'app.1.log')); } catch (_) {} size = 0; }
      fs.appendFileSync(file, line); size += Buffer.byteLength(line);
    } catch (_) {}
  }
  function tail(lines = 3000) {
    let txt = '';
    for (const f of [path.join(dir, 'app.1.log'), file]) { try { txt += fs.readFileSync(f, 'utf8'); } catch (_) {} }
    return txt.split('\n').slice(-lines).join('\n');
  }
  return { file, dir, tail, clean, info: (a, m) => write('info', a, m), warn: (a, m) => write('warn', a, m), error: (a, m) => write('error', a, m), write };
}
module.exports = { createLogger };
