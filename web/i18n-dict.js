// Slovak → English translator (data in i18n-data.js). Used by the web UI (i18n.js) and by the main process (menus, dialogs).
(function (root) {
  'use strict';
  const data = typeof module !== 'undefined' && module.exports ? require('./i18n-data.js') : root.I18N_DATA;
  const DICT = data.DICT, RULES = data.RULES.map(([re, rep]) => [new RegExp(re, 's'), rep]);
  const PARTS = Object.keys(DICT).filter((k) => k.length >= 4 && !/^[a-z]/.test(k)).sort((a, b) => b.length - a.length);   // fragments inside longer texts (whole words only)
  const reCache = new Map(), memo = new Map();
  const partRe = (k) => { let r = reCache.get(k); if (!r) { r = new RegExp('(?<![\\p{L}\\d])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d])', 'gu'); reCache.set(k, r); } return r; };
  function tr(s) {
    if (typeof s !== 'string' || !s) return s;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    const core = m[2].replace(/\s+/g, ' ');
    if (!core) return s;
    let en = Object.prototype.hasOwnProperty.call(DICT, core) ? DICT[core] : null;
    if (en == null) for (const [re, rep] of RULES) { if (re.test(core)) { en = core.replace(re, rep); break; } }
    if (en == null && core.length > 4) {
      if (memo.has(core)) en = memo.get(core);
      else { let t = core, hit = false; for (const k of PARTS) { if (t.includes(k)) { t = t.replace(partRe(k), () => DICT[k]); hit = true; } } en = hit ? t : null; if (memo.size > 4000) memo.clear(); memo.set(core, en); }
    }
    return en == null ? s : m[1] + en + m[3];
  }
  const api = { DICT, RULES, tr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.I18N_DICT = api;
})(typeof window !== 'undefined' ? window : globalThis);
