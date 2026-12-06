// Read-only view of a shared scenario, day or scene (link from the Mac › Zdieľať). Updates live when the Mac saves.
'use strict';
(function () {
  const t = new URLSearchParams(location.search).get('t') || '';
  const $ = (id) => document.getElementById(id);
  const fr = $('fr');
  // phone: the two columns of the script go one under another
  const MOBILE = '@media (max-width:640px){body{padding:6px!important}.day table,.day tbody,.day tr,.day td{display:block;width:auto!important}.day td.R{border-top:0}.crews td{display:block}}'
    + 'body{margin:0;padding:14px}.day{break-before:auto!important;page-break-before:auto!important;margin-bottom:16px}';
  const DISPO = 'body{margin:0;padding:10px}@media (max-width:640px){body{padding:4px;font-size:11px}}';
  async function load() {
    const r = await fetch('/api/doc?t=' + encodeURIComponent(t), { cache: 'no-store' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Scenár sa nedá načítať.');
    const p = RD.normalize(j.text);
    let label = 'Celý scenár';
    if (j.scope === 'day') label = 'Deň';
    if (j.scope === 'scene') label = 'Scéna';
    if (j.scope === 'dispo') label = 'Dispozície';
    $('sc').textContent = `${p.show || ''}${p.season || p.episode ? ' ' + RD.epCode(p) : ''} · ${label}`;
    const d0 = p.days[0];
    const b0 = j.scope === 'scene' && d0 ? d0.blocks[d0.blocks.length - 1] : null;
    $('tt').textContent = j.scope === 'dispo' ? 'Dispozície' : j.scope === 'day' && d0 ? `${d0.label}${d0.title ? ' – ' + d0.title : ''}` : b0 ? b0.title : p.title;
    document.title = $('tt').textContent + ' – ' + p.title;
    const html = (j.scope === 'dispo' ? RDDisp.html((RDDisp.ensure(p), p)) : RDPrint.html(p, { only: j.scope !== 'all' })).replace('</style>', (j.scope === 'dispo' ? DISPO : MOBILE) + '</style>');
    const y = scrollY;
    fr.srcdoc = html; fr.hidden = false; $('msg').hidden = true;
    fr.onload = () => {
      const fit = () => { try { fr.style.height = fr.contentDocument.documentElement.scrollHeight + 'px'; } catch (_) {} };
      fit(); setTimeout(fit, 300); scrollTo(0, y);
      try { for (const a of fr.contentDocument.querySelectorAll('a[href]')) a.target = '_blank'; } catch (_) {}
    };
  }
  load().catch((e) => { $('msg').textContent = e.message; $('tt').textContent = 'Rundown Companion'; });
  const es = new EventSource('/api/events?t=' + encodeURIComponent(t));
  es.addEventListener('change', () => load().catch(() => {}));
  es.onopen = () => $('live').classList.remove('off');
  es.onerror = () => $('live').classList.add('off');
  addEventListener('resize', () => { try { fr.style.height = fr.contentDocument.documentElement.scrollHeight + 'px'; } catch (_) {} });
})();
