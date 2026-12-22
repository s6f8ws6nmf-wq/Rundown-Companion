// Print layout (PDF) – looks like the NA NOŽE scripts: header table, themes box, KDE SME, POSTAVY, days as
// two-column tables (left: scene, right grey column: technique + production notes, red CIEĽ).
'use strict';
(function (root) {
  const RD = root.RD;
  const esc = RD.esc;
  const CSS = `
.rdm{display:inline-block;width:2px;height:8px;overflow:hidden;color:transparent;text-decoration:none}
  *{box-sizing:border-box}
  body{margin:0;font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:8.4pt;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{color:#1a56c4}
  .r{color:#B01C1C;font-weight:bold}
  table{border-collapse:collapse;width:100%}
  td{vertical-align:top}
  .hdr td{border:1px solid #cfd3da;padding:2.5px 7px}
  .hdr .logo{background:#3B4D6B;width:150px;padding:4px;text-align:center;vertical-align:middle}
  .hdr .logo img{max-width:130px;max-height:62px;display:block;margin:auto}
  .hdr .ttl{background:#3B4D6B;color:#fff;text-align:center;vertical-align:middle}
  .hdr .show{color:#C9D3E3;font-size:12pt;font-weight:bold;letter-spacing:.5px}
  .hdr .name{font-size:18pt;font-weight:bold;line-height:1.1}
  .hdr .tag{text-align:center;font-weight:bold;font-size:9.5pt}
  .hdr .lab{background:#F1F2F4;text-align:right;font-weight:bold;width:150px}
  .hdr .val{text-align:center}
  .hdr .qr{width:112px;text-align:center;vertical-align:middle;font-size:7.5pt;color:#666}
  .hdr .qr svg{width:84px;height:84px;display:block;margin:0 auto 2px}
  .intro{margin-top:7px;background:#F4F5F7;border:1px solid #dfe2e7;padding:5px 8px;font-size:8.4pt;line-height:1.24;orphans:3;widows:3}
  h2.sec{break-after:avoid;font-size:10pt;color:#3B4D6B;margin:8px 0 5px;padding-bottom:2px;border-bottom:2px solid #3B4D6B}
  h2.bar{font-size:10pt;color:#fff;background:#3B4D6B;margin:0 0 4px;padding:2px 6px;break-after:avoid}
  .gal{border:1px solid #cfd3da}
  .gal td{border:1px solid #cfd3da;padding:3px;text-align:center;font-size:7pt;color:#555;width:20%}
  .gal img{width:100%;height:88px;object-fit:cover;display:block;margin-bottom:2px}
  .ppl{table-layout:fixed}
  .ppl td{border:1px solid #9aa3b2;padding:0;text-align:center;}
  .ppl .ph{height:94px;padding:3px;background:#fff;position:relative}
  .play{position:absolute;right:6px;bottom:6px;width:22px;height:22px;border-radius:50%;background:#E53935;display:flex;align-items:center;justify-content:center;text-decoration:none}
  .play svg{display:block}
  a.vlink{color:#E0001B;font-weight:bold;text-decoration:none;white-space:nowrap}
  .ppl .ph img{height:88px;max-width:100%;object-fit:cover}
  .ppl .nm{background:#3B4D6B;color:#fff;padding:2px 1px;font-weight:bold;font-size:7.6pt;line-height:1.15}
  .ppl .nm small{display:block;font-weight:normal;font-size:6.6pt;color:#dfe5ef}
  .ppl .abs img{filter:grayscale(1)}
  .ppl .abs .ph{position:relative}
  .ppl .abs .ph:after{content:"";position:absolute;inset:8px 20px;background:linear-gradient(to top right,transparent 48%,#d22 49%,#d22 51%,transparent 52%),linear-gradient(to top left,transparent 48%,#d22 49%,#d22 51%,transparent 52%)}
  .pdesc{background:#F4F5F7;border:1px solid #dfe2e7;padding:4px 7px;column-count:2;column-gap:14px;font-size:8.2pt;line-height:1.22;orphans:3;widows:3}
  .pdesc .p{margin-bottom:5px}
  .pdesc .p b.n{display:block;break-after:avoid}
  .pdesc .abs b.n,.pdesc .abs .d{text-decoration:line-through}
  .pdesc .hear{margin-top:2px;font-size:8pt}
  .pdesc .hear b{display:block;color:#3B4D6B;font-size:7.5pt;letter-spacing:.04em}
  .pdesc .hear ul{margin:2px 0 0;padding-left:14px}
  .pminor{border:1px solid #dfe2e7;border-top:0;padding:3px 7px;font-size:8.2pt;line-height:1.24}
  .pminor>b{display:block;color:#3B4D6B;font-size:8pt;letter-spacing:.05em;margin-bottom:2px}
  .pminor .abs{text-decoration:line-through}
  .pnote{border:1px solid #dfe2e7;border-top:0;padding:4px 7px;font-size:8.2pt}
  .day{break-before:page;page-break-before:always;padding:0 1px}      /* každý deň začína na novej strane (želanie používateľa) */
  .day:first-child{break-before:auto;page-break-before:auto}
  .ppls{margin-top:8px;padding:0 1px}
  .dh,.colh,.bar,.band{break-after:avoid}
  .day td{border:1px solid #cfd3da}
  .dh td{background:#3B4D6B;color:#fff;padding:3px 6px}
  .dh .l{font-size:11pt;font-weight:bold}
  .dh .d{font-size:8.4pt;color:#C9D3E3;font-weight:bold}
  tr{break-inside:avoid}
  tr.brk{break-inside:auto}      /* dlhá scéna sa smie rozdeliť, inak by pod predošlou ostalo prázdne miesto */
  .blk .L,.blk .R{orphans:3;widows:3}
  .blk .L{padding:2px 6px 3px;font-size:8.4pt;line-height:1.22}
  .blk .R{background:#F1F2F4;width:29%;padding:2px 6px 3px;font-size:8pt;color:#333;line-height:1.2}
  .blk .T{font-size:9.2pt;font-weight:bold;text-transform:uppercase;margin-bottom:1px;color:#111;break-after:avoid}
  .blk .T .tm{color:#3B4D6B}
  .blk .tech{color:#444}
  .blk .loc{color:#444;text-transform:uppercase;margin-bottom:2px}
  .blk .goal{color:#B01C1C;font-weight:bold;margin-top:3px}
  .blk .mlegs{font-size:7.2pt;line-height:1.25;margin-top:2px;color:#333}.blk .mlegs .ml{color:#555}.blk .mlegs .mt{font-weight:700;margin-top:2px}
  .blk .bmap{display:block;max-width:100%;max-height:44mm;margin-top:3px;border-radius:3px;border:1px solid #ccc}
  .blk .notes{margin-top:3px}
  .blk .lnk{margin-top:3px;word-break:break-all}
  .blk .tx div{min-height:1em}
  .tx div:has(>br:only-child),.notes div:has(>br:only-child),.intro div:has(>br:only-child),.pdesc div:has(>br:only-child){min-height:0;height:.45em;overflow:hidden}
  .blk ul{margin:1px 0 1px 15px;padding:0}
  .tmzb{display:inline-block;background:#6B4FA0;color:#fff;font-size:8pt;font-weight:bold;padding:1px 5px;border-radius:2px;margin-right:6px;vertical-align:2px}
  .tmz .L{background:#E9E3F4}
  .crewt{display:inline-block;font-size:7.5pt;font-weight:bold;border:1px solid rgba(0,0,0,.25);padding:0 4px;margin-left:6px;vertical-align:2px;border-radius:2px}
  .bar td{background:#4A4E57;color:#fff;font-weight:bold;padding:2px 6px;font-size:9pt}
  .crews td{background:#fafafa;font-size:8pt;padding:3px 6px}
  .crews .c{display:inline-block;margin-right:16px}
  .crews .sw{display:inline-block;width:10px;height:10px;border:1px solid rgba(0,0,0,.3);vertical-align:-1px;margin-right:4px}
  .band td{color:#fff;font-weight:bold;text-align:center;padding:2.5px;font-size:9.5pt}
  .note td{padding:3px 7px;font-size:8.4pt;line-height:1.24}
  .slate td{padding:2px 7px;font-size:8.4pt}
  .slate .tm{font-weight:bold;font-variant-numeric:tabular-nums;margin-right:4px}
  .slate .sl-x{color:#444;font-size:8pt;margin-right:6px} .slate .sl-n{font-style:italic}
  tr.cut td{color:#888 !important;background:#f1f1f1 !important} tr.cut .T{text-decoration:line-through}
  .tmzb.cutb{background:#6B7280 !important;text-decoration:none}
  .pics{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
  .pics figure{margin:0;width:calc(25% - 4px);break-inside:avoid}
  .pics.n1 figure{width:46%} .pics.n2 figure{width:calc(36% - 3px)} .pics.n3 figure{width:calc(31% - 4px)}
  .pics .crop{width:100%;overflow:hidden}
  .pics .crop img{width:100%;height:100%;object-fit:cover;display:block}
  .pics img.whole{display:block;width:100%;height:auto}
  .pics.n1 img.whole{width:auto;max-width:100%;max-height:52mm}
  .tight .pics figure{width:calc(19% - 4px)} .tight .pics.n1 figure{width:30%} .tight .pics.n2 figure{width:calc(24% - 3px)} .tight .pics.n1 img.whole{max-height:34mm}
  .tight .tx div:has(>br:only-child){height:.2em} .tight .bmap{max-height:32mm} .tight .ppl .ph{height:76px} .tight .ppl .ph img{height:70px}
  .pics figcaption{font-size:6.8pt;color:#555;text-align:center;margin-top:1px}
  .bandpics td{padding:4px 6px;border:0 !important}
  .bandpics .pics{margin:0;gap:8px;justify-content:center}
  .bandpics .pics figure{width:calc(33.33% - 8px)}
  .bandpics figcaption{font-size:7.6pt;color:#444;padding-top:2px}
  .sub{margin-top:2px;font-size:7.8pt;color:#5b6270;line-height:1.2}
  .sub>b:first-child{font-size:6.6pt;letter-spacing:.05em;color:#8a919d;margin-right:5px}
  .sub>b:first-child+div{display:inline}
  .ppl-s{margin-top:4px}
  .chips{display:flex;flex-wrap:wrap;gap:2px;margin:2px 0}
  .chip{display:inline-flex;align-items:center;gap:3px;border:1px solid #b9c0cc;border-radius:9px;padding:0 5px;font-size:7pt;font-weight:bold;background:#fff;color:#1f2937;line-height:1.25;white-space:nowrap}
  .chip img{width:13px;height:13px;border-radius:50%;object-fit:cover;margin-left:-4px;display:block}
  .chip.pp{padding-left:5px}
  .ppl-s b{color:#3B4D6B}
  .crews td{background:#fafafa;font-size:8pt;padding:0 !important}
  .crews table td{border:0;border-right:1px solid #cfd3da;padding:3px 6px;vertical-align:top}
  .crews table td:last-child{border-right:0}
  .crews .ch{font-weight:bold;padding:2px 5px;margin:-1px -2px 2px;color:#111}
  .crews .cn{color:#444;margin-top:1px}
  .sync td{padding:0 !important;border:0 !important}
  .sync h2{font-size:9.5pt;color:#fff;background:#3B4D6B;margin:4px 0 3px;padding:2px 7px;break-after:avoid}
  .sync .g{column-count:2;column-gap:4px}
  .sync .it{background:#EEF0F3;padding:3px 7px;margin-bottom:4px;font-size:8.2pt;line-height:1.22;orphans:3;widows:3}
  .sync .it .h{color:#3B4D6B;font-weight:bold;font-size:9pt;margin-bottom:1px;break-after:avoid}
  .sync ul{margin:2px 0 0 20px;padding:0}
  .log{margin-top:8px;border-top:1px solid #c9ccd3;padding-top:4px}
  .log b{color:#3B4D6B}
  .log div{font-size:8pt}
  .log code{font-family:Menlo,"DejaVu Sans Mono",monospace;font-size:7.5pt}
  .shot{color:#2b7a3d;font-weight:bold;margin-bottom:4px}
  table.t3{table-layout:fixed}
  .t3 td{overflow-wrap:anywhere}
  .blk .G{padding:5px 6px;font-size:8pt;line-height:1.3;background:#FFFDF2}
  .G .prod{margin-bottom:5px}
  .G .prod b,.colh td{color:#3B4D6B}
  .G table.lg{width:100%;border-collapse:collapse}
  .G table.lg td{border:0;border-top:1px solid #ece6c8;padding:2px 2px;vertical-align:top}
  .G table.lg tr:first-child td{border-top:0}
  .G td.tc{font-family:Menlo,"DejaVu Sans Mono",monospace;font-size:7.3pt;white-space:nowrap;color:#3B4D6B;width:1%;padding-right:5px}
  .G .nolog{color:#bbb}
  .lists{margin-top:9px;padding:0 1px}
  .lst{margin-bottom:6px}
  .lst td{border:1px solid #cfd3da;padding:1.5px 6px;font-size:7.6pt;line-height:1.22}
  .lst td.n{width:15%;font-weight:bold;background:#F1F2F4}
  .lst .u{margin-right:12px} .lst .u b{color:#3B4D6B}
  .lst2{display:flex;gap:8px;align-items:flex-start} .lst2>div{flex:1 1 0;min-width:0} .lst2 .lst td.n{width:32%}
  .colh td{background:#E4E8EF;font-size:7.5pt;font-weight:bold;letter-spacing:.08em;padding:2px 7px}
  `;

  function qrSvg(text) {
    if (!text || typeof qrcode === 'undefined') return '';
    try { const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(text))); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (_) { return ''; }
  }
  // pevné texty exportu; pri exporte do iného jazyka ich preklad dodá appka v p.tl
  const LABELS = ['prezentácia', 'DOPLŇUJÚCE INFORMÁCIE', 'POSTAVY', 'VEDĽAJŠIE POSTAVY', 'NEÚČINKUJE', 'NEBUDE ÚČINKOVAŤ', 'POZNÁMKA', 'POTREBUJEME POČUŤ', 'DELENIE ŠTÁBU', 'ZLÚČENIE ŠTÁBU', 'SYNCHRÓNY', 'KLAPKA', 'ZRUŠENÁ', 'REKVIZITY', 'PP', 'CIEĽ',
    'Súbor', 'Dĺžka', 'SCÉNA', 'PRODUKCIA', 'LOG Z VÝROBY', 'NATOČENÉ', 'Z VÝROBY', 'PREDTÁČANIE', 'DOTÁČANIE', 'PREDTOČENÉ', 'DOTOČENÉ', 'vložené', 'na začiatku', 'Spolu', 'vzdušnou čiarou', 'ŠTÁB', 'DEŇ', 'VÝROBA', 'VÝPIS POSTÁV', 'VÝPIS PP', 'VÝPIS REKVIZÍT', '(scéna bez názvu)', '(bez mena)', 'STRANA', 'z',
    'nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  let curTL = {}; const T = (k) => curTL[k] || k;
  // texty zložené v modeli (dátum, ŠTÁB A, vložené: …) – preloží sa iba známe slovo
  const TW = (s, ...ks) => { s = String(s || ''); if (curTL.STRANA) for (const k of ks) s = s.replace(new RegExp('(?<![\\p{L}])' + k.replace(/[()]/g, '\\$&') + '(?![\\p{L}])', 'gu'), () => T(k)); return s; };
  const DN = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  const crewL = (id) => TW(RD.crewLabel(id), 'ŠTÁB'), dateL = (d) => TW(RD.fmtDate(d), ...DN), bandT = (p, b) => TW(RD.bandText(p, b), 'PREDTOČENÉ', 'DOTOČENÉ', 'vložené', 'na začiatku');
  const imgSrc = (m) => (m && (m.thumb || m.url)) || '';
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  const cellVal = (v) => (/<[a-z]/i.test(v) ? v : RD.mdToHtml(v).replace(/^<div>|<\/div>$/g, '').replace(/<\/div><div>/g, '<br>'));

  function header(p) {
    const rows = RD.headerRows(p).filter((r) => r.value || r.label);
    const qrUrl = p.qr || ((p.header.find((r) => /PREZENT/i.test(r.label)) || {}).value || '').trim();
    const qr = /^https?:/.test(qrUrl) ? qrSvg(qrUrl) : '';
    let h = '<table class="hdr">';
    h += `<tr><td class="logo">${p.logo ? `<img src="${p.logo}">` : ''}</td><td class="ttl" colspan="2"><div class="show">${esc(p.show)}<span style="font-size:10pt;margin-left:10px;opacity:.85">${esc(RD.epCode(p))}</span></div><div class="name">${esc(p.title)}</div></td></tr>`;
    if (p.tagline) h += `<tr><td class="tag" colspan="3">${esc(p.tagline)}</td></tr>`;
    const main = rows.filter((r) => !/360/.test(r.label)), wide = rows.filter((r) => /360/.test(r.label));
    main.forEach((r, i) => {
      h += `<tr><td class="lab">${esc(T(r.label))}</td><td class="val"${qr ? '' : ' colspan="2"'}>${cellVal(TW(r.value, ...DN))}</td>`;
      if (qr && i === 0) h += `<td class="qr" rowspan="${main.length}">${qr}${esc(T('prezentácia'))}</td>`;
      h += '</tr>';
    });
    for (const r of wide) h += `<tr><td class="lab">${esc(r.label)}</td><td class="val" colspan="2">${cellVal(r.value)}</td></tr>`;
    h += '</table>';
    if (p.intro) h += `<div class="intro">${p.intro}</div>`;
    const ph = (p.place && p.place.photos) || [];
    if (ph.length || (p.place && p.place.text)) {
      h += `<h2 class="sec">${esc(T((p.place && p.place.title) || 'DOPLŇUJÚCE INFORMÁCIE'))}</h2>`;
      if (ph.length) {
        h += '<table class="gal"><tr>';
        ph.forEach((m, i) => { if (i && i % 5 === 0) h += '</tr><tr>'; h += `<td><img src="${imgSrc(m)}">${esc(m.title || '')}</td>`; });
        h += '</tr></table>';
      }
      if (p.place.text) h += `<div style="margin-top:8px;font-size:9.5pt">${p.place.text}</div>`;
    }
    return h;
  }

  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8.9 7.4Q8.9 6 10.08 6.75L17.12 11.25Q18.3 12 17.12 12.75L10.08 17.25Q8.9 18 8.9 16.6Z" fill="#fff"/></svg>';
  function people(p) {
    const minor = p.people.filter((q) => q.minor && q.name);
    p = Object.assign({}, p, { people: p.people.filter((q) => !q.minor && !q.hideOv) });
    if (!p.people.length && !p.peopleNote && !minor.length) return '';
    let h = '<div class="ppls"><h2 class="bar">' + esc(T('POSTAVY')) + '</h2>';
    if (p.people.length) {
      h += '<table class="ppl"><tr>';
      const cnt = p.people.length, per = Math.max(6, Math.ceil(cnt / Math.ceil(cnt / 8))), n = Math.ceil(cnt / per) * per;
      for (let i = 0; i < n; i++) {
        if (i && i % per === 0) h += '</tr><tr>';
        const q = p.people[i];
        if (!q) { h += '<td></td>'; continue; }
        h += `<td class="${q.absent ? 'abs' : ''}"><div class="ph"><img src="${RD.photoOf(q)}">${(q.videos || []).length ? `<a class="play" href="${esc(q.videos[0].url)}">${PLAY}</a>` : ''}</div><div class="nm">${esc(q.name.toUpperCase())}${q.age ? ` (${esc(q.age)})` : ''}<small>${q.absent ? esc(T('NEÚČINKUJE')) : esc(q.role)}</small></div></td>`;
      }
      h += '</tr></table>';
      const withDesc = p.people.filter((q) => q.desc || q.story || q.absent || q.hear);
      if (withDesc.length) {
        h += '<div class="pdesc">';
        for (const q of withDesc) h += `<div class="p ${q.absent ? 'abs' : ''}"><b class="n">${esc(q.name.toUpperCase())}${q.age ? ` (${esc(q.age)})` : ''}${q.role ? ' – ' + esc(q.role) : ''}</b>${(q.videos || []).map((v, i) => ` <a class="vlink" href="${esc(v.url)}">▶ ${esc(v.title || 'VIDEO' + (q.videos.length > 1 ? ' ' + (i + 1) : ''))}</a>`).join('')}<div class="d">${q.desc}</div>${q.story ? `<div class="r">${esc(T('POZNÁMKA'))}: ${esc(q.story)}</div>` : ''}${q.hear && RD.htmlToText(q.hear).trim() ? `<div class="hear"><b>${esc(T('POTREBUJEME POČUŤ'))}:</b>${q.hear}</div>` : ''}${q.absent ? `<div class="r">${esc(T('NEBUDE ÚČINKOVAŤ'))}</div>` : ''}</div>`;
        h += '</div>';
      }
    }
    if (minor.length) h += `<div class="pminor"><b>${esc(T('VEDĽAJŠIE POSTAVY'))}</b>${minor.map((q) => `<div class="${q.absent ? 'abs' : ''}"><b>${esc(q.name.toUpperCase())}</b>${RD.htmlToText(q.desc || '').trim() ? ' – ' + esc(RD.htmlToText(q.desc).replace(/\s+/g, ' ').trim()) : ''}</div>`).join('')}</div>`;
    if (p.peopleNote) h += `<div class="pnote">${p.peopleNote}</div>`;
    return h + '</div>';
  }

  // all photos of a scene cut to the same shape as in the app (no big + long + small mix)
  function pics(list) {
    if (!list.length) return '';
    return `<div class="pics n${Math.min(list.length, 4)}">${list.map((m) => `<figure>${cropImg(m, list.length)}${m.title ? `<figcaption>${esc(m.title)}</figcaption>` : ''}</figure>`).join('')}</div>`;
  }
  // the photo cut as chosen in the app (Orezať): whole, or a frame with a ratio, position and zoom
  function cropImg(m, count) {
    const c = RD.cropOf(m, count);
    if (!c.r) return `<img class="whole" src="${imgSrc(m)}">`;
    const pos = `${(c.x * 100).toFixed(1)}% ${(c.y * 100).toFixed(1)}%`;
    return `<div class="crop" style="aspect-ratio:${c.r.toFixed(4)}"><img src="${imgSrc(m)}" style="object-position:${pos};transform-origin:${pos};transform:scale(${c.z})"></div>`;
  }

  // the same chips as in the app: ticked cameras / sound, people with a small photo
  function chips(p, x) {
    const t = [];
    if (x.camCount && !(x.cams || []).length) t.push(`<span class="chip">${x.camCount}× CAM</span>`);
    for (const c of (x.cams || []).concat(x.sound || [])) t.push(`<span class="chip">${esc(c)}</span>`);
    const pp = [];
    for (const id of x.people || []) { const q = p.people.find((z) => z.id === id); if (q) pp.push(`<span class="chip pp"><img src="${RD.photoOf(q)}">${esc(q.name.toUpperCase())}</span>`); }
    return (t.length ? `<div class="chips">${t.join('')}</div>` : '') + (pp.length ? `<div class="chips">${pp.join('')}</div>` : '');
  }
  // scéna vyššia asi ako štvrtina strany → riadok sa smie rozdeliť medzi strany
  const long = (b, photos, opts) => photos.length > 4 || (opts.logs && (b.log || []).length > 14) || Math.max(['text', 'note', 'props', 'pp'].reduce((a, k) => a + RD.htmlToText(b[k] || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 105)), 0), photos.length ? 10 : 0),
    RD.htmlToText(b.notes || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 44)), 0) + (b.map && b.map.img ? 10 : 0)) > 16;
  function block(b, info, opts) {
    const N = opts.logs ? 3 : 2;
    if (b.type === 'split') {
      let h = `<tr class="bar"><td colspan="${N}">${esc(T('DELENIE ŠTÁBU'))}${b.title && b.title !== 'DELENIE ŠTÁBU' ? ' – ' + esc(b.title) : ''}</td></tr>`;
      const cr = b.crews.filter((c) => c.who || c.name || c.cams.length || c.sound.length || c.people.length || c.notes);
      if (cr.length) {
        h += `<tr class="crews"><td colspan="${N}"><table><tr>${cr.map((c) => {
          const tech = RD.techSummary({ cams: c.cams, sound: c.sound });
          const ppl = c.people.map((id) => (opts.p.people.find((q) => q.id === id) || {}).name).filter(Boolean);
          return `<td style="width:${Math.floor(100 / cr.length)}%"><div class="ch" style="background:${RD.CREW_COLORS[c.id] || '#ddd'}">${esc(crewL(c.id))}${c.name ? ' – ' + esc(c.name.toUpperCase()) : ''}</div>`
            + chips(opts.p, c)
            + (c.who ? `<div class="cn">${esc(c.who)}</div>` : '') + (c.notes ? `<div class="cn">${c.notes}</div>` : '') + '</td>';
        }).join('')}</tr></table></td></tr>`;
      }
      if (b.text) h += `<tr class="note"><td colspan="${N}">${b.text}</td></tr>`;
      return h;
    }
    if (b.type === 'merge') return `<tr class="bar"><td colspan="${N}">${esc(T('ZLÚČENIE ŠTÁBU'))}</td></tr>`;
    let pre = '';
    if (b.type === 'band') {
      const ph = b.media.filter((m) => m.kind === 'photo');
      const twMain = !!(b.twin && RD.sceneLike(b) && RD.BAND_KINDS[b.color]);
      if (!twMain) pre = `<tr class="band"><td colspan="${N}" style="background:${rgb(RD.bandColor(b))}">${esc(bandT(opts.p, b))}</td></tr>`;
      if (!RD.sceneLike(b)) return pre + (ph.length ? `<tr class="bandpics"><td colspan="${N}">${pics(ph)}</td></tr>` : '');
    }
    if (b.type === 'sync') {
      return `<tr class="sync"><td colspan="${N}"><h2>${esc(T(b.title || 'SYNCHRÓNY'))}</h2><div class="g">${RD.syncItems(opts.p, b).map((it) => `<div class="it"><div class="h">${esc((it.name || '').toUpperCase())}${it.sub ? ' - ' + esc(it.sub) : ''}</div>${it.text || ''}</div>`).join('')}</div></td></tr>`;
    }
    if (b.type === 'slate') {
      // KLAPKA (from Timecode Logger): one yellow line – TC, title, cameras, note; with logs the 3rd column too
      const tech = RD.techSummary(b), tx = RD.htmlToText(b.text || '').trim();
      const line = `<span class="tmzb slateb">${esc(T('KLAPKA'))}</span>${b.tc ? `<span class="tm">${esc(b.tc)}</span> ` : ''}${b.title && b.title !== 'KLAPKA' ? esc(b.title) + ' ' : ''}${tech ? `<span class="sl-x">${esc(tech)}</span> ` : ''}${tx ? `<span class="sl-n">${esc(tx)}</span>` : ''}`;
      return `<tr class="slate"><td colspan="${N}">${line}</td></tr>`;
    }
    if (b.type === 'note' && !RD.sceneLike(b)) return `<tr class="note"><td colspan="${N}">${b.title ? `<b>${esc(b.title)}</b><br>` : ''}${b.text}${pics(b.media.filter((m) => m.kind === 'photo'))}</td></tr>`;
    const crewBg = info && info.inside && b.crew ? RD.CREW_COLORS[b.crew] : '';
    const photos = b.media.filter((m) => m.kind === 'photo'), links = b.media.filter((m) => m.kind === 'link');
    let L = `<div class="T">${b.type === 'band' && b.twin && RD.BAND_KINDS[b.color] ? `<span class="tmzb" style="background:${rgb(RD.bandColor(b))}">${esc(T(RD.bandLabel(b).toUpperCase()))}</span>` : ''}${b.type === 'tmz' ? '<span class="tmzb">PLAYOUT</span>' : b.type === 'note' ? `<span class="tmzb noteb">${esc(T('POZNÁMKA'))}</span>` : ''}${b.status === 'cut' ? `<span class="tmzb cutb">${esc(T('ZRUŠENÁ'))}</span>` : ''}${b.time ? `<span class="tm">${esc(b.time)}${b.type === 'band' && !b.twin ? '' : ' – '}</span>` : ''}${b.type === 'band' && !b.twin ? '' : esc(b.title)}${b.crew && info && info.inside ? `<span class="crewt" style="background:#fff">${esc(crewL(b.crew))}</span>` : ''}</div>`;
    if (b.type === 'band' && b.twin) { const tt = bandT(opts.p, b).replace(/^.*?   /, ''); if (tt && tt !== b.title) L += `<div class="sub" style="margin:0 0 3pt">${esc(tt)}</div>`; }
    L += `<div class="tx">${b.text || ''}</div>`;
    if (b.note) L += `<div class="sub"><b>${esc(T('POZNÁMKA'))}</b>${b.note}</div>`;
    if (b.props) L += `<div class="sub"><b>${esc(T('REKVIZITY'))}</b>${b.props}</div>`;
    if (b.pp) L += `<div class="sub"><b>${esc(T('PP'))}</b>${b.pp}</div>`;
    for (const f of b.fields || []) if (f.text || f.label) L += `<div class="sub"><b>${esc((f.label || T('POZNÁMKA')).toUpperCase())}</b>${f.text}</div>`;
    L += pics(photos);
    let R = '';
    if (b.location) R += `<div class="loc">${esc(b.location)}</div>`;
    R += chips(opts.p, b);
    if (b.type === 'tmz' && b.tmz) { if (b.tmz.source) R += `<div class="lnk">${esc(T('Súbor'))}: ${/^https?:/i.test(b.tmz.source) ? `<a href="${esc(b.tmz.source)}">${esc(b.tmz.source)}</a>` : esc(b.tmz.source)}</div>`; if (b.tmz.dur) R += `<div>${esc(T('Dĺžka'))}: ${esc(b.tmz.dur)}</div>`; }
    if (b.notes) R += `<div class="notes">${b.notes}</div>`;
    if (b.goal) R += `<div class="goal">${esc(T('CIEĽ'))}: ${esc(b.goal)}</div>`;
    if (b.map && b.map.img) R += `<img class="bmap" src="${b.map.img}">`;
    { const mi = RD.mapInfo(b.map); if (mi) R += `<div class="mlegs">${mi.pts.map((q) => `<div><b>${q.l}</b> ${esc(q.name)}</div>`).join('')}${mi.legs.map((g) => `<div class="ml">${esc(g.txt)}</div>`).join('')}<div class="mt">${esc(TW(mi.total.txt, 'Spolu'))}${mi.approx ? ` (${esc(T('vzdušnou čiarou'))})` : ''}</div></div>`; }
    for (const l of links) R += `<div class="lnk"><a href="${esc(l.url)}">${esc(l.title || l.url)}</a></div>`;
    // 3rd column (export with logs from Timecode Logger): NATOČENÉ, Z VÝROBY, timecodes with labels and notes
    let G = '';
    if (opts.logs) {
      if (b.status === 'shot') G += `<div class="shot">✓ ${esc(T('NATOČENÉ'))}</div>`;
      if (b.prod) G += `<div class="prod"><b>${esc(T('Z VÝROBY'))}</b><div>${b.prod}</div></div>`;
      if (b.log && b.log.length) G += `<table class="lg">${b.log.map((e) => `<tr><td class="tc">${esc(e.tc)}</td><td>${e.label ? `<b>${esc(e.label)}</b> ` : ''}${esc(e.note)}</td></tr>`).join('')}</table>`;
      if (!G) G = '<div class="nolog">—</div>';
    }
    return pre + `<tr class="blk${b.type === 'tmz' ? ' tmz' : b.type === 'band' ? ' bandx' : b.type === 'note' ? ' notex' : ''}${b.status === 'cut' ? ' cut' : ''}${opts.logs ? ' w3' : ''}${long(b, photos, opts) ? ' brk' : ''}"><td class="L"${crewBg ? ` style="background:${crewBg}"` : b.type === 'band' && RD.BAND_KINDS[b.color] ? ` style="background:${rgb(RD.tint(RD.bandColor(b), 0.9))}"` : ''}>${L}</td><td class="R">${R}</td>${opts.logs ? `<td class="G">${G}</td>` : ''}</tr>`;
  }

  function day(d, opts) {
    const N = opts.logs ? 3 : 2;
    const map = RD.crewMap(d);
    let h = `<div class="day"><table${opts.logs ? ' class="t3"><colgroup><col style="width:43%"><col style="width:25%"><col style="width:32%"></colgroup' : ''}><tr class="dh"><td colspan="${N}"><div class="l"><a class="rdm" href="https://rd.day/?l=${encodeURIComponent(d.label + (d.title ? ' ' + d.title : ''))}">&#8203;</a>${esc(d.label)}${d.title ? ' – ' + esc(d.title) : ''}</div>${d.date ? `<div class="d">${esc(dateL(d.date))}</div>` : ''}</td></tr>`;
    if (opts.logs) h += `<tr class="colh"><td>${esc(T('SCÉNA'))}</td><td>${esc(T('PRODUKCIA'))}</td><td>${esc(T('LOG Z VÝROBY'))}</td></tr>`;
    for (const b of d.blocks) h += block(b, map.get(b.id), opts);
    return h + '</table></div>';
  }

  // výpisy na konci každého scenára: postavy (scény po dňoch), PP a rekvizity
  function lists(p, opts) {
    const r = RD.sceneLists(Object.assign({}, p, { days: p.days.filter((d) => (!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id))) }));
    const uses = (it) => { const ds = []; for (const u of it.uses) { let d = ds.find((x) => x.id === u.dayId); if (!d) ds.push(d = { id: u.dayId, l: u.day, a: [] }); d.a.push(`${u.time ? u.time + ' ' : ''}${T(u.title)}`); } return ds.map((d) => `<span class="u"><b>${esc(d.l)}:</b> ${esc(d.a.join(' · '))}</span>`).join(''); };
    const tab = (t, a, up) => (a.length ? `<div class="lst"><h2 class="bar">${esc(T(t))}</h2><table>${a.map((it) => `<tr><td class="n">${esc(up ? T(it.name).toUpperCase() : it.name)}</td><td>${uses(it)}</td></tr>`).join('')}</table></div>` : '');
    const a = tab('VÝPIS POSTÁV', r.people, true), b = tab('VÝPIS PP', r.pp), c = tab('VÝPIS REKVIZÍT', r.props);
    return a || b || c ? `<div class="lists">${a}${b && c ? `<div class="lst2"><div>${b}</div><div>${c}</div></div>` : b + c}</div>` : '';
  }

  // colours of PLAYOUT / PÁS / POZNÁMKA from Nastavenia (RD.blockColor); written in rgb() so the theme colour swap (#3B4D6B) does not touch them
  const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')})`;
  function blockCss() {
    const t = RD.blockColor('tmz'), b = RD.blockColor('band'), n = RD.blockColor('note'), k = RD.blockColor('slate');
    return `.tmz .L{background:${rgb(RD.tint(t, 0.85))}}.tmzb{background:${rgb(t)}}.tmzb.bandb{background:${rgb(b)}}.tmzb.noteb{background:${rgb(n)}}`
      + `tr.bandx td.L{background:${rgb(RD.tint(b, 0.9))}}tr.notex td.L{background:${rgb(RD.tint(n, 0.88))}}tr.note td{background:${rgb(RD.tint(n, 0.9))}}`
      + `.tmzb.slateb{background:${rgb(k)};color:#1a1a1a}tr.slate td{background:${rgb(RD.tint(k, 0.82))};border-left:3pt solid ${rgb(k)}}`;
  }
  // Scenár lite: všetky akcentové farby tlmené (menej sýte, svetlejšie); fotky a texty sa nemenia
  function dull(r, g, b) {
    const y = 0.3 * r + 0.59 * g + 0.11 * b, k = Math.max(r, g, b) - Math.min(r, g, b);
    return [r, g, b].map((v) => { v = y + (v - y) * 0.42; return Math.round(k > 14 && y < 170 ? v + (255 - v) * 0.2 : v); });
  }
  const muteCss = (t) => t.replace(/#([0-9a-f]{6})\b/gi, (m, x) => '#' + dull(...[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16))).map((v) => v.toString(16).padStart(2, '0')).join('')).replace(/rgb\((\d+), ?(\d+), ?(\d+)\)/g, (m, a, b, c) => `rgb(${dull(+a, +b, +c).join(',')})`);
  const mute = (t) => t.replace(/<style>[\s\S]*?<\/style>|style="[^"]*"|fill="#[0-9a-f]{6}"/gi, muteCss);
  function html(p, opts) {
    opts = Object.assign({}, opts || {}, { p }); curTL = p.tl || {};
    let body = opts.only ? '' : `<div class="front">${header(p)}${people(p)}</div>`;
    for (const d of p.days) if ((!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id)) && (d.blocks.length || opts.day)) body += day(d, opts);
    if (!opts.only) body += lists(p, opts);
    const out = `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><title>${esc(RD.fileBase(p))}</title><meta name="rd-print" content="${esc(JSON.stringify({ fit: 1, lite: opts.lite ? 'LITE' : '', page: [T('STRANA'), T('z')] }))}"><style>@page{size:A4}${CSS}${blockCss()}</style></head><body>${body}</body></html>`;
    const c = RD.themeColor(p);       // chosen header colour replaces the navy (and its light tint)
    const done = c.toUpperCase() === '#3B4D6B' ? out : out.replace(/#3B4D6B/gi, c).replace(/#C9D3E3/gi, RD.tint(c, 0.72));
    return opts.lite ? mute(done) : done;
  }

  root.RDPrint = { html, CSS, LABELS };
})(typeof self !== 'undefined' ? self : this);
