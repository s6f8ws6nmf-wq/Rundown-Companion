// Live UI translation: Slovak is written in the code, English / Czech / German come from i18n-dict.js (Nastavenia › Všeobecné › Jazyk).
// Every text node and title/placeholder is translated as it appears or changes (MutationObserver); switching back restores Slovak.
'use strict';
(function () {
  const { tr } = window.I18N_DICT;
  const LANGS = ['sk', 'en', 'cs', 'de', 'hu', 'pl'];
  let lang = 'sk'; try { const l = localStorage.getItem('rd.lang'); lang = LANGS.includes(l) ? l : 'sk'; } catch (_) {}
  const T = (s) => tr(s, lang);
  const SKIP = '[contenteditable=""], [contenteditable="true"], textarea, .rich, .no-tr, script, style';
  // Názov cloudu: „Nextcloud“ sa nikde neukazuje (píše sa „vlastný cloud“) a po prihlásení sa namiesto
  // „vlastný cloud“ píše názov cloudu. Netýka sa adries, rozpísaného textu (SKIP) ani prvkov .no-cloud.
  let cloud = ''; try { cloud = localStorage.getItem('rd.cloud') || ''; } catch (_) {}
  const CASE = { '': ['vlastný cloud', ''], u: ['vlastného cloudu', 'cloudu '], e: ['vlastnom cloude', 'cloude '], om: ['vlastným cloudom', 'cloudom '] };
  const CLOUD_RE = /(\b[Vv]o? )?(?<![\/.\w-])(?:[Vv]lastn(?:ý cloud|ého cloudu|ému cloudu|om cloude|ým cloudom)|Nextcloud(?:om|u|e)?)(?![\w\/-]|\.\w)/g;
  function rename(s) {
    if (!/cloud/i.test(s)) return s;
    if (cloud && lang !== 'sk') { const own = T('Vlastný cloud'); if (own !== 'Vlastný cloud') s = s.split(own).join(cloud); }
    return s.replace(CLOUD_RE, (m, prep, at, all) => {
      const w = m.slice((prep || '').length);
      const k = /(om cloude|Nextcloude)$/.test(w) ? 'e' : /(ým cloudom|Nextcloudom)$/.test(w) ? 'om' : /(ého cloudu|ému cloudu|Nextcloudu)$/.test(w) ? 'u' : '';
      let out = cloud ? CASE[k][1] + cloud : CASE[k][0];
      if (!cloud && (at === 0 || /[.!?:]\s+$/.test(all.slice(0, at))) && !prep) out = 'V' + out.slice(1);
      if (!prep) return out;
      const v = prep[0] === 'V' ? 'V' : 'v';
      return (cloud ? v : v + 'o') + ' ' + out;
    });
  }
  const out = (s, el) => { const t = lang === 'sk' ? s : T(s); return el && el.closest && el.closest('.no-cloud') ? t : rename(t); };
  let textRec = new WeakMap(), attrRec = new WeakMap(); const seen = new Set();
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  const skip = (el) => !el || (el.closest && el.closest(SKIP));
  function doText(n) {
    if (skip(n.parentElement)) return;
    const cur = n.data;
    let r = textRec.get(n);
    if (r && cur === r.en) return;
    if (r && cur === r.sk) { if (cur !== r.en) n.data = r.en; return; }
    r = { sk: cur, en: out(cur, n.parentElement) }; textRec.set(n, r); seen.add(n);
    if (r.en !== cur) n.data = r.en;
  }
  function doAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    let rec = attrRec.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      if (!rec) { rec = {}; attrRec.set(el, rec); seen.add(el); }
      const r = rec[a];
      if (r && cur === r.en) continue;
      if (r && cur === r.sk) { if (cur !== r.en) el.setAttribute(a, r.en); continue; }
      rec[a] = { sk: cur, en: out(cur, el) };
      if (rec[a].en !== cur) el.setAttribute(a, rec[a].en);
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
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  function setLang(l, quiet) {
    const next = LANGS.includes(l) ? l : 'sk';
    // restore Slovak everywhere first (records belong to the previous language), then translate again
    for (const n of seen) {
      if (n.nodeType === 3) { const r = textRec.get(n); if (r && n.data === r.en) n.data = r.sk; }
      else { const rec = attrRec.get(n); if (rec) for (const a of ATTRS) if (rec[a] && n.getAttribute(a) === rec[a].en) n.setAttribute(a, rec[a].sk); }
    }
    seen.clear(); textRec = new WeakMap(); attrRec = new WeakMap();
    lang = next;
    try { localStorage.setItem('rd.lang', lang); } catch (_) {}
    document.documentElement.lang = lang;
    if (window.rdHost && window.rdHost.langSet && !quiet) { try { window.rdHost.langSet({ lang }); } catch (_) {} }
    if (lang === 'sk' && document.title && window.I18N_TITLE) document.title = window.I18N_TITLE;
    walk(document.body);
  }
  function start() {
    obs.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    setLang(lang, true);
    if (window.rdHost && window.rdHost.langSet) { try { window.rdHost.langSet({ lang }); } catch (_) {} }
  }
  function setCloud(name) {
    const n = String(name || '').trim();
    if (n === cloud) return;
    cloud = n; try { localStorage.setItem('rd.cloud', n); } catch (_) {}
    setLang(lang, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.I18N = { get lang() { return lang; }, setLang, setCloud, t: (s) => (lang === 'sk' ? s : T(s)), LANGS };
})();
