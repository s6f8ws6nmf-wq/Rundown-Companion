// Print layout (PDF) – looks like the NA NOŽE scripts: header table, themes box, KDE SME, POSTAVY, days as
// two-column tables (left: scene, right grey column: technique + production notes, red CIEĽ).
'use strict';
(function (root) {
  const RD = root.RD;
  const esc = RD.esc;
  // výpisy po dňoch – používa ich aj PDF dispozícií
  const LCSS = `
  .chips{display:flex;flex-wrap:wrap;gap:2px;margin:2px 0}
  .chip{display:inline-flex;align-items:center;gap:3px;border:1px solid #b9c0cc;border-radius:9px;padding:0 5px;font-size:7pt;font-weight:bold;background:#fff;color:#1f2937;line-height:1.25;white-space:nowrap}
  .chip img{width:13px;height:13px;border-radius:50%;object-fit:cover;margin-left:-4px;display:block}
  .chip.pp{padding-left:5px}
  .tmb{border:1.2px solid;border-radius:5px;overflow:hidden;margin:3px 0;break-inside:avoid}
  .tmb>b{display:block;font-size:6.8pt;letter-spacing:.4px;padding:1px 6px;line-height:1.35} .tmb .chips{margin:2px 4px 3px}
  .lists{margin-top:9px;padding:0 1px}
  .ld{margin-bottom:9px}
  .ldh{background:#E4E8EF;border-left:4px solid #3B4D6B;color:#3B4D6B;font-size:10pt;font-weight:bold;padding:2px 7px;break-after:avoid;display:flex;justify-content:space-between;align-items:baseline}
  .ldh span{font-size:8pt}
  .ln{background:#FFF7D6;border-left:2px solid #E8C200;font-size:7.6pt;line-height:1.25;padding:1px 5px;margin:2px 0;white-space:pre-line;color:#333}
  .lt{display:flex;gap:10px;align-items:baseline;font-size:7.6pt;margin:4px 0 0;break-inside:avoid}
  .lt>b,.lh{color:#3B4D6B;font-size:7.4pt;letter-spacing:.06em;font-weight:bold}
  .lt>b{flex:0 0 54px}
  .lt .chips{margin:0} .lt .chip small{font-weight:normal;color:#6b7280;font-size:6.4pt}
  .lh{margin:5px 0 2px;break-after:avoid}
  .lgrid{column-count:3;column-gap:7px}
  .lc{break-inside:avoid;border:1px solid #cfd3da;border-radius:4px;padding:3px 6px;margin-bottom:5px;font-size:7.7pt;line-height:1.28}
  .lc .nm{display:flex;align-items:center;gap:5px;font-weight:bold;font-size:8.2pt;border-bottom:1px solid #e3e6eb;padding-bottom:2px;margin-bottom:2px}
  .lc .nm img{width:17px;height:17px;border-radius:50%;object-fit:cover;flex:none}
  .lc .nm small{margin-left:auto;font-weight:normal;color:#8a919d;font-size:6.8pt;white-space:nowrap}
  .lu{display:flex;gap:6px} .lu span{min-width:0;overflow-wrap:anywhere} .lu i{font-style:normal;font-weight:bold;color:#3B4D6B;flex:0 0 32px;white-space:nowrap}
  .lu.nt i{display:none}
  .l2{display:flex;gap:8px;align-items:flex-start}.l2>div{flex:1 1 0;min-width:0}
  .l2 td{border:1px solid #cfd3da;padding:1.5px 6px;font-size:7.6pt;line-height:1.25}
  .l2 td.n{width:38%;font-weight:bold;background:#F1F2F4}
  `;
  const CSS = `
.rdm{display:inline-block;width:2px;height:8px;overflow:hidden;color:transparent;text-decoration:none}
  *{box-sizing:border-box}
  body{margin:0;font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:8.4pt;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{color:#1a56c4}
  .r{color:#B01C1C;font-weight:bold}
  .gfx{border-left:3pt solid #0E8A8A;background:#E3F3F3;border-radius:2px;padding:1mm 2mm;margin:1mm 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .gfx:before,.prestrih:before,.clif:before{content:"GFX";display:block;font-size:7.5pt;font-weight:bold;letter-spacing:.06em;color:#0E8A8A}
  .glist table{width:100%;border-collapse:collapse;margin-top:2px} .glist tr{break-inside:avoid} .glist td{border-bottom:1px solid #d5d9e0;padding:3px 6px;vertical-align:top;font-size:8.6pt;text-align:left} .glist .gn{width:26px;color:#0E8A8A;font-weight:bold} .glist.g-prestrih .gn{color:#6B7280} .glist.g-clif .gn{color:#D35400} .glist .gt{font-weight:bold} .glist .gs{width:36%;color:#4b5563}
  .prestrih{border-left:3pt solid #B4B8BF;background:#F3F4F6;border-radius:2px;padding:1mm 2mm;margin:1mm 0;-webkit-print-color-adjust:exact;print-color-adjust:exact} .prestrih:before{content:var(--prestrih,"PRESTRIH");color:#6B7280}
  .clif{background:#F57C00;color:#fff;font-weight:bold;border-radius:3px;padding:1mm 2mm;margin:1mm 0;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact} .clif:before{content:"CLIFFHANGER";display:block;width:max-content;background:#fff;color:#D35400;border-radius:2px;font-size:7pt;padding:0 5px;margin-bottom:.5mm} .clif .r,.clif a{color:#fff}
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
  .pdesc .p,.pminor>div,.sync .it{break-inside:avoid;page-break-inside:avoid}      /* jedna postava (popis, video, potrebujeme počuť) sa nerozdelí medzi stĺpce ani strany */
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
  .dh .l{font-size:11pt;font-weight:bold} .dh td{position:relative} .dh .wxd{position:absolute;right:6px;top:1px;font-size:11pt} .dh.wx .l{padding-right:42mm}
  .dh .d{font-size:8.4pt;color:#C9D3E3;font-weight:bold}
  tr{break-inside:avoid}
  .gfx,.prestrih{break-inside:avoid}      /* scéna sa nedelí medzi strany; rozdelí sa iba tá, ktorá je dlhšia ako celá strana */
  .blk .L{position:relative} .rds{position:absolute;left:0;width:2px;height:2px;overflow:hidden;font-size:1px;line-height:2px;color:transparent;text-decoration:none} .rds-s{top:0} .rds-e{bottom:0}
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
  .tx div[data-mt],.notes div[data-mt],.intro div[data-mt],.pdesc div[data-mt]{min-height:0;height:.45em;overflow:hidden}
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
  .tight .tx div[data-mt]{height:.2em} .tight .bmap{max-height:32mm} .tight .ppl .ph{height:76px} .tight .ppl .ph img{height:70px}
  .pics figcaption{font-size:6.8pt;color:#555;text-align:center;margin-top:1px}
  .bandpics td{padding:4px 6px;border:0 !important}
  .bandpics .pics{margin:0;gap:8px;justify-content:center}
  .bandpics .pics figure{width:calc(33.33% - 8px)}
  .bandpics figcaption{font-size:7.6pt;color:#444;padding-top:2px}
  .sub{margin-top:2px;font-size:7.8pt;color:#5b6270;line-height:1.2}
  .sub>b:first-child{font-size:6.6pt;letter-spacing:.05em;color:#8a919d;margin-right:5px}
  .sub>b:first-child+div{display:inline}
  .ppl-s{margin-top:4px}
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
  .dur{margin-top:3px;font-size:7.8pt;color:#5b6270}
  .colh td{background:#E4E8EF;font-size:7.5pt;font-weight:bold;letter-spacing:.08em;padding:2px 7px}
  `;

  function qrSvg(text) {
    if (!text || typeof qrcode === 'undefined') return '';
    try { const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(text))); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (_) { return ''; }
  }
  // pevné texty exportu; pri exporte do iného jazyka ich preklad dodá appka v p.tl
  const LABELS = ['Trvanie', ...(root.RDWeather ? root.RDWeather.LABELS : []), 'prezentácia', 'DOPLŇUJÚCE INFORMÁCIE', 'POSTAVY', 'VEDĽAJŠIE POSTAVY', 'NEÚČINKUJE', 'NEBUDE ÚČINKOVAŤ', 'POZNÁMKA', 'POTREBUJEME POČUŤ', 'DELENIE ŠTÁBU', 'ZLÚČENIE ŠTÁBU', 'SYNCHRÓNY', 'KLAPKA', 'ZRUŠENÁ', 'REKVIZITY', 'PP', 'CIEĽ',
    'Súbor', 'Dĺžka', 'SCÉNA', 'POKRAČUJE NA ĎALŠEJ STRANE', 'POKRAČOVANIE', 'PRODUKCIA', 'LOG Z VÝROBY', 'NAKRÚTENÉ', 'Z VÝROBY', 'PREDTÁČANIE', 'DOTÁČANIE', 'PREDTOČENÉ', 'DOTOČIŤ', 'vložené', 'na začiatku', 'Spolu', 'vzdušnou čiarou', 'ŠTÁB', 'DEŇ', 'VÝROBA', 'VÝPISY PO DŇOCH', 'KAMERY', 'ZVUK', 'PRESTRIH', 'VÝPIS GRAFIKY', 'VÝPIS PRESTRIHOV', 'VÝPIS CLIFFHANGEROV', 'VÝPISY', '(scéna bez názvu)', '(bez mena)', 'STRANA', 'z',
    'nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  let curTL = {}; const T = (k) => curTL[k] || k;
  // texty zložené v modeli (dátum, ŠTÁB A, vložené: …) – preloží sa iba známe slovo
  const TW = (s, ...ks) => { s = String(s || ''); if (curTL.STRANA) for (const k of ks) s = s.replace(new RegExp('(?<![\\p{L}])' + k.replace(/[()]/g, '\\$&') + '(?![\\p{L}])', 'gu'), () => T(k)); return s; };
  const DN = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
  const crewL = (id) => TW(RD.crewLabel(id), 'ŠTÁB'), dateL = (d) => TW(RD.fmtDate(d), ...DN), bandT = (p, b) => TW(RD.bandText(p, b), 'PREDTOČENÉ', 'DOTOČIŤ', 'vložené', 'na začiatku');
  const imgSrc = (m) => (m && (m.thumb || m.url)) || '';
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  const cellVal = (v) => (/<[a-z]/i.test(v) ? v : RD.mdToHtml(v).replace(/^<div>|<\/div>$/g, '').replace(/<\/div><div>/g, '<br>'));

  // iPhone (DocView): opts.edit → texty dostanú data-e="kam patrí", dajú sa prepísať priamo v zobrazení. Bez opts.edit je výstup rovnaký.
  let ed = false;
  const E = (path, rich) => (ed ? ` data-e="${path}"${rich ? ' data-r="1"' : ''}` : '');
  const Es = (path, html) => (ed ? `<span data-e="${path}">${html}</span>` : html);
  function header(p) {
    const rows = RD.headerRows(p).filter((r) => r.value || r.label);
    const qrUrl = p.qr || ((p.header.find((r) => /PREZENT/i.test(r.label)) || {}).value || '').trim();
    const qr = /^https?:/.test(qrUrl) ? qrSvg(qrUrl) : '';
    let h = '<table class="hdr">';
    h += `<tr><td class="logo">${p.logo ? `<img src="${p.logo}">` : ''}</td><td class="ttl" colspan="2"><div class="show">${esc(p.show)}<span style="font-size:10pt;margin-left:10px;opacity:.85">${esc(RD.epCode(p))}</span></div><div class="name">${Es('p::title', esc(p.title))}</div></td></tr>`;
    if (p.tagline) h += `<tr><td class="tag" colspan="3">${Es('p::tagline', esc(p.tagline))}</td></tr>`;
    const main = rows.filter((r) => !/360/.test(r.label)), wide = rows.filter((r) => /360/.test(r.label));
    main.forEach((r, i) => {
      h += `<tr><td class="lab">${esc(T(r.label))}</td><td class="val"${qr ? '' : ' colspan="2"'}>${cellVal(TW(r.value, ...DN))}</td>`;
      if (qr && i === 0) h += `<td class="qr" rowspan="${main.length}">${qr}${esc(T('prezentácia'))}</td>`;
      h += '</tr>';
    });
    for (const r of wide) h += `<tr><td class="lab">${esc(r.label)}</td><td class="val" colspan="2">${cellVal(r.value)}</td></tr>`;
    h += '</table>';
    if (p.intro) h += `<div class="intro"${E('p::intro', 1)}>${p.intro}</div>`;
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
        for (const q of withDesc) h += `<div class="p ${q.absent ? 'abs' : ''}"><b class="n">${esc(q.name.toUpperCase())}${q.age ? ` (${esc(q.age)})` : ''}${q.role ? ' – ' + esc(q.role) : ''}</b>${(q.videos || []).map((v, i) => ` <a class="vlink" href="${esc(v.url)}">▶ ${esc(v.title || 'VIDEO' + (q.videos.length > 1 ? ' ' + (i + 1) : ''))}</a>`).join('')}<div class="d"${E(`q:${q.id}:desc`, 1)}>${q.desc}</div>${q.story ? `<div class="r">${esc(T('POZNÁMKA'))}: ${esc(q.story)}</div>` : ''}${q.hear && RD.htmlToText(q.hear).trim() ? `<div class="hear"><b>${esc(T('POTREBUJEME POČUŤ'))}:</b>${q.hear}</div>` : ''}${q.absent ? `<div class="r">${esc(T('NEBUDE ÚČINKOVAŤ'))}</div>` : ''}</div>`;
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
    return `<div class="crop" style="aspect-ratio:${c.r.toFixed(4)}${c.r < 0.74 ? `;width:min(100%,${(c.r * 70).toFixed(1)}mm)` : ''}"><img src="${imgSrc(m)}" style="object-position:${pos};transform-origin:${pos};transform:scale(${c.z})"></div>`;
  }

  // the same chips as in the app: ticked cameras / sound, people with a small photo
  function chips(p, x) {
    const t = [];
    if (x.camCount && !(x.cams || []).length) t.push(`<span class="chip">${x.camCount}× CAM</span>`);
    for (const c of (x.cams || []).concat(x.sound || [])) t.push(`<span class="chip">${esc(c)}</span>`);
    const one = (q) => `<span class="chip pp"><img src="${RD.photoOf(q)}">${esc(q.name.toUpperCase())}</span>`;
    const pp = RD.teamGroups(p, x).map((g) => (g.team ? `<div class="tmb" style="border-color:${g.team.color}"><b style="background:${g.team.color};color:${g.fg}">${esc(T(g.team.name || 'TÍM').toUpperCase())}</b><div class="chips">${g.list.map(one).join('')}</div></div>` : `<div class="chips">${g.list.map(one).join('')}</div>`));
    return (t.length ? `<div class="chips">${t.join('')}</div>` : '') + pp.join('');
  }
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
    if (b.type === 'note' && !RD.sceneLike(b)) return `<tr class="note"><td colspan="${N}">${b.title ? ((opts.design || design) === 'standard' ? `<div class="tbox" style="background:${rgb(RD.tint(RD.blockColor('note'), 0.82))}"><b>${esc(b.title)}</b></div>` : `<b>${esc(b.title)}</b><br>`) : ''}${b.text}${pics(b.media.filter((m) => m.kind === 'photo'))}</td></tr>`;
    const crewBg = info && info.inside && b.crew ? RD.CREW_COLORS[b.crew] : '';
    const photos = b.media.filter((m) => m.kind === 'photo'), links = b.media.filter((m) => m.kind === 'link');
    const des = opts.design || design; if (des === 'classic' && (b.type === 'scene' || b.type === 'tmz')) opts.no = (opts.no || 0) + 1;
    let L = `<div class="T">${des === 'classic' && (b.type === 'scene' || b.type === 'tmz') ? `<span class="no">${opts.no}.</span>` : ''}${b.type === 'band' && b.twin && RD.BAND_KINDS[b.color] ? `<span class="tmzb" style="background:${rgb(RD.bandColor(b))}">${esc(T(RD.bandLabel(b).toUpperCase()))}</span>` : ''}${b.type === 'tmz' ? '<span class="tmzb">PLAYOUT</span>' : b.type === 'note' ? `<span class="tmzb noteb">${esc(T('POZNÁMKA'))}</span>` : ''}${b.status === 'cut' ? `<span class="tmzb cutb">${esc(T('ZRUŠENÁ'))}</span>` : ''}${b.time ? `<span class="tm">${Es(`b:${b.id}:time`, esc(b.time))}${b.type === 'band' && !b.twin ? '' : '<span class="da"> – </span>'}</span>` : ''}${b.type === 'band' && !b.twin ? '' : Es(`b:${b.id}:title`, esc(b.title))}${b.crew && info && info.inside ? `<span class="crewt" style="background:#fff">${esc(crewL(b.crew))}</span>` : ''}</div>`;
    if (b.type === 'band' && b.twin) { const tt = bandT(opts.p, b).replace(/^.*?   /, ''); if (tt && tt !== b.title) L += `<div class="sub" style="margin:0 0 3pt">${esc(tt)}</div>`; }
    L += `<div class="tx"${E(`b:${b.id}:text`, 1)}>${b.text || ''}</div>`;
    if (b.note) L += `<div class="sub"><b>${esc(T('POZNÁMKA'))}</b>${ed ? `<div${E(`b:${b.id}:note`, 1)}>${b.note}</div>` : b.note}</div>`;
    if (b.props) L += `<div class="sub"><b>${esc(T('REKVIZITY'))}</b>${ed ? `<div${E(`b:${b.id}:props`, 1)}>${b.props}</div>` : b.props}</div>`;
    if (b.pp) L += `<div class="sub"><b>${esc(T('PP'))}</b>${ed ? `<div${E(`b:${b.id}:pp`, 1)}>${b.pp}</div>` : b.pp}</div>`;
    for (const [fi, f] of (b.fields || []).entries()) if (f.text || f.label) L += `<div class="sub"><b>${esc((f.label || T('POZNÁMKA')).toUpperCase())}</b>${ed ? `<div${E(`f:${b.id}:${fi}`, 1)}>${f.text}</div>` : f.text}</div>`;
    L += pics(photos);
    { const du = dur && RD.durOf(opts.p.days.find((x) => x.blocks.includes(b)), b); if (du) L += `<div class="dur">${esc(T('Trvanie'))}: <b>${esc(du)}</b></div>`; }
    let R = '';
    if (b.location) R += `<div class="loc"${E(`b:${b.id}:location`)}>${esc(b.location)}</div>`;
    R += chips(opts.p, b);
    if (b.type === 'tmz' && b.tmz) { if (b.tmz.source) R += `<div class="lnk">${esc(T('Súbor'))}: ${/^https?:/i.test(b.tmz.source) ? `<a href="${esc(b.tmz.source)}">${esc(b.tmz.source)}</a>` : esc(b.tmz.source)}</div>`; if (b.tmz.dur) R += `<div>${esc(T('Dĺžka'))}: ${esc(b.tmz.dur)}</div>`; }
    if (b.notes) R += `<div class="notes"${E(`b:${b.id}:notes`, 1)}>${b.notes}</div>`;
    if (b.goal) R += `<div class="goal">${esc(T('CIEĽ'))}: ${Es(`b:${b.id}:goal`, esc(b.goal))}</div>`;
    if (b.map && b.map.img) R += `<img class="bmap" src="${b.map.img}">`;
    { const mi = RD.mapInfo(b.map); if (mi) R += `<div class="mlegs">${mi.pts.map((q) => `<div><b>${q.l}</b> ${esc(q.name)}</div>`).join('')}${mi.legs.map((g) => `<div class="ml">${esc(g.txt)}</div>`).join('')}<div class="mt">${esc(TW(mi.total.txt, 'Spolu'))}${mi.approx ? ` (${esc(T('vzdušnou čiarou'))})` : ''}</div>${mi.back.legs.map((g) => `<div class="ml">${esc(g.txt)}</div>`).join('')}<div class="mt">${esc(TW(mi.back.total.txt, 'Spolu'))}</div><div class="mt">${esc(mi.round.txt)}</div></div>`; }
    for (const l of links) R += `<div class="lnk"><a href="${esc(l.url)}">${esc(l.title || l.url)}</a></div>`;
    // 3rd column (export with logs from Timecode Logger): NAKRÚTENÉ, Z VÝROBY, timecodes with labels and notes
    let G = '';
    if (opts.logs) {
      if (b.status === 'shot') G += `<div class="shot">✓ ${esc(T('NAKRÚTENÉ'))}</div>`;
      if (b.prod) G += `<div class="prod"><b>${esc(T('Z VÝROBY'))}</b><div>${b.prod}</div></div>`;
      if (b.log && b.log.length) G += `<table class="lg">${b.log.map((e) => `<tr><td class="tc">${esc(e.tc)}</td><td>${e.label ? `<b>${esc(e.label)}</b> ` : ''}${esc(e.note)}</td></tr>`).join('')}</table>`;
      if (!G) G = '<div class="nolog">—</div>';
    }
    // Štandard: akcentová farba (štáb, playout, pás, poznámka) je iba box pod nadpisom, text ostáva na bielom
    const std = des === 'standard', cT = crewBg || (b.type === 'tmz' ? rgb(RD.tint(RD.blockColor('tmz'), 0.8)) : b.type === 'band' ? (b.twin && RD.BAND_KINDS[b.color] ? rgb(RD.tint(RD.bandColor(b), 0.85)) : '') : b.type === 'note' ? rgb(RD.tint(RD.blockColor('note'), 0.82)) : '');
    if (std && cT) L = L.replace('<div class="T">', `<div class="T tbox" style="background:${cT}">`);
    // neviditeľné značky začiatku a konca scény → main.js podľa nich zistí, či scéna prešla na ďalšiu stranu, a dopíše „pokračuje“
    const mk = (k) => (ed ? '' : `<a class="rds rds-${k}" href="https://rd.scn/?${k}=${encodeURIComponent(b.id)}&amp;t=${encodeURIComponent(RD.htmlToText(b.title || '').replace(/\s+/g, ' ').trim().slice(0, 60))}">&#8203;</a>`);
    return pre + `<tr class="blk${b.type === 'tmz' ? ' tmz' : b.type === 'band' ? ' bandx' : b.type === 'note' ? ' notex' : ''}${b.status === 'cut' ? ' cut' : ''}${opts.logs ? ' w3' : ''}"><td class="L"${std ? '' : crewBg ? ` style="background:${crewBg}"` : b.type === 'band' && RD.BAND_KINDS[b.color] ? ` style="background:${rgb(RD.tint(RD.bandColor(b), 0.9))}"` : ''}>${mk('s')}${L}${mk('e')}</td><td class="R">${R}</td>${opts.logs ? `<td class="G">${G}</td>` : ''}</tr>`;
  }

  // komentáre z pripomienkovania – iba keď sú v exporte zapnuté
  function cmRow(p, at, n) {
    const L = RD.commentsOf(p, at).flatMap(RD.commentLines);
    return L.length ? `<tr><td colspan="${n}" style="border-left:3pt solid #F08C00;background:#FFF6E8;padding:4pt 7pt;font-size:8.5pt">${L.map((l) => `<div style="color:#${l.color};white-space:pre-wrap">${esc(l.t)}</div>`).join('')}</td></tr>` : '';
  }
  function day(d, opts) {
    const N = opts.logs ? 3 : 2;
    const map = RD.crewMap(d), wxs = weatherOf(opts.p, d);
    let h = `<div class="day"><table${opts.logs ? ' class="t3"><colgroup><col style="width:43%"><col style="width:25%"><col style="width:32%"></colgroup' : ''}><tr class="dh${wxs.length ? ' wx' : ''}"><td colspan="${N}">${wxs.length ? `<div class="wxd">${root.RDWeather.badge(wxs, T, 17)}</div>` : ''}<div class="l"><a class="rdm" href="https://rd.day/?l=${encodeURIComponent(d.label + (d.title ? ' ' + d.title : ''))}">&#8203;</a>${esc(d.label)}${d.title ? ' – ' + esc(d.title) : ''}</div>${d.date ? `<div class="d">${esc(dateL(d.date))}</div>` : ''}</td></tr>`;
    if (opts.logs) h += `<tr class="colh"><td>${esc(T('SCÉNA'))}</td><td>${esc(T('PRODUKCIA'))}</td><td>${esc(T('LOG Z VÝROBY'))}</td></tr>`;
    for (const b of d.blocks) h += block(b, map.get(b.id), opts) + (opts.comments ? cmRow(opts.p, b.id, N) : '');
    return h + (opts.comments ? cmRow(opts.p, d.id, N) : '') + '</table></div>';
  }

  // výpisy na konci každého scenára, po dňoch: technika (kamery, zvuk), postavy so scénami pod sebou, PP, rekvizity, poznámky
  function dayLists(p, only) {
    const show = Object.assign({ people: true, tech: true, pp: true, props: true }, only || {});
    const note = (t) => (t ? `<div class="ln">${esc(t)}</div>` : '');
    const scenes = (it) => it.uses.map((u) => `<div class="lu${it.uses.some((x) => x.time) ? '' : ' nt'}"><i>${esc(u.time)}</i><span>${esc(T(u.title))}</span></div>`).join('');
    const tab = (t, a) => (a.length ? `<div><div class="lh">${esc(T(t))}</div><table>${a.map((it) => `<tr><td class="n">${esc(it.name)}</td><td>${scenes(it)}</td></tr>`).join('')}</table></div>` : '');
    const tech = (t, a, x) => (a.length || x ? `<div class="lt"><b>${esc(T(t))}</b><div class="chips">${x || ''}${a.map((c) => `<span class="chip">${esc(c.name)}${c.n > 1 ? ` <small>${c.n}×</small>` : ''}</span>`).join('')}</div></div>` : '');
    let h = '';
    for (const d of RD.dayLists(p)) {
      let g = '';
      if (show.tech) g += tech('KAMERY', d.cams, d.camCount && !d.cams.length ? `<span class="chip">${d.camCount}× CAM</span>` : '') + tech('ZVUK', d.sound) + note(d.techNote);
      if (show.people && d.people.length) g += `<div class="lh">${esc(T('POSTAVY'))}</div><div class="lgrid">${d.people.map((it) => { const q = p.people.find((x) => (x.name || '(bez mena)') === it.name) || {}; return `<div class="lc"${it.team ? ` style="border:1px solid ${it.team.color};border-left:4px solid ${it.team.color};padding-left:5px"` : ''}>${it.team ? `<div style="font-size:6.6pt;font-weight:bold;letter-spacing:.4px">${esc(T(it.team.name || 'TÍM'))}</div>` : ''}<div class="nm">${q.photo ? `<img src="${RD.photoOf(q)}">` : ''}${esc(T(it.name).toUpperCase())}<small>${it.uses.length}×</small></div>${scenes(it)}${note(it.note)}</div>`; }).join('')}</div>`;
      const a = show.pp ? tab('PP', d.pp) : '', b = show.props ? tab('REKVIZITY', d.props) : '';
      if (a || b) g += `<div class="l2">${a}${b}</div>`;
      if (g || d.note) h += `<div class="ld"><div class="ldh"><div>${esc(d.label)}${d.title ? ' – ' + esc(d.title) : ''}</div>${d.date ? `<span>${esc(dateL(d.date))}</span>` : ''}</div>${note(d.note)}${g}</div>`;
    }
    return h;
  }
  // výpisy na konci scenára, každý sa dá v okne Export zapnúť zvlášť (predvolené všetky); platí aj pre náhľad a Word
  const ENDS = ['people', 'tech', 'pp', 'props', 'gfx', 'prestrih', 'clif']; let ends = Object.fromEntries(ENDS.map((k) => [k, true]));
  const setEnds = (o) => { ends = Object.fromEntries(ENDS.map((k) => [k, !o || o[k] !== false])); };
  function lists(p, opts) {
    const E = opts.lite ? null : ends; if (E && !ENDS.slice(0, 4).some((k) => E[k])) return '';
    const h = dayLists(Object.assign({}, p, { days: p.days.filter((d) => (!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id))) }), E);
    return h ? `<div class="lists"><h2 class="bar">${esc(T('VÝPISY PO DŇOCH'))}</h2>${h}</div>` : '';
  }
  // výpis grafiky, prestrihov, cliffhangerov na konci scenára
  function gfxPart(p, opts, cls) {
    opts = opts || {};
    const G = RD.gfxList(Object.assign({}, p, { days: p.days.filter((d) => (!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id))) }), cls);
    if (!G.length) return '';
    return `<div class="lists glist g-${cls || 'gfx'}"><h2 class="bar">${esc(T(RD.INS_LIST[cls || 'gfx']))}</h2>${G.map((d) => `<div class="ld"><div class="ldh"><div>${esc(d.label)}${d.title ? ' – ' + esc(d.title) : ''}</div>${d.date ? `<span>${esc(dateL(d.date))}</span>` : ''}</div><table>${d.items.map((x) => `<tr><td class="gn">${x.n}.</td><td class="gt">${esc(x.text).replace(/\n/g, '<br>')}</td><td class="gs">${x.time ? `<b>${esc(x.time)}</b> ` : ''}${esc(x.title || T('(scéna bez názvu)'))}</td></tr>`).join('')}</table></div>`).join('')}</div>`;
  }
  const listsPart = (p, only) => { const old = curTL; curTL = p.tl || {}; try { return dayLists(p, only); } finally { curTL = old; } };
  // samostatný výpis (Výpisy › PDF) bez scenára
  function listsHtml(p, only) {
    curTL = p.tl || {};
    only = only || {}; const c = RD.themeColor(p), std = !Object.keys(only).length || ['people', 'tech', 'pp', 'props'].some((k) => only[k]), dl = std ? dayLists(p, only) : '';
    const t = `<div class="lists" style="margin:0"><h2 class="bar">${esc([p.show, p.title].filter(Boolean).join(' – '))} · ${esc(T(std ? 'VÝPISY PO DŇOCH' : 'VÝPISY'))}</h2>${dl}</div>${Object.keys(RD.INS_LIST).filter((k) => only[k]).map((k) => gfxPart(p, {}, k)).join('')}`;
    return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><meta name="rd-print" content="${esc(JSON.stringify({ page: [T('STRANA'), T('z')] }))}"><style>@page{size:A4}:root{--prestrih:"${T('PRESTRIH')}"}${CSS}${LCSS}</style></head><body>${t}</body></html>`.replace(/#3B4D6B/gi, c);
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
  // dizajn PDF scenára (Nastavenia › Scenár): modern = farebná tabuľka, standard = čistý biely rozvrh s časom vľavo, classic = klasický filmový scenár
  const DESIGNS = ['classic', 'standard', 'modern'];
  let weather = () => []; const setWeather = (fn) => { weather = fn; };      // (scenár, deň) → predpoveď do nadpisu dňa
  const weatherOf = (p, d) => { try { return weather(p, d) || []; } catch (_) { return []; } };
  let design = 'modern'; const setDesign = (d) => { design = DESIGNS.includes(d) ? d : 'modern'; };
  // úspora papiera (Nastavenia › Export): max = dni idú za sebou a celý dokument sa smie zmenšiť, save = deň na novej strane + zmenšenie dňa, ktorý pretečie o kúsok, none = deň na novej strane a nič sa nezmenšuje
  let dur = false; const setDur = (v) => { dur = !!v; };      // Nastavenia › Scenár: trvanie scény na spodku bloku
  let paper = 'save'; const setPaper = (v) => { paper = ['max', 'save', 'none'].includes(v) ? v : 'save'; };
  const PCSS = { max: '.day,.lists{break-before:auto !important;page-break-before:auto !important}.day{padding-top:7px}', save: '', none: '' };
  const DCSS = { modern: '.dh .wxd{top:4px} .dh .wxd>span>span:last-child{margin-top:-5px !important}',
    standard: `
  body{color:#1b1f27}
  .hdr td,.gal,.gal td,.ppl td,.pdesc,.pminor,.pnote,.intro{border-color:#dfe2e7}
  .hdr .ttl{background:none;color:#111;text-align:left;padding:4px 10px} .hdr .show{color:#3B4D6B;font-size:10pt} .hdr .logo{background:none}
  .hdr td{border-width:0 0 1px} .hdr .lab{background:none;color:#6b7280;font-size:7.6pt;text-align:left} .hdr .val{text-align:left}
  .intro,.pdesc{background:none}
  h2.bar{background:none;color:#3B4D6B;border-bottom:1.5px solid #3B4D6B;padding:1px 0}
  .ppl .nm{background:none;color:#111} .ppl .nm small{color:#6b7280}
  .day td{border-width:0 0 1px;border-color:#d5d9e0}
  .dh td{background:none;color:#111;border-bottom:2px solid #3B4D6B !important;padding:2px 0 3px} .dh .l{font-size:14pt} .dh .d{color:#6b7280}
  .blk .L{padding:4px 8px 5px 54px;position:relative} .blk .R{background:none;border-left:1px solid #e3e6eb;padding:4px 0 5px 8px;width:27%}
  .blk .T .tm{position:absolute;left:0;top:4px;width:48px;font-size:9.2pt} .blk .T .tm .da{display:none}
  .blk .T{text-transform:none;font-size:9.8pt} body.nt .blk .L{padding-left:2px} .hdr .tag{text-align:left;padding-left:7px}
  .chip{border-radius:3px;border-color:#d5d9e0;font-weight:normal} .chip.pp{border:0;padding:0 4px 0 0;font-weight:bold} .chip.pp img{margin-left:0}
  .bar td{background:#EEF0F3;color:#333;letter-spacing:.05em;font-size:8pt}
  .crews td{background:none} .crews .ch{border-radius:3px;margin:0 0 3px;padding:2px 6px}
  .day tr.blk td.L,.day tr.note td,.day tr.slate td{background:none} .day tr.slate td{border-left:0}
  .tbox{border-radius:3px;padding:2px 6px;margin:0 0 3px -6px} .note .tbox{margin-left:0}
  .sync h2{background:none;color:#3B4D6B;border-bottom:1px solid #3B4D6B;padding:2px 0} .sync .it{background:none;border-left:2px solid #d5d9e0}
  .ldh{background:none;border-left:0;border-bottom:1px solid #3B4D6B;padding-left:0} .l2 td.n{background:none} .l2 td{border-width:0 0 1px}`,
    classic: `
  body{font-family:"Courier New",Courier,"Liberation Mono",monospace;font-size:10pt;line-height:1.2;color:#000;padding:0 9mm 0 14mm}
  .hdr,.hdr tbody,.hdr tr,.hdr td,.day table,.day tbody,.day tr,.day td{display:block;width:auto !important;border:0 !important;background:none !important;color:#000 !important;padding:0;text-align:left}
  .hdr .logo,.hdr .qr{display:none} .hdr .ttl{text-align:center;margin:10mm 0 6mm} .hdr .show{color:#000;font-size:12pt;font-weight:normal} .hdr .name{font-size:16pt;text-decoration:underline;text-transform:uppercase;margin-top:2mm} .hdr .tag{text-align:center;font-size:10pt;margin-bottom:4mm}
  .hdr tr{display:flex;gap:8px} .hdr tr:first-child{display:block} .hdr .lab{flex:0 0 40mm;font-size:9pt;text-align:left} .hdr .val{flex:1;font-size:9pt}
  .intro,.pdesc,.pminor,.pnote{background:none;border:0;padding:0;margin-top:4mm;font-size:9.5pt;line-height:1.2} .pdesc{column-count:1} .pdesc .p{margin-bottom:3mm} .pdesc .hear b,.pminor>b{color:#000}
  h2.bar,h2.sec{background:none;color:#000;border:0;font-size:10.5pt;text-align:center;text-decoration:underline;margin:5mm 0 3mm;padding:0}
  .ppl:has(+.pdesc){display:none} .ppl tr{display:block} .ppl td{display:block;border:0;text-align:left} .ppl td:empty,.ppl .ph{display:none} .ppl .nm{background:none;color:#000;font-size:10pt} .ppl .nm small{display:inline;color:#000;font-size:9.5pt} .ppl .nm small:not(:empty):before{content:" – "}
  .r,.blk .goal,a,a.vlink{color:#000}
  .dh{text-align:center;margin-bottom:5mm} .dh td{text-align:center !important} .dh .l{font-size:13pt;text-decoration:underline;text-transform:uppercase} .dh .d{color:#000;font-weight:normal;font-size:9.5pt} .dh.wx .l{padding:0 42mm}
  .day tr.blk{margin-bottom:5mm} .blk .L,.blk .R,.blk .G{font-size:10pt;line-height:1.2;orphans:2;widows:2}
  .blk .T{font-size:10.5pt;margin-bottom:2mm;color:#000;text-decoration:underline;text-underline-offset:2px} .blk .T .tm{color:#000} .blk .T .no{display:inline-block;margin-left:-11mm;width:11mm;text-decoration:none}
  .tmzb,.tmzb.noteb,.tmzb.slateb,.tmzb.cutb{background:none !important;color:#000;padding:0;font-size:10pt} .tmzb:after{content:":"} .crewt{border:0;background:none !important;font-size:9pt} .crewt:before{content:"("} .crewt:after{content:")"}
  .blk .tx{margin:0 0 2mm} .sub{margin:0 0 1.5mm 12mm;color:#000;font-size:9.5pt} .sub>b:first-child{color:#000;font-size:9pt} .sub>b:first-child:after{content:":"}
  .blk .R{margin-left:12mm;color:#000;font-size:9.5pt} .blk .R:empty{display:none} .blk .loc{color:#000;font-weight:bold}
  .chips{display:block;margin:0 0 1mm} .chip,.chip.pp{display:inline;border:0;padding:0;background:none;font-size:9.5pt;font-weight:normal;color:#000;white-space:normal} .chip img{display:none} .chip:not(:last-child):after{content:", "}
  .clif{background:#fff;color:#C75300;border:2px solid #F57C00;margin:0 0 2mm} .clif:before{background:#F57C00;color:#fff} .clif .r,.clif a{color:#C75300}
  .bar td{text-align:center !important;font-size:10pt;margin:2mm 0} .bar td:before,.bar td:after{content:" — "}
  .crews table tr{display:block} .crews table td{margin:0 0 2mm 12mm;font-size:9.5pt} .crews .ch{background:none !important;padding:0;margin:0}
  .band td{text-align:center !important;font-size:10pt;margin:3mm 0;text-transform:uppercase} .band td:before,.band td:after{content:" *** "}
  .day tr.note,.day tr.slate{margin-bottom:4mm} .note td,.slate td{font-size:9.5pt;font-style:italic}
  .sync h2{background:none;color:#000;text-align:center;text-decoration:underline} .sync .g{column-count:1} .sync .it{background:none;margin:0 18mm 4mm;padding:0;font-size:10pt} .sync .it .h{color:#000;text-align:center;font-size:10pt}
  .pics{margin:0 0 2mm} .bandpics td{padding:0}
  .G td.tc,.G .prod b,.colh td{color:#000} .colh{display:none !important} .blk .G{margin:1mm 0 0 12mm;font-size:9pt} .G table.lg tr{display:flex;gap:6px}
  .ldh{background:none;border:0;border-bottom:1px solid #000;color:#000;padding:0} .lgrid{column-count:2} .lc{border:0;padding:0} .lc .nm{font-size:9pt;border-color:#999} .lc .nm img{display:none} .lu,.lu i,.lh,.lt>b,.l2 td{color:#000;font-size:8.4pt} .lu i{flex-basis:38px} .l2 td{border-color:#999} .l2 td.n{background:none} .lt>b{flex-basis:62px} .ln{background:none;border-color:#000;font-size:8.4pt}` };
  const muteCss = (t) => t.replace(/#([0-9a-f]{6})\b/gi, (m, x) => '#' + dull(...[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16))).map((v) => v.toString(16).padStart(2, '0')).join('')).replace(/rgb\((\d+), ?(\d+), ?(\d+)\)/g, (m, a, b, c) => `rgb(${dull(+a, +b, +c).join(',')})`);
  const mute = (t) => t.replace(/<style>[\s\S]*?<\/style>|style="[^"]*"|fill="#[0-9a-f]{6}"/gi, muteCss);
  // BUBLINY v texte (mená s fotkou, tímy s guľôčkou, PP s logom) – rovnaké ako v appke; klasický dizajn a vypnuté bubliny = obyčajný text
  let who = { on: true, ratio: null }; const setWho = (o) => { who = Object.assign(who, o); };      // ratio(id PP) = pomer strán loga; thumb(id postavy) = malá fotka 40 px, aby veľké fotky nespomaľovali PDF
  function whoCss(p, body, ds) {
    if (!who.on || ds === 'classic' || !root.RDNames) return ''; const ids = new Set([...body.matchAll(/<span class="who" data-p="([^"]+)"/g)].map((m) => m[1])); if (!ids.size) return '';
    const N = root.RDNames, sel = (id) => `.who[data-p="${id.replace(/["\\\]<>]/g, '')}"]`, T = ((p.teams && p.teams.list) || []).filter((t) => t.name), out = [`
  .who{background:rgb(232,235,247);border-radius:.7em;padding:0 .45em 0 .2em;font-weight:500;white-space:nowrap;color:inherit;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .who::before{content:'';display:inline-block;width:1.05em;height:1.05em;border-radius:50%;margin-right:.25em;vertical-align:-.18em;background:#d5dae2 50% 20%/cover no-repeat}
  .r .who,.who:has(.r){background:rgb(250,226,226)}
  .who[data-p^="tm:"]{padding-left:.4em}.who[data-p^="tm:"]::before{width:.62em;height:.62em;vertical-align:0;margin-right:.35em}.who[data-p="tm:vsetci"]::before{width:.86em;height:.86em;vertical-align:-.1em}
  .who[data-p^="pp:"]{padding:0 .5em;font-size:.85em;background:rgb(238,240,243)}.r .who[data-p^="pp:"]{background:rgb(250,226,226)}.who[data-p^="pp:"]::before{display:none}
  .who[data-p^="pp:"] b::after{display:inline-block;height:1.1em;vertical-align:-.2em;margin:0 .1em 0 .35em;border-radius:2px;background:#fff center/contain no-repeat}`];
    for (const id of ids) {
      if (id.startsWith('tm:')) { const t = T.find((x) => 'tm:' + x.id === id), c = id === 'tm:vsetci' ? N.swirl(p.teams && p.teams.on ? T.map((x) => x.color) : []) : t ? rgb(t.color) : ''; if (c) out.push(`${sel(id)}::before{background:${c}}`); }
      else if (id.startsWith('pp:')) { const b = (p.brands || []).find((x) => x.logo && N.ppId(x.name) === id); if (b) out.push(`${sel(id)} b::after{content:'';width:${Math.min(4.2, ((who.ratio && who.ratio(id)) || 2) * 1.05 + 0.2).toFixed(2)}em;background-image:url("${b.logo}")}`); }
      else { const q = (p.people || []).find((x) => x.id === id); if (q) out.push(`${sel(id)}::before{background-image:url("${(who.thumb && who.thumb(id)) || RD.photoOf(q)}")}`); }
    }
    return out.join('\n');
  }
  function html(p, opts) {
    opts = Object.assign({}, opts || {}, { p }); curTL = p.tl || {}; ed = !!opts.edit;
    let body = opts.only ? '' : `<div class="front">${header(p)}${people(p)}</div>`;
    for (const d of p.days) if ((!opts.day || opts.day === d.id) && (!opts.days || opts.days.includes(d.id)) && (d.blocks.length || opts.day)) body += day(d, opts);
    if (!opts.only) {      // výpisy začínajú vždy na novej strane, pri každej úspore papiera; značka rd.day = vlastná časť dokumentu (zmenšenie, pätička)
      const L = lists(p, opts) + (opts.lite ? '' : ENDS.slice(4).filter((k) => ends[k]).map((k) => gfxPart(p, opts, k)).join(''));
      if (L) body += L.replace('<div class="lists', '<div class="lnew lists').replace('<h2 class="bar">', `<h2 class="bar"><a class="rdm" href="https://rd.day/?l=${encodeURIComponent(T('VÝPISY'))}">&#8203;</a>`);
    }
    // naozaj prázdny riadok (iba <br>) dostane menšiu výšku; v CSS sa to nedá – :has(>br:only-child) platí aj pre „text<br>“ a riadok s textom by sa odrezal
    if (!ed) body = body.replace(/<div((?:\s(?!class=)[^\s>]+)*)>(\s*(?:<(?:b|i|u|span)>\s*)*<br\s*\/?>\s*(?:<\/(?:b|i|u|span)>\s*)*)<\/div>/gi, '<div data-mt$1>$2</div>');
    const out = `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><title>${esc(RD.fileBase(p))}</title><meta name="rd-print" content="${esc(JSON.stringify({ fit: { max: 2, save: 1, none: 0 }[paper], wide: paper === 'none' ? 1 : 0, lite: opts.lite ? 'LITE' : '', page: [T('STRANA'), T('z')], cont: [T('POKRAČUJE NA ĎALŠEJ STRANE'), T('POKRAČOVANIE')] }))}"><style>:root{--prestrih:"${T('PRESTRIH')}"}@page{size:A4}${CSS}${LCSS}${blockCss()}${DCSS[opts.design || design] || ''}${PCSS[paper]}.lists.lnew{break-before:page !important;page-break-before:always !important;margin-top:0}${opts.comments ? '.hl{background:#FFD699}' : ''}${whoCss(p, body, opts.design || design)}</style></head><body${p.days.some((d) => d.blocks.some((b) => b.time)) ? '' : ' class="nt"'}>${body}</body></html>`;
    const c = RD.themeColor(p);       // chosen header colour replaces the navy (and its light tint)
    const done = c.toUpperCase() === '#3B4D6B' ? out : out.replace(/#3B4D6B/gi, c).replace(/#C9D3E3/gi, RD.tint(c, 0.72));
    return opts.lite ? mute(done) : done;
  }

  root.RDPrint = { setWho, setEnds, ends: () => ends, html, listsHtml, listsPart, setDesign, setPaper, paper: () => paper, setDur, dur: () => dur, setWeather, weatherOf, DESIGNS, CSS, LCSS, LABELS };
})(typeof self !== 'undefined' ? self : this);
