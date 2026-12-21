/* Mustra = základný vzor výroby (všeobecný scenár): pole s odrážkami. Import z textu (PDF/Word/TXT/Excel), export do PDF (HTML), Excelu a Wordu. */
(function (root) {
  'use strict';
  const rid = (p) => p + Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const item = (text, lvl) => ({ id: rid('i'), text: text || '', lvl: lvl || 0 });
  const blank = () => ({ m: 0, title: '', sections: [{ id: rid('k'), title: 'Základná mustra výroby', items: [item()] }] });

  // riadky textu → polia: „## Názov“, riadok VEĽKÝMI písmenami / končiaci „:“ / „DEŇ n“ = nadpis poľa; odrážky -, •, –, *, 1. = položky (odsadenie = úroveň)
  function parse(lines) {
    const secs = []; let cur = null;
    const BUL = /^(\s*)([-–—•●▪◦*·]|\d{1,2}[.)])\s+(.*)$/;
    const isHead = (t) => {
      const s = t.trim(); if (!s || s.length > 70) return false;
      if (/^#{1,3}\s+/.test(s)) return true;
      if (/:$/.test(s) && s.length < 60) return true;
      const letters = s.replace(/[^A-Za-zÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽáäčďéíĺľňóôŕšťúýž]/g, '');
      return letters.length >= 3 && s === s.toUpperCase() && !BUL.test(s);
    };
    for (const raw of lines) {
      const line = String(raw).replace(/\t/g, '  ').replace(/\s+$/, ''); if (!line.trim()) continue;
      const b = BUL.exec(line);
      if (!b && isHead(line)) { cur = { id: rid('k'), title: line.trim().replace(/^#{1,3}\s+/, '').replace(/:$/, ''), items: [] }; secs.push(cur); continue; }
      if (!cur) { cur = { id: rid('k'), title: 'Mustra', items: [] }; secs.push(cur); }
      if (b) cur.items.push(item(b[3].trim(), Math.min(3, Math.floor(b[1].length / 2))));
      else cur.items.push(item(line.trim(), Math.min(3, Math.floor((/^\s*/.exec(line)[0].length) / 2))));
    }
    for (const s of secs) if (!s.items.length) s.items.push(item());
    return secs;
  }
  // bunky Excelu (riadky) → riadky textu: prvá neprázdna bunka = text, odsadenie podľa stĺpca
  const fromRows = (rows) => rows.map((r) => { const i = (r || []).findIndex((c) => String(c || '').trim()); return i < 0 ? '' : '  '.repeat(Math.min(3, i)) + (i > 0 ? '- ' : '') + (r.slice(i).filter((c) => String(c || '').trim()).join(' – ')); }).filter(Boolean);

  const text = (m) => m.sections.map((s) => `## ${s.title || 'Pole'}\n` + s.items.filter((i) => i.text.trim()).map((i) => '  '.repeat(i.lvl) + '- ' + i.text.trim()).join('\n')).join('\n\n');

  function html(m, o) {
    o = o || {};
    const body = m.sections.map((s) => {
      const its = s.items.filter((i) => i.text.trim()); let out = '', depth = -1;
      for (const i of its) { while (depth < i.lvl) { out += '<ul>'; depth++; } while (depth > i.lvl) { out += '</ul>'; depth--; } out += `<li>${esc(i.text)}</li>`; }
      while (depth >= 0) { out += '</ul>'; depth--; }
      return `<h2>${esc(s.title)}</h2>${out}`;
    }).join('');
    return `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:16mm}body{font:12px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#111;margin:0}h1{font-size:22px;margin:0 0 2px}.sub{color:#666;margin:0 0 14px}h2{font-size:14px;margin:16px 0 4px;padding:4px 8px;background:${o.color || '#3B4D6B'};color:#fff;border-radius:3px}ul{margin:2px 0 2px 18px;padding:0}li{margin:2px 0}h2,li{break-inside:avoid}</style></head><body><h1>${esc(o.title || 'Mustra')}</h1><p class="sub">${esc(o.sub || '')}</p>${body}</body></html>`;
  }

  // ---------- Word (.docx; otvorí aj Pages) ----------
  function docx(m, o) {
    o = o || {};
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const run = (t, p) => `<w:r><w:rPr>${p && p.b ? '<w:b/>' : ''}${p && p.color ? `<w:color w:val="${p.color}"/>` : ''}${p && p.sz ? `<w:sz w:val="${p.sz}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
    const para = (inner, ppr) => `<w:p><w:pPr>${ppr || ''}</w:pPr>${inner}</w:p>`;
    let b = para(run(o.title || 'Mustra', { b: true, sz: 40 }), '<w:spacing w:after="80"/>');
    for (const s of m.sections) {
      b += para(run(s.title || 'Pole', { b: true, sz: 26, color: '3B4D6B' }), '<w:keepNext/><w:spacing w:before="280" w:after="80"/>');
      for (const i of s.items.filter((x) => x.text.trim())) b += para(run('•  ' + i.text.trim()), `<w:spacing w:after="40"/><w:ind w:left="${360 + i.lvl * 360}" w:hanging="260"/>`);
    }
    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Helvetica Neue" w:hAnsi="Helvetica Neue" w:cs="Helvetica Neue"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
    return root.RDDocx.zip([{ name: '[Content_Types].xml', data: types }, { name: '_rels/.rels', data: rootRels }, { name: 'word/document.xml', data: docXml }, { name: 'word/styles.xml', data: styles }, { name: 'word/_rels/document.xml.rels', data: docRels }]);
  }

  // ---------- Excel (.xlsx): stĺpec A = pole, B–E = odrážky podľa úrovne ----------
  function xlsx(m, o) {
    o = o || {};
    const col = (n) => 'ABCDEFGH'[n];
    const rows = []; let r = 1;
    rows.push(`<row r="${r}"><c r="A${r}" t="inlineStr" s="1"><is><t>${esc(o.title || 'Mustra')}</t></is></c></row>`); r += 2;
    for (const s of m.sections) {
      rows.push(`<row r="${r}"><c r="A${r}" t="inlineStr" s="2"><is><t>${esc(s.title || 'Pole')}</t></is></c></row>`); r++;
      for (const i of s.items.filter((x) => x.text.trim())) { rows.push(`<row r="${r}"><c r="${col(1 + i.lvl)}${r}" t="inlineStr"><is><t xml:space="preserve">${esc(i.text.trim())}</t></is></c></row>`); r++; }
      r++;
    }
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="5" width="42" customWidth="1"/></cols><sheetData>${rows.join('')}</sheetData></worksheet>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3B4D6B"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" fillId="2" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`;
    const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Mustra" sheetId="1" r:id="rId1"/></sheets></workbook>`;
    const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
    return root.RDDocx.zip([{ name: '[Content_Types].xml', data: types }, { name: '_rels/.rels', data: rootRels }, { name: 'xl/workbook.xml', data: wb }, { name: 'xl/_rels/workbook.xml.rels', data: wbRels }, { name: 'xl/styles.xml', data: styles }, { name: 'xl/worksheets/sheet1.xml', data: sheet }]);
  }

  root.RDMuster = { blank, parse, fromRows, text, html, docx, xlsx, item, rid };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RDMuster;
})(typeof self !== 'undefined' ? self : this);
