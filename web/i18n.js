// Live UI translation: Slovak is written in the code, English comes from i18n-dict.js (Nastavenia › Všeobecné › Jazyk).
// Every text node and title/placeholder is translated as it appears or changes (MutationObserver); switching back restores Slovak.
'use strict';
(function () {
  const { tr } = window.I18N_DICT;
  let lang = 'sk'; try { lang = localStorage.getItem('rd.lang') === 'en' ? 'en' : 'sk'; } catch (_) {}
  const SKIP = '[contenteditable=""], [contenteditable="true"], textarea, .rich, .no-tr, script, style';
  const textRec = new WeakMap(), attrRec = new WeakMap(), seen = new Set();
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  const skip = (el) => !el || (el.closest && el.closest(SKIP));
  function doText(n) {
    if (skip(n.parentElement)) return;
    const cur = n.data;
    let r = textRec.get(n);
    if (r && (cur === r.en || (cur === r.sk && lang === 'sk'))) { if (lang === 'en' && cur !== r.en) n.data = r.en; return; }
    r = { sk: cur, en: tr(cur) }; textRec.set(n, r); seen.add(n);
    if (lang === 'en' && r.en !== cur) n.data = r.en;
  }
  function doAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    let rec = attrRec.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      if (!rec) { rec = {}; attrRec.set(el, rec); seen.add(el); }
      const r = rec[a];
      if (r && (cur === r.en || (cur === r.sk && lang === 'sk'))) { if (lang === 'en' && cur !== r.en) el.setAttribute(a, r.en); continue; }
      rec[a] = { sk: cur, en: tr(cur) };
      if (lang === 'en' && rec[a].en !== cur) el.setAttribute(a, rec[a].en);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    if (skip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: (n) => { if (n.nodeType === 1) { doAttrs(n); return skip(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP; } return NodeFilter.FILTER_ACCEPT; } });
    let n; while ((n = w.nextNode())) doText(n);
  }
  const obs = new MutationObserver((list) => {
    if (lang !== 'en') return;
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  function setLang(l, quiet) {
    lang = l === 'en' ? 'en' : 'sk';
    try { localStorage.setItem('rd.lang', lang); } catch (_) {}
    document.documentElement.lang = lang;
    if (window.rdHost && window.rdHost.langSet && !quiet) { try { window.rdHost.langSet({ lang }); } catch (_) {} }
    if (lang === 'sk') {
      for (const n of seen) {
        if (n.nodeType === 3) { const r = textRec.get(n); if (r && n.data === r.en) n.data = r.sk; }
        else { const rec = attrRec.get(n); if (rec) for (const a of ATTRS) if (rec[a] && n.getAttribute(a) === rec[a].en) n.setAttribute(a, rec[a].sk); }
      }
      if (document.title && window.I18N_TITLE) document.title = window.I18N_TITLE;
    } else { walk(document.body); }
  }
  function start() {
    obs.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    if (lang === 'en') setLang('en', true);
    if (window.rdHost && window.rdHost.langSet) { try { window.rdHost.langSet({ lang }); } catch (_) {} }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.I18N = { get lang() { return lang; }, setLang, t: (s) => (lang === 'en' ? tr(s) : s) };
})();
