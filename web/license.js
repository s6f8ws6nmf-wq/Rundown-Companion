// Moduly a licencie. Scenár a Casting sú zadarmo, Harmonogram (Kalendár) a Dispozície sa dokupujú.
// Kým je ENFORCE = false, je všetko voľné. Platený režim sa dá vyskúšať: localStorage „rd.lic.test“ = „1“.
// Skúšobná verzia: každý platený modul sa dá naplno vyskúšať v JEDNOM projekte, exporty majú vodoznak.
(function (root, factory) {
  const m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m; else root.RDLic = m;
})(typeof self !== 'undefined' ? self : this, function () {
  const ENFORCE = false;
  const MARK = 'SKÚŠOBNÁ VERZIA';
  const PAID = {
    plan: { name: 'Harmonogram', product: 'sk.creativision.rundown.harmonogram', about: 'Kalendár výrob, obmedzenia, sviatky, tímy a exporty.' },
    dispo: { name: 'Dispozície', product: 'sk.creativision.rundown.dispozicie', about: 'Zraz, presuny, program dňa, štáb, ubytovanie a exporty.' },
  };
  // modul appky (horná lišta / typ exportu) → platený modul; ostatné sú zadarmo
  const OF = { pre: 'plan', plan: 'plan', prod: 'dispo', dispo: 'dispo' };
  const empty = () => ({ owned: [], trial: {} });
  const clean = (s) => ({ owned: ((s && s.owned) || []).filter((k) => PAID[k]), trial: Object.assign({}, s && s.trial) });
  // 'full' – voľné alebo kúpené; 'trial' – skúšobný projekt; 'offer' – skúšobnú verziu možno začať; 'locked'
  function access(mod, projectId, state, enforce) {
    const p = OF[mod];
    if (!p || !enforce) return 'full';
    const s = clean(state);
    if (s.owned.includes(p)) return 'full';
    if (!s.trial[p]) return 'offer';
    return s.trial[p] === projectId ? 'trial' : 'locked';
  }
  function startTrial(mod, projectId, state) {
    const p = OF[mod], s = clean(state);
    if (p && projectId && !s.trial[p]) s.trial[p] = projectId;
    return s;
  }
  function own(products, state) {
    const s = clean(state);
    for (const [k, v] of Object.entries(PAID)) if (products.includes(v.product) && !s.owned.includes(k)) s.owned.push(k);
    return s;
  }
  // vodoznak do HTML pre tlač: position:fixed sa v Chromiu zopakuje na každej strane
  function stamp(html) {
    const d = `<div style="position:fixed;left:0;top:42%;width:100%;text-align:center;transform:rotate(-30deg);font:bold 54px Helvetica,Arial,sans-serif;letter-spacing:4px;color:rgba(200,0,0,.16);z-index:2147483647;pointer-events:none">${MARK}</div>`;
    const i = html.lastIndexOf('</body>');
    return i < 0 ? html + d : html.slice(0, i) + d + html.slice(i);
  }
  const header = (watermark) => (watermark ? MARK + ' · ' + watermark : MARK);
  return { ENFORCE, MARK, PAID, OF, empty, access, startTrial, own, stamp, header };
});
