// Slovak → English / Czech / German translator (data in i18n-data.js, i18n-data-cs.js, i18n-data-de.js – same Slovak keys).
// Used by the web UI (i18n.js) and by the main process (menus, dialogs). tr(text, lang) – lang 'en' (default), 'cs', 'de', 'hu' or 'pl'; other → text unchanged.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const SRC = {
    en: () => (isNode ? require('./i18n-data.js') : root.I18N_DATA),
    cs: () => (isNode ? require('./i18n-data-cs.js') : (root.I18N_DATA_LANGS || {}).cs),
    de: () => (isNode ? require('./i18n-data-de.js') : (root.I18N_DATA_LANGS || {}).de),
    hu: () => (isNode ? require('./i18n-data-hu.js') : (root.I18N_DATA_LANGS || {}).hu),
    pl: () => (isNode ? require('./i18n-data-pl.js') : (root.I18N_DATA_LANGS || {}).pl),
  };
  const LANGS = {};
  function lang(l) {
    if (LANGS[l]) return LANGS[l];
    const data = SRC[l] && SRC[l]();
    if (!data) return null;
    const DICT = data.DICT, RULES = data.RULES.map(([re, rep]) => [new RegExp(re, 's'), rep]);
    const PARTS = Object.keys(DICT).filter((k) => k.length >= 4 && !/^[a-z]/.test(k)).sort((a, b) => b.length - a.length);   // fragments inside longer texts (whole words only)
    return (LANGS[l] = { DICT, RULES, PARTS, memo: new Map() });
  }
  const reCache = new Map();
  const partRe = (k) => { let r = reCache.get(k); if (!r) { r = new RegExp('(?<![\\p{L}\\d])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d])', 'gu'); reCache.set(k, r); } return r; };
  function tr(s, l) {
    if (typeof s !== 'string' || !s) return s;
    const L = lang(l || 'en');
    if (!L) return s;
    const { DICT, RULES, PARTS, memo } = L;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    const core = m[2].replace(/\s+/g, ' ');
    if (!core) return s;
    let en = Object.prototype.hasOwnProperty.call(DICT, core) ? DICT[core] : null;
    if (en == null) for (const [re, rep] of RULES) { if (re.test(core)) { en = core.replace(re, (...a) => rep.replace(/\$(\d+)/g, (m, i) => { const c = a[+i]; if (c == null) return ''; const t = c.trim(); return Object.prototype.hasOwnProperty.call(DICT, t) ? c.replace(t, () => DICT[t]) : c; })); break; } }
    if (en == null && core.length > 4) {
      if (memo.has(core)) en = memo.get(core);
      else { let t = core, hit = false; for (const k of PARTS) { if (t.includes(k)) { t = t.replace(partRe(k), () => DICT[k]); hit = true; } } en = hit ? t : null; if (memo.size > 4000) memo.clear(); memo.set(core, en); }
    }
    return en == null ? s : m[1] + en + m[3];
  }
  const en = lang('en') || { DICT: {}, RULES: [] };
  const api = { DICT: en.DICT, RULES: en.RULES, tr, dictOf: (l) => (lang(l) || { DICT: {} }).DICT, LANGS: ['sk', 'en', 'cs', 'de', 'hu', 'pl'] };
  if (isNode) module.exports = api; else root.I18N_DICT = api;
})(typeof window !== 'undefined' ? window : globalThis);
