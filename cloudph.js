// iCloud Drive on macOS ≤ 13 (Big Sur…) replaces files it moved to the cloud only („Optimalizovať úložisko Macu“, little free space,
// a file just arriving from another device) with a hidden placeholder „.<name>.icloud“. Such a file is NOT deleted – the syncs must not
// take it for a deletion (they would delete it in Nextcloud / in the other folder). ph(name) → the real name or ''; fetch() asks macOS to download it.
'use strict';
const { execFile } = require('child_process');
const asked = new Map();
const ph = (name) => { const m = /^\.(.+)\.icloud$/i.exec(String(name || '')); return m ? m[1] : ''; };
function fetch(file) {
  if (process.platform !== 'darwin') return;
  const t = Date.now(); if ((asked.get(file) || 0) > t - 10 * 60 * 1000) return; asked.set(file, t);
  try { execFile('brctl', ['download', file], () => {}); } catch (_) {}
}
module.exports = { ph, fetch };
