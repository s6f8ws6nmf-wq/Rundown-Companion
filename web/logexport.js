/* Logy z výroby (TC Logger) → text a markery pre strihové programy.
   Rovnaké formáty ako v TC Loggeri: Avid Media Composer (.txt), Adobe Premiere Pro (.xml), DaVinci Resolve (.edl), poznámky (.txt).
   Vstup: scenár (RD) – zápisy z `b.log[{tc,label,note,by,day}]` a bloky `slate` (KLAPKA). Snímková frekvencia = doc.logger.fps (inak 25). */
(function (root) {
  const RATES = {
    '23.976': { label: '23,976 fps', nom: 24, real: 24000 / 1001 }, '24': { label: '24 fps', nom: 24, real: 24 }, '25': { label: 'PAL 25 fps', nom: 25, real: 25 },
    '29.97': { label: '29,97 fps NDF', nom: 30, real: 30000 / 1001 }, '29.97df': { label: '29,97 fps DF', nom: 30, real: 30000 / 1001, drop: true }, '30': { label: '30 fps', nom: 30, real: 30 },
    '48': { label: '48 fps', nom: 48, real: 48 }, '50': { label: '50 fps', nom: 50, real: 50 },
    '59.94': { label: '59,94 fps NDF', nom: 60, real: 60000 / 1001 }, '59.94df': { label: '59,94 fps DF', nom: 60, real: 60000 / 1001, drop: true }, '60': { label: '60 fps', nom: 60, real: 60 }
  };
  const DEFAULT_LABELS = ['PTZ', 'CAM A', 'CAM B', 'CAM C', 'CAM D', 'IBA ZVUK'];
  const AVID_COLORS = ['red', 'green', 'blue', 'cyan', 'magenta', 'yellow', 'white', 'black'];
  const RESOLVE_COLORS = { red: 'Red', green: 'Green', blue: 'Blue', cyan: 'Cyan', magenta: 'Fuchsia', yellow: 'Yellow', white: 'Cream', black: 'Cocoa' };
  const pad = (n) => String(n).padStart(2, '0');
  const xmlEsc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const oneLine = (s) => String(s || '').replace(/[\t\r\n]+/g, ' ').trim();
  const isSlate = (e) => /^(KLAPKA|SLATE)$/i.test(String((e && e.label) || '').trim());

  function engine(id) {
    const R = RATES[id] || RATES['25'], FPS = R.nom, DROP = R.drop ? (FPS === 60 ? 4 : 2) : 0, DAY = FPS * 86400 - DROP * (1440 - 144);
    const toTc = (f) => {
      f = ((f % DAY) + DAY) % DAY;
      if (DROP) { const per10 = FPS * 600 - 9 * DROP, perMin = FPS * 60 - DROP, d = Math.floor(f / per10), m = f % per10; f += 9 * DROP * d + (m > DROP ? DROP * Math.floor((m - DROP) / perMin) : 0); }
      const ff = f % FPS, s = Math.floor(f / FPS);
      return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}${DROP ? ';' : ':'}${pad(ff)}`;
    };
    const parts = (h, m, s, f) => { if (DROP && s === 0 && f < DROP && m % 10 !== 0) f = DROP; const mins = h * 60 + m; return ((h * 60 + m) * 60 + s) * FPS + f - DROP * (mins - Math.floor(mins / 10)); };
    const parse = (str) => { const p = String(str == null ? '' : str).trim().split(/[:;.,\s]/).filter(Boolean).map(Number); if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return null; return parts(Math.min(23, p[0]), Math.min(59, p[1]), Math.min(59, p[2]), Math.min(FPS - 1, p[3])); };
    return { R, FPS, DROP, toTc, parse };
  }

  // všetky zápisy z logu: zoradené podľa timecodu; `filter` = all | slates | logs
  function entries(doc, filter, eng) {
    const out = [];
    for (const d of doc.days || []) for (const b of d.blocks || []) {
      if (b.type === 'slate') { const t = [b.title, b.cams, b.text].filter(Boolean).join(' – '); if (b.tc) out.push({ tc: b.tc, label: 'KLAPKA', note: t, day: d.label || '', scene: '' }); }
      for (const e of b.log || []) out.push({ tc: e.tc, label: e.label || '', note: e.note || '', by: e.by || '', day: e.day || d.label || '', scene: b.title || '' });
    }
    const list = filter === 'slates' ? out.filter(isSlate) : filter === 'logs' ? out.filter((e) => !isSlate(e)) : out;
    return list.map((e) => ({ ...e, note: isSlate(e) ? String(e.note || '').toUpperCase() : e.note, f: eng.parse(e.tc) ?? 0 })).sort((a, b) => a.f - b.f);
  }
  function build(kind, doc, opts) {
    opts = opts || {};
    const rateId = String((doc.logger && doc.logger.fps) || opts.fps || '25'), eng = engine(rateId), filter = opts.filter || 'all';
    const list = entries(doc, filter, eng), base = opts.base || doc.title || 'Log';
    const seen = DEFAULT_LABELS.slice(); for (const e of list) if (e.label && !seen.some((l) => l.toLowerCase() === e.label.toLowerCase())) seen.push(e.label);
    const color = (label) => { const i = seen.findIndex((l) => l.toLowerCase() === String(label || '').toLowerCase()); return i >= 0 ? AVID_COLORS[i % AVID_COLORS.length] : 'red'; };
    if (!list.length) return { text: '', count: 0, ext: kind === 'premiere' ? 'xml' : kind === 'resolve' ? 'edl' : 'txt' };
    if (kind === 'avid') return { count: list.length, ext: 'txt', text: list.map((e) => ['RundownCompanion', e.tc, 'V1', color(e.label), [oneLine(e.label), oneLine(e.note)].filter(Boolean).join(' - ') || oneLine(e.tc), '1'].join('\t')).join('\n') + '\n' };
    if (kind === 'resolve') {
      const lines = [`TITLE: ${oneLine(base)}`, eng.DROP ? 'FCM: DROP FRAME' : 'FCM: NON-DROP FRAME', ''];
      list.forEach((e, i) => { const n = String(i + 1).padStart(3, '0'), tin = eng.toTc(e.f), tout = eng.toTc(e.f + 1), name = ([oneLine(e.label), oneLine(e.note)].filter(Boolean).join(' - ') || e.tc).replace(/\|/g, '/');
        lines.push(`${n}  001      V     C        ${tin} ${tout} ${tin} ${tout}  `, ` |C:ResolveColor${RESOLVE_COLORS[color(e.label)]} |M:${name} |D:1`, ''); });
      return { count: list.length, ext: 'edl', text: lines.join('\n') };
    }
    if (kind === 'premiere') {
      const FPS = eng.FPS, hourF = 3600 * FPS, start = Math.floor(list[0].f / hourF) * hourF, dur = list[list.length - 1].f - start + 60 * FPS;
      const rate = `<rate><timebase>${FPS}</timebase><ntsc>${eng.R.real === eng.R.nom ? 'FALSE' : 'TRUE'}</ntsc></rate>`;
      const markers = list.map((e) => { const name = oneLine(e.label) || oneLine(e.note) || e.tc, comment = oneLine(e.label) ? oneLine(e.note) : '';
        return `    <marker>\n      <name>${xmlEsc(name)}</name>\n      <comment>${xmlEsc(comment)}</comment>\n      <in>${e.f - start}</in>\n      <out>-1</out>\n    </marker>`; }).join('\n');
      return { count: list.length, ext: 'xml', text: `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4">\n  <sequence id="sequence-1">\n    <name>${xmlEsc(base)}</name>\n    <duration>${dur}</duration>\n    ${rate}\n    <timecode>\n      ${rate}\n      <string>${eng.toTc(start)}</string>\n      <frame>${start}</frame>\n      <displayformat>${eng.DROP ? 'DF' : 'NDF'}</displayformat>\n    </timecode>\n    <in>-1</in>\n    <out>-1</out>\n    <media>\n      <video>\n        <format>\n          <samplecharacteristics>\n            ${rate}\n            <width>1920</width>\n            <height>1080</height>\n            <anamorphic>FALSE</anamorphic>\n            <pixelaspectratio>square</pixelaspectratio>\n            <fielddominance>none</fielddominance>\n          </samplecharacteristics>\n        </format>\n        <track></track>\n      </video>\n      <audio>\n        <track></track>\n      </audio>\n    </media>\n${markers}\n  </sequence>\n</xmeml>\n` };
    }
    // poznámky – čitateľný text
    const w = Math.max(0, ...list.map((e) => (e.label || '').length)), bar = '-'.repeat(60), eq = '='.repeat(60);
    const lines = [`Scenár: ${doc.title || ''}`, `Timecode: ${eng.R.label}`, ...(filter !== 'all' ? [`Obsah: ${filter === 'slates' ? 'iba klapky' : 'iba logy bez klapiek'}`] : []), `Počet záznamov: ${list.length}`, bar];
    list.forEach((e, i) => { const line = [String(i + 1).padStart(3, '0'), e.tc, ...(w ? [(e.label || '').padEnd(w)] : []), e.note].join('  ').trimEnd();
      if (isSlate(e) && filter === 'all') { if (lines[lines.length - 1] !== eq) lines.push(eq); lines.push(line, eq); } else lines.push(line); });
    return { count: list.length, ext: 'txt', text: lines.join('\n') + '\n' };
  }
  const api = { build, entries: (doc, filter) => entries(doc, filter || 'all', engine(String((doc.logger && doc.logger.fps) || '25'))), RATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RDLogExport = api;
})(typeof window !== 'undefined' ? window : this);
