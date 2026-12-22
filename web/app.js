// Rundown Companion – editor UI (the same on Mac, iPhone/iPad and in a browser).
'use strict';
(function () {
  const RD = window.RD, Host = window.Host;
  const $ = (id) => document.getElementById(id);

  // ---------- icons (monochrome SVG, no emoji) ----------
  const P = {
    side: 'M3 5h18M3 12h18M3 19h18', share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', check: 'M4 12l5 5L20 6', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
    export: 'M12 3v12M7 8l5-5 5 5M5 15v4h14v-4', gear: 'M3 6h10M17 6h4M3 12h4M11 12h10M3 18h12M19 18h2M15 4a2 2 0 110 4 2 2 0 010-4zM9 10a2 2 0 110 4 2 2 0 010-4zM17 16a2 2 0 110 4 2 2 0 010-4z',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', link: 'M10 14a4 4 0 005.6 0l3-3a4 4 0 00-5.6-5.6l-1 1M14 10a4 4 0 00-5.6 0l-3 3a4 4 0 005.6 5.6l1-1',
    clear: 'M6 6l12 12M4 20h8M9 4h10M14 4l-4 12', x: 'M6 6l12 12M18 6L6 18', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
    copy: 'M8 8h11v11H8zM5 16V5h11', cut: 'M3.5 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3.5 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M8 7.5L20 18M8 16.5L20 6', paste: 'M9 3.5h6V7H9zM7 5.5H5v15h14v-15h-2', library: 'M4.5 4v16M8.5 6v14M12.5 6v14M16 6.5l4 13', grip: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', plus: 'M12 5v14M5 12h14', photo: 'M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01', crop: 'M7 2v15h15M2 7h15v15', play: 'M9 7v10l8-5z', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', route: 'M6 21a2 2 0 100-4 2 2 0 000 4zM18 7a2 2 0 100-4 2 2 0 000 4zM6 17V9a4 4 0 014-4h6M18 7v8a4 4 0 01-4 4H8', pin: 'M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', eyeoff: 'M3 3l18 18M10.6 6.1A10 10 0 0112 6c6 0 10 6 10 6a17 17 0 01-3 3.5M6.6 6.6C3.9 8.3 2 12 2 12s4 7 10 7a9.6 9.6 0 004.4-1M9.9 9.9a3 3 0 004.2 4.2', fill: 'M4 4h16v16H4zM4 14h16M4 9h16',
    lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5zM12 15v2', envelope: 'M3 6h18v12H3zM3 7l9 6.5L21 7', cloud: 'M7 18h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 18z', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', doc: 'M6 3h9l4 4v14H6zM14 3v5h5',
    home: 'M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6', ppl: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 6.5M18 14.5a7 7 0 013 5.5', arcppl: 'M3 4h18v4H3zM5 8v12h14V8M12 10.2a1.7 1.7 0 110 3.4 1.7 1.7 0 010-3.4zM8.7 18a3.3 3.3 0 016.6 0', arcscen: 'M3 4h18v4H3zM5 8v12h14V8M9 11.5h6M9 14.5h6M9 17.5h4', arcdisp: 'M3 4h18v4H3zM5 8v12h14V8M8.2 17.3a1.2 1.2 0 102.4 0 1.2 1.2 0 10-2.4 0M13.4 11.3a1.2 1.2 0 102.4 0 1.2 1.2 0 10-2.4 0M9.4 16.1v-.6a2 2 0 012-2h1.4a2 2 0 002-2',
    refresh: 'M20 11a8 8 0 10-2.3 5.7M20 4v7h-7', move: 'M4 7h9l2 2h5v10H4zM10 14h6M13 11l3 3-3 3',
    globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', tidy: 'M20 4l-7.5 7.5M9.5 11.5l3 3M4 20c.5-4.5 2.5-7.5 5.5-8.5l3 3c-1 3-4 5-8.5 5.5zM7 17.5l-1.5 1.5', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', search: 'M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM20 20l-4.8-4.8', weather: 'M7 17.5a3.8 3.8 0 010-7.6 5.2 5.2 0 0110-.6 4.1 4.1 0 01.2 8.2zM9 20.5v.5M13 20.5v.5M17 20.5v.5', camera: 'M3 8.5h11.5V17H3zM14.5 11.5l6-3V17l-6-3M6 5.5h5v3H6z', film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4', more: 'M5 12h.01M12 12h.01M19 12h.01', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', folder: 'M3 6h6l2 2h10v11H3z', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', edit: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', import: 'M12 15V3M7 10l5 5 5-5M5 15v4h14v-4', archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4',
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n] || ''}"/></svg>`;
  const icons = (root) => (root || document).querySelectorAll('i[data-i]').forEach((i) => { if (!i.firstChild) i.innerHTML = svg(i.dataset.i); });

  // ---------- tiny DOM helper ----------
  // Windows: the same texts, but Ctrl instead of ⌘, počítač instead of Mac, Prieskumník instead of Finder
  const WIN = !!(window.rdHost && window.rdHost.platform === 'win32');
  let CLOUD = !(window.rdHost && window.rdHost.icloud === false);
  const WT = [[/⌘/g, 'Ctrl+'], [/⇧/g, 'Shift+'], [/na Macu/g, 'v počítači'], [/ako Mac\b/g, 'ako počítač'], [/kým je Mac/g, 'kým je počítač'], [/na Mac\b/g, 'do počítača'],
    [/aplikácii pre Mac/g, 'aplikácii pre Mac/Windows'], [/Vo Finderi/g, 'V Prieskumníkovi'], [/Finder/g, 'Prieskumník']];
  const WT2 = [[/uložené v iCloude/g, 'uložené v priečinku projektov'], [/v iCloude/g, 'v priečinku projektov']];
  const wtx = (t) => { if (typeof t !== 'string') return t; if (WIN) for (const [a, b] of WT) t = t.replace(a, b); if (!CLOUD) for (const [a, b] of WT2) t = t.replace(a, b); return t; };
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      let v = attrs[k];
      if (WIN && (k === 'title' || k === 'placeholder')) v = wtx(v);
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(wtx(String(c))));
    return el;
  }
  // play in the red circle: a filled triangle ~half of the button, moved right a little so it looks centred (optical centre of a triangle)
  const playSvg = () => { const i = document.createElement('i'); i.className = 'pl'; i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.9 7.4Q8.9 6 10.08 6.75L17.12 11.25Q18.3 12 17.12 12.75L10.08 17.25Q8.9 18 8.9 16.6Z"/></svg>'; return i; };
  const ico = (n, label) => { const s = h('span', { style: 'display:inline-flex;gap:6px;align-items:center' }); s.innerHTML = `<i data-i="${n}">${svg(n)}</i>`; if (label) s.append(wtx(label)); return s; };

  // preset Mapy.com key (private repository – the user wants it built in); a key entered in Settings wins
  const MAPY_KEY = 'QZLSQ6AEyJcW7prK8t-9V1odUmlII9Y8zx8OP8pBnJE';
  const GROQ_KEY = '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', VIMEO_TOKEN = '11c0c6ef0e102cb39097f3500bd92b562463b6b2', GEMINI_KEY = 'AQ.Ab8RN6IXrgj7l87SOebcqSYpzofGcoIyppIc-3ZahLeOv59ZYg', SERP_KEY = '5256794c1e0361d9984aea4644eeefab0a0bad2a39cea62c131f2c3a28ee8d13';   // prednastavené (repo je súkromné)
  // ---------- state ----------
  let doc = RD.newProject();
  let view = 'head';
  let active = '';
  let saveT = null, histT = null, dirty = false;
  const hist = []; let lastSnap = '';
  const prefs = { groqKey: '', groqModel: window.RDAI.DEFAULT_MODEL, theme: 'auto', sceneDef: { cams: [], sound: [], location: '', host: false } };

  function applyTheme(t) {
    t = /^(light|dark|auto)$/.test(t) ? t : 'auto';
    prefs.theme = t; document.documentElement.dataset.theme = t;
    try { localStorage.setItem('rd.theme', t); } catch (_) {}
  }
  // ---------- hotovo / uzamknuté / FINAL / nezaradené ----------
  const igWordsT = (t) => new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
  const igSimT = (a, b) => { const A = igWordsT(a), B = igWordsT(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / (A.size + B.size - n); };
  const workDays = () => doc.days.filter((d) => !d.unassigned);
  const unasDay = () => doc.days.find((d) => d.unassigned);
  function checkOpen() {      // nálezy kontroly (bez ignorovaných a bez info), podľa ktorých scenár ešte nie je FINAL
    return RD.checks(doc).filter((c) => c.level !== 'info' && !(doc.ignored || []).some((x) => igSimT(x.t, c.msg) >= (x.b && x.b === c.block ? 0.4 : 0.6)));
  }
  function autoFinal() {      // všetky dni hotové + kontrola prešla → WORK sa vypne a scenár dostane štítok FINAL
    if (noScen || doc.kind === 'pres' || doc.kind === 'dispo' || doc.kind === 'plan' || doc.kind === 'log' || doc.final) return false;
    const wd = workDays();
    if (!wd.length || !wd.every((d) => d.done)) return false;
    if (checkOpen().length) return false;
    doc.work = false; doc.workAt = 0; doc.final = true; commit(doc); setTitle(); libRefresh().then(() => renderSide());
    toast('Všetky dni sú hotové a kontrola prešla – scenár je FINAL (WORK sa vypol).');
    return true;
  }
  function setDone(d, v) {
    d.done = !!v; d.lock = !!v; d.m = Date.now();      // hotovo a zámok sa zapínajú aj vypínajú spolu
    if (!v && doc.final) { doc.final = false; setTitle(); }
    commit(d); if (!autoFinal()) { renderSide(); libRefresh(); }
  }
  function setLock(d, v) { d.lock = !!v && !!d.done; d.m = Date.now(); commit(d); renderSide(); toast(d.lock ? `${d.label} je uzamknutý – import ho nezmení.` : `${d.label} je odomknutý.`); }
  function unasEnsure() {      // „Nezaradené“ je vždy posledný deň scenára
    let u = unasDay();
    if (!u) { u = RD.newDay('Nezaradené', { unassigned: true }); doc.days.push(u); }
    else if (doc.days[doc.days.length - 1] !== u) { doc.days.splice(doc.days.indexOf(u), 1); doc.days.push(u); }
    return u;
  }
  function askUnassigned(skipped) {      // import narazil na uzamknuté dni
    if (!skipped || !skipped.length) return;
    const n = skipped.reduce((a, x) => a + x.blocks.length, 0);
    const names = [...new Set(skipped.map((x) => x.day))].join(', ');
    dialog('Uzamknuté dni', h('div', {},
      h('p', {}, `Import obsahuje ${n} ${n === 1 ? 'scénu' : n < 5 ? 'scény' : 'scén'} z uzamknutých dní (${names}). Tie som nezmenil.`),
      h('p', { class: 'note-s' }, 'Môžem ich pridať na koniec scenára do „Nezaradené“ – budú sivé a vy ich potom presuniete, kam patria, alebo zmažete.'),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: () => {
          snapshot(); const u = unasEnsure();
          for (const x of skipped) for (const b of x.blocks) { const c = JSON.parse(JSON.stringify(b)); c.id = RD.rid('b'); c.m = Date.now(); if (!c.title) c.title = x.day; else c.title = c.title; u.blocks.push(c); }
          u.m = Date.now(); commit(doc); closeDialog(); renderSide(); go(u.id); toast(`Pridané do Nezaradené: ${n}. ⌘Z vráti zmenu.`, { label: 'Vrátiť', fn: undo });
        } }, ico('plus', 'Pridať ako nezaradené')),
        h('button', { onclick: closeDialog }, 'Zahodiť'))));
  }
  function toggleWork() { if (doc.final) { doc.final = false; doc.work = true; doc.workAt = Date.now(); commit(doc); setTitle(); libRefresh().then(() => renderSide()); toast('Značka FINAL zrušená – scenár je znova rozpracovaný (WORK).'); return; } doc.work = !doc.work; doc.workAt = doc.work ? Date.now() : 0; if (doc.work) doc.final = false; commit(doc); setTitle(); libRefresh().then(() => renderSide()); toast(doc.work ? 'Označené ako rozpracované (WORK).' : 'WORK zrušené.'); }
  // ---------- meno autora (bez konta): pýta sa pri prvom spustení, mení sa v Nastaveniach › Všeobecné; ukladá sa do dokumentu (`by`) a do histórie ----------
  let AUTHOR = '';
  const stampBy = () => { if (AUTHOR && doc) doc.by = { n: AUTHOR, at: Date.now() }; };
  const cleanAuthor = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  function setAuthor(v) { AUTHOR = cleanAuthor(v); Host.prefSet({ key: 'author', value: { name: AUTHOR } }).catch(() => {}); presenceBeat(true); statusDraw(); }
  function nameSplash() {
    return new Promise((resolve) => {
      if (AUTHOR || !Host.prefSet) { resolve(); return; }
      let fin = false; const end = () => { if (fin) return; fin = true; obs.disconnect(); resolve(); };
      const inp = h('input', { placeholder: 'napr. Jana Nováková', maxlength: 40, style: 'width:100%;margin:10px 0 14px;font-size:16px', onkeydown: (e) => { if (e.key === 'Enter') go1(); } });
      const go1 = () => { const v = cleanAuthor(inp.value); if (!v) { inp.focus(); return; } setAuthor(v); closeDialog(); end(); };
      const obs = new MutationObserver(() => { if ($('dlg').hidden) end(); }); obs.observe($('dlg'), { attributes: true, attributeFilter: ['hidden'] });
      dialog('Ako sa voláte?', h('div', { class: 'welcome' },
        h('p', {}, 'Pri každej zmene sa v histórii ukáže, kto ju urobil, a v spodnom riadku uvidíte, kto má práve čo otvorené. Stačí meno – žiadne konto netreba.'),
        inp, h('p', { class: 'note-s' }, 'Meno viete neskôr zmeniť v Nastaveniach › Všeobecné.'),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: go1 }, 'Pokračovať'))));
      setTimeout(() => inp.focus(), 60);
    });
  }
  function nameCard() {
    const inp = h('input', { value: AUTHOR, maxlength: 40, placeholder: 'vaše meno', style: 'width:260px', onchange: (e) => { const v = cleanAuthor(e.target.value); if (v) { setAuthor(v); toast('Meno uložené.'); } else e.target.value = AUTHOR; } });
    return h('div', { class: 'card' }, h('h3', {}, 'Vaše meno'), h('p', { class: 'note-s' }, 'Zobrazuje sa v histórii zmien (Autor) a v spodnom riadku pri kolegoch, ktorí majú otvorený dokument.'), inp);
  }
  // kto má čo otvorené: každý zapisuje <00 SYSTEM>/presence/<meno>.json (každé 2 minúty a pri zmene), čítajú sa všetky nedávne
  let presLast = '', presAt = 0, presOthers = [], lastEdit = null;
  function noteEdit(obj) {
    let w = '';
    if (obj && obj !== doc) { const bt = (RD.BLOCK_TYPES[obj.type] || {}).short; w = obj.label ? [obj.label, obj.title].filter(Boolean).join(' – ') : [bt, obj.title].filter(Boolean).join(' – '); }
    if (!w) { const day = doc.days && doc.days.find((d) => d.id === view); w = day ? day.label : (VIEW_NAMES[view] || ''); }
    lastEdit = { w, at: Date.now() };
  }
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'práve teraz' : m < 60 ? `pred ${m} min` : `pred ${Math.round(m / 60)} h`; };
  function openWho() {
    const rows = [{ n: AUTHOR + ' (vy)', doc: noScen || !doc ? '' : doc.title, mod: (MODS.find((x) => x[0] === mod) || [])[1] || '', edit: lastEdit && lastEdit.w, editAt: lastEdit && lastEdit.at, at: Date.now() }, ...presOthers];
    const body = h('div', { class: 'who' }, h('p', { class: 'note-s' }, 'Kto má práve otvorený dokument a čo naposledy upravil. Údaje sa obnovujú každých pár desiatok sekúnd; v histórii dokumentu (Verzie a zmeny) vidíte pri každej verzii Autora.'));
    if (!presOthers.length) body.append(h('p', { class: 'note-s' }, 'Nikto iný nie je práve pripojený.'));
    for (const r of rows) body.append(h('div', { class: 'ver-row' }, h('b', {}, r.n), h('span', {}, r.doc ? `${r.doc}${r.mod ? ' · ' + r.mod : ''}` : (r.mod || 'bez otvoreného dokumentu')),
      r.edit ? h('small', {}, `upravuje: ${r.edit}${r.editAt ? ' (' + ago(r.editAt) + ')' : ''}`) : h('small', {}, 'zatiaľ nič neupravil')));
    dialog('Kto na čom pracuje', body, false);
  }
  async function presenceBeat(force) {
    if (!AUTHOR || !Host.sharedWrite) return;
    const mine = { n: AUTHOR, edit: lastEdit ? lastEdit.w : '', editAt: lastEdit ? lastEdit.at : 0, doc: noScen || !doc ? '' : (doc.title || ''), id: noScen || !doc ? '' : doc.id, lib: typeof actLib === 'function' ? actLib() : '', mod: (MODS.find((x) => x[0] === mod) || [])[1] || '' };
    const key = JSON.stringify(mine);
    if (document.hasFocus() && (force || key !== presLast || Date.now() - presAt > 120000)) {
      presLast = key; presAt = Date.now();
      try { await Host.sharedWrite({ name: '00 SYSTEM/presence/' + AUTHOR.replace(/[\/\\:*?"<>|]/g, '') + '.json', text: JSON.stringify(Object.assign({ at: Date.now() }, mine)) }); } catch (_) {}
    }
    if (Host.presenceList) { try { presOthers = (await Host.presenceList()).filter((x) => x.n !== AUTHOR && Date.now() - (x.at || 0) < 5 * 60 * 1000); } catch (_) {} }
    statusDraw();
  }

  // ---------- stavový riadok dole (ako v TC Loggeri): kde som a čo sa práve deje ----------
  let sbMsg = '', sbT = null;
  const VIEW_NAMES = { head: 'Úvod a hlavička', people: 'Postavy', all: 'Scenár', dispo: 'Dispozície', lists: 'Výpisy', pres: 'Prezentácia', projects: 'Prehliadač knižnice', plan: 'Kalendár výrob', planrep: 'Výpis', planlist: 'Kalendáre', logger: 'Timecode Logger', talent: 'Prihlásenie na web', cdir: 'Prihlášky', venue: 'Všeobecné údaje', menu: 'Menu podniku', concept: 'Koncept', ai: 'AI', muster: 'Mustra', presbrowser: 'Prehliadač prezentácií', noscen: 'Produkcia' };
  function statusDraw() {
    const w = $('sbWhere'), a = $('sbAct'); if (!w || !a) return;
    const m = (typeof MODS !== 'undefined' && MODS.find((x) => x[0] === mod) || [])[1] || '';
    const day = doc && doc.days && doc.days.find((d) => d.id === view);
    const parts = [typeof actLib === 'function' ? actLib() : '', m, day ? day.label : (VIEW_NAMES[view] || ''), !noScen && doc && doc.title ? doc.title : ''].filter(Boolean);
    w.textContent = parts.join('  ›  ');
    { const u = $('sbWho'); if (u) { const o = presOthers.map((x) => x.n + (x.doc ? ' – ' + x.doc : x.mod ? ' – ' + x.mod : '')); u.textContent = [AUTHOR, ...o].filter(Boolean).join('  ·  '); u.title = AUTHOR ? 'Kliknutím uvidíte, kto na čom pracuje' : ''; u.classList.toggle('lnk', !!AUTHOR); } }
    { const ai = $('sbAi'); if (ai) {
      const on = !noScen && doc && doc.id && prefs.ai && prefs.ai.provider === 'claude' && prefs.ai.key;
      ai.hidden = !on; ai.innerHTML = '';
      if (on) {
        const u = aiUseAll()[doc.id], est = aiEst && aiEst.id === doc.id ? aiEst : null;
        ai.append(h('span', { class: 'sbai-t', title: 'Claude: spotreba iba na tento scenár (ukladá sa len v tomto zariadení)' }, 'Claude · tento scenár: ', h('b', {}, u ? money(u.usd) : '0 USD')),
          ...(est ? [h('span', { class: 'sbai-t', title: 'Odhad ceny ďalšieho odoslania scenára do Claude' }, 'odhad odoslania ≈ ', h('b', {}, money(est.usd)))] : []),
          h('button', { class: 'sbai-b', title: 'Otvoriť stránku Claude (Anthropic) a dokúpiť kredity', onclick: () => Host.openUrl({ url: 'https://platform.claude.com/settings/billing' }) }, 'Kredity'));
      }
    } }
    const ss = $('saveState') ? $('saveState').textContent : '', sy = typeof syncSt !== 'undefined' && syncSt && typeof syncText === 'function' ? syncText(syncSt) : '';
    a.textContent = sbMsg || [ss, sy === 'Vypnuté.' ? 'Synchronizácia s cloudom vypnutá' : sy].filter(Boolean).join('  ·  ') || 'Pripravené';
    a.classList.toggle('busy', !!sbMsg || /Neuložené|…/.test(ss + sy));
    { const can = !noScen && !!(doc && doc.id) && !!Host.versions; a.classList.toggle('lnk', can); a.title = can ? 'Verzie a zmeny – vrátiť sa o niekoľko uložení späť' : ''; }
    a.classList.toggle('ok', !sbMsg && /^Uložené/.test(ss) && !/Neuložené|…/.test(sy));
  }
  function setStatus(msg, ms) { sbMsg = msg || ''; clearTimeout(sbT); if (msg) sbT = setTimeout(() => { sbMsg = ''; statusDraw(); }, ms || 7000); statusDraw(); }
  function setTitle() {
    document.body.classList.toggle('noscen', noScen); try { statusDraw(); } catch (_) {}
    if (noScen) { $('docShow').textContent = doc.show || ''; $('docEp').textContent = ''; $('docTitle').textContent = 'Žiadny otvorený scenár'; document.title = 'Rundown Companion'; return; }
    $('docShow').textContent = doc.show || '';
    { const wb = $('docWork'); if (wb) { wb.classList.toggle('on', !!doc.work); wb.classList.toggle('final', !!doc.final); wb.textContent = doc.final ? 'FINAL' : 'WORK'; wb.style.display = doc.kind === 'plan' ? 'none' : ''; } }
    $('docEp').textContent = doc.kind === 'plan' ? '' : RD.epCode(doc);
    $('docTitle').textContent = doc.title || 'Bez názvu';
    document.title = (doc.title || 'Rundown Companion') + ' — Rundown Companion';
  }
  // show names used before (NA NOŽE, HOTEL SK, …) – the last one is the default for a new scenario
  function knownShows() { let l = []; try { l = JSON.parse(localStorage.getItem('rd.shows') || '[]'); } catch (_) {} for (const x of ['NA NOŽE', 'HOTEL SK']) if (!l.includes(x)) l.push(x); return l; }
  function rememberShow(v) {
    v = String(v || '').trim(); if (!v) return;
    try { const l = knownShows().filter((x) => x !== v); l.unshift(v); localStorage.setItem('rd.shows', JSON.stringify(l.slice(0, 12))); localStorage.setItem('rd.show', v); } catch (_) {}
    Host.prefSet({ key: 'show', value: v }).catch(() => {});
    // the scenario belongs to the library of its show → move the file there
    if (Host.moveToLibrary) setTimeout(() => Host.moveToLibrary({ show: v }).then((f) => { if (f) toast(`Scenár je v knižnici ${v}.`); }).catch(() => {}), 900);
  }
  // click the show or the title in the top bar = edit it right there
  function editInline(el, key, ph) {
    if (el.isContentEditable) return;
    el.contentEditable = 'true'; el.classList.add('editing'); el.textContent = doc[key] || '';
    el.focus(); document.getSelection().selectAllChildren(el);
    const done = (save) => {
      el.removeEventListener('keydown', kd); el.contentEditable = 'false'; el.classList.remove('editing');
      const v = el.textContent.replace(/\s+/g, ' ').trim();
      if (save && v && v !== doc[key]) { snapshot(); doc[key] = v; if (key === 'show') rememberShow(v); commit(doc); if (view === 'head') renderMain(); }
      setTitle();
    };
    const kd = (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } if (e.key === 'Escape') { e.preventDefault(); done(false); el.blur(); } };
    el.addEventListener('keydown', kd);
    el.addEventListener('blur', () => done(true), { once: true });
  }
  function findBlock(id) { for (const d of doc.days) { const i = d.blocks.findIndex((b) => b.id === id); if (i >= 0) return { d, b: d.blocks[i], i }; } return null; }
  const curDay = () => doc.days.find((d) => d.id === view) || null;

  // no scenario open (Mac/Windows: after the start, after switching the library in the top bar) – the modules work with the chosen library;
  // a new scenario is written to disk only once it has some content (before, empty „NÁZOV“ scenarios appeared from logo/colour/default changes)
  let noScen = false, pristine = '';
  const SIG_SKIP = new Set(['by', 'm', 'logo', 'show', 'color', 'dispoColor', 'presColor', 'nextcloud', 'gone']);
  const docSig = (p, dispo) => JSON.stringify(p, (k, v) => (SIG_SKIP.has(k) || (k === 'dispo' && !dispo) || ((k === 'pres' || k === 'concept' || k === 'venue' || k === 'menu' || k === 'muster') && v && !v.m) ? undefined : v));
  // without an open scenario the buttons of the top bar stay visible (dimmed) – a click explains why nothing happens
  document.addEventListener('click', (e) => {
    if (!noScen) return; const b = e.target.closest && e.target.closest('#btnCheck, #btnShare, #btnPreview, #btnExport'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    toast('Najprv otvorte scenár (Scenár › zoznam epizód) alebo prezentáciu – táto funkcia pracuje s otvoreným dokumentom.');
  }, true);
  // šírka bočného panela: ťahanie okraja myšou, dvojklik = pôvodná; pamätá sa
  (function sideResize() {
    const side = document.getElementById('side'), grip = document.getElementById('sideGrip'); if (!side || !grip) return;
    const set = (w) => { side.style.width = w ? Math.max(180, Math.min(560, w)) + 'px' : ''; };
    try { const w = Number(localStorage.getItem('rd.sideW')); if (w) set(w); } catch (_) {}
    grip.addEventListener('mousedown', (e) => { e.preventDefault(); grip.classList.add('drag'); const x0 = e.clientX, w0 = side.getBoundingClientRect().width;
      const mv = (ev) => set(w0 + ev.clientX - x0);
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); grip.classList.remove('drag'); try { localStorage.setItem('rd.sideW', String(Math.round(side.getBoundingClientRect().width))); } catch (_) {} };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); });
    grip.addEventListener('dblclick', () => { set(0); try { localStorage.removeItem('rd.sideW'); } catch (_) {} });
  })();
  const needsScen = (v) => !['projects', 'presbrowser', 'talent', 'cdir', 'noscen', 'logger', 'planlist'].includes(v);
  const noScenView = (m) => (Host.kind === 'ios' ? (m === 'pre' ? 'planlist' : (projView = { scen: 'scen', cast: 'pres', prod: 'dispo' }[m] || 'all', (() => { try { localStorage.setItem('rd.projView', projView); } catch (_) {} })(), 'projects')) : m === 'cast' ? 'presbrowser' : m === 'prod' ? 'noscen' : m === 'log' ? 'logger' : m === 'pre' ? 'planlist' : 'projects');

  // every edit goes through here
  function commit(obj, opts) {
    const t = Date.now();
    if (obj) obj.m = t;
    doc.m = t;
    try { noteEdit(obj); } catch (_) {}
    if (noScen && docSig(doc, false) !== pristine) { noScen = false; document.body.classList.remove('noscen'); }      // something real was written → it is a scenario now
    $('saveState').textContent = 'Neuložené'; dirty = true;
    clearTimeout(saveT); saveT = setTimeout(save, 700);
    clearTimeout(histT); histT = setTimeout(snapshot, 500);
    if (!opts || opts.side !== false) renderSideSoon();
    setTitle();
  }
  function snapshot() { const s = JSON.stringify(doc); if (s !== lastSnap) { if (lastSnap) hist.push(lastSnap); if (hist.length > 80) hist.shift(); lastSnap = s; } }
  function undo() {
    snapshot();
    const prev = hist.pop();
    if (!prev) { toast('Nie je čo vrátiť.'); return; }
    doc = JSON.parse(prev); lastSnap = prev;
    render(); commitSave(); toast('Vrátené.');
  }
  function commitSave() { doc.m = Date.now(); clearTimeout(saveT); saveT = setTimeout(save, 300); }
  async function save() {
    if (pristine && docSig(doc, !noScen) === pristine) { $('saveState').textContent = ''; dirty = false; return; }      // a new, still empty scenario – no file yet
    $('saveState').textContent = 'Ukladám…';
    stampBy();
    try { await Host.save({ text: RD.serialize(doc), title: doc.title, base: RD.fileBase(doc), show: doc.show }); $('saveState').textContent = 'Uložené'; dirty = false; pristine = ''; if (noScen) { noScen = false; setTitle(); renderSide(); } onlineSoon(); castingSoon(); autoArcSoon(); dispoPdfSoon(); }
    catch (e) { $('saveState').textContent = 'Neuložené!'; toast('Uloženie zlyhalo: ' + e.message); }
  }

  // ---------- toast / dialogs ----------
  let toastT = null;
  function toast(msg, action) {
    const t = $('toast'); t.innerHTML = ''; t.append(h('span', {}, msg));
    if (action) t.append(h('button', { onclick: () => { t.hidden = true; action.fn(); } }, action.label));
    try { setStatus(msg); } catch (_) {}
    t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, action ? 7000 : 3200);
  }
  function dialog(title, body, wide) {
    $('dlgTitle').textContent = title;
    const b = $('dlgBody'); b.innerHTML = ''; b.append(body);
    document.querySelector('.dlg-box').style.width = wide ? 'min(900px,100%)' : '';
    $('dlg').hidden = false; icons(b);
  }
  const closeDialog = () => { $('dlg').hidden = true; };
  function ask(title, fields) {     // window.prompt does not exist in Electron
    return new Promise((resolve) => {
      // f.seg = [[value, label], …] → a segmented choice instead of a text field (value = f.value or the first one)
      const inputs = fields.map((f) => {
        if (!f.seg) return h('input', { placeholder: f.ph || '', value: f.value || '', style: 'width:100%;margin-bottom:8px' });
        const box = h('div', { class: 'seg', style: 'margin-bottom:8px' }); box.value = f.value || f.seg[0][0];
        const draw = () => { box.innerHTML = ''; for (const [v, n] of f.seg) box.append(h('button', { type: 'button', class: box.value === v ? 'on' : '', onclick: () => { box.value = v; draw(); } }, n)); };
        draw(); return box;
      });
      const ok = () => { closeDialog(); resolve(inputs.map((i) => String(i.value).trim())); };
      inputs.forEach((i) => { if (i.tagName === 'INPUT') i.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); }); });
      dialog(title, h('div', {}, fields.map((f, i) => [h('div', { class: 'note-s' }, f.label), inputs[i]]),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: ok }, 'OK'), h('button', { onclick: () => { closeDialog(); resolve(null); } }, 'Zrušiť'))));
      setTimeout(() => (inputs.find((i) => i.tagName === 'INPUT') || inputs[0]).focus(), 50);
    });
  }

  // ---------- rich text ----------
  function rt(html, onChange, ph, cls) {
    const el = h('div', { class: 'rt ' + (cls || ''), contenteditable: 'true', 'data-ph': ph || '' });
    el.innerHTML = html || '';
    el.addEventListener('input', () => { onChange(RD.cleanHtml(el.innerHTML).replace(/^(<div><br><\/div>)+$/, '')); });
    return el;
  }
  document.addEventListener('paste', (e) => {
    const el = e.target.closest && e.target.closest('.rt');
    if (!el) return;
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    const ins = html ? RD.cleanHtml(html) : RD.esc(text).replace(/\n/g, '<br>');
    document.execCommand('insertHTML', false, ins);
  });
  // formatting bar
  let fmtEl = null;
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest && e.target.closest('.rt');
    fmtEl = el || null;
    $('fmt').hidden = !el; document.body.classList.toggle('fmt-on', !!el);
    placeFmt();
    const blk = e.target.closest && e.target.closest('.blk');
    if (blk) setActive(blk.dataset.id);
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    const a = document.activeElement;
    if (!(a && a.closest && a.closest('.rt'))) { $('fmt').hidden = true; document.body.classList.remove('fmt-on'); }
  }, 150));
  // the B I U S bar sits on the bottom edge of the text you write in (right); long text → bottom of the window
  function placeFmt() {
    const f = $('fmt'); if (!fmtEl || f.hidden) return;
    const r = fmtEl.getBoundingClientRect(), top0 = $('top').getBoundingClientRect().bottom + 6;
    const blk = innerWidth > 760 ? fmtEl.closest('.blk') : null;
    if (blk) {      // lišta písania je pripnutá hore v bloku, vľavo od lišty scény (nie je s ňou spojená); pri dlhom bloku ostáva dole pod hornou lištou
      const br = blk.getBoundingClientRect(), tl = blk.querySelector('.tools'), tr = tl && tl.offsetParent ? tl.getBoundingClientRect() : null;
      const right = (tr ? tr.left : br.right - 10) - 8;
      f.style.top = Math.max(top0, Math.min(br.top - 15, br.bottom - f.offsetHeight - 6)) + 'px';
      f.style.left = Math.max(6, right - f.offsetWidth) + 'px';
      return;
    }
    const y = Math.min(r.bottom - f.offsetHeight / 2, innerHeight - f.offsetHeight - 8);
    f.style.top = Math.max(top0, y) + 'px';
    f.style.left = Math.max(6, Math.min(r.right - f.offsetWidth - 10, innerWidth - f.offsetWidth - 6)) + 'px';
  }
  $('main').addEventListener('scroll', placeFmt, { passive: true });
  document.addEventListener('input', (e) => { if (fmtEl && e.target.closest && e.target.closest('.rt') === fmtEl) placeFmt(); });
  window.addEventListener('resize', placeFmt);
  $('fmt').addEventListener('mousedown', (e) => e.preventDefault());
  // červené písmo: jeden výpočet pre tlačidlo „A“ aj pre jeho kliknutie – A je červené, keď text ešte červený nie je (klik ho zafarbí),
  // a čierne/biele, keď je označený (alebo pod kurzorom) červený text (klik vráti pôvodnú farbu)
  const redNormalize = () => {      // po uložení je červená `span.r` – na prepínanie sa zmení na <font color>
    if (!fmtEl) return;
    const els = [...fmtEl.querySelectorAll('span.r')]; if (!els.length) return;
    const sel = window.getSelection(), r0 = sel.rangeCount ? sel.getRangeAt(0) : null;
    const keep = r0 ? [r0.startContainer, r0.startOffset, r0.endContainer, r0.endOffset] : null;      // presun uzlov by výber zrušil – po úprave sa obnoví
    for (const el of els) { const f = document.createElement('font'); f.setAttribute('color', '#b01c1c'); f.append(...el.childNodes); el.replaceWith(f); }
    if (keep && keep[0].isConnected && keep[2].isConnected) { try { const rg = document.createRange(); rg.setStart(keep[0], keep[1]); rg.setEnd(keep[2], keep[3]); sel.removeAllRanges(); sel.addRange(rg); } catch (_) {} }
  };
  const redNodeOf = (n) => { const el = n && (n.nodeType === 1 ? n : n.parentElement); const f = el && el.closest('font[color],.r'); return !!f && (f.classList.contains('r') || f.getAttribute('color').toLowerCase() !== '#15181d'); };
  const selTextNodes = () => {
    const sel0 = window.getSelection(), r0 = sel0.rangeCount ? sel0.getRangeAt(0) : null; if (!r0) return [];
    const root0 = r0.commonAncestorContainer; if (root0.nodeType === 3) return [root0];
    const tw0 = document.createTreeWalker(root0, NodeFilter.SHOW_TEXT); const ns = []; let n0;
    while ((n0 = tw0.nextNode())) if (n0.data.trim() && r0.intersectsNode(n0)) ns.push(n0);
    return ns;
  };
  const redState = () => {
    const sel = window.getSelection(); if (!fmtEl || !sel.rangeCount || !fmtEl.contains(sel.anchorNode)) return false;
    if (sel.isCollapsed) return redNodeOf(sel.anchorNode);
    const ns = selTextNodes(); return ns.length > 0 && ns.every(redNodeOf);
  };
  const redBtnDraw = () => {
    const b = document.querySelector('#fmt [data-c="red"]'); if (b) b.classList.toggle('is-red', redState());
    // ostatné tlačidlá ukazujú, čo je v označenom texte (alebo pri kurzore) zapnuté
    const sel = window.getSelection(), inEd = !!(fmtEl && sel.rangeCount && fmtEl.contains(sel.anchorNode));
    for (const x of document.querySelectorAll('#fmt button[data-c]')) {
      const c = x.dataset.c; if (c === 'red' || c === 'removeFormat') continue;
      let on = false;
      if (inEd) {
        if (c === 'link') { let n = sel.anchorNode; while (n && n !== fmtEl) { if (n.nodeType === 1 && n.tagName === 'A') { on = true; break; } n = n.parentNode; } }
        else try { on = document.queryCommandState(c); } catch (_) {}
      }
      x.classList.toggle('on', on);
    }
  };
  document.addEventListener('selectionchange', () => { if (fmtEl && !$('fmt').hidden) redBtnDraw(); });
  $('fmt').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || !fmtEl) return;
    const c = b.dataset.c;
    fmtEl.focus();
    document.execCommand('styleWithCSS', false, false);
    if (c === 'red') {
      // červená sa prepína podľa rovnakého stavu ako tlačidlo „A“: červený text → vráti sa čierna, inak sa zafarbí na červenú (tučne)
      redNormalize();
      const ns0 = selTextNodes(), sel1 = window.getSelection(), collapsed = sel1.isCollapsed, selTxt = sel1.toString();
      const fmtSel = (() => { const r1 = sel1.rangeCount ? sel1.getRangeAt(0) : null; return r1 && ns0.length && r1.startContainer === ns0[0] && r1.endContainer === ns0[ns0.length - 1] ? [r1.startOffset, r1.endOffset] : null; })();
      if (redState()) {
        document.execCommand('foreColor', false, '#15181d');
        if (!collapsed) {
          for (const f of [...fmtEl.querySelectorAll('font[color="#15181d"]')]) f.replaceWith(...f.childNodes);      // .rt font[color] je vždy červené – čierna sa musí vrátiť odstránením značky
          let again = false;      // čierny úsek je teraz samostatný textový uzol – označí sa podľa textu (pôvodný uzol sa rozdelil)
          if (selTxt) { const tw = document.createTreeWalker(fmtEl, NodeFilter.SHOW_TEXT); let nn; while ((nn = tw.nextNode())) { const ix = nn.data.indexOf(selTxt); if (ix >= 0 && !redNodeOf(nn)) { try { const rg = document.createRange(); rg.setStart(nn, ix); rg.setEnd(nn, ix + selTxt.length); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); again = true; } catch (_) {} break; } } }
          if (!again) try { const rg = document.createRange(), fi = ns0[0], la = ns0[ns0.length - 1]; rg.setStart(fi, fmtSel ? fmtSel[0] : 0); rg.setEnd(la, fmtSel ? Math.min(fmtSel[1], la.length) : la.length); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); } catch (_) {}      // výber ostane, aby sa dalo kliknúť znova
        }
      } else document.execCommand('foreColor', false, '#b01c1c');      // tučné písmo dáva červenej štýl (.rt font[color]), nie značka <b>
      setTimeout(redBtnDraw, 0);
    } else if (c === 'link') {
      const sel = window.getSelection(); const range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      const el = fmtEl;
      const r = await ask('Odkaz', [{ label: 'Adresa (https://…)', ph: 'https://' }]);
      if (!r || !r[0]) return;
      el.focus(); if (range) { sel.removeAllRanges(); sel.addRange(range); }
      const url = /^https?:/i.test(r[0]) ? r[0] : 'https://' + r[0];
      if (sel.isCollapsed) document.execCommand('insertHTML', false, `<a href="${RD.esc(url)}">${RD.esc(url)}</a>`);
      else document.execCommand('createLink', false, url);
    } else document.execCommand(c, false, null);
    fmtEl.dispatchEvent(new Event('input'));
    setTimeout(redBtnDraw, 0);
  });

  // ---------- sidebar ----------
  // modules in the top bar: each one has its own menu in the sidebar
  const MODS = [['pre', 'Kalendár', 'calendar', 'Kalendár – plán výrob, obmedzenia, sviatky a prázdniny'], ['cast', 'Casting', 'user', 'Casting – postavy, adresár postáv'], ['scen', 'Scenár', 'film', 'Scenár – úvod, postavy, dni a scény'], ['prod', 'Dispozície', 'route', 'Dispozície – štáb, autá, lokácie, výpisy'], ['log', 'Logger', 'link', 'Logger – prepojenie s aplikáciou Timecode Logger: export, import, otvoriť']];      // Archív nie je modul – otvára sa v prehliadači knižníc (Archív)
  let mod = (() => { try { const m = localStorage.getItem('rd.mod'); return m && m !== 'arc' ? m : 'scen'; } catch (_) { return 'scen'; } })();
  const modOf = (v) => v === 'plan' || v === 'planlist' || v === 'planrep' ? 'pre' : v === 'logger' ? 'log' : v === 'lists' ? (mod === 'scen' ? 'scen' : 'prod') : v === 'dispo' || v === 'noscen' ? 'prod' : v === 'pres' || v === 'presbrowser' || v === 'talent' || v === 'cdir' || v === 'venue' || v === 'menu' ? 'cast' : v === 'people' && (mod === 'cast' || mod === 'scen') ? mod : v === 'projects' ? mod : 'scen';
  const keepMod = () => { try { localStorage.setItem('rd.mod', mod); } catch (_) {} };
  // moduly sa dajú vypnúť (Nastavenia › Všeobecné › Moduly); Logger je predvolene zapnutý iba ak je v počítači aplikácia Timecode Logger
  let modPref = {}, loggerInstalled = false;
  const modOn = (k) => (k === 'log' ? (modPref.log != null ? !!modPref.log : loggerInstalled) : modPref[k] !== false);
  function drawMods() {
    const nav = $('mods'); if (!nav) return;
    const sig = MODS.filter((m) => modOn(m[0])).map((m) => m[0]).join();
    if (nav.dataset.sig !== sig) { nav.innerHTML = ''; nav.dataset.sig = sig; for (const [k, label, icon, tip] of MODS) if (modOn(k)) nav.append(h('button', { 'data-mod': k, title: tip, onclick: () => setMod(k) }, ico(icon), h('span', {}, label))); icons(nav); }
    for (const b of nav.children) b.classList.toggle('on', b.dataset.mod === mod);
  }
  function setModOn(k, on) {
    if (!on && MODS.filter((m) => modOn(m[0])).length <= 1 && modOn(k)) { toast('Aspoň jeden modul musí ostať zapnutý.'); return false; }
    modPref[k] = !!on; Host.prefSet({ key: 'modules', value: modPref }).catch(() => {});
    if (!modOn(mod)) { const f = MODS.find((m) => modOn(m[0])); if (f) { setMod(f[0]); return true; } }
    drawMods(); renderSide(); if (view === 'projects') renderMain(); return true;
  }
  // prepínač knižníc (relácií) – vľavo od modulov, oddelený; knižnica určuje, v čom sa pracuje
  let rowPrio = (() => { try { const v = JSON.parse(localStorage.getItem('rd.rowPrio') || '[]'); return Array.isArray(v) ? v.filter((k) => ['pres', 'scen', 'dispo'].includes(k)) : []; } catch (_) { return []; } })();
  let projView = (() => { try { return localStorage.getItem('rd.projView') || 'all'; } catch (_) { return 'all'; } })();
  const setProjView = (k) => { projView = k; try { localStorage.setItem('rd.projView', k); } catch (_) {} if (view === 'projects') renderMain(); else go('projects'); renderSide(); };
  let libMetas = {};
  async function libRefresh() { try { const t = await Host.libTree(); libMetas = {}; for (const l of t) if (!l.archive) libMetas[l.name.toLowerCase()] = l; } catch (_) {} drawLibSw(); }
  const actLib = () => { let v = ''; try { v = localStorage.getItem('rd.lib') || ''; } catch (_) {} return String(v || doc.show || '').normalize('NFC').trim(); };   // vybraná knižnica (prepínač hore)
  function drawLibSw() {
    const box = $('libsw'), sep = $('libsep'); if (!box) return;
    const on = !!Host.libTree; box.hidden = !on; if (sep) sep.hidden = !on; if (!on) return;
    const cur = actLib(), m = (libMetas[cur.toLowerCase()] || {}).meta || {};
    box.innerHTML = '';
    box.append(h('button', { title: (cur ? cur + ' – ' : '') + 'knižnica (relácia) určuje, v čom pracujete. Kliknite pre zmenu.', onclick: openLibPop },
      libLogo(cur, m) ? h('img', { src: libLogo(cur, m), alt: '' }) : h('i', { class: 'lsd', style: `background:${m.color || RD.themeColor(doc)}` }), h('span', {}, cur || 'Knižnica'), ico('down')));
    icons(box);
  }
  async function openLibPop() {      // tlačidlo hore iba prepína knižnice
    await libRefresh(); const btn = $('libsw').firstChild; if (!btn) return;
    document.querySelectorAll('.libpop').forEach((x) => x.remove());
    const r = btn.getBoundingClientRect(), pop = h('div', { class: 'libpop', style: `left:${r.left}px;top:${r.bottom + 6}px` });
    const close = () => { pop.remove(); document.removeEventListener('mousedown', away, true); };
    const away = (e) => { if (!pop.contains(e.target) && !btn.contains(e.target)) close(); };
    const cur = actLib().toLowerCase();
    for (const l of Object.values(libMetas)) pop.append(h('button', { class: l.name.toLowerCase() === cur ? 'on' : '', onclick: () => { close(); switchLib(l.name); } },
      libLogo(l.name, l.meta) ? h('img', { src: libLogo(l.name, l.meta), alt: '' }) : h('i', { class: 'lsd', style: `background:${(l.meta && l.meta.color) || '#888'}` }), l.name));
    pop.append(h('hr'), h('button', { onclick: () => { close(); openLibSettings('', (nm) => { libRefresh(); switchLib(nm); }); } }, ico('plus', 'Nová knižnica…')),
      h('button', { onclick: () => { close(); go('projects'); } }, ico('folder', 'Prehliadač knižníc')));
    document.body.append(pop); icons(pop); setTimeout(() => document.addEventListener('mousedown', away, true), 0);
  }
  // switch the library (top bar): a scenario of another library is saved and closed – the modules then work with the new library
  // (Casting › prezentácie, prihlášky; Produkcia › adresáre; Scenár › zoznam epizód knižnice), a scenario is opened only when you choose one
  async function switchLib(name) {
    if (!name) return;
    libSel = name; try { localStorage.setItem('rd.lib', name); localStorage.setItem('rd.show', name); } catch (_) {}
    if (libKey(doc.show) === libKey(name)) { drawLibSw(); if (view === 'projects') renderMain(); return; }
    const was = !noScen && !pristine ? (doc.title || '').trim() : '';
    clearTimeout(saveT); if (dirty) await save();
    if (Host.newHere) await Host.newHere();
    start({ text: '', isNew: true, show: name, lib: true });
    await libRefresh(); renderSide();
    if (document.body.classList.contains('arc-on')) { arcItems = null; renderArc(); }
    toast(was ? `Knižnica ${name}. Scenár „${was}“ je uložený a zavretý.` : `Knižnica ${name}.`);
  }
  // druhy dokumentov: '' = starý spoločný scenár (všetko v jednom), scen / pres / dispo = samostatné dokumenty, každý vo svojom module
  const KOK = { scen: ['', 'scen', 'log'], cast: ['', 'pres'], prod: ['', 'dispo'], log: ['', 'scen', 'log', 'pres', 'dispo'], pre: ['plan'] };
  const kindMod = (k) => (k === 'plan' ? 'pre' : k === 'pres' ? 'cast' : k === 'dispo' ? 'prod' : 'scen');
  const docFits = (m) => !Host.newHere || !Host.libTree || noScen || !doc || KOK[m].includes(doc.kind || '');
  async function leaveDoc(m) {          // otvorený dokument patrí do iného modulu → uloží sa a modul ukáže svoj zoznam
    clearTimeout(saveT); if (dirty) await save();
    await Host.newHere(); mod = m; keepMod();
    start({ text: '', isNew: true, browse: true }); go(noScenView(m));
  }
  function setMod(k) {
    if (!docFits(k)) { leaveDoc(k); return; }
    mod = k; keepMod();
    if (document.body.classList.contains('arc-on')) toggleArc(false);
    if (noScen && Host.kind === 'ios' && k !== 'log') return go(noScenView(k));      // iPhone/iPad: modul ukáže svoj zoznam dokumentov knižnice
    if (k === 'pre') { if (noScen || doc.kind !== 'plan') return go('planlist'); if (view !== 'plan') return go('plan'); document.body.classList.add('side-open'); renderSide(); return; }
    if (k === 'log') { if (view !== 'logger') return go('logger'); document.body.classList.add('side-open'); renderSide(); return; }
    if (k === 'cast' && view !== 'people') return go('people');
    if (k === 'prod' && view !== 'dispo' && view !== 'lists') return go('dispo');
    if (k === 'scen' && modOf(view) !== 'scen') return go('all');
    document.body.classList.add('side-open'); renderSide();
  }
  let sideT = null;
  const renderSideSoon = () => { clearTimeout(sideT); sideT = setTimeout(renderSide, 250); };
  // Bočné menu: položky `.so[data-key]` sa dajú presúvať ťahaním (myš/pero; na dotyku sa rolovanie nemení). fn(skupinaCieľa, kľúčCieľa, pred)
  function sideReorder(el, key, fn) {
    el.dataset.key = key;
    el.addEventListener('pointerdown', (e) => {
      if (e.button || e.pointerType === 'touch') return;
      const x0 = e.clientX, y0 = e.clientY; let on = false, ghost = null, target = null;
      const ind = h('div', { class: 'dropind' });
      const mv = (ev) => {
        if (!on) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; on = true; ghost = h('div', { class: 'dragghost' }, el.textContent.trim().slice(0, 40)); document.body.append(ghost); el.classList.add('dragging'); document.body.classList.add('dragmode'); }
        ghost.style.left = ev.clientX + 14 + 'px'; ghost.style.top = ev.clientY + 10 + 'px';
        target = null;
        for (const x of $('side').querySelectorAll('.so[data-key]')) { if (x === el) continue; const r = x.getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { target = { el: x, before: true }; break; } target = { el: x, before: false }; }
        if (target) { if (target.before) target.el.before(ind); else target.el.after(ind); }
      };
      const up = () => {
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (!on) return;
        ghost.remove(); ind.remove(); el.classList.remove('dragging'); document.body.classList.remove('dragmode');
        const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true), 0);
        if (target) fn(target.el.dataset.grp || '', target.el.dataset.key, target.before);
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    return el;
  }
  // štítok WORK s časom, kedy bola značka zapnutá: W_RRRRMMDD_HHMM
  const workTag = (it) => { const d = new Date(it.workAt || it.mtime || Date.now()), z = (n) => String(n).padStart(2, '0'); return `W_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; };
  // „Rozpracované“: všetky dokumenty so značkou WORK zo všetkých knižníc; klik otvorí dokument a prepne aj knižnicu
  function workSide(box) {
    const wk = []; for (const l of Object.values(libMetas)) for (const it of l.files || []) if (it.work) wk.push([l, it]);
    if (!wk.length) return;
    wk.sort((a, b) => (b[1].mtime || 0) - (a[1].mtime || 0));
    box.append(h('div', { class: 'ssep' }), h('div', { class: 'smodh' }, 'Rozpracované'),
      h('div', { class: 'souts' }, wk.map(([l, it]) => h('div', { class: 'so so2', title: `${l.name}: ${it.title || it.name}`, onclick: () => { try { localStorage.setItem('rd.lib', l.name); localStorage.setItem('rd.show', l.name); } catch (_) {} openScenario(it); } }, kindIc(it.kind || 'scen'), h('span', { class: 'so-t' }, h('b', {}, listTitle(it) || it.title || it.name), h('small', {}, workTag(it)), h('small', {}, l.name))))));
  }
  function renderSide() {
    const s = $('side'); const top = s.scrollTop; const dbox = $('docBox'); s.innerHTML = '';
    { const dk = dbox.querySelector('#docKind'); if (dk) { dk.innerHTML = ''; dk.append(kindIc({ cast: 'pres', prod: 'dispo', pre: 'plan' }[mod] || 'scen')); } }
    s.append(dbox);      // name of the scenario / dispositions / presentation (SxxExx + title) at the top of the side panel
    // the sidebar shows the menu of the module chosen in the top bar (Casting / Scenár / Produkcia / Archív)
    let sfold = {}; try { sfold = JSON.parse(localStorage.getItem('rd.sideFold') || '{}'); } catch (_) {}
    drawMods(); drawLibSw();
    s.append(h('div', { class: 'smodh' }, (MODS.find((x) => x[0] === mod) || MODS[1])[1]));
    const box = h('div', { class: 'sgbox' }); s.append(box);
    if (mod === 'cast') {
      box.append(h('button', { class: 'sv' + (view === 'cdir' || view === 'talent' ? ' on' : ''), title: 'Prihlášky z webu a z Excelu na jednom mieste – kliknutím sa zoznam hneď aktualizuje zo stránky', onclick: () => { cdirAuto = true; go('cdir'); } }, ico('import', 'Prihlášky'), (() => { const n = cdir ? cdir.contacts.filter((c) => c.fresh).length : 0; return n ? h('span', { class: 'tl-new', style: 'margin-left:auto' }, String(n)) : ''; })()));
      if (!cdir) cdirLoad().then(() => renderSide()).catch(() => {});
      box.append(h('button', { class: 'sv' + (view === 'presbrowser' ? ' on' : ''), title: 'Prehliadač prezentácií – podľa knižníc, oddelený od scenárov; otvoriť, zaradiť, importovať PDF', onclick: openPresBrowser }, ico('list', 'Prehliadač prezentácií')));
      box.append(h('button', { class: 'sv', title: 'Adresár postáv relácie – fotka, popis, videá; moderátori s voľbou „v každom novom scenári“', onclick: () => openDir('people') }, ico('ppl', 'Adresár postáv')));
      box.append(h('div', { class: 'ssep' }));
      box.append(h('button', { class: 'sv', title: 'Nový podnik: založí prezentáciu aj začiatok scenára', onclick: newPresentation }, ico('plus', 'Nová prezentácia')));
      if (!noScen) {
        box.append(h('button', { class: 'sv' + (view === 'people' ? ' on' : ''), title: 'Postavy tohto scenára – ukladajú sa do adresára postáv', onclick: () => go('people') }, ico('user', `Postavy (${doc.people.length})`)));
        box.append(h('button', { class: 'sv' + (view === 'venue' ? ' on' : ''), title: 'Základné údaje o podniku – počet miest, zamestnanci, poznámky', onclick: () => go('venue') }, ico('box', 'Všeobecné údaje')));
        box.append(h('button', { class: 'sv' + (view === 'pres' ? ' on' : ''), title: 'Castingová prezentácia – snímky 16:9', onclick: () => go('pres') }, ico('photo', 'Prezentácia')));
      }
      const sl = noScen ? [] : presOf().slides;
      const slMove = (from, grp, key, before) => {
        const P = presOf(), a = P.slides.findIndex((q) => q.id === from); if (a < 1) return;
        const [it] = P.slides.splice(a, 1); let j = P.slides.findIndex((q) => q.id === key); if (j < 0) { P.slides.splice(a, 0, it); return; }
        if (!before) j++; if (j < 1) j = 1; P.slides.splice(j, 0, it); pcommit(); renderSide(); if (view === 'pres') render();
      };
      if (sl.length) box.append(h('div', { class: 'souts' }, sl.map((x, i) => ((el) => (i ? sideReorder(el, x.id, (g, k, b) => slMove(x.id, g, k, b)) : (el.dataset.key = x.id, el)))(h('div', { class: 'so', title: x.title, onclick: () => { go('pres'); setTimeout(() => { const el = document.getElementById('sl-' + x.id); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); } }, 60); } },
        h('span', { class: 'dot' }), `${i + 1}. ${x.title || RDPres.KINDS[x.kind]}`)))));
      if (!noScen) box.append(h('div', { class: 'souts' }, ADD_KINDS.map(([k, lab]) => h('div', { class: 'so', title: 'Pridať snímku: ' + lab, onclick: (e) => presAdd(k, undefined, e) }, '+ ' + lab))));
      if (noScen) workSide(box);
    }
    if (mod === 'prod') {
      box.append(h('button', { class: 'sv', title: 'Nová dispozícia – z otvoreného scenára, vlastná (bez scenára) alebo z iného scenára', onclick: newDispoMenu }, ico('plus', 'Nová dispozícia')));
      if (noScen) {
        const ds = (((libMetas[actLib().toLowerCase()] || {}).files) || []).filter((f) => f.kind === 'dispo');
        if (ds.length) box.append(h('div', { class: 'souts' }, ds.slice(0, 60).map((it) => h('div', { class: 'so', title: 'Otvoriť: ' + (it.title || it.name), onclick: () => openScenario(it) }, h('span', { class: 'dot' }), it.title || it.name))));
      }
      if (!noScen) {
        // Dispozície + their days (collapsible like the groups): click a day = jump to it
        const dd = doc.dispo && doc.dispo.days.length ? doc.dispo.days : doc.days.map((d) => ({ dayId: d.id }));
        const open = !sfold.dispoDays;
        box.append(h('div', { class: 'sv-row' }, h('button', { class: 'sv dispo-nav' + (view === 'dispo' ? ' on' : ''), title: 'Dispozície – kedy a kde je zraz, presuny, program dňa, ubytovanie', onclick: () => go('dispo') }, ico('route', 'Dispozície')),
          dd.length ? h('button', { class: 'ib sv-fold' + (open ? '' : ' folded'), title: open ? 'Skryť dni dispozícií' : 'Ukázať dni dispozícií', onclick: () => { sfold.dispoDays = open; try { localStorage.setItem('rd.sideFold', JSON.stringify(sfold)); } catch (_) {} renderSide(); } }, h('span', { class: 'chev' }, '▾')) : null));
        if (dd.length && open) box.append(h('div', { class: 'souts sdispo' }, dd.map((x) => { const sd = x.dayId && doc.days.find((y) => y.id === x.dayId); const lab = (x.label || (sd && sd.label) || 'DEŇ') + (sd && sd.title ? ' – ' + sd.title : '');
          return h('div', { class: 'so', title: lab, onclick: () => { go('dispo'); setTimeout(() => { const y = x.id ? x : (doc.dispo && doc.dispo.days.find((z) => z.dayId === x.dayId)) || {}; const el = document.getElementById('dd-' + y.id); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); } }, 60); } }, h('span', { class: 'dot' + (x.dayId ? '' : ' own') }), lab, x.id || x.dayId ? wxMark(doc.kind === 'dispo' ? x.id : x.dayId || x.id) : null); })));
      }
      box.append(h('button', { class: 'sv', title: 'Archív dispozícií – dispozície archivovaných scenárov (zobraziť, PDF, prevziať štáb a autá)', onclick: () => openDispoArc() }, ico('arcdisp', 'Archív dispozícií')));
      box.append(h('button', { class: 'sv', title: 'Postavy relácie s fotkou, popisom a videami – ponúkajú sa v ďalších scenároch; moderátori s voľbou „v každom novom scenári“', onclick: () => openDir('people') }, ico('ppl', 'Adresár postáv')));
      box.append(h('button', { class: 'sv', title: 'Štáb relácie – uložený v iCloude / cloude', onclick: () => openDir('crew') }, ico('camera', 'Adresár štábu')));
      box.append(h('button', { class: 'sv', title: 'Predvolené lokácie – základňa, hotely, miesta nakrúcania; ponúkajú sa v dispozíciách', onclick: () => openDir('places') }, ico('home', 'Adresár lokácií')));
      if (!noScen) { box.append(h('button', { class: 'sv' + (view === 'lists' ? ' on' : ''), title: 'Výpisy po dňoch – postavy, kamery, zvuk, PP a rekvizity', onclick: () => go('lists') }, ico('list', 'Výpisy'))); }
      if (noScen) workSide(box);
    }
    if (mod === 'pre') {
      box.append(h('button', { class: 'sv' + (view === 'planlist' ? ' on' : ''), onclick: () => go('planlist') }, ico('library', 'Kalendáre')));
      if (!noScen && doc.kind === 'plan') box.append(h('button', { class: 'sv' + (view === 'plan' ? ' on' : ''), onclick: () => go('plan') }, ico('calendar', 'Kalendár výrob')));
      if (!noScen && doc.kind === 'plan') box.append(h('button', { class: 'sv' + (view === 'planrep' ? ' on' : ''), title: 'Výpis: v ktoré dni mesiaca sú výroby – vyberiete, čo bude vo výpise', onclick: () => go('planrep') }, ico('list', 'Výpis')));
      box.append(h('button', { class: 'sv', onclick: () => newPlan(actLib()) }, ico('plus', 'Nový kalendár')));
      box.append(h('button', { class: 'sv', onclick: async () => { await newPlan(actLib()); planImportFile(); } }, ico('import', 'Importovať')));
      workSide(box); s.scrollTop = top; icons(s); return;
    }
    if (mod === 'log') {
      box.append(h('button', { class: 'sv' + (view === 'logger' ? ' on' : ''), onclick: () => go('logger') }, ico('link', 'Timecode Logger')));
      box.append(h('button', { class: 'sv', title: 'Otvoriť aplikáciu Timecode Logger', onclick: openLoggerApp }, ico('open', 'Otvoriť TC Logger')));
      box.append(h('button', { class: 'sv', title: 'Uložiť kópiu otvoreného scenára pre Timecode Logger', onclick: exportToLogger }, ico('up', 'Export do TC Loggera')));
      box.append(h('button', { class: 'sv', title: 'Načítať scenár s logmi z Timecode Loggera', onclick: importFromLogger }, ico('import', 'Import z TC Loggera')));
      workSide(box); s.scrollTop = top; icons(s); return;
    }
    if (mod === 'scen' && noScen) {
      // no scenario open: the episodes of the chosen library (newest first) – click = open, or start a new one
      const lib = actLib(), L = libMetas[lib.toLowerCase()], all = (L && L.files) || [];
      const cnt = { pres: all.filter((x) => x.kind === 'pres').length, scen: all.filter((x) => !x.kind || x.kind === 'scen').length, dispo: all.filter((x) => x.kind === 'dispo').length, log: all.filter((x) => x.kind === 'log').length };
      const PV = [['all', 'Všetko', 'folder', all.length], ['pres', 'Prezentácie', 'photo', cnt.pres], ['scen', 'Scenáre', 'film', cnt.scen], ['dispo', 'Dispozície', 'route', cnt.dispo], ['log', 'Logy', 'list', cnt.log], ['arc', 'Archív', 'archive', null]];
      for (const [k, lab, ic, n] of PV.filter((x) => ({ pres: 'cast', dispo: 'prod', log: 'log' }[x[0]] ? modOn({ pres: 'cast', dispo: 'prod', log: 'log' }[x[0]]) : true))) box.append(h('button', { class: 'sv' + (view === 'projects' && projView === k ? ' on' : ''), title: 'Ukázať v knižnici: ' + lab.toLowerCase(), onclick: () => setProjView(k) }, ico(ic, lab), n != null ? h('span', { class: 'note-s', style: 'margin-left:auto' }, String(n)) : null));
      box.append(h('div', { class: 'ssep' }));
      if (lib) {
        box.append(h('button', { class: 'sv', title: `Nový scenár (epizóda) v knižnici ${lib}`, onclick: () => newScenario(lib) }, ico('plus', 'Nový scenár')));
        if (modOn('cast')) box.append(h('button', { class: 'sv', title: 'Nová prezentácia', onclick: () => newPresentation() }, ico('plus', 'Nová prezentácia')));
        if (modOn('prod')) box.append(h('button', { class: 'sv', title: 'Nová dispozícia', onclick: () => newDispoMenu() }, ico('plus', 'Nová dispozícia')));
      }
      workSide(box);
      s.scrollTop = top; icons(s); return;
    }
    if (mod === 'scen') {
      box.append(h('button', { class: 'sv' + (view === 'ai' ? ' on' : ''), title: 'Zadanie pre AI a generovanie scenára z mustry, konceptu, archívu, prezentácie a prepisov videí', onclick: () => go('ai') }, ico('star', 'AI')));
      box.append(h('button', { class: 'sv' + (view === 'muster' ? ' on' : ''), title: 'Základný vzor výroby – všeobecný scenár; import a export PDF, Excel, Word', onclick: () => go('muster') }, ico('doc', 'Mustra')));
      box.append(h('button', { class: 'sv' + (view === 'concept' ? ' on' : ''), title: 'Nápady v odrážkach – základ scenára aj pre AI', onclick: () => go('concept') }, ico('spark', 'Koncept')));
      box.append(h('button', { class: 'sv' + (view === 'head' ? ' on' : ''), onclick: () => go('head') }, ico('doc', 'Úvod a hlavička')));
      box.append(h('button', { class: 'sv' + (view === 'people' ? ' on' : ''), onclick: () => go('people') }, ico('user', `Postavy (${doc.people.length})`)));
      box.append(h('button', { class: 'sv' + (view === 'all' ? ' on' : ''), title: 'Celý otvorený scenár – všetky dni za sebou v jednom rolovaní', onclick: () => go('all') }, ico('film', 'Scenár')));
      box.append(h('button', { class: 'sv', title: 'Adresár postáv relácie – fotka, popis, videá; moderátori s voľbou „v každom novom scenári“', onclick: () => openDir('people') }, ico('ppl', 'Adresár postáv')));
      box.append(h('button', { class: 'sv' + (view === 'lists' ? ' on' : ''), title: 'Výpisy po dňoch – postavy, kamery, zvuk, PP a rekvizity', onclick: () => go('lists') }, ico('check', 'Výpisy')));
      box.append(h('button', { class: 'sv', title: 'Scenár lite – text scén skrátený na kľúčové body; hlavička, kamery, účinkujúci, ciele a poznámky ostanú; výsledok je PDF', onclick: () => openLite() }, ico('list', 'Scenár lite')));
    }
    if (mod !== 'scen') { s.scrollTop = top; icons(s); return; }
    const days = h('div', { class: 'sdays' });
    for (const d of doc.days) {
      const map = RD.crewMap(d);
      const outs = h('div', { class: 'souts' });
      for (const b of d.blocks) {
        const info = map.get(b.id);
        const dot = h('span', { class: 'dot', style: info && info.inside && b.crew && RD.CREW_COLORS[b.crew] ? `background:${RD.CREW_COLORS[b.crew]}` : '' });
        const label = b.type === 'split' || b.type === 'merge' ? (b.title || RD.BLOCK_TYPES[b.type].short) : b.type === 'band' ? RD.bandText(doc, b) : b.type === 'slate' ? 'KLAPKA' + (b.tc ? ' ' + b.tc : '') : (b.time ? b.time + ' ' : '') + (b.title || '(bez názvu)');
        const so = h('div', { class: 'so ' + b.type + (b.type === 'band' ? ' c-' + (b.color || 'red') : ''), title: label, onclick: () => go(d.id, b.id) }, b.type === 'split' || b.type === 'merge' || b.type === 'band' ? null : dot, label);
        so.dataset.grp = d.id;
        outs.append(sideReorder(so, b.id, (tg, tk, before) => {
          const td = doc.days.find((x) => x.id === tg); if (!td) return;
          const k = d.blocks.indexOf(b); if (k < 0) return; d.blocks.splice(k, 1);
          let j = td.blocks.findIndex((x) => x.id === tk); if (j < 0) { d.blocks.splice(k, 0, b); return; }
          if (!before) j++; td.blocks.splice(j, 0, b); if (td !== d && b.crew) b.crew = '';
          commit(b); renderMain(); renderSide();
        }));
      }
      const dchk = d.unassigned ? null : h('input', { type: 'checkbox', class: 'sday-done', checked: !!d.done, title: d.done ? 'Hotovo a uzamknuté – import ho nezmení (kliknutím zrušíte)' : 'Označiť deň ako hotový a uzamknúť – import ho potom nezmení', onclick: (e) => e.stopPropagation(), onchange: (e) => setDone(d, e.target.checked) });
      days.append(h('div', { class: 'sday' + (d.unassigned ? ' unas' : '') + (d.done ? ' done' : '') }, h('div', { class: 'sdayh' }, dchk, h('button', { class: 'sv' + (view === d.id ? ' on' : ''), onclick: () => go(d.id) }, h('span', { class: 'sday-l' }, d.label || 'DEŇ', wxMark(d.id)), h('small', {}, d.title ? d.title : '')), d.unassigned || !d.done ? null : h('button', { class: 'ib sday-lock' + (d.lock ? ' on' : ''), title: d.lock ? 'Uzamknuté – import deň nezmení (kliknutím odomknete)' : 'Odomknuté – kliknutím uzamknete', onclick: (e) => { e.stopPropagation(); setLock(d, !d.lock); } }, ico(d.lock ? 'lock' : 'lock')), h('button', { class: 'ib smore', title: 'Deň – posunúť, vymazať…', onclick: (e) => dayMenu(e, d) }, ico('more'))), outs));
    }
    s.append(days, h('button', { class: 'sadd', onclick: addDay }, ico('plus', 'Pridať blok/deň')));
    s.scrollTop = top; icons(s);
  }
  // ---------- search in the open scenario ----------
  let findQ = '';
  const fnorm = (t) => String(t || '').normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const plain = (t) => String(t || '').replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  function textsOf(o, out, depth) {
    if (depth > 5 || o == null) return out;
    if (typeof o === 'string') { if (!/^(data:|blob:)/.test(o) && o.length < 20000) out.push(plain(o)); return out; }
    if (Array.isArray(o)) { for (const x of o) textsOf(x, out, depth + 1); return out; }
    if (typeof o === 'object') for (const k of Object.keys(o)) if (!/^(id|m|crop|src|url|type|color|crew|status|gone|tc|at|people|cams|sound)$/.test(k)) textsOf(o[k], out, depth + 1);
    return out;
  }
  function findHits(q) {
    const n = fnorm(q.trim()); if (!n) return [];
    const hits = [];
    const hit = (txt) => { const t = String(txt || '').normalize('NFC'), i = fnorm(t).indexOf(n); if (i < 0) return null; let a = Math.max(0, i - 40); if (a) { const sp = t.indexOf(' ', a); if (sp > 0 && sp < i) a = sp + 1; } return [(a ? '…' : '') + t.slice(a, i).replace(/^[·\s]+/, ''), t.slice(i, i + n.length), t.slice(i + n.length, i + n.length + 70) + (i + n.length + 70 < t.length ? '…' : '')]; };
    const people = new Map(doc.people.map((x) => [x.id, x.name || '']));
    for (const d of doc.days) {
      const dl = (d.label || 'DEŇ') + (d.title ? ' – ' + d.title : '');
      { const m = hit(dl); if (m) hits.push({ where: dl, m, go: () => go(d.id) }); }
      for (const b of d.blocks) {
        const label = b.type === 'slate' ? 'KLAPKA' : (b.time ? b.time + ' ' : '') + (b.title || (RD.BLOCK_TYPES[b.type] || {}).short || '');
        const txt = textsOf(b, [], 0).concat((b.people || []).map((id) => people.get(id) || '')).filter(Boolean).join(' · ');
        const m = hit(txt); if (m) hits.push({ where: (d.label || 'DEŇ') + ' › ' + label, m, go: () => go(d.id, b.id) });
        if (hits.length >= 200) return hits;
      }
    }
    for (const q2 of doc.people) { const m = hit(textsOf(q2, [], 0).join(' · ')); if (m) hits.push({ where: 'Postavy › ' + (q2.name || ''), m, go: () => go('people') }); }
    { const rest = Object.assign({}, doc, { days: [], people: [], dispo: null, gone: null, pres: null, venue: null }); const m = hit(textsOf(rest, [], 0).join(' · ')); if (m) hits.push({ where: 'Úvod a hlavička', m, go: () => go('head') }); }
    if (doc.dispo) { const m = hit(textsOf(doc.dispo, [], 0).join(' · ')); if (m) hits.push({ sec: 'dispo', where: 'Dispozície', m, go: () => go('dispo') }); }
    { const P = doc.pres, sl = P && P.slides ? P.slides : [];
      sl.forEach((x, i) => { const m = hit(textsOf(x, [], 0).join(' · ')); if (m) hits.push({ sec: 'pres', where: 'Snímka ' + (i + 1) + (x.title ? ' › ' + x.title : ''), m, go: () => go('pres') }); });
      if (doc.venue) { const m = hit(textsOf(doc.venue, [], 0).join(' · ')); if (m) hits.push({ sec: 'pres', where: 'Všeobecné údaje', m, go: () => go('pres') }); } }
    for (const x of hits) if (!x.sec) x.sec = 'scen';
    return hits;
  }
  // search outside the open scenario: archive of scenarios, archive of dispositions, presentations of all libraries (async, cached)
  const findSnip = (txt, n) => { const t = String(txt || '').normalize('NFC'), i = fnorm(t).indexOf(n); if (i < 0) return null; let a = Math.max(0, i - 40); if (a) { const sp = t.indexOf(' ', a); if (sp > 0 && sp < i) a = sp + 1; } return [(a ? '…' : '') + t.slice(a, i), t.slice(i, i + n.length), t.slice(i + n.length, i + n.length + 70)]; };
  const castFull = new Map();
  async function findFar(q) {
    const n = fnorm(q.trim()), out = { arc: [], darc: [], lib: [] }; if (!n) return out;
    try {
      for (const it of await archiveList(false)) {
        const T = await arcText(it); if (!T || !T.txt.includes(n)) continue;
        const nm = (it.show ? it.show + ' › ' : '') + (it.title || it.name || '');
        const sc = T.scenes.find((x) => x.txt.includes(n));
        const m = (sc && findSnip(sc.raw, n)) || findSnip(it.title || '', n) || ['', q.trim(), ''];
        out.arc.push({ where: nm + (sc ? ' – ' + sc.where : ''), m, go: () => { toggleArc(true); arcShow = it; renderArc(); } });
        if (out.arc.length >= 30) break;
      }
    } catch (_) {}
    try {
      for (const x of await darcLoad()) {
        const m = findSnip(textsOf(x.p || x, [], 0).join(' · '), n); if (!m) continue;
        out.darc.push({ where: (x.show ? x.show + ' › ' : '') + (x.title || ''), m, go: () => openDispoArc() });
        if (out.darc.length >= 30) break;
      }
    } catch (_) {}
    try {
      if (Host.libTree && Host.castingList && Host.castingRead) {
        for (const l of (await Host.libTree()).filter((z) => !z.archive)) for (const c of await Host.castingList({ show: l.name })) {
          const k = c.path + '|' + (c.mtime || 0);
          if (!castFull.has(k)) { let t = ''; try { const j = JSON.parse(await Host.castingRead({ path: c.path })); t = textsOf({ t: j.title, pr: j.pres, v: j.venue, pe: j.people, pl: j.place }, [], 0).join(' · '); } catch (_) {} castFull.set(k, t); }
          const m = findSnip(castFull.get(k), n) || findSnip(c.name || '', n); if (!m) continue;
          out.lib.push({ where: l.name + ' › ' + (c.name || ''), m, go: () => openOneCast(Object.assign({ show: l.name }, c)) });
          if (out.lib.length >= 30) break;
        }
      }
    } catch (_) {}
    return out;
  }
  async function openOneCast(c) {
    try {
      const j = JSON.parse(await Host.castingRead({ path: c.path }));
      const tree = await Host.libTree(); const own = tree.flatMap((l) => l.files || []).find((x) => j.id && x.id === j.id);
      if (own) { await openScenario(own); go('pres'); return; }
      clearTimeout(saveT); if (dirty) await save();
      start({ text: '', isNew: true, show: c.show });
      doc.title = j.title || c.name; if (j.place) doc.place = j.place; if (j.venue) doc.venue = j.venue; if (j.season) doc.season = j.season; if (j.episode) doc.episode = j.episode;
      if (Array.isArray(j.people)) doc.people = j.people; if (j.pres) doc.pres = j.pres; if (j.presColor) doc.presColor = j.presColor;
      commit(doc); setMod('cast'); go('pres'); toast(`Prezentácia „${doc.title}“ je otvorená.`);
    } catch (e) { toast('Prezentáciu sa nepodarilo otvoriť: ' + e.message); }
  }
  // ikonka druhu dokumentu: scenár = film, dispozície = trasa, prezentácia = fotka (rovnaké farby ako moduly)
  const KINDS_IC = { scen: ['film', 'Scenár'], dispo: ['route', 'Dispozície'], pres: ['photo', 'Prezentácia'], log: ['list', 'Scenár s logmi z TC Loggera'], plan: ['calendar', 'Kalendár výrob'] };
  const kindIc = (k) => h('span', { class: 'kic k-' + k, title: KINDS_IC[k][1] }, ico(KINDS_IC[k][0]));
  const FSEC = [['scen', 'Scenár'], ['dispo', 'Dispozície'], ['pres', 'Prezentácia'], ['arc', 'Archív scenárov'], ['darc', 'Archív dispozícií'], ['lib', 'Prezentácie v knižniciach']];
  let findTok = 0, findT = 0;
  function drawFind(box) {
    box.innerHTML = '';
    if (!findQ.trim()) return;
    const tok = ++findTok, q = findQ;
    const local = findHits(q), secs = {}; for (const x of local) (secs[x.sec] = secs[x.sec] || []).push(x);
    const sum = h('div', { class: 'fcount' });
    const wrap = h('div', {});
    box.append(sum, wrap);
    const paint = (far) => {
      if (tok !== findTok) return;
      wrap.innerHTML = '';
      const all = Object.assign({}, secs, far || {}); let total = 0;
      for (const [k, name] of FSEC) {
        const arr = all[k]; if (!arr || !arr.length) continue; total += arr.length;
        wrap.append(h('div', { class: 'fsec' }, h('b', {}, kindIc({ scen: 'scen', dispo: 'dispo', pres: 'pres', arc: 'scen', darc: 'dispo', lib: 'pres' }[k] || 'scen'), name), h('small', {}, String(arr.length))));
        for (const x of arr) wrap.append(h('button', { class: 'fhit', onclick: () => { closeFind(); x.go(); } }, h('b', {}, x.where), h('span', {}, x.m[0], h('mark', {}, x.m[1]), x.m[2])));
      }
      sum.textContent = total ? `${total} ${total === 1 ? 'výsledok' : total < 5 ? 'výsledky' : 'výsledkov'}${far ? '' : ' · hľadám aj v archíve a knižniciach…'}` : (far ? 'Nič sa nenašlo' : 'Hľadám aj v archíve a knižniciach…');
    };
    paint(null);
    clearTimeout(findT);
    findT = setTimeout(async () => { const far = await findFar(q); paint(far); }, 350);
  }
  // the search field in the top bar (on a phone a magnifier that opens the field over the bar); results drop down under it
  function showFind() { const pop = $('findPop'); drawFind(pop); pop.hidden = !findQ.trim(); $('findWrap').classList.toggle('has', !!findQ); }
  function closeFind() { $('findPop').hidden = true; document.body.classList.remove('find-open'); }
  function openFind() {
    if (view === 'projects' && !noScen) go(doc.days.length ? 'all' : 'head');
    document.body.classList.add('find-open');
    const f = $('findIn'); f.focus(); f.select(); showFind();      // synchronously – iOS opens the keyboard only inside the tap
  }
  // history of the pages visited (top-bar back / forward); an entry of another scenario is skipped unless the page does not depend on one
  const nav = { list: [], i: -1, busy: false }, navFree = (v) => ['projects', 'presbrowser', 'talent', 'cdir', 'noscen', 'logger'].includes(v);
  function navPush(v, blockId) {
    if (nav.busy) return;
    const e = { v, b: blockId || null, mod, doc: doc && doc.id }, c = nav.list[nav.i];
    if (c && c.v === e.v && c.doc === e.doc && !e.b) return;
    nav.list.splice(nav.i + 1); nav.list.push(e); if (nav.list.length > 60) nav.list.shift(); nav.i = nav.list.length - 1; navBtns();
  }
  const navOk = (e) => !!e;
  function navBtns() {
    const b = $('navBack'), f = $('navFwd'); if (b) b.disabled = nav.i <= 0; if (f) f.disabled = nav.i >= nav.list.length - 1;
  }
  async function navStep(d) {
    if (nav.busy) return;
    for (let k = nav.i + d; k >= 0 && k < nav.list.length; k += d) {
      const e = nav.list[k]; if (!navOk(e)) continue;
      nav.busy = true;
      try {
        if (!navFree(e.v) && e.doc !== doc.id) {      // the page belongs to another scenario → open it first
          let it = null; try { it = ((await Host.libTree()) || []).flatMap((l) => l.files || []).find((x) => x.id === e.doc); } catch (_) {}
          if (!it || !it.path) continue;
          clearTimeout(saveT); if (dirty) await save();
          const r = await Host.openHere({ path: it.path }); if (!r || !r.text) continue; start(r);
        }
        nav.i = k; mod = e.mod || mod; go(e.v, e.b);
      } catch (er) { toast(er.message); } finally { nav.busy = false; } navBtns(); return;
    }
  }
  function go(v, blockId) {
    if (noScen && needsScen(v)) { const tm = modOf(v); v = noScenView(tm); blockId = null; if (v === 'projects') { mod = tm; keepMod(); } }      // nothing open: the module shows its library page
    if (view === 'all' && blockId && doc.days.some((d) => d.id === v)) v = 'all';     // the whole scenario stays, it just scrolls to the block
    if (!nav.list.length && !nav.busy) { nav.list.push({ v: view, b: null, mod, doc: doc && doc.id }); nav.i = 0; }
    view = v; document.body.classList.remove('side-open'); navPush(v, blockId);
    if (document.body.classList.contains('arc-on')) toggleArc(false);      // the full-screen archive does not stay over the page the user went to
    if (v !== 'projects' && modOf(v) !== mod) { mod = modOf(v); keepMod(); }
    if (v === 'dispo') wxFresh = true;
    render();
    if (blockId) setTimeout(() => { const el = document.querySelector(`.blk[data-id="${blockId}"]`); if (el) { el.scrollIntoView({ block: 'center' }); setActive(blockId); el.classList.add('flash'); } }, 30);
    else $('main').scrollTop = 0;
  }
  function addDay() {
    const n = doc.days.length;
    const last = doc.days[n - 1];
    const m = last && /(\d+)/.exec(last.label);
    const d = RD.newDay(m ? last.label.replace(/\d+/, Number(m[1]) + 1) : 'DEŇ ' + n);
    if (last && last.date) { const t = new Date(last.date + 'T12:00:00'); t.setDate(t.getDate() + 1); d.date = t.toISOString().slice(0, 10); }
    d.blocks.push(applySceneDefaults(RD.newBlock('scene')));
    const u = unasDay(); if (u) doc.days.splice(doc.days.indexOf(u), 0, d); else doc.days.push(d); commit(d); go(d.id);
  }

  // ---------- main ----------
  function render() { if (noScen && needsScen(view)) view = noScenView(mod); setTitle(); renderSide(); renderMain(); }
  // Produkcia without an open scenario: the address books work, dispozície and výpisy belong to a scenario
  function viewNoScen() {
    const lib = actLib();
    const list = h('div', { class: 'arc-list' });
    const draw = () => {
      list.innerHTML = '';
      const L = libMetas[lib.toLowerCase()], ds = ((L && L.files) || []).filter((f) => f.kind === 'dispo');
      if (!ds.length) { list.append(h('p', { class: 'note-s' }, lib ? 'V tejto knižnici zatiaľ nie je žiadna samostatná dispozícia.' : 'Vyberte knižnicu vľavo hore.')); return; }
      for (const it of ds) list.append(h('div', { class: 'arc-item' }, h('b', {}, it.title || it.name), h('small', {}, [it.ep, it.mtime ? new Date(it.mtime).toLocaleDateString('sk-SK') : ''].filter(Boolean).join(' · ')),
        h('button', { class: 'pc-open', onclick: () => openScenario(it) }, 'Otvoriť')));
    };
    libRefresh().then(draw); draw();
    return h('div', { class: 'page' }, h('div', { class: 'card' },
      h('h3', {}, 'Dispozície' + (lib ? ' – ' + lib : '')),
      h('p', { class: 'note-s' }, 'Dispozícia je samostatný dokument. Založte novú (vlastnú, alebo z dní a scén scenára, na ktorý sa naviaže), alebo otvorte existujúcu. Adresár štábu a lokácií funguje aj bez nej.'),
      h('div', { class: 'btns' },
        lib ? h('button', { class: 'pri', onclick: newDispoMenu }, ico('plus', 'Nová dispozícia')) : null,
        h('button', { onclick: () => openDir('crew') }, ico('camera', 'Adresár štábu')),
        h('button', { onclick: () => openDir('places') }, ico('home', 'Adresár lokácií')))),
      h('div', { class: 'card' }, h('h3', {}, 'Dispozície knižnice'), list));
  }
  // ---------- Koncept (module Scenár): ideas in bullet points + photos, in fields of your own; the base for AI ----------
  const CONCEPT_DEF = ['Obsahový koncept', 'Prestavba', 'Nápady na scény'];
  const newItem = (text, lvl) => ({ id: RD.rid('i'), text: text || '', lvl: lvl || 0 });
  function conceptOf() {
    if (!doc.concept) doc.concept = { m: 0, sections: CONCEPT_DEF.map((t) => ({ id: RD.rid('k'), title: t, items: [newItem()], photos: [] })) };
    if (!doc.concept.sections.some((x) => x.kind === 'links') && !doc.concept.linksAdded) { doc.concept.linksAdded = true; doc.concept.sections.push({ id: RD.rid('k'), title: 'ODKAZY', kind: 'links', items: [], photos: [], urls: [] }); }
    if (!doc.concept.sections.some((x) => x.kind === 'pres') && !doc.concept.presAdded) { doc.concept.presAdded = true; doc.concept.sections.push({ id: RD.rid('k'), title: 'PREZENTÁCIA', kind: 'pres', items: [], photos: [], link: null, file: null }); }      // nové pole sa pridá raz každému konceptu
    return doc.concept;
  }
  const ccommit0 = () => { doc.concept.m = Date.now(); commit(doc, { side: false }); };
  const ccommit = ccommit0;
  function viewConcept() {
    const C = conceptOf();
    const page = h('div', { class: 'page concept' });
    page.append(h('div', { class: 'card cbar' },
      h('div', { class: 'cbar-t' }, h('h3', {}, 'Koncept'), h('p', { class: 'note-s' }, 'Nápady v odrážkach – z nich sa dá postaviť scenár (aj cez AI). Enter = nová odrážka, Tab = odsadiť, ⇧Tab = späť, Backspace v prázdnej odrážke ju zmaže.')),
      h('div', { class: 'btns' },
        h('button', { title: 'Skopíruje koncept, postavy a vzory zo starých scenárov s pokynmi – vložíte do Clauda alebo inej AI, odpoveď vložíte späť', onclick: () => openAiCopy() }, ico('copy', 'Skopírovať pre AI')),
        h('button', { class: 'pri', title: 'AI priamo v aplikácii (API kľúč v Nastaveniach › AI) – postaví scenár, ukáže náhľad, schválite alebo dáte prerobiť', onclick: () => openAiCreate() }, ico('spark', 'Vytvoriť cez AI')))));
    // ⌘A v koncepte označí VŠETKY polia (inak označí iba jedno textové pole), ⌘C potom skopíruje celý koncept
    let allSel = false;
    const clearAll = () => { allSel = false; page.classList.remove('allsel'); };
    const onKey = (e) => {
      if (!page.isConnected) { document.removeEventListener('keydown', onKey, true); document.removeEventListener('copy', onCopy, true); document.removeEventListener('mousedown', onDown, true); return; }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'a' && page.contains(e.target)) { e.preventDefault(); allSel = true; page.classList.add('allsel'); getSelection().removeAllRanges(); }
      else if (allSel && !(e.metaKey || e.ctrlKey) && e.key.length === 1) clearAll();
      else if (e.key === 'Escape') clearAll();
    };
    const onCopy = (e) => { if (!allSel || !page.isConnected) return; e.preventDefault(); e.clipboardData.setData('text/plain', conceptPlain()); toast('Celý koncept je v schránke.'); };
    const onDown = () => { if (allSel) clearAll(); };
    document.addEventListener('keydown', onKey, true); document.addEventListener('copy', onCopy, true); document.addEventListener('mousedown', onDown, true);
    for (const sec of C.sections) page.append(conceptSection(sec));
    page.append(h('button', { class: 'sadd', onclick: async () => {
      const r = await ask('Nové pole konceptu', [{ label: 'Názov', ph: 'napr. Prestavba, Menu, Kampaň' }]); if (!r || !r[0].trim()) return;
      C.sections.push({ id: RD.rid('k'), title: r[0].trim(), items: [newItem()], photos: [] }); ccommit(); renderMain();
      setTimeout(() => { const l = $('main').querySelectorAll('.csec'); const t = l[l.length - 1] && l[l.length - 1].querySelector('textarea'); if (t) t.focus(); }, 30);
    } }, ico('plus', 'Pridať pole')));
    if (!C.sections.some((x) => x.kind === 'pres')) page.append(h('button', { class: 'sadd', onclick: () => { C.sections.push({ id: RD.rid('k'), title: 'PREZENTÁCIA', kind: 'pres', items: [], photos: [], link: null, file: null }); ccommit(); renderMain(); } }, ico('plus', 'Pridať pole Prezentácia')));
    if (!C.sections.some((x) => x.kind === 'links')) page.append(h('button', { class: 'sadd', onclick: () => { C.sections.push({ id: RD.rid('k'), title: 'ODKAZY', kind: 'links', items: [], photos: [], urls: [] }); ccommit(); renderMain(); } }, ico('plus', 'Pridať pole Odkazy')));
    return page;
  }
  // ---------- Mustra (modul Scenár): základný vzor výroby – všeobecný scenár v poliach s odrážkami; import, úpravy, export PDF / Excel / Word ----------
  // Mustra je spoločná pre knižnicu: <knižnica>/mustra.json (01 LIBRARY), nie v scenári
  let MU = null, muLib = null, muTimer = 0;
  const muFile = () => '01 LIBRARY/' + (muLib || 'Bez relácie') + '/mustra.json';
  const muLibNow = () => actLib() || String(doc.show || '').normalize('NFC').trim();
  function muClean(M) { M = M || RDMuster.blank(); if (!Array.isArray(M.sections)) M.sections = []; for (const s of M.sections) { if (!s.photos) s.photos = []; if (!Array.isArray(s.items)) s.items = []; if (!s.items.length) s.items.push(newItem()); } return M; }
  async function muLoad() {
    muLib = muLibNow(); let M = null;
    try { const t = await Host.sharedRead({ name: muFile() }); if (t) M = JSON.parse(t); } catch (_) {}
    if (!M && doc.muster && doc.muster.sections && doc.muster.sections.some((x) => x.items.some((i) => i.text))) M = JSON.parse(JSON.stringify(doc.muster));   // prevzatie z predošlej verzie (mustra v scenári)
    MU = muClean(M);
  }
  function muSave() {
    clearTimeout(muTimer); const lib = muLib, M = MU, name = muFile();
    muTimer = setTimeout(() => { try { Host.sharedWrite({ name, text: JSON.stringify(Object.assign({ format: 'rundown-companion-mustra', version: 1 }, M)) }); } catch (_) {} }, 500);
  }
  const musterOf = () => MU;
  const mcommit = () => { muClean(MU); MU.m = Date.now(); muSave(); };
  const musterName = () => (MU && MU.title) || ('Mustra ' + (muLib || '')).trim();
  // scenár (dni a bloky) → polia mustry: deň = pole, blok = odrážka, jeho text = pododrážky
  function musterFromProject(p) {
    const plain = (h2) => String(RD.htmlToText ? RD.htmlToText(h2 || '') : (h2 || '')).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const secs = [];
    for (const d of p.days) {
      const items = [];
      for (const b of d.blocks) {
        const t = [b.time, b.title].filter(Boolean).join(' ').trim() || (b.type === 'note' ? 'Poznámka' : '');
        if (t) items.push({ id: RD.rid('i'), text: t, lvl: 0 });
        for (const line of plain(b.text)) items.push({ id: RD.rid('i'), text: line.replace(/^[-•–*]\s*/, ''), lvl: t ? 1 : 0 });
        for (const f of (b.fields || [])) if (f.text && String(f.text).trim()) items.push({ id: RD.rid('i'), text: (f.label ? f.label + ': ' : '') + plain(f.text).join(' '), lvl: 1 });
      }
      if (items.length) secs.push({ id: RD.rid('k'), title: d.label || d.title || 'Pole', items, photos: [] });
    }
    return secs;
  }
  async function musterImport() {
    const inp = h('input', { type: 'file', accept: '.pdf,.docx,.pages,.txt,.rtf,.xlsx,.md,.rundown', hidden: true });
    document.body.append(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      toast('Čítam mustru…');
      try {
        let secs = [];
        if (/\.xlsx$/i.test(f.name)) { const sh = await window.RDDispImport.xlsxSheets(await f.arrayBuffer()); secs = RDMuster.parse(RDMuster.fromRows(sh.flatMap((x) => x.rows))); }
        else {
          const r = await window.RDImport.read(f);       // rovnako ako pri bežnom scenári
          let p = null;
          try {
            if (r.json) p = RD.normalize(r.text);
            else if (r.buf) { const pages = await window.RDImport.pdfLayout(r.buf.slice(0)); p = window.RDImport.layoutToProject(pages, RD, r.name); }
            else if (isFormat(r.text)) p = RD.fromText(r.text, blankLike()).project;
          } catch (_) { p = null; }
          if (p) secs = musterFromProject(p);
          if (!secs.length) secs = RDMuster.parse(String(r.text || '').split(/\r?\n/));
        }
        if (!secs.length || !secs.some((x) => x.items.some((i) => i.text))) { toast('V súbore som nenašiel text.'); return; }
        const cur = musterOf(), has = cur.sections.some((x) => x.items.some((i) => i.text.trim()));
        const apply = (replace) => { const before = JSON.stringify(MU); if (replace) cur.sections = secs; else cur.sections.push(...secs); if (!cur.title) cur.title = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' '); mcommit(); renderMain(); toast(`Mustra načítaná: ${secs.length} polí.`, { label: 'Vrátiť', fn: () => { MU = muClean(JSON.parse(before)); mcommit(); renderMain(); } }); };
        if (!has) { apply(true); return; }
        dialog('Importovať do mustry', h('div', {}, h('p', {}, `V súbore „${f.name}“ je ${secs.length} polí. Mustra už niečo obsahuje.`),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); apply(true); } }, ico('refresh', 'Nahradiť mustru')), h('button', { onclick: () => { closeDialog(); apply(false); } }, ico('plus', 'Pridať na koniec')), h('button', { onclick: closeDialog }, 'Zrušiť'))));
      } catch (e) { toast('Import zlyhal: ' + e.message); }
    };
    inp.click();
  }
  async function musterExport(kind) {
    const M = musterOf(), title = musterName(), name = RD.fileBase ? RD.fileBase({ ...doc, title }) : title.replace(/[^\w\- ]+/g, '').trim();
    try {
      if (kind === 'pdf') { await xPdf('muster', { html: RDMuster.html(M, { title, sub: doc.show || '', color: RD.themeColor ? RD.themeColor(doc) : '#3B4D6B' }), name: name + '.pdf', footer: title }); toast('Mustra je uložená (PDF).'); }
      else if (kind === 'xlsx') { await xFile('muster', 'xlsx', { name: name + '.xlsx', base64: Host.b64(RDMuster.xlsx(M, { title })), mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); toast('Mustra je uložená (Excel).'); }
      else { await xFile('muster', 'docx', { name: name + '.docx', base64: Host.b64(RDMuster.docx(M, { title })), mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); toast('Mustra je uložená (Word / Pages).'); }
    } catch (e) { toast('Export zlyhal: ' + e.message); }
  }
  function viewMuster() {
    const page = h('div', { class: 'page concept muster' });
    if (!MU || muLib !== muLibNow()) { page.append(h('p', { class: 'note-s' }, 'Načítavam mustru…')); muLoad().then(() => { if (view === 'muster') renderMain(); }); return page; }
    const M = musterOf();
    page.append(h('div', { class: 'card cbar' },
      h('div', { class: 'cbar-t' }, h('h3', {}, 'Mustra'), h('p', { class: 'note-s' }, 'Základný vzor výroby – všeobecný scenár, z ktorého vychádzate pri každej epizóde. Enter = nová odrážka, Tab = odsadiť, ⇧Tab = späť. Vložiť sa dá z PDF, Wordu, textu alebo Excelu; exportovať do PDF, Excelu a Wordu (otvorí aj Pages).')),
      h('div', { class: 'btns' },
        h('button', { onclick: musterImport }, ico('import', 'Importovať')),
        h('button', { title: 'PDF', onclick: () => musterExport('pdf') }, ico('export', 'PDF')),
        h('button', { title: 'Excel (.xlsx)', onclick: () => musterExport('xlsx') }, ico('doc', 'Excel')),
        h('button', { title: 'Word (.docx) – otvorí aj Apple Pages', onclick: () => musterExport('docx') }, ico('envelope', 'Word / Pages')),
        expOn('muster').length > 1 ? h('button', { class: 'pri', title: 'Predvolené formáty z Nastavenia › Export', onclick: () => expAll('muster', { pdf: () => musterExport('pdf'), xlsx: () => musterExport('xlsx'), docx: () => musterExport('docx') }) }, ico('down', `Exportovať: ${expNames('muster')}`)) : null)));
    page.append(h('div', { class: 'card' }, h('input', { class: 'ctitle', value: M.title || '', placeholder: 'Názov mustry (napr. Základná mustra výroby)', style: 'width:100%', oninput: (e) => { M.title = e.target.value; mcommit(); } })));
    for (const sec of M.sections) page.append(conceptSection(sec, M, mcommit, true));
    page.append(h('button', { class: 'sadd', onclick: async () => {
      const r = await ask('Nové pole mustry', [{ label: 'Názov', ph: 'napr. Príprava, Nakrúcanie, Postprodukcia' }]); if (!r || !r[0].trim()) return;
      M.sections.push({ id: RD.rid('k'), title: r[0].trim(), items: [newItem()], photos: [] }); mcommit(); renderMain();
      setTimeout(() => { const l = $('main').querySelectorAll('.csec'); const t = l[l.length - 1] && l[l.length - 1].querySelector('textarea'); if (t) t.focus(); }, 30);
    } }, ico('plus', 'Pridať pole')));
    return page;
  }
  // ---------- pole ODKAZY v Koncepte: odkazy na Nextcloud / Vimeo / YouTube / Disk … ----------
  const svcOf = (u) => {
    const x = String(u || '').toLowerCase(), nc = String((doc.nextcloud && doc.nextcloud.url) || '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (/(^|\/\/|\.)(youtube\.com|youtu\.be)/.test(x)) return 'YouTube';
    if (/vimeo\.com/.test(x)) return 'Vimeo';
    if (/\/(index\.php\/)?s\/[A-Za-z0-9]+|nextcloud|\/apps\/files/.test(x) || (nc && x.includes(nc))) return 'Vlastný cloud';
    if (/drive\.google|docs\.google/.test(x)) return 'Google Disk';
    if (/dropbox\.com/.test(x)) return 'Dropbox';
    if (/icloud\.com/.test(x)) return 'iCloud';
    if (/wetransfer|we\.tl/.test(x)) return 'WeTransfer';
    return 'Odkaz';
  };
  function linksSection(sec) {
    const C = doc.concept, box = h('div', { class: 'card csec clinks' });
    if (!Array.isArray(sec.urls)) sec.urls = [];
    const title = h('input', { class: 'ctitle', value: sec.title, placeholder: 'Názov poľa', oninput: (e) => { sec.title = e.target.value; ccommit(); } });
    const head = h('div', { class: 'csec-h' }, title,
      h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => { const i = C.sections.indexOf(sec); if (i > 0) { C.sections.splice(i, 1); C.sections.splice(i - 1, 0, sec); ccommit(); renderMain(); } } }, ico('up')),
      h('button', { class: 'ib', title: 'Odstrániť pole', onclick: () => { const i = C.sections.indexOf(sec); snapshot(); C.sections.splice(i, 1); ccommit(); renderMain(); toast(`Pole „${sec.title || 'bez názvu'}“ je odstránené.`); } }, ico('trash')));
    const list = h('div', { class: 'clinks-l' });
    const draw = () => {
      list.innerHTML = '';
      if (!sec.urls.length) list.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadne odkazy. Pridajte odkaz na priečinok v cloude, video z Vimea alebo YouTube, dokument na Disku…'));
      sec.urls.forEach((u) => {
        const sv = h('span', { class: 'clinks-s' }, svcOf(u.url));
        const url = h('input', { class: 'clinks-u', value: u.url, placeholder: 'https://…', oninput: (e) => { u.url = e.target.value.trim(); sv.textContent = svcOf(u.url); ccommit(); } });
        const t = h('input', { class: 'clinks-t', value: u.title, placeholder: 'Popis (napr. Fotky podniku, Ukážka z minulej série)', oninput: (e) => { u.title = e.target.value; ccommit(); } });
        list.append(h('div', { class: 'clinks-r' }, sv, h('div', { class: 'clinks-f' }, t, url),
          h('button', { class: 'ib', title: 'Otvoriť odkaz', onclick: () => { if (u.url) Host.openUrl({ url: /^https?:/i.test(u.url) ? u.url : 'https://' + u.url }); } }, ico('open')),
          h('button', { class: 'ib', title: 'Skopírovať adresu', onclick: () => { try { navigator.clipboard.writeText(u.url); toast('Adresa je skopírovaná.'); } catch (_) {} } }, ico('copy')),
          h('button', { class: 'ib', title: 'Odstrániť odkaz', onclick: () => { snapshot(); sec.urls.splice(sec.urls.indexOf(u), 1); ccommit(); draw(); } }, ico('trash'))));
      });
    };
    const add = h('button', { onclick: () => { sec.urls.push({ id: RD.rid('u'), title: '', url: '' }); ccommit(); draw(); const l = list.querySelectorAll('.clinks-u'); if (l.length) l[l.length - 1].focus(); } }, ico('plus', 'Pridať odkaz'));
    const addPaste = h('button', { title: 'Vloží adresu zo schránky ako nový odkaz', onclick: async () => { let t = ''; try { t = (await navigator.clipboard.readText()).trim(); } catch (_) {} if (!/^https?:\/\//i.test(t)) { toast('V schránke nie je odkaz.'); return; } sec.urls.push({ id: RD.rid('u'), title: '', url: t }); ccommit(); draw(); } }, ico('copy', 'Vložiť zo schránky'));
    draw(); box.append(head, list, h('div', { class: 'btns' }, add, addPaste));
    return box;
  }
  // ---------- pole PREZENTÁCIA v Koncepte: vložený súbor (PDF/PowerPoint/Keynote) alebo prepojenie na prezentáciu v Rundown Companion ----------
  const MAX_PRES_FILE = 20 * 1048576;
  const b64Blob = (b64, type) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: type || 'application/octet-stream' }); };
  function presSection(sec) {
    const C = doc.concept, box = h('div', { class: 'card csec cpres' }), body = h('div', {});
    const title = h('input', { class: 'ctitle', value: sec.title, placeholder: 'Názov poľa', oninput: (e) => { sec.title = e.target.value; ccommit(); } });
    const head = h('div', { class: 'csec-h' }, title,
      h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => { const i = C.sections.indexOf(sec); if (i > 0) { C.sections.splice(i, 1); C.sections.splice(i - 1, 0, sec); ccommit(); renderMain(); } } }, ico('up')),
      h('button', { class: 'ib', title: 'Odstrániť pole', onclick: () => { const i = C.sections.indexOf(sec); snapshot(); C.sections.splice(i, 1); ccommit(); renderMain(); toast(`Pole „${sec.title || 'bez názvu'}“ je odstránené.`); } }, ico('trash')));
    const pickFile = h('input', { type: 'file', accept: '.pdf,.ppt,.pptx,.key,.odp,application/pdf', hidden: true, onchange: () => {
      const f = pickFile.files[0]; pickFile.value = ''; if (!f) return;
      if (f.size > MAX_PRES_FILE) { toast(`Súbor má ${(f.size / 1048576).toFixed(1)} MB – vložiť sa dá najviac ${MAX_PRES_FILE / 1048576} MB (väčší radšej prepojte cez cloud odkaz).`); return; }
      const r = new FileReader(); r.onload = () => { sec.file = { name: f.name, type: f.type || '', size: f.size, data: String(r.result).split(',')[1] || '' }; sec.link = null; ccommit(); draw(); toast('Prezentácia je vložená.'); }; r.readAsDataURL(f);
    } });
    const viewFile = () => {
      const f = sec.file; if (!f) return;
      if (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name)) { const url = URL.createObjectURL(b64Blob(f.data, 'application/pdf')); dialog(f.name, h('div', { class: 'pv-wrap' }, h('iframe', { class: 'pv-frame', src: url })), true); }
      else saveFile();
    };
    const saveFile = async () => { const f = sec.file; if (!f) return; try { await Host.exportFile({ name: f.name, base64: f.data, mime: f.type || 'application/octet-stream' }); } catch (e) { toast('Uloženie zlyhalo: ' + e.message); } };
    async function linkDialog() {
      const rows = [];
      rows.push(h('button', { class: 'sv', onclick: () => { sec.link = { path: '', show: doc.show || '', title: (doc.pres && doc.pres.sub) || doc.title || 'Prezentácia tohto scenára', own: true }; sec.file = null; ccommit(); closeDialog(); draw(); toast('Pole je prepojené s prezentáciou tohto scenára.'); } }, ico('photo', 'Prezentácia tohto scenára'), h('small', { style: 'margin-left:auto;opacity:.7' }, `${presOf().slides.length} snímok`)));
      let tree = []; try { tree = Host.libTree ? (await Host.libTree()).filter((x) => !x.archive) : []; } catch (_) {}
      for (const l of tree) {
        let li = []; try { li = Host.castingList ? await Host.castingList({ show: l.name }) : []; } catch (_) {}
        if (!li.length) continue;
        rows.push(h('div', { class: 'note-s', style: 'margin:8px 0 2px;font-weight:700' }, l.name));
        for (const c of li) rows.push(h('button', { class: 'sv', onclick: () => { sec.link = { path: c.path, show: l.name, title: c.title || c.name, own: false }; sec.file = null; ccommit(); closeDialog(); draw(); toast(`Prepojené s prezentáciou „${c.title || c.name}“.`); } }, ico('photo', c.title || c.name), h('small', { style: 'margin-left:auto;opacity:.7' }, `${c.slides} snímok · ${c.people} postáv`)));
      }
      dialog('Prepojiť s prezentáciou v Rundown Companion', h('div', {}, h('p', { class: 'note-s' }, 'Vyberte prezentáciu z Casting › Prehliadač prezentácií (alebo z tohto scenára). Prepojenie ukazuje na uloženú prezentáciu – po jej úprave sa tu ukáže aktuálna verzia.'), h('div', { style: 'display:grid;gap:6px;max-height:60vh;overflow:auto' }, rows), h('div', { class: 'btns' }, h('button', { onclick: closeDialog }, 'Zrušiť'))));
      icons($('dlgBody'));
    }
    async function showLink() {       // náhľad prepojenej prezentácie
      const L = sec.link; if (!L) return;
      if (L.own) { setMod('cast'); go('pres'); return; }
      try {
        const j = JSON.parse(await Host.castingRead({ path: L.path }));
        const d2 = Object.assign({}, doc, { title: j.title || L.title, place: j.place || '', venue: j.venue || null, people: Array.isArray(j.people) ? j.people : [], pres: j.pres || { m: 0, sub: '', slides: [] }, presColor: j.presColor || doc.presColor, show: L.show });
        presPreview(null, d2);
      } catch (e) { toast('Prepojenú prezentáciu sa nepodarilo načítať (možno bola presunutá alebo zmazaná): ' + e.message); }
    }
    const draw = () => {
      body.innerHTML = '';
      if (sec.file) {
        const f = sec.file;
        body.append(h('div', { class: 'cpres-card' }, h('div', { class: 'cpres-t' }, ico('photo'), h('b', {}, f.name), h('small', {}, `vložený súbor · ${(f.size / 1048576).toFixed(1)} MB`)),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: viewFile }, ico('eye', /pdf/i.test(f.type + f.name) ? 'Zobraziť' : 'Otvoriť')), h('button', { onclick: saveFile }, ico('export', 'Uložiť do počítača')),
            h('button', { onclick: () => pickFile.click() }, 'Nahradiť súborom…'), h('button', { class: 'dng', onclick: () => { sec.file = null; ccommit(); draw(); } }, 'Odstrániť'))));
      } else if (sec.link) {
        const L = sec.link;
        body.append(h('div', { class: 'cpres-card' }, h('div', { class: 'cpres-t' }, ico('link'), h('b', {}, L.title || 'Prezentácia'), h('small', {}, L.own ? 'prezentácia tohto scenára' : `prepojené · knižnica ${L.show}`)),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: showLink }, ico('eye', L.own ? 'Otvoriť' : 'Zobraziť')),
            !L.own ? h('button', { onclick: () => { presSel = L.show; setMod('cast'); go('presbrowser'); } }, ico('list', 'V prehliadači prezentácií')) : null,
            h('button', { onclick: linkDialog }, 'Zmeniť prepojenie…'), h('button', { class: 'dng', onclick: () => { sec.link = null; ccommit(); draw(); } }, 'Odpojiť'))));
      } else {
        body.append(h('p', { class: 'note-s' }, 'K tomuto scenáru zatiaľ nie je pripojená žiadna prezentácia. Môžete vložiť hotový súbor, alebo prepojiť prezentáciu, ktorú ste urobili v Rundown Companion.'),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => pickFile.click() }, ico('import', 'Vložiť prezentáciu')), h('button', { onclick: linkDialog }, ico('link', 'Prepojiť s prezentáciou v Rundown Companion'))));
      }
      icons(body);
    };
    box.append(head, body, pickFile); draw(); return box;
  }
  function conceptSection(sec, root, cc0, noPhotos) {
    if (sec.kind === 'pres') return presSection(sec);
    if (sec.kind === 'links') return linksSection(sec);
    const C = root || doc.concept, ccommit = cc0 || ((...a) => ccommit0(...a));
    const list = h('div', { class: 'clist' }), photos = h('div', { class: 'cphotos' });
    const grow = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    const focusAt = (i, pos) => { const el = list.querySelectorAll('textarea')[i]; if (!el) return; el.focus(); const p = pos === 'end' ? el.value.length : pos || 0; el.selectionStart = el.selectionEnd = p; };   // synchronously: fast typing must not get lost
    const draw = () => {
      list.innerHTML = '';
      sec.items.forEach((it, i) => {
        const ta = h('textarea', { rows: '1', placeholder: sec.items.length === 1 ? 'Napíšte nápad…' : '' }); ta.value = it.text;
        ta.addEventListener('input', () => { it.text = ta.value; grow(ta); ccommit(); });
        ta.addEventListener('keydown', (e) => {
          const a = ta.selectionStart, b = ta.selectionEnd;
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault(); const rest = it.text.slice(b); it.text = it.text.slice(0, a);
            sec.items.splice(i + 1, 0, newItem(rest, it.lvl)); ccommit(); draw(); focusAt(i + 1, 0);
          } else if (e.key === 'Tab') {
            e.preventDefault(); it.lvl = Math.max(0, Math.min(3, it.lvl + (e.shiftKey ? -1 : 1))); ccommit(); draw(); focusAt(i, a);
          } else if (e.key === 'Backspace' && a === 0 && b === 0) {
            if (it.lvl > 0) { e.preventDefault(); it.lvl--; ccommit(); draw(); focusAt(i, 0); }
            else if (i > 0) { e.preventDefault(); const prev = sec.items[i - 1], at = prev.text.length; prev.text += it.text; sec.items.splice(i, 1); ccommit(); draw(); focusAt(i - 1, at); }
          } else if (e.key === 'ArrowUp' && a === 0 && i > 0) { e.preventDefault(); focusAt(i - 1, 'end'); }
          else if (e.key === 'ArrowDown' && a === ta.value.length && i < sec.items.length - 1) { e.preventDefault(); focusAt(i + 1, 0); }
        });
        list.append(h('div', { class: 'citem lvl' + it.lvl }, h('span', { class: 'cdot' }), ta));
        setTimeout(() => grow(ta), 0);
      });
      photos.innerHTML = '';
      sec.photos.forEach((m, k) => photos.append(h('div', { class: 'cph' }, h('img', { src: m.thumb || m.url, alt: '' }),
        h('button', { class: 'ib', title: 'Odstrániť fotku', onclick: () => { sec.photos.splice(k, 1); ccommit(); draw(); } }, ico('x')))));
      icons(photos);
    };
    const pick = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { addPhotoFiles([...pick.files], `Koncept_${sec.title}`, (out) => { sec.photos.push(...out); ccommit(); draw(); }); pick.value = ''; } });
    const title = h('input', { class: 'ctitle', value: sec.title, placeholder: 'Názov poľa', oninput: (e) => { sec.title = e.target.value; ccommit(); } });
    const box = h('div', { class: 'card csec' },
      h('div', { class: 'csec-h' }, title,
        ...(noPhotos ? [] : [h('button', { class: 'ib', title: 'Pridať fotky', onclick: () => pick.click() }, ico('photo'))]),
        h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => { const i = C.sections.indexOf(sec); if (i > 0) { C.sections.splice(i, 1); C.sections.splice(i - 1, 0, sec); ccommit(); renderMain(); } } }, ico('up')),
        h('button', { class: 'ib', title: 'Odstrániť pole', onclick: () => { const i = C.sections.indexOf(sec); snapshot(); C.sections.splice(i, 1); ccommit(); renderMain(); toast(`Pole „${sec.title || 'bez názvu'}“ je odstránené.`, { label: 'Vrátiť', fn: undo }); } }, ico('trash'))),
      list, photos, pick);
    box.addEventListener('dragover', (e) => { if (hasImageFiles(e.dataTransfer)) e.preventDefault(); });
    box.addEventListener('drop', (e) => { const f = imageFiles(e.dataTransfer); if (!f.length) return; e.preventDefault(); e.stopPropagation(); addPhotoFiles(f, `Koncept_${sec.title}`, (out) => { sec.photos.push(...out); ccommit(); draw(); }); });
    draw();
    return box;
  }
  // ---------- Castingová prezentácia (module Casting): slides 16:9, PDF without size limit (web/pres.js) ----------
  function presOf() {
    if (!doc.pres) doc.pres = { m: 0, sub: '', slides: window.RDPres ? RDPres.defaults(doc) : [] };
    // úvodná snímka je povinná a vždy prvá
    const sls = doc.pres.slides;
    if (!sls.length && window.RDPres) sls.push(...RDPres.defaults(doc));       // prázdna prezentácia (napr. z nastavení knižnice) sa naplní šablónou snímok
    const ti = sls.findIndex((x) => x.kind === 'title');
    if (ti > 0) sls.unshift(sls.splice(ti, 1)[0]);
    else if (ti < 0 && window.RDPres) { const t = RDPres.defaults(doc).find((x) => x.kind === 'title'); sls.unshift(t || { id: RD.rid('s'), kind: 'title', title: '', text: '', link: '', photos: [], people: [] }); }
    for (const sl of sls) if (sl.map2) presMapRefresh(sl);
    return doc.pres;
  }
  // mapa štátu má výplň podľa pozadia prezentácie (farba knižnice) – pri zmene farby alebo pri starej (bielej) mape sa sama prekreslí;
  // `sl.mc` = {cc, lat, lon, f}: štát, poloha a kľúč výplne, z ktorého sa mapa kreslila
  const mapFillKey = () => (window.RDPres ? RDPres.mapFill(doc).join() : '');
  const mapTried = new Set();
  function presMapRefresh(sl) {
    if (!window.RDMaps || !window.RDPres) return false;
    const f = mapFillKey(); let mc = sl.mc;
    if (!mc && sl.kind === 'map' && sl.mp && sl.mp.lat) { const cc = RDMaps.countryOf(sl.mp.lat, sl.mp.lon); if (cc) mc = { cc, lat: sl.mp.lat, lon: sl.mp.lon, f: '' }; }
    if (!mc) {       // úvodná snímka bez uloženej polohy: raz sa dohľadá podľa adresy
      if (sl.kind === 'title' && sl.addr && !mapTried.has(sl.id)) { mapTried.add(sl.id); RDDisp.locate(sl.addr).then((g) => { const cc = g && RDMaps.countryOf(g.lat, g.lon); if (!cc) return; sl.mc = { cc, lat: g.lat, lon: g.lon, f: '' }; if (presMapRefresh(sl)) { pcommit(); if (view === 'pres') renderMain(); } }).catch(() => {}); }
      return false;
    }
    if (sl.mc && mc.f === f) return false;
    try { sl.map2 = RDMaps.render(mc.cc, mc.lat, mc.lon, 640, RDPres.mapFill(doc)); sl.mc = { cc: mc.cc, lat: mc.lat, lon: mc.lon, f }; return true; } catch (_) { return false; }
  }
  const pcommit = () => { doc.pres.m = Date.now(); commit(doc, { side: false }); };
  const presName = () => RD.fileBase(doc) + '_prezentacia';
  function presPreview(only, pdoc) {
    const html = RDPres.html(pdoc || doc, { only });
    const wrap = h('div', { class: 'pv-wrap' });
    dialog(only ? 'Náhľad snímky' : 'Náhľad prezentácie', h('div', {}, h('div', { class: 'pv-bar' }, h('button', { onclick: () => { closeDialog(); presExport(); } }, ico('export', 'Uložiť PDF'))), wrap), true); icons($('dlgBody'));
    (async () => {
      if (Host.renderPdf && Host.kind === 'mac') {
        try {
          const b64 = await Host.renderPdf({ html, slides: true, maxMB: 0 });
          const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          wrap.innerHTML = ''; wrap.append(h('p', { class: 'note-s' }, `PDF ${(u.length / 1048576).toFixed(1)} MB`), h('iframe', { class: 'pv-frame', src: URL.createObjectURL(new Blob([u], { type: 'application/pdf' })) })); return;
        } catch (_) {}
      }
      wrap.innerHTML = ''; const fr = h('iframe', { class: 'pv-frame pres' }); fr.onload = () => { try { fr.contentDocument.documentElement.style.setProperty('--z', String(Math.min(1, (fr.clientWidth - 20) / 1280))); } catch (_) {} }; fr.srcdoc = html; wrap.append(fr);
    })();
  }
  let presLang = '';
  async function presExport() {
    const lang = presLang;
    try {
      const d = lang ? await translatedDoc(doc, lang, { pres: true }) : doc;
      await xPdf('pres', { html: RDPres.html(d), name: presName() + (lang ? langSuf(lang) : '') + '.pdf', slides: true, maxMB: 0 }); toast('Prezentácia je uložená (PDF).'); }
    catch (e) { toast('Export zlyhal: ' + e.message); }
  }
  // PowerPoint (.pptx; Keynote ho otvorí): snímky sa vykreslia z PDF (pdf.js) na obrázky, odkazy z PDF ostanú klikateľné
  async function presExportPptx() {
    if (!Host.renderPdf) { toast('Export PowerPoint je v tejto verzii nedostupný.'); return; }
    const lang = presLang;
    try {
      toast('Pripravujem PowerPoint…');
      const d = lang ? await translatedDoc(doc, lang, { pres: true }) : doc;
      const b64 = await Host.renderPdf({ html: RDPres.html(d), slides: true, maxMB: 0 });
      const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const lib = await window.RDImport.loadPdfjs(); const pdf = await lib.getDocument({ data: u, isEvalSupported: false }).promise;
      const pages = [];
      for (let n = 1; n <= pdf.numPages; n++) {
        const pg = await pdf.getPage(n), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 1920 / v0.width });
        const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
        await pg.render({ canvasContext: cx, viewport: vp }).promise;
        const jb = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9)), jpeg = new Uint8Array(await jb.arrayBuffer());
        const links = [];
        for (const a of await pg.getAnnotations()) {
          if (!a.url || !/^https?:/i.test(a.url) || !a.rect) continue;
          const r = vp.convertToViewportRectangle(a.rect), x1 = Math.min(r[0], r[2]), y1 = Math.min(r[1], r[3]);
          links.push({ x: x1 / cv.width, y: y1 / cv.height, w: Math.abs(r[2] - r[0]) / cv.width, h: Math.abs(r[3] - r[1]) / cv.height, url: a.url });
        }
        pages.push({ jpeg, links });
      }
      const out = RDPptx.build(pages, RDDocx.zip, doc.title);
      await xFile('pres', 'pptx', { name: presName() + (lang ? langSuf(lang) : '') + '.pptx', base64: Host.b64(out), mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      toast('PowerPoint je uložený (.pptx) – Keynote ho otvorí, uložiť ako .key: Súbor › Exportovať.');
    } catch (e) { toast('Export PowerPoint zlyhal: ' + e.message); }
  }
  // Extra › Načítať z webstránky: zadáte adresu, appka stránku prezrie a ponúkne, čo z nej načítať (menu, fotky, text, dokumenty/odkazy);
  // každá vybraná vec dostane svoju snímku (prvá vyplní túto prázdnu stránku Extra, ďalšie sa vložia za ňu)
  async function extraFromWeb(sl) {
    const r = await ask('Načítať z webstránky', [{ label: 'Adresa stránky', ph: 'https://…' }]);
    if (!r || !String(r[0] || '').trim()) return;
    let url = r[0].trim(); if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    toast('Prezerám stránku…');
    let info;
    try {
      const res = await Host.http({ url });
      if (/\.pdf(\?|$)/i.test(url) || /pdf/i.test(res.type || '')) {
        if (!(res.status >= 200 && res.status < 300) || !res.base64) throw new Error(`súbor sa nenačítal (HTTP ${res.status})`);
        const lines = await pdfTextLines(res.base64);
        info = { pdf: true, lines, title: decodeURIComponent(url.split('/').pop().split('?')[0]).replace(/\.pdf$/i, ''), imgs: [], docs: [], paras: lines.filter((t) => t.length > 25), menuLink: false, priced: lines.filter((t) => priceRe.test(t)).length };
        throw info;
      }
      if (!(res.status >= 200 && res.status < 300) || !res.text) throw new Error(`stránka neodpovedá (HTTP ${res.status})`);
      const d = new DOMParser().parseFromString(res.text, 'text/html'), abs = (u) => { try { return new URL(u, url).href; } catch (_) { return ''; } };
      const meta = (n) => { const m = d.querySelector(`meta[property="${n}"],meta[name="${n}"]`); return m ? (m.getAttribute('content') || '') : ''; };
      const title = (meta('og:title') || (d.title || '')).replace(/\s+/g, ' ').trim();
      const imgs = [], si = new Set();
      for (const u of [meta('og:image'), ...[...d.querySelectorAll('img[src]')].map((i) => i.getAttribute('data-src') || i.getAttribute('src'))]) {
        const a = u && abs(u); if (!a || si.has(a) || !/^https?:/i.test(a) || /\.(svg|gif|ico)(\?|$)/i.test(a) || /(logo|icon|sprite|pixel|avatar|blank|spacer)/i.test(a)) continue; si.add(a); imgs.push(a);
      }
      const docs = [], sd = new Set();
      for (const a of d.querySelectorAll('a[href]')) { const u = abs(a.getAttribute('href')); if (u && !sd.has(u) && /\.(pdf|docx?|xlsx?|pptx?)(\?|$)/i.test(u)) { sd.add(u); docs.push({ url: u, title: (a.textContent || '').replace(/\s+/g, ' ').trim() }); } }
      const menuLink = [...d.querySelectorAll('a[href]')].some((a) => MENU_LINK_RE.test((a.getAttribute('href') || '') + ' ' + (a.textContent || '')) && !/\.(pdf|jpe?g|png|webp)(\?|$)/i.test(a.getAttribute('href') || ''));
      d.querySelectorAll('script,style,noscript,svg,iframe,form,nav,header,footer').forEach((n) => n.remove());
      const priced = [...d.querySelectorAll('p,li,td,tr,div,span,dd')].filter((n) => !n.children.length && priceRe.test((n.textContent || '').replace(/\s+/g, ' ').trim())).length;
      let paras = [...d.querySelectorAll('p,h1,h2,h3,li')].map((n) => (n.textContent || '').replace(/\s+/g, ' ').trim()).filter((t) => t.length > 25);
      if (!paras.length) { try { paras = pageLines(res.text, url).lines.map((t) => t.replace(/^\u0001/, '')).filter((t) => t.length > 25); } catch (_) {} }       // jedálny lístok býva v div/td, nie v odsekoch
      info = { title, imgs, docs, paras, menuLink, priced, desc: meta('og:description') || meta('description') };
    } catch (e) { if (e !== info) { toast('Stránka sa nenačítala: ' + (e.message || e)); return; } }
    const opts = [
      { k: 'photos', label: `Fotky zo stránky (${Math.min(12, info.imgs.length)} z ${info.imgs.length})`, note: 'prvých 12 obrázkov, bez log a ikon', off: !info.imgs.length, on: !!info.imgs.length },
      { k: 'text', label: `Text zo stránky (${info.paras.length} odsekov)`, note: 'prečíta ho sám a vytvorí snímku – ak je na stránke jedálny lístok, urobí z neho menu (pomôže Groq)', off: !info.paras.length && !(info.priced >= 4 || info.menuLink), on: !!info.paras.length || info.priced >= 4 || !!info.menuLink },
      { k: 'docs', label: `Dokumenty a súbory (${info.docs.length})`, note: 'odkazy na PDF, Word, Excel…', off: !info.docs.length, on: !!info.docs.length },
    ];
    let useAI = true;
    const chosen = await new Promise((resolve) => {
      const aiBox = h('input', { type: 'checkbox', checked: true });
      const boxes = opts.map((o) => h('input', { type: 'checkbox', checked: !!o.on && !o.off, disabled: !!o.off }));
      dialog('Čo načítať z tejto stránky?', h('div', {}, h('p', { class: 'note-s' }, (info.title || url).slice(0, 120)),
        ...opts.map((o, i) => h('label', { class: 'chk', style: 'display:flex;gap:8px;align-items:flex-start;margin:8px 0' }, boxes[i], h('span', {}, h('b', {}, o.label), h('br'), h('small', {}, o.note)))),
        h('label', { class: 'chk', style: 'display:flex;gap:8px;align-items:flex-start;margin:12px 0 8px;padding-top:8px;border-top:1px solid var(--line,#8883)' }, aiBox, h('span', {}, h('b', {}, 'Čítať cez AI'), h('br'), h('small', {}, 'AI poskladá menu a upraví text presnejšie. Bez nej sa použije rýchle spracovanie podľa cien (a ak AI zlyhá, použije sa samo).'))),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); resolve(opts.filter((o, i) => boxes[i].checked)); } }, 'Načítať'), h('button', { onclick: () => { closeDialog(); resolve([]); } }, 'Zrušiť'))));
    });
    if (!chosen.length) return;
    snapshot();
    const P = presOf(); let anchor = sl, first = true; const made = [];
    const slideFor = (k) => {
      if (first) { first = false; sl.kind = k; sl.title = SL_TITLE[k] || ''; made.push(sl); return sl; }
      const n = { id: RD.rid('s'), kind: k, title: SL_TITLE[k] || '', text: '', link: '', photos: [], people: [] };
      P.slides.splice(P.slides.indexOf(anchor) + 1, 0, n); anchor = n; made.push(n); return n;
    };
    for (const o of chosen) {
      try {
        if (o.k === 'text') {
          const lookMenu = info.priced >= 4 || info.menuLink;
          let m = null;
          if (lookMenu) { try { m = await menuFromWeb(url, (t) => toast(t), info.pdf ? { lines: info.lines, title: info.title } : undefined, useAI); } catch (_) {} }
          if (m && m.sections.length) { doc.menu = m; slideFor('menu'); }
          else {
            let txt = info.paras.slice(0, 12).join('\n\n').slice(0, 3500);
            if (useAI && prefs.groqKey && txt.length > 400) { try { toast('AI upravuje text…'); const g = await aiCall('Z textu webstránky urob stručný, čitateľný text pre prezentáciu. Zachovaj jazyk a fakty, nič nevymýšľaj, bez úvodu. Odseky oddeľ prázdnym riadkom, maximálne 1200 znakov.', txt.slice(0, 7000), { via: 'groq' }); if (g && g.trim().length > 80) txt = g.trim(); } catch (_) {} }
            const t = slideFor('text'); t.title = (info.title || 'TEXT').replace(/\s*[|–-].*$/, '').slice(0, 60).toUpperCase(); t.text = txt; t.link = url;
          }
        } else if (o.k === 'photos') {
          const out = []; let n = 0;
          for (const u of info.imgs.slice(0, 12)) {
            toast(`Načítavam fotku ${++n} z ${Math.min(12, info.imgs.length)}…`);
            try { const rr = await Host.http({ url: u }); if (!(rr.status >= 200 && rr.status < 300) || !/^image\//.test(rr.type || '')) continue; const t = (await shrink(b64ToBlob(rr.base64, rr.type.split(';')[0]), 1400)).data; out.push({ id: RD.rid('m'), kind: 'photo', url: u, title: '', thumb: t }); } catch (_) {}
          }
          if (out.length) { const t = slideFor('photos'); t.photos = out; t.grid = undefined; } else toast('Fotky sa nepodarilo načítať.');
        } else if (o.k === 'docs') {
          const t = slideFor('docs'); t.docs = [];
          for (const x of info.docs.slice(0, 12)) { const m = /\.([A-Za-z0-9]{2,5})(?:[?#]|$)/.exec(x.url); t.docs.push({ id: RD.rid('d'), url: x.url, title: x.title, cap: x.title.slice(0, 120), thumb: docPlaceholder(m ? m[1] : 'DOC') }); }
        }
      } catch (e) { toast('Načítanie zlyhalo: ' + e.message); }
    }
    if (first) { toast('Nič sa nenačítalo.'); return; }
    pcommit(); render(); toast('Načítané zo stránky.');
    // upozornenie, ak prepis zaberie viac než jednu snímku (menu sa samo rozdelí na ďalšie snímky, text sa nemusí zmestiť)
    const warn = [];
    for (const t of made) {
      if (t.kind === 'menu') { const n = (RDPres.html(doc, { only: t.id }).match(/class="bar"/g) || []).length; if (n > 1) warn.push(`Menu zaberá ${n} snímky – pokračovanie je v snímkach „MENU (2)“ atď. v rovnakej snímke prezentácie.`); }
      else if (t.kind === 'text' && (t.text || '').length > 1300) warn.push('Text zo stránky je dlhý (' + t.text.length + ' znakov) a na jednu snímku sa nemusí zmestiť – skráťte ho.');
    }
    if (warn.length) dialog('Prepis je dlhší ako jedna snímka', h('div', {}, ...warn.map((w) => h('p', {}, w)), h('p', { class: 'note-s' }, 'Pozrite si náhľad snímky (ikona oka) a prípadne obsah skráťte alebo odškrtnite kategórie, ktoré netreba.'), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: closeDialog }, 'Rozumiem'))));
  }
  // zoznam nových snímok: Úvodná snímka je povinná (nie je v ponuke), recenzie a menu sú pod „Doplňujúce info“
  const ADD_KINDS = [['people', 'Postavy'], ['info', 'Základné údaje'], ['text', 'Text a fotky'], ['photos', 'Fotogaléria'], ['videos', 'Videogaléria'], ['docs', 'Dokumenty'], ['map', 'Mapa'], ['extra', 'Extra']];
  const SL_TITLE = { people: 'POSTAVY', photos: 'FOTOGALÉRIA', info: 'ZÁKLADNÉ ÚDAJE', reviews: 'RECENZIE', menu: 'MENU', videos: 'VIDEÁ', docs: 'DOKUMENTY', map: 'MAPA', extra: 'EXTRA' };
  // finished presentation (PDF) → one slide per page; every page is cut into its pictures (photos) and its text; all the artifacts (original PDF,
  // pages, cut photos) are saved into the chosen Nextcloud „home folder“, the slides link to them
  async function presImportPdf(fileArg) {
    let home = null, T = 'Import prezentácie';
    const pick = h('input', { type: 'file', accept: '.pdf,application/pdf', multiple: true, hidden: true });
    const run = async (file, ctx) => {
      ctx = ctx || {};
      if (!file) return;
      // the file is chosen first (a file dialog may be opened only right after a click), then the home folder
      if (ncUserMode() && !ctx.batch) {
        home = await ncPickFolder('Domovský priečinok prezentácie – sem sa uložia všetky obrázky a súbory', (doc.nextcloud && doc.nextcloud.dir) || ncRoot || '/');
        if (!home) return;
      }      // bez Nextcloudu sa fotky uložia iba v scenári (bez otázky)
      // progress bar in its own dialog (a toast vanished after 3 s and was hidden behind the folder picker)
      if (ctx.batch) T = `Import prezentácií – ${ctx.i} z ${ctx.n}`;
      const PG = progress(ctx.batch ? `Čítam ${file.name}…` : 'Čítam prezentáciu…'); PG.set(ctx.batch ? `Čítam ${file.name}…` : 'Čítam prezentáciu…', 0.02);
      const note = h('p', { class: 'note-s' }, 'Prezentácia sa rozdeľuje na snímky, fotky a texty. Nezatvárajte aplikáciu.');
      const box = h('div', {}, PG.el, note); dialog(T, box);
      try {
        // the PDF gets its own scenario with its own folder (RUNDOWN APPS › knižnica › názov) – ready for writing; the chosen home folder (Nextcloud) stays the folder of all its files
        const guess = file.name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Nová prezentácia';
        const blank = !doc.days.some((d) => d.blocks.length) && !(doc.pres && doc.pres.m) && (!doc.title || /^(n[áa]zov|bez n|nov)/i.test(doc.title.trim()));
        if (!blank && Host.newHere) { const show = String((view === 'presbrowser' && presSel) || actLib() || doc.show || ''); clearTimeout(saveT); if (dirty) await save(); await Host.newHere(); start({ text: '', isNew: true, show }); dialog(T, box); }
        if (!doc.title || /^(n[áa]zov|bez n|nov)/i.test(doc.title.trim())) doc.title = guess;
        if (!doc.kind && !doc.days.some((d) => d.blocks.length)) { doc.kind = 'pres'; mod = 'cast'; keepMod(); }      // import PDF = prezentácia, nie scenár
        if (home && ncUserMode()) { doc.nextcloud.dir = home; }
        const lib = await window.RDImport.loadPdfjs();
        const buf = await file.arrayBuffer();
        const pdf = await lib.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
        const fresh = !(doc.pres && doc.pres.m);       // untouched starting slides (no saved presentation yet) are replaced, a saved presentation gets the new slides at the end
        const P = presOf(), made = [], base = ncSafeSeg(file.name.replace(/\.pdf$/i, '')) || 'Prezentacia';
        const up = async (blob, name) => { if (!home) return ''; try { return await ncUpload(new File([blob], name + '.jpg', { type: blob.type || 'image/jpeg' }), name, home); } catch (e) { toast('Vlastný cloud: ' + e.message); return ''; } };
        const toBlob = (cv, q) => new Promise((r) => cv.toBlob(r, 'image/jpeg', q));
        if (home) { try { await ncUpload(new File([buf], file.name, { type: 'application/pdf' }), base + '_povodne', home); } catch (e) { toast('Originál PDF sa nenahral: ' + e.message); } }
        let nPh = 0, nPpl = 0, nInf = 0, nVid = 0;
        const NP = pdf.numPages, info = [];
        // 1. pass: text (with position and size) and where the pictures lie – cheap, without drawing
        for (let n = 1; n <= NP; n++) {
          PG.set(`Strana ${n} z ${NP} – čítam text…`, 0.04 + 0.3 * ((n - 1) / NP));
          info.push(await window.RDPresImport.pageInfo(lib, await pdf.getPage(n)));
        }
        const A = window.RDPresImport.analyze(info);
        if (A.title && (!doc.title || doc.title === guess || /^(n[áa]zov|bez n|nov)/i.test(doc.title.trim()))) doc.title = A.title.slice(0, 120);
        // 2. pass: draw the pages, cut out the photos and portraits
        const pplIds = new Map(doc.people.map((q) => [String(q.name || '').toLowerCase().trim(), q]));
        for (const S of A.slides) {
          const n = S.page + 1, fr = (k) => 0.35 + 0.6 * ((n - 1 + k) / NP), I = info[S.page];
          PG.set(`Strana ${n} z ${NP} – fotky…`, fr(0));
          const pg = await pdf.getPage(n), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 2560 / v0.width });
          const cv = document.createElement('canvas'); cv.width = I.W; cv.height = I.H;
          const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          await pg.render({ canvasContext: cx, viewport: vp }).promise;
          const pnum = String(n).padStart(2, '0');
          const pageBlob = await toBlob((() => { const c = document.createElement('canvas'); c.width = 1280; c.height = Math.round(1280 * cv.height / cv.width); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return c; })(), 0.85);
          await up(pageBlob, `${base}_strana_${pnum}`);
          const cut = (b, max) => { const c = document.createElement('canvas'), sx = Math.min(1, max / b.w); c.width = Math.round(b.w * sx); c.height = Math.round(b.h * sx); { const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; } c.getContext('2d').drawImage(cv, b.x, b.y, b.w, b.h, 0, 0, c.width, c.height); return c; };
          const photos = [];
          for (const [k, i] of S.photos.entries()) {
            const c = cut(I.imgs[i], 2000), blob = await toBlob(c, 0.9); nPh++;
            const m = { id: RD.rid('m'), kind: 'photo', url: '', title: '', w: c.width, h: c.height };
            const thumb = document.createElement('canvas'), ts = Math.min(1, 1600 / c.width); thumb.width = Math.round(c.width * ts); thumb.height = Math.round(c.height * ts);
            { const g = thumb.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, thumb.width, thumb.height); } m.thumb = thumb.toDataURL('image/jpeg', 0.88);
            m.url = await up(blob, `${base}_strana_${pnum}_foto_${k + 1}`);
            photos.push(m);
          }
          const ids = [], onSlide = new Set();
          for (const q of S.people) {      // postavy – do zoznamu postáv scenára (rovnaké meno = doplní sa existujúca)
            const k = q.name.toLowerCase().trim(); let P0 = pplIds.get(k); if (P0 && onSlide.has(P0)) P0 = null;      // two different people with the same name on one slide
            const photo = q.img >= 0 ? cut(I.imgs[q.img], 600).toDataURL('image/jpeg', 0.86) : '';
            if (!P0) { P0 = { id: RD.rid('p'), name: q.name, age: '', role: '', desc: '', story: '', hear: '', photo: '', absent: false, videos: [] }; doc.people.push(P0); pplIds.set(k, P0); nPpl++; }
            if (!P0.age && q.age) P0.age = q.age; if (!P0.role && q.role) P0.role = q.role; if (!P0.desc && q.desc) P0.desc = q.desc;
            if (!P0.photo && photo) P0.photo = photo; if (q.absent) P0.absent = true;
            P0.videos = P0.videos || []; for (const u of q.videos || []) if (!P0.videos.some((v) => v.url === u)) { P0.videos.push({ id: RD.rid('m'), kind: 'video', url: u, title: P0.videos.length ? `Video ${P0.videos.length + 1}` : 'Video' }); nVid++; }
            onSlide.add(P0); ids.push(P0.id);
          }
          if (S.fields.length) {      // základné údaje → Casting › Všeobecné údaje (rovnaký štítok = doplní hodnotu)
            if (!doc.venue) doc.venue = { m: 0, fields: [] };
            for (const f of S.fields) {
              const o = doc.venue.fields.find((x) => x.label.toLowerCase() === f.label.toLowerCase());
              if (o) { if (!o.value) o.value = f.value; if (!o.note) o.note = f.note; } else doc.venue.fields.push({ id: RD.rid('v'), label: f.label, value: f.value, note: f.note });
              nInf++;
            }
            doc.venue.m = Date.now();
          }
          const kind = S.kind, text = String(S.text || '').slice(0, 20000);
          made.push({ id: RD.rid('s'), kind, title: (S.title || (S.kind === 'title' ? A.title : '') || `Snímka ${n}`).slice(0, 120), text: kind === 'title' && !photos.length ? text : kind === 'title' ? '' : text, link: kind === 'title' ? S.link || '' : '', people: ids, photos: kind === 'title' ? photos.slice(0, 1) : photos, addr: S.addr || '', zoom: 16 });
          PG.set(`Strana ${n} z ${NP} – hotovo`, fr(1));
        }
        if (A.sub && !P.sub) P.sub = A.sub;
        PG.set('Ukladám scenár a priečinok…', 0.96);
        if (!made.length) { if (ctx.batch) { ctx.results.push({ name: file.name, err: 'v PDF nie je text ani fotky (sken?)' }); return; } dialog(T, h('div', {}, h('p', { class: 'err' }, 'V PDF som nenašiel žiadny text ani fotky (je to možno sken bez textu).'), h('div', { class: 'btns' }, h('button', { onclick: closeDialog }, 'Zavrieť')))); return; }
        if (fresh) P.slides.length = 0;
        if (!doc.title || /^(n[áa]zov|bez n)/i.test(doc.title.trim())) doc.title = base.replace(/_/g, ' ').trim() || doc.title;
        if (!P.sub) P.sub = doc.title;
        P.slides.push(...made); pcommit(); castingSoon(); go('pres');
        // the scenario file + its folder now, the original PDF into <scenár>/PODKLADY
        let where = '';
        try { clearTimeout(saveT); await save(); if (Host.castingSave && doc.show && doc.title) { const t = castingSnap(); await Host.castingSave({ show: doc.show, name: doc.title, text: t }); lastCasting = t; } if (Host.attachFile) where = await Host.attachFile({ name: file.name, base64: Host.b64(new Uint8Array(buf)) }) || ''; } catch (_) {}
        PG.set('Hotovo', 1);
        if (ctx.batch) { ctx.results.push({ name: file.name, title: doc.title, slides: made.length, ph: nPh, ppl: nPpl }); return; }
        dialog(T, h('div', {}, PG.el,
          h('p', {}, `Prezentácia „${doc.title}“: ${made.length} snímok, ${nPh} fotiek` + (nPpl ? `, ${nPpl} ${nPpl === 1 ? 'postava' : nPpl < 5 ? 'postavy' : 'postáv'}` : '') + (nInf ? `, ${nInf} údajov o podniku` : '') + (nVid ? `, ${nVid} videí (play)` : '') + '. Všetko sa dá upravovať v Castingu (Postavy, Údaje, Prezentácia).'),
          h('p', { class: 'note-s' }, `Prezentácia „${doc.title}“ sa založila v knižnici ${doc.show || ''}${where ? ' (originál PDF je v jej priečinku PODKLADY)' : ''}.${home ? ' Obrázky a súbory sú v priečinku ' + home + '.' : ''}`),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); go('pres'); } }, 'Zobraziť prezentáciu'), h('button', { onclick: closeDialog }, 'Zavrieť'))));
      } catch (e) { if (ctx.batch) { ctx.results.push({ name: file.name, err: (e && e.message) || String(e) }); return; } dialog(T, h('div', {}, h('p', { class: 'err' }, 'Import zlyhal: ' + (e && e.message || e)), h('div', { class: 'btns' }, h('button', { onclick: closeDialog }, 'Zavrieť')))); }
    };
    // more PDFs at once: every one becomes its own scenario + presentation in the library, one after another; one summary at the end
    const runAll = async (list) => {
      list = [...list].filter((f) => f && (/\.pdf$/i.test(f.name) || f.type === 'application/pdf'));
      if (!list.length) { toast('Vyberte súbory PDF.'); return; }
      if (list.length === 1) return run(list[0]);
      if (ncUserMode()) { home = await ncPickFolder('Domovský priečinok prezentácií – sem sa uložia obrázky a súbory všetkých prezentácií', (doc.nextcloud && doc.nextcloud.dir) || ncRoot || '/'); if (!home) return; }
      const ctx = { batch: true, n: list.length, results: [] };
      for (const [k, f] of list.entries()) { ctx.i = k + 1; await run(f, ctx); }
      const ok = ctx.results.filter((x) => !x.err), bad = ctx.results.filter((x) => x.err);
      dialog('Import prezentácií – hotovo', h('div', {}, h('p', {}, `Z ${ctx.n} súborov sa naimportovalo ${ok.length}${bad.length ? `, ${bad.length} sa nepodarilo` : ''}.`),
        h('ul', { class: 'note-s' }, ...ctx.results.map((x) => h('li', {}, x.err ? `${x.name} – ${x.err}` : `${x.title}: ${x.slides} snímok, ${x.ph} fotiek${x.ppl ? ', ' + x.ppl + ' postáv' : ''}`))),
        h('p', { class: 'note-s' }, `Každá prezentácia je samostatný dokument v knižnici ${doc.show || actLib() || ''}.`),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); go(Host.castingList ? 'presbrowser' : 'pres'); } }, Host.castingList ? 'Prehliadač prezentácií' : 'Zobraziť'), h('button', { onclick: closeDialog }, 'Zavrieť'))));
    };
    if (Array.isArray(fileArg)) { runAll(fileArg); return; }
    if (fileArg && fileArg.name) { run(fileArg); return; }
    pick.addEventListener('change', () => { const l = [...pick.files]; pick.remove(); runAll(l); });
    document.body.append(pick); pick.click();
  }
  // floating „+“ between slides (the same as between blocks of the scenario): hover shows the kinds of slides to insert here
  function presIns(after) {
    const kinds = ADD_KINDS, first = kinds.slice(0, 3), more = kinds.slice(3);
    return h('div', { class: 'ins' }, h('div', { class: 'insbar', tabindex: '-1' }, h('span', { class: 'insdot' }, '+'),
      first.map(([k, lab]) => h('button', { title: 'Vložiť sem: ' + lab, onclick: () => presAdd(k, after) }, '+ ' + lab)),
      more.length ? h('button', { title: 'Ďalšie druhy snímok', onclick: (e) => menu(e, more.map(([k, lab]) => ({ label: lab, fn: () => presAdd(k, after) }))) }, '…') : null));
  }
  function presAdd(k, after, ev) {
    const P = presOf(), sl = { id: RD.rid('s'), kind: k, title: SL_TITLE[k] || '', text: '', link: '', photos: [], people: [], ...(k === 'videos' ? { vids: [] } : {}), ...(k === 'docs' ? { docs: [] } : {}) };
    const i = after && after !== '__start' ? P.slides.findIndex((x) => x.id === after) : -1;
    if (after === '__start') P.slides.unshift(sl); else if (i >= 0) P.slides.splice(i + 1, 0, sl); else P.slides.push(sl);
    pcommit(); go('pres'); if (k === 'reviews') presReviewsAuto(sl);
    setTimeout(() => { const el = document.getElementById('sl-' + sl.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
  }
  // Casting › Podnik: basic facts about the restaurant (label / value / note) – shown on the „Základné údaje“ slide
  // ---------- Casting › Menu podniku: generuje sa z webstránky reštaurácie (AI, ak je kľúč, inak podľa cien v texte) ----------
  const MENU_LINK_RE = /(menu|jedaln|jedáln|listok|lístok|jidelni|jídeln|speisekarte|karta|nápoj|napoj|drinks|food|nabidk|ponuk)/i;
  const priceRe = /(?:(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|eur|kč|kc|czk|,-|,–)|(?:€|eur|kč)\s*(\d{1,4}(?:[.,]\d{1,2})?))\s*$/i;
  function pageLines(html, base) {
    const d = new DOMParser().parseFromString(html, 'text/html');
    d.querySelectorAll('script,style,noscript,svg,iframe,form,select,button').forEach((n) => n.remove());
    const abs = (u) => { try { return new URL(u, base).href; } catch (_) { return ''; } };
    const links = [...d.querySelectorAll('a[href]')].map((a) => ({ url: abs(a.getAttribute('href')), title: (a.textContent || '').replace(/\s+/g, ' ').trim() })).filter((l) => /^https?:/i.test(l.url));
    const imgs = [...d.querySelectorAll('img[src]')].map((i) => ({ url: abs(i.getAttribute('src')), title: i.getAttribute('alt') || '' })).filter((l) => /^https?:/i.test(l.url) && MENU_LINK_RE.test(l.url + ' ' + l.title));
    const out = []; let cur = '';
    const BLOCK = /^(p|div|li|tr|h[1-6]|section|article|ul|ol|table|br|dt|dd|header|footer|main|nav)$/i;
    (function walk(n) {
      if (n.nodeType === 3) { cur += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName; const blk = BLOCK.test(tag), hd = /^H[1-6]$/.test(tag); if (blk && cur.trim()) { out.push(cur.replace(/\s+/g, ' ').trim()); cur = ''; }
      if (tag === 'TD' || tag === 'TH') cur += ' ';
      for (const c of n.childNodes) walk(c);
      if (blk && cur.trim()) { out.push((hd ? '\u0001' : '') + cur.replace(/\s+/g, ' ').trim()); cur = ''; }
    })(d.body || d.documentElement);
    if (cur.trim()) out.push(cur.replace(/\s+/g, ' ').trim());
    return { lines: out, links, imgs, title: (d.title || '').trim() };
  }
  // without AI: a line with a price = a dish, a short line before priced lines = a heading, the rest is the description of the last dish
  function menuHeuristic(lines) {
    const secs = []; let sec = null;
    const need = () => { if (!sec) { sec = { id: RD.rid('c'), title: 'Menu', items: [] }; secs.push(sec); } return sec; };
    for (let k = 0; k < lines.length; k++) {
      let ln = lines[k]; if (ln.length > 220) continue;
      if (ln[0] === '\u0001') { ln = ln.slice(1); if (ln.length <= 60 && !priceRe.test(ln)) { sec = { id: RD.rid('c'), title: ln, items: [] }; secs.push(sec); continue; } }
      const m = priceRe.exec(ln);
      if (m) { const price = (m[1] || m[2]).replace('.', ',') + ' ' + (/€|eur/i.test(m[0]) ? '€' : /kč|kc|czk/i.test(m[0]) ? 'Kč' : ''); const name = ln.slice(0, m.index).replace(/[\s.…·–-]+$/, '').trim(); if (name.length > 1) need().items.push({ id: RD.rid('i'), name, desc: '', price: price.trim() }); continue; }
      const next = lines.slice(k + 1, k + 4).some((x) => priceRe.test(x));
      if (ln.length <= 38 && next && !/[.,;:]$/.test(ln)) { sec = { id: RD.rid('c'), title: ln, items: [] }; secs.push(sec); continue; }
      if (sec && sec.items.length && ln.length < 200 && !/^(©|copyright|cookies?)/i.test(ln)) { const it = sec.items[sec.items.length - 1]; if (!it.desc) it.desc = ln; }
    }
    return secs.filter((c) => c.items.length);
  }
  // text PDF súboru (pdf.js): riadky podľa výšky textu, zľava doprava
  async function pdfTextLines(base64) {
    const lib = await window.RDImport.loadPdfjs(); const pdf = await lib.getDocument({ data: Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)), isEvalSupported: false }).promise;
    const out = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const tc = await (await pdf.getPage(n)).getTextContent(), rows = [];
      for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5] / 3), x = it.transform[4]; let r = rows.find((q) => Math.abs(q.y - y) <= 1); if (!r) rows.push(r = { y, c: [] }); r.c.push({ x, t: it.str }); }
      rows.sort((a, b) => b.y - a.y).forEach((r) => { const t = r.c.sort((a, b) => a.x - b.x).map((c) => c.t).join(' ').replace(/\s+/g, ' ').trim(); if (t) out.push(t); });
    }
    return out;
  }
  async function menuFromWeb(url, say, pre, useAI) {
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    say('Načítavam stránku…');
    const get = async (u) => { const r = await Host.http({ url: u }); if (!(r.status >= 200 && r.status < 300) || !r.text) throw new Error(`stránka neodpovedá (HTTP ${r.status})`); return r.text; };
    const first = pre ? { lines: pre.lines, links: [], imgs: [], title: pre.title || '' } : pageLines(await get(url), url), host = new URL(url).hostname.replace(/^www\./, '');
    let lines = first.lines.slice(), links = [], title = first.title;
    const seen = new Set([url]);
    const cand = first.links.filter((l) => { try { return new URL(l.url).hostname.replace(/^www\./, '') === host && MENU_LINK_RE.test(l.url + ' ' + l.title) && !/\.(pdf|jpe?g|png|webp)(\?|$)/i.test(l.url); } catch (_) { return false; } });
    for (const l of cand) { if (seen.size > 4) break; const u = l.url.split('#')[0]; if (seen.has(u)) continue; seen.add(u); try { say('Načítavam podstránku: ' + (l.title || u).slice(0, 50) + '…'); const sub = pageLines(await get(u), u); lines = lines.concat(['—'], sub.lines); links.push(...sub.links.filter((x) => /\.pdf(\?|$)/i.test(x.url)), ...sub.imgs); } catch (_) {} }
    links.push(...first.links.filter((l) => /\.pdf(\?|$)/i.test(l.url) && MENU_LINK_RE.test(l.url + ' ' + l.title)), ...first.imgs);
    const uniq = [], su = new Set(); for (const l of links) if (!su.has(l.url)) { su.add(l.url); uniq.push({ title: l.title || decodeURIComponent(l.url.split('/').pop().split('?')[0]), url: l.url }); }
    const A = prefs.ai || {}; let sections = null, place = title.replace(/\s*[|–-].*$/, '').trim();
    if (useAI !== false && (A.key || prefs.groqKey)) {
      say('AI zostavuje menu…');
      try {
        const txt = await aiCall('Z textu webstránky reštaurácie vytiahni jedálny a nápojový lístok. Odpovedz IBA JSON objektom, nič nevymýšľaj.',
          `Vráť JSON: {"place": "názov podniku", "sections": [{"title": "Predjedlá", "items": [{"name": "názov jedla", "desc": "stručný popis/alergény ak sú", "price": "cena aj s menou"}]}]}. Zachovaj poradie a jazyk textu. Ak menu v texte nie je, vráť prázdne "sections".\n\nTEXT:\n${lines.join('\n').replace(/\u0001/g, '').slice(0, prefs.groqKey ? 8000 : 18000)}`, prefs.groqKey ? { via: 'groq' } : undefined);
        const j = JSON.parse((/\{[\s\S]*\}/.exec(txt) || ['{}'])[0]);
        if (j.place) place = String(j.place).slice(0, 200);
        sections = (j.sections || []).map((c) => ({ id: RD.rid('c'), title: String(c.title || '').slice(0, 120), items: (c.items || []).map((i) => ({ id: RD.rid('i'), name: String(i.name || '').slice(0, 200), desc: String(i.desc || '').slice(0, 600), price: String(i.price == null ? '' : i.price).slice(0, 40) })).filter((i) => i.name) })).filter((c) => c.items.length);
      } catch (e) { say('AI nepomohla (' + e.message + '), použijem rýchle spracovanie…'); }
    }
    if (!sections || !sections.length) sections = menuHeuristic(lines);
    return { m: Date.now(), url, place, at: Date.now(), sections, links: uniq.slice(0, 20), pages: seen.size };
  }
  function viewMenu() {
    const page = h('div', { class: 'page' }), body = h('div', {}), msg = h('p', { class: 'note-s' }, '');
    const M = () => doc.menu, mc = () => { doc.menu.m = Date.now(); commit(doc, { side: false }); };
    const url = h('input', { type: 'url', value: (doc.menu && doc.menu.url) || '', placeholder: 'https://www.restauracia.sk (hlavná stránka alebo priamo stránka s jedálnym lístkom)', style: 'flex:1;min-width:260px' });
    const gen = h('button', { class: 'pri' }, ico('spark', doc.menu ? 'Vygenerovať znova' : 'Vygenerovať z webu'));
    gen.onclick = async () => {
      const u = url.value.trim(); if (!u) { toast('Vložte adresu webstránky reštaurácie.'); return; }
      gen.disabled = true; snapshot();
      try {
        const r = await menuFromWeb(u, (t) => { msg.textContent = t; });
        if (!r.sections.length) { msg.textContent = 'Na stránke som nenašiel jedálny lístok (možno je to PDF alebo obrázok, alebo sa stránka skladá skriptom). Skúste vložiť priamu adresu stránky s menu.' + (r.links.length ? ' Našiel som aj odkazy – sú nižšie.' : ''); if (r.links.length) { doc.menu = Object.assign(doc.menu || { sections: [] }, { url: r.url, links: r.links, m: Date.now() }); commit(doc, { side: false }); } }
        else { doc.menu = r; commit(doc, { side: false }); msg.textContent = `Hotovo: ${r.sections.length} kategórií, ${r.sections.reduce((a, c) => a + c.items.length, 0)} položiek (načítaných stránok: ${r.pages}). Skontrolujte a upravte nižšie.`; }
      } catch (e) { msg.textContent = 'Nepodarilo sa: ' + e.message; }
      gen.disabled = false; draw();
    };
    const draw = () => {
      body.innerHTML = ''; const D = M(); if (!D) return;
      D.sections.forEach((c, ci) => {
        const items = h('div', {});
        const drawItems = () => { items.innerHTML = ''; c.items.forEach((it, k) => items.append(h('div', { style: 'display:grid;grid-template-columns:minmax(140px,1.2fr) 2fr 90px auto;gap:6px;margin:3px 0' },
          h('input', { value: it.name, placeholder: 'Jedlo', oninput: (e) => { it.name = e.target.value; mc(); } }), h('input', { value: it.desc, placeholder: 'Popis', oninput: (e) => { it.desc = e.target.value; mc(); } }), h('input', { value: it.price, placeholder: 'Cena', oninput: (e) => { it.price = e.target.value; mc(); } }),
          h('button', { class: 'ib', title: 'Odstrániť položku', onclick: () => { c.items.splice(k, 1); mc(); drawItems(); } }, ico('trash'))))); icons(items); };
        drawItems();
        body.append(h('div', { class: 'card', style: 'margin:8px 0' }, h('div', { class: 'btns', style: 'align-items:center' },
          h('input', { value: c.title, placeholder: 'Kategória', style: 'flex:1;font-weight:700', oninput: (e) => { c.title = e.target.value; mc(); } }),
          h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => { if (ci > 0) { D.sections.splice(ci, 1); D.sections.splice(ci - 1, 0, c); mc(); draw(); } } }, ico('up')),
          h('button', { class: 'ib', title: 'Odstrániť kategóriu', onclick: () => { snapshot(); D.sections.splice(ci, 1); mc(); draw(); toast(`Kategória „${c.title}“ je odstránená.`, { label: 'Vrátiť', fn: undo }); } }, ico('trash'))),
          items, h('button', { onclick: () => { c.items.push({ id: RD.rid('i'), name: '', desc: '', price: '' }); mc(); drawItems(); } }, ico('plus', 'Pridať položku'))));
      });
      body.append(h('div', { class: 'btns' }, h('button', { onclick: () => { D.sections.push({ id: RD.rid('c'), title: 'Nová kategória', items: [] }); mc(); draw(); } }, ico('plus', 'Pridať kategóriu')),
        h('button', { onclick: async () => { try { await Host.copy({ text: D.sections.map((c) => c.title.toUpperCase() + '\n' + c.items.map((i) => `${i.name}${i.price ? ' – ' + i.price : ''}${i.desc ? ' (' + i.desc + ')' : ''}`).join('\n')).join('\n\n') }); toast('Menu je skopírované.'); } catch (e) { toast(e.message); } } }, ico('copy', 'Skopírovať text')),
        h('button', { title: 'Pridá do prezentácie snímku s menu', onclick: () => presAdd('menu') }, ico('photo', 'Pridať do prezentácie'))));
      if ((D.links || []).length) body.append(h('div', { class: 'card', style: 'margin:8px 0' }, h('h4', {}, 'Nájdené odkazy (PDF a obrázky menu)'), ...D.links.map((l) => h('div', { class: 'btns', style: 'align-items:center' }, h('button', { class: 'ib', title: 'Otvoriť', onclick: () => Host.openUrl({ url: l.url }) }, ico('open')), h('span', { class: 'note-s' }, l.title || l.url)))));
      icons(body);
    };
    page.append(h('div', { class: 'card cbar' }, h('div', { class: 'cbar-t' }, h('h3', {}, 'Menu podniku'), h('p', { class: 'note-s' }, 'Vložte adresu webstránky reštaurácie – menu sa vytiahne automaticky (s AI kľúčom presnejšie, bez neho podľa cien v texte). Potom ho skontrolujte; zobrazí sa na snímke „Menu“ v prezentácii a dá sa vložiť aj do scenára.')),
      h('div', { class: 'btns' }, url, gen)), msg, body);
    draw(); icons(page); return page;
  }
  function viewVenue() {
    if (!doc.venue) doc.venue = { m: 0, fields: [] };
    const V = doc.venue, vc = () => { V.m = Date.now(); commit(doc, { side: false }); };
    const page = h('div', { class: 'page' });
    const list = h('div', {});
    const sug = h('div', { class: 'card' });
    const draw = () => {
      list.innerHTML = '';
      sug.innerHTML = '';
      const free = RDPres.VENUE_DEF.filter((l) => !V.fields.some((f) => f.label.trim().toLowerCase() === l.toLowerCase()));
      sug.style.display = free.length ? '' : 'none';
      if (free.length) sug.append(h('div', { class: 'note-s', style: 'margin-bottom:6px' }, 'Návrhy položiek – kliknutím pridáte (nič nie je povinné)'),
        h('div', { class: 'btns' }, free.map((l) => h('button', { onclick: () => { V.fields.push({ id: RD.rid('v'), label: l, value: '', note: '' }); vc(); draw(); } }, ico('plus', l)))));
      V.fields.forEach((f, i) => list.append(h('div', { class: 'card', style: 'display:grid;grid-template-columns:minmax(150px,1fr) minmax(120px,1fr) 2fr auto;gap:8px;align-items:start;padding:10px' },
        h('input', { value: f.label, placeholder: 'Položka', oninput: (e) => { f.label = e.target.value; vc(); } }),
        h('input', { value: f.value, placeholder: 'Hodnota', oninput: (e) => { f.value = e.target.value; vc(); } }),
        h('textarea', { rows: '1', placeholder: 'Poznámka k položke', style: 'font:inherit;width:100%', oninput: (e) => { f.note = e.target.value; vc(); } }),
        h('button', { class: 'ib', title: 'Odstrániť položku', onclick: () => { V.fields.splice(i, 1); vc(); draw(); } }, ico('trash')))));
      list.querySelectorAll('textarea').forEach((t, i) => { t.value = V.fields[i].note; });
      icons(list);
    };
    page.append(h('div', { class: 'card cbar' }, h('div', { class: 'cbar-t' }, h('h3', {}, 'Všeobecné údaje'), h('p', { class: 'note-s' }, 'Vytvorte si tabuľku so základnými údajmi o castingu – napríklad počet prihlásených, počet miest, zamestnanci na smene, otváracia doba… Zobrazí sa na snímke „Základné údaje“ v prezentácii.'))),
      list, h('div', { class: 'btns' }, h('button', { onclick: () => { V.fields.push({ id: RD.rid('v'), label: '', value: '', note: '' }); vc(); draw(); } }, ico('plus', 'Pridať položku'))),
      sug);
    draw(); return page;
  }
  function viewPres() {
    const P = presOf();
    const page = h('div', { class: 'page pres' });
    const sub = h('input', { value: P.sub, placeholder: doc.title || 'napr. REŠTAURÁCIA PRI PIECKE / STARÉ HORY', oninput: (e) => { P.sub = e.target.value; pcommit(); } });
    page.append(h('div', { class: 'card cbar' },
      h('div', { class: 'cbar-t' }, h('h3', {}, 'Castingová prezentácia'), h('p', { class: 'note-s' }, 'Snímky 16:9 ako castingové PDF – postavy sa berú z Postáv v scenári (fotka, vek, rola, popis, videá). Farba = farba prezentácií knižnice.')),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', title: 'Pridá snímku Recenzie a načíta recenzie z Google Máp (alebo skočí na ne)', onclick: presInsertReviews }, ico('plus', 'Vložiť recenzie')),
        h('button', { onclick: () => presPreview() }, ico('eye', 'Náhľad')),
        Host.castingList ? h('button', { title: 'Zoznam všetkých prezentácií vo všetkých knižniciach', onclick: openPresBrowser }, ico('list', 'Prehliadač prezentácií')) : null,
        h('button', { title: 'Snímky ako obrázky s klikateľnými odkazmi; otvorí ho PowerPoint aj Keynote', onclick: presExportPptx }, ico('film', 'PowerPoint (.pptx)')),
        h('button', { onclick: presExport }, ico('doc', 'PDF')),
        expOn('pres').length ? h('button', { class: 'pri', title: 'Predvolené formáty z Nastavenia › Export', onclick: () => expAll('pres', { pdf: presExport, pptx: presExportPptx }) }, ico('export', `Exportovať: ${expNames('pres')}`)) : null),
      h('div', { style: 'flex-basis:100%;margin-top:8px' }, h('div', { class: 'note-s', style: 'margin-bottom:4px' }, 'Jazyk prezentácie pri exporte (PDF aj PowerPoint) – preložia sa všetky texty, scenár v appke sa nezmení'), langField(() => presLang, (v) => { presLang = v; }))),
      h('div', { class: 'card' }, h('div', { class: 'grid2' }, h('label', {}, 'Riadok nad názvom'), sub)));
    P.slides.forEach((sl, i) => { page.append(...(i ? [presIns(P.slides[i - 1].id)] : []), presSlide(sl, i)); });
    page.append(h('div', { class: 'btns' }, ADD_KINDS.map(([k, lab]) => h('button', { class: 'sadd', onclick: (e) => presAdd(k, undefined, e) }, ico('plus', lab))),
      h('button', { class: 'sadd', title: 'Hotovú prezentáciu v PDF rozseká na snímky (každá strana = snímka)', onclick: presImportPdf }, ico('import', 'Importovať prezentáciu (PDF)'))));
    return page;
  }
  // Mapka na úvodnej snímke: výrez z dlaždíc OpenStreetMap (800 × 600 px) okolo adresy, červený špendlík, uloží sa ako JPEG v snímke
  const tileCache = new Map();
  function tileImg(z, x, y) {
    const n = 2 ** z, k = z + '/' + (((x % n) + n) % n) + '/' + y;
    if (!tileCache.has(k)) {
      if (tileCache.size > 400) tileCache.delete(tileCache.keys().next().value);
      tileCache.set(k, (async () => {
        const r = await Host.http({ url: `https://tile.openstreetmap.org/${k}.png`, headers: { 'User-Agent': 'RundownCompanion/1 (scenario editor)', Accept: 'image/png' } });
        if (r.status !== 200 || !r.base64) throw new Error('Mapové dlaždice sa nepodarilo načítať (HTTP ' + r.status + ').');
        return await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Dlaždica mapy je poškodená.')); i.src = 'data:image/png;base64,' + r.base64; });
      })().catch((e) => { tileCache.delete(k); throw e; }));
    }
    return tileCache.get(k);
  }
  const mapPx = (lat, lon, z) => { const n = 2 ** z, la = lat * Math.PI / 180; return { x: (lon + 180) / 360 * n * 256, y: (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n * 256 }; };
  const mapLL = (x, y, z) => { const n = 2 ** z; return { lon: x / (n * 256) * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y / (n * 256)))) * 180 / Math.PI }; };
  function drawPin(c, px, py) {
    c.save(); c.translate(px, py); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-30, -34, -26, -70, 0, -70); c.bezierCurveTo(26, -70, 30, -34, 0, 0); c.closePath();
    c.fillStyle = '#E53935'; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(0, -46, 10, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
  }
  // vykreslí výrez mapy so stredom (lat, lon) do canvasu W×H; pin: nakresliť špendlík (v strede alebo na bode pt)
  // trasa: čiara (po cestách alebo priamo) + body A, B, C… ; route = {way:[[lat,lon]], path:[[lat,lon]]}
  function mapLegsEl(mp) {
    const inf = RD.mapInfo(mp); if (!inf) return null;
    return h('div', { class: 'maplegs ro' }, ...inf.pts.map((q) => h('div', { class: 'ml-pt' }, h('b', {}, q.l), q.name || '')), ...inf.legs.map((g) => h('div', { class: 'ml-leg' }, g.txt)), h('div', { class: 'ml-tot' }, inf.total.txt + (inf.approx ? ' (vzdušnou čiarou)' : '')));
  }
  function drawRoute(c, x0, y0, z, route) {
    const pts = ((route.path && route.path.length > 1) ? route.path : route.way).map((q) => { const m = mapPx(q[0], q[1], z); return [m.x - x0, m.y - y0]; });
    if (pts.length > 1) {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      for (const [w, col] of [[11, 'rgba(255,255,255,.95)'], [6, '#1E6FE0']]) { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
      c.restore();
    }
    route.way.forEach((q, i) => {
      const m = mapPx(q[0], q[1], z), x = m.x - x0, y = m.y - y0;
      c.save(); c.beginPath(); c.arc(x, y, 15, 0, 7); c.fillStyle = '#12306b'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
      c.fillStyle = '#fff'; c.font = 'bold 16px Helvetica,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String.fromCharCode(65 + (i % 26)), x, y + 1); c.restore();
    });
  }
  // stred a priblíženie tak, aby sa do W×H vošli všetky body (s okrajom)
  function mapFit(points, W, H, pad) {
    for (let z = 17; z >= 3; z--) {
      const px = points.map((q) => mapPx(q[0], q[1], z)), xs = px.map((m) => m.x), ys = px.map((m) => m.y);
      const w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys);
      if (w <= W - 2 * pad && hh <= H - 2 * pad || z === 3) { const ll = mapLL((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2 + 20, z); return { lat: ll.lat, lon: ll.lon, z }; }
    }
  }
  async function mapDraw(c, lat, lon, z, W, H, pin, route) {
    const ctr = mapPx(lat, lon, z), x0 = ctr.x - W / 2, y0 = ctr.y - H / 2, n = 2 ** z;
    c.fillStyle = '#e8e6df'; c.fillRect(0, 0, W, H);
    const jobs = [];
    for (let tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + W - 1) / 256); tx++) for (let ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + H - 1) / 256); ty++) {
      if (ty < 0 || ty >= n) continue;
      jobs.push(tileImg(z, tx, ty).then((im) => c.drawImage(im, tx * 256 - x0, ty * 256 - y0)));
    }
    await Promise.all(jobs);
    if (route && route.way && route.way.length) drawRoute(c, x0, y0, z, route);
    if (pin) { const q = mapPx(pin.lat, pin.lon, z); drawPin(c, q.x - x0, q.y - y0); }
  }
  async function mapRenderAt(lat, lon, zoom, pin, route) {
    const W = 800, H = 600, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    let z = Math.max(3, Math.min(18, zoom || 16)); const pn = pin === false ? null : (pin || { lat, lon });
    if (route && route.way && route.way.length) {      // s trasou sa výrez prispôsobí tak, aby bola celá vidieť
      const all = route.way.concat(route.path || [], pn ? [[pn.lat, pn.lon]] : []); const f = mapFit(all, W, H, 90); lat = f.lat; lon = f.lon; z = f.z;
    }
    await mapDraw(c, lat, lon, z, W, H, pn, route);
    c.font = '12px Helvetica,Arial,sans-serif'; const t = '© OpenStreetMap'; const tw = c.measureText(t).width;
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(W - tw - 12, 0, tw + 12, 20); c.fillStyle = '#333'; c.fillText(t, W - tw - 6, 14);
    return cv.toDataURL('image/jpeg', 0.85);
  }
  async function presMapRender(addr, zoom) {
    const g = await RDDisp.locate(addr); if (!g) throw new Error('Adresu sa nepodarilo nájsť na mape.');
    return mapRenderAt(g.lat, g.lon, Math.max(12, Math.min(18, zoom || 16)));
  }
  // výber bodu na mape (okno): ťahaním posúvate, kolieskom/tlačidlami približujete, kliknutím vyberiete bod; hľadať sa dá aj podľa adresy
  function mapPicker(init, onSave) {
    const ir = init && init.route;
    const V = { lat: (init && init.lat) || 48.67, lon: (init && init.lon) || 19.5, z: (init && init.zoom) || ((init && init.lat) ? 16 : 7), pt: init && init.lat ? { lat: init.lat, lon: init.lon } : null, addr: (init && init.addr) || '',
      mode: ir ? 'route' : 'pin', slots: ir ? ir.way.map((q, i) => ({ p: { lat: q[0], lon: q[1] }, name: (ir.names && ir.names[i]) || '' })) : [], way: [], names: [], legs: ir && ir.legs ? ir.legs.map((g) => Object.assign({}, g)) : null, approx: !!(ir && ir.approx), path: ir && ir.path && ir.path.length ? ir.path.map((q) => q.slice()) : null, road: ir ? ir.road !== false : true };
    const W = 720, H = 440, cv = h('canvas', { width: W, height: H, style: 'width:100%;max-width:720px;border-radius:8px;border:1px solid var(--line,#ccc);cursor:crosshair;touch-action:none;display:block' });
    const c = cv.getContext('2d'); const hint = () => (V.mode === 'route' ? 'Trasa: klikajte body A, B, C… v poradí cesty. Ťahaním posúvate, kolieskom približujete.' : 'Kliknutím na mapu vyberte bod. Ťahaním posúvate, kolieskom približujete.');
    const msg = h('p', { class: 'note-s' }, hint());
    const route = () => (V.way.length ? { way: V.way.map((p) => [p.lat != null ? p.lat : p[0], p.lon != null ? p.lon : p[1]]), path: V.path || [] } : null);
    const legsBox = h('div', { class: 'maplegs' });
    const hav = (a, b) => { const R = Math.PI / 180, dl = (b[0] - a[0]) * R, dn = (b[1] - a[1]) * R, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
    const ptOf = (p) => [p.lat != null ? p.lat : p[0], p.lon != null ? p.lon : p[1]];
    const syncSlots = () => { const f = V.slots.filter((x) => x.p); V.way = f.map((x) => ({ lat: x.p.lat, lon: x.p.lon })); V.names = f.map((x) => x.name || ''); };
    const padSlots = () => { while (V.slots.length < 2) V.slots.push({ p: null, name: '' }); };
    const LT = (i) => String.fromCharCode(65 + (i % 26)); let dragI = null;
    const legsDraw = () => {
      legsBox.innerHTML = '';
      if (V.mode !== 'route') return;
      let fi = -1;
      V.slots.forEach((sl, i) => {
        if (sl.p) fi++;
        const my = fi, inp = h('input', { value: sl.name || '', placeholder: sl.p ? 'Názov bodu – napr. hotel, lokácia' : 'Začnite písať miesto alebo adresu – alebo kliknite na mapu', oninput: (e) => { sl.name = e.target.value; syncSlots(); } });
        inp.addEventListener('focus', () => attachSuggest(inp, async (it) => {
          let la = it.lat, lo = it.lon;
          if (la == null) { try { const g = await RDDisp.locate(it.addr || it.name); if (g) { la = g.lat; lo = g.lon; } } catch (_) {} }
          sl.name = it.name || (it.label || it.addr || '').split(' – ')[0]; inp.value = sl.name;
          if (la == null) { msg.textContent = 'Miesto sa nepodarilo nájsť na mape.'; msg.className = 'err'; return; }
          sl.p = { lat: la, lon: lo }; V.lat = la; V.lon = lo; V.z = Math.max(V.z, 12); syncSlots(); calc();
        }));
        const row = h('div', { class: 'ml-pt', ondragover: (e) => { if (dragI != null) { e.preventDefault(); row.classList.add('over'); } }, ondragleave: () => row.classList.remove('over'),
          ondrop: (e) => { e.preventDefault(); row.classList.remove('over'); if (dragI == null || dragI === i) return; const [m] = V.slots.splice(dragI, 1); V.slots.splice(i, 0, m); dragI = null; legsDraw(); calc(); },
          ondragend: () => { dragI = null; row.draggable = false; legsDraw(); } },
          h('span', { class: 'grip', title: 'Presuňte ťahaním – zmení sa poradie bodov', onmousedown: () => { row.draggable = true; }, onmouseup: () => { row.draggable = false; }, ondragstart: () => {} }, ico('grip')),
          h('b', { class: sl.p ? '' : 'emp' }, sl.p ? LT(my) : '?'), inp,
          V.slots.length > 2 ? h('button', { class: 'ib', title: 'Odstrániť bod', onclick: () => { V.slots.splice(i, 1); syncSlots(); calc(); } }, ico('x')) : null);
        row.addEventListener('dragstart', () => { dragI = i; });
        legsBox.append(row);
        const nx = V.slots.slice(i + 1).find((x) => x.p), g = sl.p && nx && V.legs && V.legs[my];
        if (g) legsBox.append(h('div', { class: 'ml-leg' }, `↓ ${LT(my)} → ${LT(my + 1)}: ${RD.mapInfo({ route: { way: V.way.map(ptOf), legs: V.legs, road: true } }).legs[my].txt.split(': ')[1]}`));
      });
      legsBox.append(h('button', { onclick: () => { if (V.slots.length < 25) { V.slots.push({ p: null, name: '' }); legsDraw(); } } }, ico('plus', 'Pridať bod')));
      if (V.legs && V.legs.length && V.way.length > 1) { const inf = RD.mapInfo({ route: { way: V.way.map(ptOf), legs: V.legs, road: !V.approx, approx: V.approx } }); if (inf) legsBox.append(h('div', { class: 'ml-tot' }, inf.total.txt + (inf.approx ? ' (vzdušnou čiarou)' : ''))); }
    };
    const legsStraight = () => { V.legs = V.way.slice(1).map((p, i) => ({ km: hav(ptOf(V.way[i]), ptOf(p)), min: 0 })); V.approx = true; };
    let seq = 0;
    const draw = async () => {
      const my = ++seq; msg.className = 'note-s';
      try { await mapDraw(c, V.lat, V.lon, V.z, W, H, V.pt, route()); } catch (e) { if (my === seq) { msg.textContent = e.message; msg.className = 'err'; } }
    };
    // trasa po cestách (OSRM): cez všetky body v poradí; keď sa nepodarí, ostane priama čiara
    let rseq = 0;
    const calc = async () => {
      syncSlots(); V.path = null; const my = ++rseq;
      if (V.way.length < 2) { V.legs = null; legsDraw(); draw(); return; }
      if (!V.road) { legsStraight(); legsDraw(); draw(); return; }
      draw(); msg.textContent = 'Počítam trasu po cestách…';
      try {
        const co = V.way.map((p) => (p.lon != null ? p.lon : p[1]).toFixed(6) + ',' + (p.lat != null ? p.lat : p[0]).toFixed(6)).join(';');
        const r = await Host.http({ url: `https://router.project-osrm.org/route/v1/driving/${co}?overview=full&geometries=geojson` });
        const j = JSON.parse(r.text || '{}'); if (my !== rseq) return;
        if (j.code !== 'Ok' || !j.routes || !j.routes[0]) throw new Error('trasa sa nenašla');
        let g = j.routes[0].geometry.coordinates.map((q) => [q[1], q[0]]); const step = Math.ceil(g.length / 1400); if (step > 1) g = g.filter((_, i) => i % step === 0 || i === g.length - 1);
        V.path = g; V.legs = (j.routes[0].legs || []).map((l) => ({ km: l.distance / 1000, min: l.duration / 60 })); V.approx = false; legsDraw(); msg.textContent = `Trasa po cestách: ${Math.round(j.routes[0].distance / 1000)} km, približne ${Math.ceil(j.routes[0].duration / 60)} min.`; msg.className = 'note-s';
      } catch (e) { if (my !== rseq) return; msg.textContent = 'Trasu po cestách sa nepodarilo vypočítať (' + e.message + '), zobrazí sa priama čiara.'; msg.className = 'err'; legsStraight(); legsDraw(); }
      draw();
    };
    const q = h('input', { value: V.addr, placeholder: 'Adresa alebo miesto – Enter vyhľadá', style: 'flex:1', onkeydown: async (e) => {
      if (e.key !== 'Enter') return; e.preventDefault();
      try { const g = await RDDisp.locate(q.value); if (!g) { msg.textContent = 'Adresu sa nepodarilo nájsť.'; msg.className = 'err'; return; } V.lat = g.lat; V.lon = g.lon; V.z = 16; if (V.mode === 'pin') V.pt = { lat: g.lat, lon: g.lon }; V.addr = q.value; draw(); } catch (er) { msg.textContent = er.message; msg.className = 'err'; }
    } });
    q.addEventListener('focus', () => attachSuggest(q, async (it) => {
      q.value = it.name && it.addr && !it.addr.startsWith(it.name) ? `${it.name}, ${it.addr}` : (it.addr || it.name || '');
      let la = it.lat, lo = it.lon; if (la == null) { try { const g = await RDDisp.locate(q.value); if (g) { la = g.lat; lo = g.lon; } } catch (_) {} }
      if (la == null) { msg.textContent = 'Adresu sa nepodarilo nájsť.'; msg.className = 'err'; return; }
      V.lat = la; V.lon = lo; V.z = 16; V.addr = q.value; if (V.mode === 'pin') V.pt = { lat: la, lon: lo }; draw();
    }));
    let drag = null;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: false, lat: V.lat, lon: V.lon }; });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return; const k = W / cv.getBoundingClientRect().width, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) { const p = mapPx(drag.lat, drag.lon, V.z), ll = mapLL(p.x - dx, p.y - dy, V.z); V.lat = Math.max(-85, Math.min(85, ll.lat)); V.lon = ll.lon; draw(); }
    });
    cv.addEventListener('pointerup', (e) => {
      if (drag && !drag.moved) {
        const r = cv.getBoundingClientRect(), k = W / r.width, p = mapPx(V.lat, V.lon, V.z), ll = mapLL(p.x + ((e.clientX - r.left) * k - W / 2), p.y + ((e.clientY - r.top) * k - H / 2), V.z);
        if (V.mode === 'route') { const em = V.slots.find((x) => !x.p); if (em) { em.p = { lat: ll.lat, lon: ll.lon }; calc(); } else if (V.slots.length < 25) { V.slots.push({ p: { lat: ll.lat, lon: ll.lon }, name: '' }); calc(); } else { msg.textContent = 'Trasa môže mať najviac 25 bodov.'; msg.className = 'err'; } }
        else { V.pt = { lat: ll.lat, lon: ll.lon }; draw(); }
      }
      drag = null;
    });
    const zoom = (d) => { V.z = Math.max(3, Math.min(18, V.z + d)); draw(); };
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    syncSlots(); draw();
    const bPin = h('button', { onclick: () => setMode('pin') }, ico('pin', 'Bod')), bRoute = h('button', { onclick: () => setMode('route') }, ico('route', 'Trasa'));
    const bRoad = h('button', { title: 'Vedie trasu po cestách (inak priama čiara medzi bodmi)', onclick: () => { V.road = !V.road; bRoad.classList.toggle('on', V.road); calc(); } }, ico('globe', 'Po cestách'));
    const bBack = h('button', { title: 'Zrušiť posledný bod trasy', onclick: () => { if (V.slots.length > 2) V.slots.pop(); else { const l = [...V.slots].reverse().find((x) => x.p); if (l) { l.p = null; } } calc(); } }, ico('left', 'Späť')), bClear = h('button', { title: 'Vymazať celú trasu', onclick: () => { V.slots = []; padSlots(); syncSlots(); V.legs = null; V.path = null; rseq++; legsDraw(); draw(); } }, ico('trash', 'Vymazať trasu'));
    const tools = h('span', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, bRoad, bBack, bClear);
    const setMode = (m) => { V.mode = m; bPin.classList.toggle('on', m === 'pin'); bRoute.classList.toggle('on', m === 'route'); tools.style.display = m === 'route' ? 'flex' : 'none'; if (m === 'route') padSlots(); legsDraw(); msg.textContent = hint(); msg.className = 'note-s'; };
    bRoad.classList.toggle('on', V.road); setMode(V.mode);
    dialog('Mapa – bod a trasa', h('div', {},
      h('div', { class: 'row', style: 'display:flex;gap:6px;margin-bottom:8px' }, q, h('button', { title: 'Priblížiť', onclick: () => zoom(1) }, ico('plus')), h('button', { title: 'Oddialiť', onclick: () => zoom(-1) }, '−')),
      h('div', { class: 'mbtns', style: 'margin:0 0 8px' }, bPin, bRoute, tools),
      cv, msg, legsBox,
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => {
          const rt = V.way.length >= 2 ? route() : null;
          if (!V.pt && !rt) { msg.textContent = 'Najprv kliknite na mape na miesto, ktoré chcete označiť (alebo nakreslite trasu).'; msg.className = 'err'; return; }
          msg.textContent = 'Ukladám mapu…'; msg.className = 'note-s';
          try {
            const last = rt ? rt.way[rt.way.length - 1] : null, ctr = V.pt || { lat: last[0], lon: last[1] };
            const img = await mapRenderAt(ctr.lat, ctr.lon, V.z, V.pt || false, rt);
            closeDialog(); const out = { lat: ctr.lat, lon: ctr.lon, zoom: V.z, addr: q.value.trim(), img };
            if (rt) out.route = { way: rt.way, path: V.path || [], road: V.road, names: V.names.slice(0, rt.way.length), legs: V.legs || null, approx: V.approx };
            onSave(out);
          } catch (e) { msg.textContent = e.message; msg.className = 'err'; }
        } }, 'Uložiť mapu'),
        init && init.img ? h('button', { class: 'dng', onclick: () => { closeDialog(); onSave(null); } }, 'Odstrániť mapu') : null,
        h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }
  // ---------- Recenzie z Google Máp (Places API New): vyhľadanie podniku → hodnotenie, počet recenzií a recenzie → snímka „Recenzie“ ----------
  const googleKey = () => String(prefs.googleKey || '').trim();
  const serpKey = () => String(prefs.serpKey || '').trim();
  // source of the reviews: Google Places API (own Cloud key, billing) or SerpApi (free plan, no card); with both keys the user chooses (prefs.reviewsSrc)
  const reviewsSrc = () => (prefs.reviewsSrc === 'serp' && serpKey()) ? 'serp' : (prefs.reviewsSrc === 'google' && googleKey()) ? 'google' : googleKey() ? 'google' : serpKey() ? 'serp' : '';
  const reviewsReady = () => !!reviewsSrc();
  const reviewsSearch = (q) => (reviewsSrc() === 'serp' ? serpSearch(q) : placesSearch(q));
  async function serpGet(params) {
    const r = await Host.http({ url: 'https://serpapi.com/search.json?' + new URLSearchParams(Object.assign({ api_key: serpKey(), hl: 'sk' }, params)).toString() });
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    if (r.status === 401 || r.status === 403) throw new Error('SerpApi odmietol kľúč – skontrolujte ho v Nastaveniach › Casting.');
    if (r.status === 429) throw new Error('SerpApi: bezplatný limit vyhľadávaní je vyčerpaný.');
    if (j.error && !/hasn't returned any results|no results/i.test(j.error)) throw new Error('SerpApi: ' + j.error);
    if (r.status >= 400 && !j.error) throw new Error('SerpApi neodpovedá (HTTP ' + r.status + ').');
    return j;
  }
  // SerpApi (Google Maps): 1 search = the places, 1 search more = the reviews of the chosen one (loaded only when it is chosen, to save the free searches)
  let revSort = 'qualityScore';      // ako SerpApi radí pri načítaní: qualityScore | newestFirst | ratingHigh | ratingLow
  const serpRevs = (r) => (r.reviews || []).map((v) => ({ id: RD.rid('r'), author: (v.user && v.user.name) || '', rating: Number(v.rating) || 0,
    text: String((v.extracted_snippet && (v.extracted_snippet.original || v.extracted_snippet.translated)) || v.snippet || '').trim(), when: v.date || '', on: true,
    date: String(v.iso_date || '').slice(0, 10), link: v.link || '', photo: '' })).filter((x) => x.text);
  async function serpSearch(query) {
    if (!serpKey()) throw new Error('Chýba SerpApi kľúč (Nastavenia › Casting).');
    const j = await serpGet({ engine: 'google_maps', type: 'search', q: query });
    const list = j.place_results ? [j.place_results] : (j.local_results || []);
    return list.slice(0, 5).map((p) => {
      const did = p.data_id || '';
      return { name: p.title || '', addr: p.address || '', rating: Number(p.rating) || 0, count: Number(p.reviews) || 0, url: p.link || (p.place_id ? 'https://www.google.com/maps/place/?q=place_id:' + p.place_id : ''), items: [],
        load: did ? async () => {
          const r = await serpGet({ engine: 'google_maps_reviews', data_id: did, sort_by: revSort });
          const pi = r.place_info || {};
          return { items: serpRevs(r), did, next: (r.serpapi_pagination && r.serpapi_pagination.next_page_token) || '',
            rating: Number(pi.rating) || 0, count: Number(pi.reviews) || 0 };
        } : null };
    });
  }
  async function placesSearch(query) {
    const key = googleKey(); if (!key) throw new Error('Chýba Google API kľúč (Nastavenia › Casting).');
    const r = await Host.http({ url: 'https://places.googleapis.com/v1/places:searchText', method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.reviews' },
      body: JSON.stringify({ textQuery: query, languageCode: 'sk', maxResultCount: 5 }) });
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    if (r.status !== 200) {
      const m = (j.error && j.error.message) || ('HTTP ' + r.status);
      throw new Error(r.status === 400 || r.status === 403 ? `Google odmietol požiadavku: ${m} (kľúč musí mať zapnuté „Places API (New)“ a fakturáciu v Google Cloud).` : m);
    }
    return (j.places || []).map((p) => ({ name: (p.displayName && p.displayName.text) || '', addr: p.formattedAddress || '', rating: p.rating || 0, count: p.userRatingCount || 0, url: p.googleMapsUri || '',
      items: (p.reviews || []).map((v) => ({ id: RD.rid('r'), author: (v.authorAttribution && v.authorAttribution.displayName) || '', rating: v.rating || 0,
        text: String((v.text && v.text.text) || (v.originalText && v.originalText.text) || '').trim(), when: v.relativePublishTimeDescription || '', on: true,
        date: String(v.publishTime || '').slice(0, 10), link: v.googleMapsUri || '', photo: '' })).filter((x) => x.text) }));
  }
  // what to search for: venue name + the address from the title slide (or the base of the call sheet)
  const presPlaceQuery = () => { const t = (doc.pres && doc.pres.slides || []).find((x) => x.kind === 'title'); return [(doc.title || '').replace(/\s*\/\s*/g, ' '), (t && t.addr) || ''].map((x) => x.trim()).filter(Boolean).join(' '); };
  async function presReviewsLoad(sl, query, auto) {
    const found = await reviewsSearch(query);
    if (!found.length) throw new Error(`Nenašiel som „${query}“ v Google Mapách. Skúste doplniť mesto.`);
    const use = async (pl) => { if (pl.load) { const x = await pl.load(); pl.items = x.items; pl.did = x.did; pl.next = x.next; if (x.rating) pl.rating = x.rating; if (x.count) pl.count = x.count; } const prev = (sl.reviews && sl.reviews.items) || [], keep = prev.filter((x) => x.on !== false && x.text), sameRev = (a, b) => a.author === b.author && (a.text === b.text || RD.htmlToText(a.html || '') === b.text);
      // už vybrané (zakliknuté „Na snímke“) a upravené recenzie ostanú; nové z Googlu sa pridajú (ak už nejaké vybrané boli, tak nevybrané, aby sa snímka nezahltila)
      const fresh = (pl.items || []).filter((n) => !keep.some((k) => sameRev(k, n))).map((n) => Object.assign(n, keep.length ? { on: false } : {}));
      sl.reviews = { place: pl.name, addr: pl.addr, url: pl.url, rating: pl.rating, count: pl.count, at: Date.now(), items: keep.concat(fresh), did: pl.did || '', next: pl.next || '', sort: revSort, cont: !!(sl.reviews && sl.reviews.cont) }; if (!sl.title) sl.title = 'RECENZIE'; pcommit(); };
    if (auto || found.length === 1) { await use(found[0]); return found[0]; }
    return new Promise((ok) => {
      const list = h('div', { class: 'ncl' }, found.map((pl) => h('button', { class: 'sv', style: 'display:block;width:100%;text-align:left;margin:4px 0', onclick: async () => { closeDialog(); try { await use(pl); ok(pl); } catch (e) { toast('Recenzie: ' + e.message); ok(null); } } },
        h('b', {}, pl.name), ` – ${pl.rating ? String(pl.rating).replace('.', ',') + ' ★ (' + pl.count + ')' : 'bez hodnotenia'}`, h('br'), h('small', {}, pl.addr))));
      dialog('Ktorý podnik?', h('div', {}, list, h('div', { class: 'btns' }, h('button', { onclick: () => { closeDialog(); ok(null); } }, 'Zrušiť'))));
    });
  }
  // after a new presentation: the first „Recenzie“ slide without data gets the reviews of the venue by itself (the user checks the venue name)
  // výrazné tlačidlo „Vložiť recenzie“ v hornej lište prezentácie: pridá snímku Recenzie (ak chýba) a načíta recenzie z Google Máp
  function presInsertReviews() {
    const P = presOf(); let sl = P.slides.find((x) => x.kind === 'reviews');
    if (!reviewsReady()) { toast('Najprv vložte kľúč pre recenzie (SerpApi alebo Google Places).'); openSettings('cast'); if (!sl) presAdd('reviews'); return; }
    if (!sl) { presAdd('reviews'); return; }
    const scroll = () => { const el = document.getElementById('sl-' + sl.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    if (view !== 'pres') go('pres');
    if (!(sl.reviews && sl.reviews.items && sl.reviews.items.length) && doc.title) presReviewsAuto(sl); else toast('Recenzie sú na snímke „' + (sl.title || 'RECENZIE') + '“ – nižšie ich môžete filtrovať alebo načítať znova.');
    setTimeout(scroll, 120);
  }
  async function presReviewsAuto(sl) {
    if (!reviewsReady() || !doc.title) return;
    const P = presOf(); sl = sl || P.slides.find((x) => x.kind === 'reviews' && !(x.reviews && x.reviews.items && x.reviews.items.length)); if (!sl) return;
    try { const pl = await presReviewsLoad(sl, presPlaceQuery(), true); toast(`Recenzie: ${pl.name} (${pl.addr}) – skontrolujte, či ide o správny podnik.`); if (view === 'pres') render(); }
    catch (e) { toast('Recenzie sa nenačítali: ' + e.message); }
  }
  // preklad recenzií do jazyka, ktorému rozumiete (AI; pôvodný text ostane a dá sa vrátiť)
  let revLang = (() => { try { return localStorage.getItem('rd.revLang') || 'slovenčina'; } catch (_) { return 'slovenčina'; } })();
  async function revTranslate(list, lang) {
    const todo = list.filter((x) => x.text && !x.orig); if (!todo.length) { toast('Nič na preklad (už preložené alebo prázdne).'); return 0; }
    try { localStorage.setItem('rd.revLang', lang); } catch (_) {}
    let done = 0;
    for (let i = 0; i < todo.length; i += 15) {
      const part = todo.slice(i, i + 15); toast(`Prekladám recenzie do jazyka ${lang}… ${Math.min(i + 15, todo.length)} / ${todo.length}`);
      const SYS = `Translate guest reviews of a restaurant into ${lang}. You get a JSON array of strings; return ONLY a JSON array of the same length and order with each item translated. Keep the meaning and tone, names and numbers. If a text is already in ${lang}, return it unchanged.`;
      const r = await aiCall(SYS, JSON.stringify(part.map((x) => x.text)), transOpt());
      let arr = null; try { const m = /\[[\s\S]*\]/.exec(String(r).replace(/^```[a-z]*\s*|```\s*$/gim, '')); arr = m ? JSON.parse(m[0]) : null; } catch (_) {}
      if (!Array.isArray(arr) || arr.length !== part.length) throw new Error('AI vrátila nečitateľnú odpoveď – skúste znova.');
      part.forEach((x, k) => { const t = String(arr[k] || '').trim(); if (t && t !== x.text) { x.orig = x.html || RD.esc(x.text); x.tr = lang; x.html = RD.esc(t).replace(/\n/g, '<br>'); x.text = t; done++; } });
    }
    return done;
  }
  const REV_TOPICS = { service: ['Obsluha', /obsluh|servis|cisnik|casnik|personal|barman|vrchn|usmev|ochotn|neochotn|nepriatel|arogant|chovan|pristup|waiter|staff|service/], food: ['Jedlo', /jedl|chut|steak|burger|polievk|predjed|hlavn|dezert|porci|surov|varen|pecen|mias|jedal|food|meal|dish|taste|cold|studen/],
    drink: ['Nápoje', /napoj|pivo|vino|kava|kavu|koktej|limonad|drink|beer|coffee|cocktail|pit[ie]/], atmo: ['Atmosféra a interiér', /atmosfer|interier|prostred|hudb|zariaden|vyzdob|rozprav|romantic|ambient|ambiance|decor|music|noise|hluk/],
    price: ['Cena', /cen[aeuy]|drah|lacn|hodnot|platit|ucet|price|expens|cheap|value|bill/], clean: ['Čistota a hygiena', /cist|spin|hygien|smrad|zapach|toalet|zachod|wc|muchy|clean|dirty|smell/], wait: ['Čakanie', /cak|rychl|pomal|dlho|minut|hodin|wait|slow|fast|quick/] };
  function reviewsEditor(sl) {
    const box = h('div', {}), F = { stars: 0, exact: false, from: '', to: '', q: '', topics: new Set() };
    const draw = () => { try { draw0(); } catch (e) { box.append(h('p', { class: 'err' }, 'Recenzie sa nepodarilo zobraziť: ' + e.message)); } };
    const draw0 = () => {
      box.innerHTML = ''; const R = sl.reviews;
      const q = h('input', { value: (R && R.q) || presPlaceQuery(), placeholder: 'Názov podniku a mesto', style: 'width:100%' });
      const go1 = h('button', { class: 'pri' }, ico('refresh', R ? 'Načítať znova' : 'Vložiť recenzie z Google Máp'));
      go1.onclick = async () => { go1.disabled = true; try { const pl = await presReviewsLoad(sl, q.value.trim()); if (pl) { sl.reviews.q = q.value.trim(); pcommit(); toast(`Načítané: ${pl.name}, ${pl.items.length} recenzií.`); } } catch (e) { toast('Recenzie: ' + e.message); } go1.disabled = false; draw(); };
      const ldSort = h('select', { title: 'Ako Google radí recenzie pri načítaní (SerpApi)', onchange: (e) => { revSort = e.target.value; } },
        [['qualityScore', 'Načítať: najrelevantnejšie'], ['newestFirst', 'Načítať: najnovšie'], ['ratingHigh', 'Načítať: najvyššie hodnotenie'], ['ratingLow', 'Načítať: najnižšie hodnotenie']].map(([v, n]) => h('option', { value: v, selected: v === revSort }, n)));
      box.append(q, h('div', { class: 'btns' }, go1, reviewsSrc() === 'serp' ? ldSort : null, h('button', { onclick: () => openSettings('cast') }, 'Kľúč pre recenzie…')),
        reviewsReady() ? h('p', { class: 'note-s' }, 'Zdroj: ' + (reviewsSrc() === 'serp' ? 'SerpApi' : 'Google Places API') + '.') : h('p', { class: 'note-s' }, 'Najprv vložte kľúč pre recenzie – Google Places alebo SerpApi (Nastavenia › Casting).'));
      if (!R) { icons(box); return; }
      const num = (v, f, mx) => h('input', { type: 'number', value: v, min: '0', max: String(mx), step: f, style: 'width:80px', oninput: (e) => { const n = Number(e.target.value.replace(',', '.')) || 0; if (mx === 5) R.rating = Math.min(5, n); else R.count = Math.round(n); pcommit(); } });
      box.append(h('p', { class: 'note-s' }, `${R.place}${R.addr ? ' – ' + R.addr : ''}`), h('div', { class: 'btns' }, h('label', {}, 'Hodnotenie '), num(R.rating, '0.1', 5), h('label', {}, ' Počet recenzií '), num(R.count, '1', 1e6)));
      // filtre: hviezdičky, dátum, téma (obsluha, jedlo…), text; radenie; „na snímku iba tieto“
      const sec = h('div', { class: 'card', style: 'margin:8px 0;padding:8px' });
      const fold = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const shown = () => {
        const q = fold(F.q.trim()), tp = [...F.topics].map((k) => REV_TOPICS[k][1]);
        return R.items.filter((x) => (!F.stars || (F.exact ? x.rating === F.stars : x.rating >= F.stars)) && (!F.from || (x.date && x.date >= F.from)) && (!F.to || (x.date && x.date <= F.to))
          && (!q || fold(x.text + ' ' + x.author).includes(q)) && (!tp.length || tp.some((re) => re.test(fold(x.text)))));
      };
      const starSel = h('select', { onchange: (e) => { const v = e.target.value; F.exact = v.startsWith('=');  F.stars = Number(v.replace('=', '')) || 0; draw(); } },
        [['0', 'Všetky hviezdičky'], ['5', '5 ★ a viac'], ['4', '4 ★ a viac'], ['3', '3 ★ a viac'], ['2', '2 ★ a viac'], ['=5', 'iba 5 ★'], ['=4', 'iba 4 ★'], ['=3', 'iba 3 ★'], ['=2', 'iba 2 ★'], ['=1', 'iba 1 ★']].map(([v, n]) => h('option', { value: v, selected: v === ((F.exact ? '=' : '') + F.stars) || (!F.stars && v === '0') }, n)));
      const dFrom = h('input', { type: 'date', value: F.from, onchange: (e) => { F.from = e.target.value; draw(); } }), dTo = h('input', { type: 'date', value: F.to, onchange: (e) => { F.to = e.target.value; draw(); } });
      const txt = h('input', { type: 'search', value: F.q, placeholder: 'Hľadať v texte (napr. steak, čašník)', style: 'min-width:180px;flex:1' });
      txt.addEventListener('change', () => { F.q = txt.value; draw(); });
      const sortSel = h('select', { title: 'Zoradí recenzie (poradie sa uloží)', onchange: (e) => {
        const v = e.target.value; if (!v) return; const key = (x) => x.date || '';
        R.items.sort(v === 'new' ? (a2, b2) => key(b2).localeCompare(key(a2)) : v === 'old' ? (a2, b2) => key(a2).localeCompare(key(b2)) : v === 'hi' ? (a2, b2) => b2.rating - a2.rating : (a2, b2) => a2.rating - b2.rating);
        pcommit(); draw(); } },
        [['', 'Zoradiť…'], ['new', 'Najnovšie'], ['old', 'Najstaršie'], ['hi', 'Najvyššie hodnotenie'], ['lo', 'Najnižšie hodnotenie']].map(([v, n]) => h('option', { value: v }, n)));
      const chips = h('div', { class: 'btns', style: 'flex-wrap:wrap' }, Object.entries(REV_TOPICS).map(([k, [n]]) => h('button', { class: 'chipb' + (F.topics.has(k) ? ' on' : ''), title: 'Recenzie, ktoré spomínajú: ' + n.toLowerCase(), onclick: () => { if (F.topics.has(k)) F.topics.delete(k); else F.topics.add(k); draw(); } }, n)));
      const list = shown();
      sec.append(h('div', { class: 'btns', style: 'flex-wrap:wrap;align-items:center' }, starSel, h('label', {}, 'od '), dFrom, h('label', {}, ' do '), dTo, txt, sortSel), chips,
        h('div', { class: 'btns', style: 'align-items:center' }, h('span', { class: 'note-s' }, `Zobrazené ${list.length} z ${R.items.length}; na snímke ${R.items.filter((x) => x.on !== false && x.text).length}.`),
          h('button', { title: 'Na snímke ostanú iba recenzie, ktoré spĺňajú filter', onclick: () => { const ids = new Set(list.map((x) => x.id)); for (const x of R.items) x.on = ids.has(x.id); pcommit(); draw(); } }, ico('check', 'Na snímku iba tieto')),
          h('button', { onclick: () => { for (const x of list) x.on = true; pcommit(); draw(); } }, 'Pridať tieto na snímku'),
          h('input', { value: revLang, list: 'revlangs', placeholder: 'jazyk (napr. slovenčina)', style: 'width:140px', title: 'Jazyk, do ktorého sa recenzie preložia', oninput: (e) => { revLang = e.target.value.trim() || 'slovenčina'; } }),
          h('button', { title: 'Preloží zobrazené recenzie AI (kľúč v Nastaveniach › AI); pôvodný text sa dá vrátiť', onclick: async (e) => { e.target.disabled = true; try { const n = await revTranslate(list, revLang); pcommit(); toast(`Preložených: ${n}.`); } catch (er) { toast('Preklad: ' + er.message); } draw(); } }, ico('spark', 'Preložiť zobrazené')),
          h('button', { onclick: () => { F.stars = 0; F.exact = false; F.from = F.to = F.q = ''; F.topics.clear(); draw(); } }, 'Zrušiť filter'),
          R.next && R.did && reviewsSrc() === 'serp' ? h('button', { title: 'Použije 1 vyhľadávanie SerpApi', onclick: async (e) => { e.target.disabled = true; try { const r = await serpGet({ engine: 'google_maps_reviews', data_id: R.did, next_page_token: R.next, sort_by: R.sort || 'qualityScore' }); const more = serpRevs(r).filter((n) => !R.items.some((o) => o.text === n.text && o.author === n.author)); R.items.push(...more); R.next = (r.serpapi_pagination && r.serpapi_pagination.next_page_token) || ''; pcommit(); toast(`Pribudlo ${more.length} recenzií.`); } catch (er) { toast('Recenzie: ' + er.message); } draw(); } }, ico('plus', 'Načítať ďalšie z Googlu')) : null));
      sec.append(h('datalist', { id: 'revlangs' }, EXP_LANGS.map((n) => h('option', { value: n }))));
      box.append(sec);
      const fit = window.RDPres.reviewsFit(R.items), onN = R.items.filter((x) => x.on !== false && x.text).length;
      box.append(fit.rest.length
        ? h('div', { class: 'card', style: 'margin:8px 0;padding:10px;border:2px solid #d98a00' }, h('b', {}, `Na snímku sa vojde ${onN - fit.rest.length} z ${onN} vybraných recenzií.`), h('p', { class: 'note-s' }, `Ďalších ${fit.rest.length} sa nevojde – nezobrazia sa. Presuňte ich na ďalšiu snímku, alebo ich na tejto vypnite.`),
          h('button', { class: 'pri', onclick: () => {
            const P = doc.pres, i = P.slides.indexOf(sl), ns = { id: RD.rid('s'), kind: 'reviews', title: sl.title, text: '', link: '', photos: [], people: [], reviews: { cont: true, place: R.place, addr: R.addr, url: R.url, rating: R.rating, count: R.count, at: R.at, q: R.q, did: R.did, next: R.next, sort: R.sort, items: fit.rest.map((x) => Object.assign({}, x, { id: RD.rid('r') })) } };
            for (const x of fit.rest) x.on = false;
            P.slides.splice(i + 1, 0, ns); pcommit(); go('pres'); toast('Pridaná ďalšia snímka s ostatnými recenziami.');
            setTimeout(() => { const el = document.getElementById('sl-' + ns.id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
          } }, ico('plus', `Pridať ďalšiu snímku s ostatnými (${fit.rest.length})`)))
        : h('p', { class: 'note-s' }, onN ? `Všetkých ${onN} vybraných recenzií sa na snímku vojde.` : 'Žiadna recenzia nie je vybraná na snímku.'));
      if (!list.length && R.items.length) box.append(h('p', { class: 'note-s' }, 'Filter skrýva všetky recenzie – kliknite „Zrušiť filter“.'));
      list.forEach((x) => {
        const k = R.items.indexOf(x);
        const tx = rt(x.html || RD.esc(x.text).replace(/\n/g, '<br>'), (v) => { x.html = v; x.text = RD.htmlToText(v).trim(); pcommit(); }, 'Text recenzie – označte slová a použite lištu: tučné, kurzíva, podčiarknuté…', 'box');
        const st = h('select', { onchange: (e) => { x.rating = Number(e.target.value); pcommit(); } }, [5, 4, 3, 2, 1, 0].map((n) => h('option', { value: n, selected: n === x.rating }, n ? '★'.repeat(n) : 'bez hviezdičiek')));
        const ph = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => { const f = ph.files[0]; ph.value = ''; if (!f) return; try { x.photo = (await shrink(f, 500)).data; pcommit(); draw(); } catch (er) { toast(er.message); } } });
        box.append(h('div', { class: 'card', style: 'margin:6px 0;padding:8px' },
          h('div', { class: 'btns revrow', style: 'flex-wrap:nowrap;align-items:center;gap:6px' }, h('label', { class: 'chk', title: 'Zobraziť na snímke', style: 'white-space:nowrap' }, h('input', { type: 'checkbox', checked: x.on !== false, onchange: (e) => { x.on = e.target.checked; pcommit(); draw(); } }), ' Na snímke'),
            h('input', { value: x.author, placeholder: 'Meno', style: 'width:130px;min-width:0', oninput: (e) => { x.author = e.target.value; pcommit(); } }), st,
            h('input', { value: x.when, placeholder: 'pred rokom', style: 'width:100px;min-width:0', oninput: (e) => { x.when = e.target.value; pcommit(); } }),
            h('select', { title: 'Zdroj recenzie', onchange: (e) => { x.src = e.target.value; pcommit(); } }, ['Google', 'Booking.com', 'Tripadvisor', 'Iné'].map((n) => h('option', { value: n, selected: (x.src || 'Google') === n }, n))),
            h('input', { type: 'date', value: x.date || '', title: 'Dátum recenzie (podľa neho sa filtruje)', onchange: (e) => { x.date = e.target.value; pcommit(); } }),
            h('button', { class: 'ib', title: 'Odstrániť recenziu', onclick: () => { R.items.splice(k, 1); pcommit(); draw(); } }, ico('trash'))), tx,
          h('div', { class: 'btns', style: 'flex-wrap:wrap;align-items:center' }, ph,
            x.photo ? h('img', { src: x.photo, style: 'height:44px;border-radius:4px' }) : null,
            h('button', { onclick: () => ph.click() }, ico('photo', x.photo ? 'Zmeniť fotku' : 'Pridať fotku')),
            x.photo ? h('button', { class: 'ib', title: 'Odstrániť fotku', onclick: () => { x.photo = ''; pcommit(); draw(); } }, ico('x')) : null,
            h('input', { value: x.link || '', placeholder: 'Odkaz na pôvodnú recenziu (https://…)', style: 'flex:1;min-width:180px', oninput: (e) => { x.link = e.target.value.trim(); pcommit(); } }),
            x.orig ? h('button', { title: 'Vráti pôvodný (nepreložený) text', onclick: () => { x.html = x.orig; x.text = RD.htmlToText(x.orig).trim(); x.orig = ''; x.tr = ''; pcommit(); draw(); } }, ico('refresh', 'Pôvodný text' + (x.tr ? ' (preložené do: ' + x.tr + ')' : '')))
              : h('button', { title: 'Preloží túto recenziu AI do jazyka z poľa nižšie', onclick: async (e) => { e.target.disabled = true; try { await revTranslate([x], revLang); pcommit(); } catch (er) { toast('Preklad: ' + er.message); } draw(); } }, ico('spark', 'Preložiť')),
            h('button', { class: 'ib', title: 'Zobraziť pôvodnú recenziu na webe (na snímke je to zemeguľa)', disabled: x.link ? null : true, onclick: () => Host.openUrl({ url: x.link }) }, ico('globe')))));
      });
      const manualSrc = h('select', { title: 'Odkiaľ recenzia je (zobrazí sa pri nej na snímke)' }, ['Google', 'Booking.com', 'Tripadvisor', 'Iné'].map((n) => h('option', { value: n }, n)));
      box.append(h('div', { class: 'btns' }, manualSrc, h('button', { onclick: () => { R.items.push({ id: RD.rid('r'), author: '', rating: 5, text: '', when: '', on: true, src: manualSrc.value, date: '', link: '', photo: '' }); pcommit(); draw(); } }, ico('plus', 'Pridať recenziu ručne (aj Booking.com, Tripadvisor)'))));
      icons(box);
    };
    draw(); return box;
  }
  // ---------- Videogaléria: odkazy na videá (YouTube, Vimeo, cloud, frame.io…) – v PDF náhľad s odkazom a popisom ----------
  // náhľad dokumentu: 1. strana PDF (pdf.js) alebo štítok s príponou
  function docPlaceholder(label) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d');
    x.fillStyle = '#eef0f4'; x.fillRect(0, 0, 640, 360); x.fillStyle = '#c9ceda'; x.fillRect(230, 50, 180, 240);
    x.fillStyle = '#5a6275'; x.font = 'bold 56px Helvetica,Arial,sans-serif'; x.textAlign = 'center'; x.fillText(String(label || 'DOC').slice(0, 5).toUpperCase(), 320, 200);
    return c.toDataURL('image/jpeg', 0.85);
  }
  async function docThumbFile(f) {
    const ext = (/\.([A-Za-z0-9]+)$/.exec(f.name) || [])[1] || 'DOC';
    if (/^pdf$/i.test(ext)) {
      try {
        const lib = await window.RDImport.loadPdfjs(); const pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
        const pg = await pdf.getPage(1), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 640 / v0.width });
        const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        await pg.render({ canvasContext: x, viewport: vp }).promise; return c.toDataURL('image/jpeg', 0.85);
      } catch (_) {}
    }
    return docPlaceholder(ext);
  }
  async function videoThumbData(url, hint, docMode) {
    const got = await videoThumbData0(url, hint);
    if (got || !docMode) return got;
    const m = /\.([A-Za-z0-9]{2,5})(?:[?#]|$)/.exec(url); return docPlaceholder(m ? m[1] : 'WEB');
  }
  async function videoThumbData0(url, hint) {
    const toData = async (u, auth) => {
      const r = await Host.http({ url: u, headers: auth ? { Authorization: auth } : undefined });
      if (!(r.status >= 200 && r.status < 300) || !/^image\//.test(r.type || '')) throw new Error('bez obrázka');
      return (await shrink(b64ToBlob(r.base64, r.type.split(';')[0]), 640)).data;
    };
    const jget = async (u) => { const r = await Host.http({ url: u }); if (!(r.status >= 200 && r.status < 300) || !r.text) throw new Error('bez odpovede'); return JSON.parse(r.text); };
    const tries = [];
    if (hint) tries.push(() => toData(hint));
    const yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i.exec(url);
    if (yt) tries.push(() => toData(`https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`));
    if (/vimeo\.com\//i.test(url)) tries.push(async () => { const j = await jget('https://vimeo.com/api/oembed.json?url=' + encodeURIComponent(url)); return toData(j.thumbnail_url); });
    const nf = /\/f\/(\d+)/.exec(url);
    if (nf && ncAcc && ncAcc.server && url.startsWith(ncServer())) tries.push(() => toData(`${ncServer()}/index.php/core/preview?fileId=${nf[1]}&x=640&y=360&a=true`, ncAuth()));
    tries.push(async () => {
      const r = await Host.http({ url }); const t = r.text || '';
      const m = /<meta[^>]+(?:property|name)=["'](?:og|twitter):image["'][^>]*content=["']([^"']+)["']/i.exec(t) || /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og|twitter):image["']/i.exec(t);
      if (!m) throw new Error('bez og:image'); return toData(new URL(m[1].replace(/&amp;/g, '&'), url).href);
    });
    for (const f of tries) { try { const d = await f(); if (d) return d; } catch (_) {} }
    return '';
  }
  function videosEditor(sl, fld) {
    fld = fld || 'vids'; const DOCS = fld === 'docs';
    const box = h('div', { class: 'vids-ed' });
    if (!Array.isArray(sl[fld])) sl[fld] = [];
    // súbor z počítača → cloud (odkaz) + náhľad: PDF = 1. strana, ostatné = štítok s príponou
    const dpick = h('input', { type: 'file', accept: '.pdf,.doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ppt,.pptx', multiple: true, hidden: true, onchange: async () => {
      const fl = [...dpick.files]; dpick.value = '';
      if (!ncReady()) { toast('Súbor sa nahrá do cloudu – najprv sa prihláste a vyberte priečinok projektu.'); ncSetup(); return; }
      for (const f of fl) {
        toast(`Nahrávam ${f.name} do cloudu…`);
        try { const url = await ncUpload(f, 'dokument_' + f.name.replace(/\.[^.]+$/, '')); const th = await docThumbFile(f); const v = { id: RD.rid('d'), url, title: f.name, cap: f.name.replace(/\.[^.]+$/, ''), thumb: th }; sl[fld].push(v); pcommit(); draw(); }
        catch (e) { toast('Dokument: ' + e.message); }
      }
    } });
    const draw = () => {
      box.innerHTML = '';
      sl[fld].forEach((v, k) => box.append(h('div', { class: 'vm-row', style: 'display:flex;gap:10px;align-items:center;margin:0 0 8px' },
        v.thumb ? h('img', { src: v.thumb, style: 'width:96px;height:54px;object-fit:cover;border-radius:6px;flex:none' }) : h('span', { style: 'width:96px;height:54px;flex:none;background:#8883;border-radius:6px;display:flex;align-items:center;justify-content:center', title: 'Náhľad sa nepodarilo načítať' }, ico('film')),
        h('div', { style: 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px' },
          h('input', { value: v.url, placeholder: 'https://…', style: 'width:100%', oninput: (e) => { v.url = e.target.value.trim(); pcommit(); }, onchange: async () => { if (/^https?:/i.test(v.url)) { v.thumb = await videoThumbData(v.url, '', DOCS); pcommit(); draw(); } } }),
          h('input', { value: v.cap || '', placeholder: DOCS ? 'Popisok pod dokumentom (nepovinné)' : 'Popisok pod videom (nepovinné)', style: 'width:100%', oninput: (e) => { v.cap = e.target.value; pcommit(); } })),
        h('button', { class: 'ib', title: DOCS ? 'Odstrániť dokument' : 'Odstrániť video', onclick: () => { sl[fld].splice(k, 1); pcommit(); draw(); } }, ico('x')))));
      if (!sl[fld].length) box.append(h('p', { class: 'note-s' }, DOCS ? 'Zatiaľ žiadny dokument. Na snímke je šesť náhľadov, ďalšie idú na novú stranu.' : (sl.kind === 'title' ? 'Zatiaľ žiadne video. Každé sa na úvodnej snímke ukáže ako tlačidlo play s odkazom.' : 'Zatiaľ žiadne video. Na snímke je šesť videí, ďalšie idú na novú stranu.')));
      box.append(h('div', { class: 'mbtns', style: 'margin-top:4px' }, h('button', { onclick: (e) => menu(e, DOCS ? [
        { label: 'Odkaz na článok alebo dokument…', fn: async () => { const r = await ask('Dokument', [{ label: 'Adresa', ph: 'https://…' }, { label: 'Popisok (voliteľné)', ph: '' }]); if (r && /^https?:/i.test(r[0] || '')) addV([{ url: r[0].trim(), cap: r[1] || '' }]); else if (r && r[0]) toast('Adresa musí začínať http(s)://'); } },
        { label: 'Z cloudu…', fn: () => openNextcloud({ name: 'dokumenty', onLinks: addV }) },
        { label: 'Súbor z počítača (PDF, Word…)…', fn: () => dpick.click() },
      ] : [
        { label: 'Odkaz na video (YouTube, Vimeo, frame.io, cloud…)', fn: async () => { const r = await ask('Video', [{ label: 'Adresa', ph: 'https://…' }, { label: 'Popisok (voliteľné)', ph: '' }]); if (r && /^https?:/i.test(r[0] || '')) addV([{ url: r[0].trim(), cap: r[1] || '' }]); else if (r && r[0]) toast('Adresa musí začínať http(s)://'); } },
        { label: 'Z Vimeo účtu…', fn: () => openVimeo(addV, 'videogaléria') },
        { label: 'Z cloudu…', fn: () => openNextcloud({ name: 'video_galeria', onLinks: addV }) },
        { label: 'Nahrať video na Vimeo alebo do cloudu…', fn: () => openVideoUpload(addV, 'videogaléria') },
      ]) }, ico('plus', DOCS ? 'Pridať dokument' : 'Pridať video')), DOCS ? dpick : null));
      icons(box);
    };
    const addV = async (list) => {
      for (const x of list) {
        if (!x.url || !/^https?:/i.test(x.url)) continue;
        const v = { id: RD.rid(DOCS ? 'd' : 'v'), url: x.url, title: x.title || '', cap: x.cap || '', thumb: '' };
        sl[fld].push(v); pcommit(); draw();
        videoThumbData(x.url, x.thumbUrl, DOCS).then((d) => { if (d) { v.thumb = d; pcommit(); draw(); } });
      }
    };
    draw(); return box;
  }
  function presSlide(sl, i) {
    const P = doc.pres;
    const photos = h('div', { class: 'cphotos' });
    // gallery = board 5 × 2: merge tiles, leave cells empty, text instead of a photo
    let pendCell = null;
    // nová fotogaléria = 6 × 2 políčka; staršie galérie ostávajú 5 × 2 (alebo 7 × 2) (`sl.gc` = počet stĺpcov)
    const isSide = () => sl.kind !== 'photos';       // „Text a fotky“ / „Základné údaje“: pás 3 × 4 políčka vedľa textu (516 × 616 px na snímke)
    const colsOf = () => (isSide() ? 3 : [6, 7].includes(sl.gc) ? sl.gc : 5), rowsOf = () => (isSide() ? 4 : 2);
    const ensureBoard = () => { if (!Array.isArray(sl.grid)) { if (isSide()) { sl.gc = 3; sl.grid = window.RDPres.autoBoardSide(sl.photos, 3, 4); } else { sl.gc = 6; sl.grid = window.RDPres.autoBoard(sl.photos, 6); } } };
    const syncPh = () => { sl.photos = sl.grid.filter((t) => t.t === 'photo' && t.m).map((t) => t.m); };
    const covered = (except) => { const s = new Set(); for (const t of sl.grid) if (t !== except) for (let r = t.r; r < t.r + t.h; r++) for (let c = t.c; c < t.c + t.w; c++) s.add(c + ',' + r); return s; };
    const fits = (t, c, r, w, hh) => { if (c < 0 || r < 0 || c + w > colsOf() || r + hh > rowsOf()) return false; const o = covered(t); for (let y = r; y < r + hh; y++) for (let x = c; x < c + w; x++) if (o.has(x + ',' + y)) return false; return true; };
    const capAsk = async (t) => {
      const r = await ask('Popisok fotky', [{ label: 'Popisok (prázdny = bez popisku)', value: (t.m && t.m.cap) || '' }]);
      if (!r || !t.m) return; const v = String(r[0] || '').trim();
      if (v) t.m.cap = v.slice(0, 300); else delete t.m.cap;
      syncPh(); pcommit(); drawPh();
    };
    const addToBoard = (list, at) => {
      let n = 0;
      for (const m of list) {
        let spot = null;
        const aw = (at && at.w) || 1, ah = (at && at.h) || 1;
        if (at && fits(null, at.c, at.r, aw, ah)) { spot = { c: at.c, r: at.r, w: aw, h: ah }; at = null; }
        if (!spot) { for (let r = 0; r < rowsOf() && !spot; r++) for (let c = 0; c < colsOf() && !spot; c++) if (fits(null, c, r, 1, 1)) spot = { c, r, w: 1, h: 1 }; }
        if (!spot) break;
        sl.grid.push({ id: RD.rid('g'), c: spot.c, r: spot.r, w: spot.w, h: spot.h, t: 'photo', m, text: '' }); n++;
      }
      if (n < list.length) toast('Na snímke nie je voľné miesto – uvoľnite alebo rozdeľte políčka.');
      syncPh(); pcommit(); drawPh();
    };
    const editText = (t) => {
      const ta = h('textarea', { rows: '6', style: 'width:100%', placeholder: 'Text namiesto fotky' }); ta.value = RD.htmlToText ? RD.htmlToText(t.text) : t.text;
      dialog('Text v políčku', h('div', {}, ta, h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: () => { t.text = ta.value; t.t = 'text'; syncPh(); pcommit(); closeDialog(); drawPh(); } }, 'Použiť'),
        h('button', { onclick: closeDialog }, 'Zrušiť')))); setTimeout(() => ta.focus(), 50);
    };
    const drawBoard = () => {
      ensureBoard();
      photos.innerHTML = '';
      const COLS = colsOf(), ROWS = rowsOf(), AW = isSide() ? 516 : 1232, BW = isSide() ? 380 : 620, k0 = BW / AW, R = window.RDPres, g = R.GAP * k0;
      const box = h('div', { style: `position:relative;width:${BW}px;height:${Math.round(616 * k0)}px;touch-action:none` });
      const rectOf = (t) => { const r = R.tileRect(t, AW, 616, COLS, ROWS); return { x: r.x * k0, y: r.y * k0, w: r.w * k0, h: r.h * k0 }; };
      let dragT = null;
      // prázdne políčka: kliknutím alebo ťahaním myšou označíte jedno či viac políčok, do ktorých pôjde fotka (alebo text)
      const taken = covered(null);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const q = rectOf({ c, r, w: 1, h: 1 });
        const cell = h('div', { class: 'phempty', title: 'Prázdne políčko – kliknite alebo ťahom označte políčka pre fotku či text', style: `position:absolute;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;border:1px dashed #aab;border-radius:3px;background:#f4f5f8;cursor:crosshair;box-sizing:border-box` });
        cell.dataset.c = c; cell.dataset.r = r; if (taken.has(c + ',' + r)) cell.style.visibility = 'hidden';
        cell.addEventListener('dragover', (e) => { if (dragT) e.preventDefault(); });
        cell.addEventListener('drop', (e) => { if (!dragT) return; e.preventDefault(); if (fits(dragT, c, r, dragT.w, dragT.h)) { dragT.c = c; dragT.r = r; pcommit(); drawPh(); } else toast('Tam sa políčko nezmestí.'); dragT = null; });
        box.append(cell);
      }
      {
        const sel = h('div', { style: 'position:absolute;display:none;border:2px solid #3B6BD6;background:rgba(59,107,214,.22);pointer-events:none;box-sizing:border-box;border-radius:3px' }); box.append(sel);
        let a0 = null, a1 = null;
        const cellAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList && el.classList.contains('phempty') && box.contains(el) ? { c: +el.dataset.c, r: +el.dataset.r } : null; };
        const rectSel = () => { const c = Math.min(a0.c, a1.c), r = Math.min(a0.r, a1.r); return { c, r, w: Math.abs(a0.c - a1.c) + 1, h: Math.abs(a0.r - a1.r) + 1 }; };
        const showSel = () => { const u = rectSel(), x = rectOf(u); sel.style.display = 'block'; sel.style.left = x.x + 'px'; sel.style.top = x.y + 'px'; sel.style.width = x.w + 'px'; sel.style.height = x.h + 'px'; sel.style.borderColor = fits(null, u.c, u.r, u.w, u.h) ? '#3B6BD6' : '#d33'; };
        box.addEventListener('pointerdown', (e) => { if (e.button || dragT) return; const k = cellAt(e); if (!k) return; e.preventDefault(); box.setPointerCapture(e.pointerId); a0 = a1 = k; showSel(); });
        box.addEventListener('pointermove', (e) => { if (!a0) return; const k = cellAt(e); if (k) { a1 = k; showSel(); } });
        box.addEventListener('pointerup', (e) => {
          if (!a0) return; const k = cellAt(e); if (k) a1 = k; const u = rectSel(); a0 = null; sel.style.display = 'none';
          if (!fits(null, u.c, u.r, u.w, u.h)) { toast('V označenej oblasti už je fotka – označte iba voľné políčka.'); return; }
          const n = u.w * u.h;
          menu(e, [
            { label: n > 1 ? `Pridať fotku (${n} ${n < 5 ? 'políčka' : 'políčok'})…` : 'Pridať fotku…', fn: () => { pendCell = u; pick.click(); } },
            ...((ncUserMode() || doc.nextcloud.url) ? [{ label: 'Z cloudu…', fn: () => openNextcloud({ name: 'Prezentacia', onPhotos: (l) => addToBoard(l, u) }) }] : []),
            { label: 'Pridať text', fn: () => { const t = { id: RD.rid('g'), c: u.c, r: u.r, w: u.w, h: u.h, t: 'text', m: null, text: '' }; sl.grid.push(t); editText(t); } }]);
        });
      }
      for (const t of sl.grid) {
        const q = rectOf(t), isTx = t.t === 'text', m = t.m;
        const c0 = m && m.crop, pos = c0 && c0.r ? `${(c0.x * 100).toFixed(1)}% ${(c0.y * 100).toFixed(1)}%` : '50% 50%';
        const inner = isTx ? h('div', { style: 'padding:6px 8px;font:12px/1.3 sans-serif;color:#222;overflow:hidden;height:100%;background:#fff' }, RD.htmlToText ? RD.htmlToText(t.text) : t.text)
          : h('img', { src: m ? (m.thumb || m.url) : '', alt: '', draggable: 'false', style: `width:100%;height:100%;display:block;object-fit:${c0 && !c0.r ? 'contain' : 'cover'};object-position:${pos};transform-origin:${pos};transform:scale(${c0 && c0.r ? c0.z : 1});pointer-events:none` });
        const capEl = (!isTx && m && m.cap) ? h('div', { class: 'phcap', style: 'position:absolute;left:0;right:0;bottom:0;padding:2px 6px;background:rgba(0,0,0,.6);color:#fff;font:11px/1.25 sans-serif;pointer-events:none;overflow:hidden;max-height:40%' }, m.cap) : null;
        const cellEl = h('div', { class: 'phcell', draggable: 'true', title: 'Kliknite – menu políčka · potiahnite na iné políčko – výmena / presun',
          style: `position:absolute;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;overflow:hidden;cursor:pointer;border-radius:3px;box-shadow:0 0 0 1px #8888` }, inner, capEl, isTx ? null : h('button', { class: 'ib', style: 'position:absolute;left:calc(50% - 26px);top:2px', title: 'Popisok pod fotkou', onclick: (e) => { e.stopPropagation(); capAsk(t); } }, ico('edit')), isTx ? null : h('button', { class: 'ib', style: 'position:absolute;left:calc(50% + 2px);top:2px', title: 'Orezať fotku', onclick: (e) => { e.stopPropagation(); const tr = R.tileRect(t, AW, 616, COLS, ROWS); openCrop(t.m, 2, () => { pcommit(); drawPh(); }, tr.w / tr.h); } }, ico('crop')));
        // okraje políčka sa dajú ťahať (vľavo, vpravo, hore, dole): políčko sa natiahne / zmenší o susedné voľné políčka – bez menu
        for (const side of ['l', 'r', 't', 'b']) {
          const hz = side === 'l' || side === 'r', hd = h('div', { class: 'phhandle ph-' + side, title: 'Ťahaním zväčšíte alebo zmenšíte políčko', style: `position:absolute;${side === 'l' ? 'left:0' : side === 'r' ? 'right:0' : side === 't' ? 'top:0' : 'bottom:0'};${hz ? 'top:0;bottom:0;width:10px;cursor:ew-resize' : 'left:0;right:0;height:10px;cursor:ns-resize'};touch-action:none;z-index:3` });
          hd.addEventListener('click', (e) => e.stopPropagation());
          hd.addEventListener('pointerdown', (e) => {
            if (e.button) return; e.preventDefault(); e.stopPropagation(); hd.setPointerCapture(e.pointerId); cellEl.draggable = false;
            const o = { c: t.c, r: t.r, w: t.w, h: t.h }, bb = box.getBoundingClientRect(), kk = BW / bb.width;
            const cellRects = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = rectOf({ c, r, w: 1, h: 1 }); cellRects.push({ c, r, x1: x.x - g / 2, x2: x.x + x.w + g / 2, y1: x.y - g / 2, y2: x.y + x.h + g / 2 }); }
            const at = (ev) => { const px = (ev.clientX - bb.left) * kk, py = (ev.clientY - bb.top) * kk; let best = null, bd = 1e9; for (const q of cellRects) { const dx = px < q.x1 ? q.x1 - px : px > q.x2 ? px - q.x2 : 0, dy = py < q.y1 ? q.y1 - py : py > q.y2 ? py - q.y2 : 0, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = q; } } return best; };
            let last = Object.assign({}, o);
            const move = (ev) => {
              const k = at(ev); if (!k) return; const n = Object.assign({}, o);
              if (side === 'r') n.w = Math.max(1, k.c - o.c + 1);
              else if (side === 'l') { n.c = Math.min(k.c, o.c + o.w - 1); n.w = o.c + o.w - n.c; }
              else if (side === 'b') n.h = Math.max(1, k.r - o.r + 1);
              else { n.r = Math.min(k.r, o.r + o.h - 1); n.h = o.r + o.h - n.r; }
              if (!fits(t, n.c, n.r, n.w, n.h)) return; last = n;
              const x = rectOf(n); cellEl.style.left = x.x + 'px'; cellEl.style.top = x.y + 'px'; cellEl.style.width = x.w + 'px'; cellEl.style.height = x.h + 'px';
            };
            const up = () => { hd.removeEventListener('pointermove', move); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); Object.assign(t, last); pcommit(); drawPh(); };
            hd.addEventListener('pointermove', move); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
          });
          cellEl.append(hd);
        }
        // hover: šípky na spájanie so susedným voľným políčkom (vľavo, hore, dole, vpravo)
        // hover: šípky v rohoch (SZ, SV, JV, JZ) – políčko sa natiahne smerom k rohu o susedné voľné políčka (vodorovne aj zvislo naraz)
        for (const [cn, deg, tip, pos] of [['nw', -45, 'severozápad', 'left:4px;top:4px'], ['ne', 45, 'severovýchod', 'right:4px;top:4px'], ['se', 135, 'juhovýchod', 'right:4px;bottom:4px'], ['sw', -135, 'juhozápad', 'left:4px;bottom:4px']]) {
          const bt = h('button', { class: 'phmg phl ph-' + cn, title: 'Zväčšiť políčko smerom na ' + tip, style: `position:absolute;${pos};z-index:4` });
          bt.addEventListener('pointerdown', (e) => e.stopPropagation());
          bt.addEventListener('click', (e) => {
            e.stopPropagation(); const n = { c: t.c, r: t.r, w: t.w + 1, h: t.h + 1 };
            if (cn[1] === 'w') n.c--; if (cn[0] === 'n') n.r--;
            if (fits(t, n.c, n.r, n.w, n.h)) { Object.assign(t, n); pcommit(); drawPh(); } else toast('Týmto smerom nie sú voľné políčka (potrebné je políčko vedľa, nad/pod aj v rohu).');
          });
          cellEl.append(bt);
        }
        cellEl.addEventListener('click', (e) => menu(e, [
          ...(isTx ? [{ label: 'Upraviť text', fn: () => editText(t) }] : [{ label: 'Orezať fotku…', fn: () => openCrop(t.m, 2, () => { pcommit(); drawPh(); }, (R.tileRect(t, AW, 616, COLS, ROWS).w) / (R.tileRect(t, AW, 616, COLS, ROWS).h)) }, { label: m && m.cap ? 'Upraviť popisok…' : 'Popisok…', fn: () => capAsk(t) }, { label: 'Zmeniť na text', fn: () => editText(t) }]),
          ...((t.w > 1 || t.h > 1) ? [{ label: 'Rozdeliť na jedno políčko', fn: () => { t.w = 1; t.h = 1; pcommit(); drawPh(); } }] : []),
          ...(isTx && t.m ? [{ label: 'Zmeniť späť na fotku', fn: () => { t.t = 'photo'; syncPh(); pcommit(); drawPh(); } }] : []),
          '-',
          { label: 'Vyprázdniť políčko', cls: 'dng', fn: () => { sl.grid.splice(sl.grid.indexOf(t), 1); syncPh(); pcommit(); drawPh(); } }]));
        cellEl.addEventListener('dragstart', (e) => { dragT = t; try { e.dataTransfer.setData('text/plain', 'ph'); } catch (_) {} });
        cellEl.addEventListener('dragover', (e) => { if (dragT) e.preventDefault(); });
        cellEl.addEventListener('drop', (e) => { if (!dragT || dragT === t) return; e.preventDefault(); e.stopPropagation(); for (const key of ['t', 'm', 'text']) { const x = dragT[key]; dragT[key] = t[key]; t[key] = x; } dragT = null; syncPh(); pcommit(); drawPh(); });
        box.append(cellEl);
      }
      photos.append(box, h('p', { class: 'note-s', style: 'margin:4px 0 0' }, `Až ${COLS} × ${ROWS} políčka. Prázdne políčka označte kliknutím alebo ťahaním myšou a pridajte fotku či text – fotka vyplní všetky označené políčka. Okraje fotky ťahajte myšou na všetky štyri strany – tak ju natiahnete cez susedné voľné políčka alebo zmenšíte. Kliknutím na fotku ju orežete, zmeníte na text alebo vyprázdnite. Medzi fotkami je v PDF voľný odstup.`),
        ...((isSide() || COLS === 6) ? [] : [h('button', { class: 'sadd', style: 'margin-top:6px', title: 'Fotky sa znova rozložia do 6 × 2 políčok (pôvodné rozloženie sa zahodí, vrátiť sa dá ⌘Z)', onclick: () => { if (sl.grid.some((t) => t.t === 'text')) { toast('Najprv zmeňte textové políčka na fotky alebo ich vyprázdnite.'); return; } const list = sl.grid.filter((t) => t.m).map((t) => t.m); sl.gc = 6; sl.grid = window.RDPres.autoBoard(list, 6); syncPh(); pcommit(); drawPh(); } }, ico('tidy', 'Rozloženie 6 × 2'))]));
      icons(photos);
    };
    // layout of the photos on the slide: drag one onto another to swap places, click to crop (position + zoom in its frame)
    const drawPh = () => {
      if (sl.kind === 'photos' || sl.kind === 'text' || sl.kind === 'info') return drawBoard();
      photos.innerHTML = '';
      const S = window.RDPres.slots(sl), W = 380, k0 = W / S.w;
      if (S.rects.length) {
        const box = h('div', { class: 'phlay', style: `position:relative;width:${W}px;height:${Math.round(S.h * k0)}px;background:#ddd;border-radius:4px;overflow:hidden` });
        let dragK = -1;
        S.rects.forEach((r, k) => {
          const m = sl.photos[k], c = m.crop;
          const pos = c && c.r ? `${(c.x * 100).toFixed(1)}% ${(c.y * 100).toFixed(1)}%` : '50% 50%';
          const im = h('img', { src: m.thumb || m.url, alt: '', draggable: 'false', style: `width:100%;height:100%;display:block;object-fit:${c && !c.r ? 'contain' : 'cover'};object-position:${pos};transform-origin:${pos};transform:scale(${c && c.r ? c.z : 1});pointer-events:none` });
          const cell = h('div', { class: 'phcell', draggable: 'true', title: 'Kliknite – orezať a posunúť v rámčeku · potiahnite na inú fotku – vymeniť miesta',
            style: `position:absolute;left:${r.x * k0}px;top:${r.y * k0}px;width:${r.w * k0}px;height:${r.h * k0}px;overflow:hidden;cursor:pointer;outline:1px solid #fff` },
            im, h('span', { style: 'position:absolute;left:4px;top:4px;background:#0009;color:#fff;font:600 11px sans-serif;padding:1px 6px;border-radius:9px' }, String(k + 1)),
            h('button', { class: 'ib', style: 'position:absolute;right:2px;top:2px', title: 'Odstrániť fotku', onclick: (e) => { e.stopPropagation(); sl.photos.splice(k, 1); pcommit(); drawPh(); } }, ico('x')),
            h('button', { class: 'ib', style: 'position:absolute;right:28px;top:2px', title: 'Orezať fotku', onclick: (e) => { e.stopPropagation(); openCrop(m, 2, () => { pcommit(); drawPh(); }, r.w / r.h); } }, ico('crop')));
          cell.addEventListener('click', () => openCrop(m, 2, () => { pcommit(); drawPh(); }, r.w / r.h));
          cell.addEventListener('dragstart', (e) => { dragK = k; try { e.dataTransfer.setData('text/plain', 'ph' + k); } catch (_) {} });
          cell.addEventListener('dragover', (e) => { if (dragK >= 0) e.preventDefault(); });
          cell.addEventListener('drop', (e) => { if (dragK < 0 || dragK === k) return; e.preventDefault(); e.stopPropagation(); const t = sl.photos[dragK]; sl.photos[dragK] = sl.photos[k]; sl.photos[k] = t; dragK = -1; pcommit(); drawPh(); });
          box.append(cell);
        });
        photos.append(box, h('p', { class: 'note-s', style: 'margin:4px 0 0' }, sl.photos.length > S.rects.length ? `Na snímke je vidieť prvých ${S.rects.length} fotiek.` : 'Poradie = pozície na snímke: potiahnite fotku na inú, tým sa vymenia. Kliknutím ju orežete.'));
      }
      // the rest (not shown on the slide) – small thumbnails
      sl.photos.slice(S.rects.length).forEach((m, j) => { const k = j + S.rects.length; photos.append(h('div', { class: 'cph' }, h('img', { src: m.thumb || m.url, alt: '' }),
        h('button', { class: 'ib', title: 'Odstrániť fotku', onclick: () => { sl.photos.splice(k, 1); pcommit(); drawPh(); } }, ico('x')))); });
      icons(photos);
    };
    const addPh = (files) => addPhotoFiles(files, `Prezentacia_${sl.title}`, (out) => { if (sl.kind === 'photos' || sl.kind === 'text' || sl.kind === 'info') { ensureBoard(); const at = pendCell; pendCell = null; addToBoard(out, at); } else { sl.photos.push(...out); pcommit(); drawPh(); } });
    const pick = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { addPh([...pick.files]); pick.value = ''; } });
    const kind = sl.kind === 'title' ? h('span', { class: 'note-s', style: 'white-space:nowrap', title: 'Úvodná snímka je povinná' }, RDPres.KINDS.title)
      : h('select', { onchange: () => { sl.kind = kind.value; pcommit(); render(); } }, Object.entries(RDPres.KINDS).filter(([k]) => k !== 'title').map(([k, lab]) => h('option', { value: k, selected: k === sl.kind }, lab)));
    const title = h('input', { class: 'ctitle', value: sl.title, placeholder: 'NADPIS SNÍMKY', oninput: (e) => { sl.title = e.target.value; pcommit(); } });
    const move = (d) => { const j = i + d; if (j < 1 || j >= P.slides.length) return; P.slides.splice(i, 1); P.slides.splice(j, 0, sl); pcommit(); render(); };
    const body = h('div', { class: 'grid2' });
    if (sl.kind === 'videos') body.append(h('label', {}, 'Videá'), videosEditor(sl));
    if (sl.kind === 'docs') body.append(h('label', {}, 'Dokumenty'), videosEditor(sl, 'docs'));
    if (sl.kind === 'map') {
      // snímka Mapa: veľká mapa s adresou (bod alebo nakreslená trasa) + malý náhľad štátu a text
      const prev = h('div', { class: 'cphotos' });
      const country = (m) => { try { const lat = m.lat, lon = m.lon, cc = window.RDMaps.countryOf(lat, lon); sl.map2 = cc ? window.RDMaps.render(cc, lat, lon, 640, RDPres.mapFill(doc)) : ''; if (cc) sl.mc = { cc, lat, lon, f: mapFillKey() }; else delete sl.mc; } catch (_) { sl.map2 = ''; } };
      const draw = () => {
        prev.innerHTML = '';
        if (sl.mp) prev.append(h('div', { class: 'cph', style: 'width:260px;height:160px' }, h('img', { src: sl.mp.img, alt: '' }), h('button', { class: 'ib', title: 'Odstrániť mapu', onclick: () => { delete sl.mp; sl.map2 = ''; pcommit(); draw(); } }, ico('x'))));
        if (sl.map2) prev.append(h('div', { class: 'cph', style: 'width:200px;height:160px;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px' }, h('img', { src: sl.map2, alt: '', style: 'object-fit:contain' })));
        icons(prev);
      };
      body.append(h('label', {}, 'Mapa'), h('div', {}, h('div', { class: 'btns' }, h('button', { class: 'pri', title: 'Vyberte bod alebo nakreslite trasu A → B → C', onclick: () => mapPicker(sl.mp, (m) => { if (m) { sl.mp = m; if (!sl.title || sl.title === 'MAPA') sl.title = 'MAPA'; country(m); } else { delete sl.mp; sl.map2 = ''; } pcommit(); draw(); }) }, ico('pin', 'Vybrať miesto alebo nakresliť trasu'))), prev,
        h('p', { class: 'note-s' }, 'Na snímke je veľká mapa s adresou, vedľa malý náhľad štátu (iba Slovensko a Česko) a text.')));
      draw();
    }
    if (sl.kind === 'extra') {
      const to = (k, extra) => () => { sl.kind = k; if (extra) extra(); if (!sl.title || sl.title === 'EXTRA') sl.title = SL_TITLE[k] || ''; pcommit(); render(); if (k === 'reviews') presReviewsAuto(sl); };
      body.append(h('p', { class: 'note-s' }, 'Prázdna stránka – vyberte, čo na nej bude:'), h('div', { class: 'mbtns' },
        h('button', { onclick: to('reviews') }, ico('list', 'Recenzie')), h('button', { class: 'pri', title: 'Zadáte adresu webstránky a vyberiete, čo z nej načítať (menu, fotky, text, dokumenty)', onclick: () => extraFromWeb(sl) }, ico('globe', 'Načítať z webstránky')),
        h('button', { onclick: to('text') }, ico('edit', 'Text a fotky')), h('button', { onclick: to('photos') }, ico('photo', 'Fotogaléria')),
        h('button', { onclick: to('map') }, ico('route', 'Mapa')), h('button', { onclick: to('videos', () => { sl.vids = sl.vids || []; }) }, ico('film', 'Videogaléria')), h('button', { onclick: to('docs', () => { sl.docs = sl.docs || []; }) }, ico('archive', 'Dokumenty'))));
    }
    if (sl.kind !== 'photos' && sl.kind !== 'reviews' && sl.kind !== 'videos' && sl.kind !== 'docs' && sl.kind !== 'extra') {
      const ta = h('textarea', { rows: sl.kind === 'text' ? '8' : sl.kind === 'map' ? '5' : '2', placeholder: sl.kind === 'text' ? 'Text snímky (odseky oddeľte prázdnym riadkom)' : sl.kind === 'map' ? 'Text vedľa mapy (nepovinné)' : 'Popis pod snímkou (nepovinné)', style: 'width:100%;font:inherit' });
      ta.value = RD.htmlToText ? RD.htmlToText(sl.text) : sl.text; ta.addEventListener('input', () => { sl.text = ta.value; pcommit(); });
      body.append(h('label', {}, 'Text'), ta);
    }
    if (sl.kind === 'people') {
      const sel = new Set(sl.people);
      const box = h('div', { class: 'pres-ppl' }, doc.people.filter((q) => q.name).map((q) => h('label', { class: 'chk' },
        h('input', { type: 'checkbox', checked: !sl.people.length ? !q.host : sel.has(q.id), onchange: (e) => {
          const cur = new Set(sl.people.length ? sl.people : doc.people.filter((x) => x.name && !x.host).map((x) => x.id));
          if (e.target.checked) cur.add(q.id); else cur.delete(q.id);
          sl.people = doc.people.filter((x) => cur.has(x.id)).map((x) => x.id); pcommit();
        } }), ` ${q.name}${q.absent ? ' (neúčinkuje)' : ''}`)));
      body.append(h('label', {}, 'Postavy'), doc.people.length ? box : h('p', { class: 'note-s' }, 'Zatiaľ žiadne postavy – pridajte ich v Casting › Postavy v scenári.'));
    }
    if (sl.kind === 'title') {
      const addr = h('input', { value: sl.addr || '', placeholder: (doc.dispo && doc.dispo.base) || 'Adresa miesta nakrúcania (pre mapku)', style: 'width:100%', oninput: (e) => { sl.addr = e.target.value; sl.map = ''; sl.map2 = ''; pcommit(); drawMap(); },
        onfocus: (e) => attachSuggest(e.target, (it) => { sl.addr = it.addr; sl.map = ''; sl.map2 = ''; addr.value = it.addr; pcommit(); makeMap(); }) });
      const zoom = h('select', { onchange: () => { sl.zoom = Number(zoom.value); if (sl.map) makeMap(); else pcommit(); } },
        [[14, 'Okolie'], [15, 'Štvrť'], [16, 'Ulica'], [17, 'Budova']].map(([v, l]) => h('option', { value: v, selected: v === (sl.zoom || 16) }, l)));
      const prev = h('div', { class: 'cphotos' });
      function drawMap() {
        prev.innerHTML = '';
        if (sl.map) prev.append(h('div', { class: 'cph', style: 'width:200px;height:150px' }, h('img', { src: sl.map, alt: '' }), h('button', { class: 'ib', title: 'Odstrániť mapku', onclick: () => { sl.map = ''; pcommit(); drawMap(); } }, ico('x'))));
        if (sl.map2) prev.append(h('div', { class: 'cph', style: 'width:200px;height:150px;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px' }, h('img', { src: sl.map2, alt: '', style: 'object-fit:contain' }), h('button', { class: 'ib', title: 'Odstrániť mapu štátu', onclick: () => { sl.map2 = ''; pcommit(); drawMap(); } }, ico('x'))));
        icons(prev);
      }
      // obrys štátu (Slovensko, Česko) s červeným bodom na polohe – iba ak sa adresa nachádza v niektorom z nich
      async function makeCountry(quiet) {
        const a = (sl.addr || (doc.dispo && doc.dispo.base) || '').trim();
        if (!a) { if (!quiet) toast('Zadajte adresu.'); return; }
        try {
          const g = await RDDisp.locate(a); if (!g) throw new Error('Adresu sa nepodarilo nájsť.');
          const cc = window.RDMaps.countryOf(g.lat, g.lon);
          if (!cc) { sl.map2 = ''; pcommit(); drawMap(); if (!quiet) toast('Mapa štátu je zatiaľ iba pre Slovensko a Česko – adresa je mimo nich.'); return; }
          sl.map2 = window.RDMaps.render(cc, g.lat, g.lon, 640, RDPres.mapFill(doc)); sl.mc = { cc, lat: g.lat, lon: g.lon, f: mapFillKey() }; pcommit(); drawMap(); if (!quiet) toast('Mapa štátu (' + window.RDMaps.NAMES[cc] + ') je vložená.');
        } catch (e) { if (!quiet) toast('Mapa štátu sa nepodarila: ' + e.message); }
      }
      async function makeMap() {
        const a = (sl.addr || (doc.dispo && doc.dispo.base) || '').trim();
        if (!a) { toast('Zadajte adresu.'); return; }
        if (!sl.addr) { sl.addr = a; addr.value = a; }
        toast('Vytváram mapku…');
        try { sl.map = await presMapRender(a, sl.zoom || 16); sl.zoom = sl.zoom || 16; pcommit(); drawMap(); toast('Mapka je vložená na úvodnú snímku.'); makeCountry(true); }
        catch (e) { toast('Mapka sa nepodarila: ' + e.message); }
      }
      body.append(h('label', {}, 'Mapy'), h('label', { class: 'chk', style: 'display:flex;gap:8px;align-items:center' }, h('input', { type: 'checkbox', checked: !sl.nomap, onchange: (e) => { if (e.target.checked) delete sl.nomap; else sl.nomap = true; pcommit(); } }), 'Mapka a mapa štátu na úvodnej snímke'));
      body.append(h('label', {}, 'Mapka – adresa'), h('div', {}, addr, h('div', { class: 'btns' }, zoom, h('button', { onclick: makeMap }, ico('pin', sl.map ? 'Obnoviť mapku' : 'Vložiť mapku')), h('button', { title: 'Obrys Slovenska alebo Česka s bodom, kde sa nachádzame', onclick: () => makeCountry(false) }, ico('globe', sl.map2 ? 'Obnoviť mapu štátu' : 'Mapa štátu')), prev)));
      drawMap();
    }
    if (sl.kind === 'info') body.append(h('p', { class: 'note-s' }, 'Údaje sa berú z Casting › Všeobecné údaje.'));
    if (sl.kind === 'menu') body.append(h('label', { class: 'chk', style: 'display:flex;gap:8px;align-items:center' }, h('input', { type: 'checkbox', checked: !!sl.one, onchange: (e) => { sl.one = e.target.checked; pcommit(); } }), 'Iba jedna strana (neúplné menu – čo sa nezmestí, sa vynechá)'));
    if (sl.kind === 'menu') body.append(h('p', { class: 'note-s' }, 'Menu sa načíta cez Extra › Načítať z webstránky. Tu ho môžete skontrolovať a upraviť.'), h('button', { onclick: () => go('menu') }, ico('list', 'Upraviť menu')));
    if (sl.kind === 'reviews') body.append(h('label', {}, 'Recenzie'), reviewsEditor(sl));
    if (sl.kind !== 'people' && sl.kind !== 'reviews' && sl.kind !== 'videos' && sl.kind !== 'docs' && sl.kind !== 'extra' && sl.kind !== 'map') {
      if (sl.kind === 'title') {
        // úvodná snímka: viac videoodkazov (staré jedno `link` sa prenesie medzi ne)
        if (sl.link) { if (!Array.isArray(sl.vids)) sl.vids = []; if (!sl.vids.some((v) => v.url === sl.link)) sl.vids.unshift({ id: RD.rid('v'), url: sl.link, title: '', cap: '', thumb: '' }); sl.link = ''; pcommit(); }
        body.append(h('label', {}, 'Videá (odkazy)'), videosEditor(sl, 'vids'));
      } else body.append(h('label', {}, 'Všetky fotky (odkaz)'),
        h('input', { value: sl.link, placeholder: 'https://…', style: 'width:100%', oninput: (e) => { sl.link = e.target.value.trim(); pcommit(); } }));
      body.append(h('label', {}, 'Fotky'), h('div', {}, photos, h('button', { onclick: () => pick.click() }, ico('photo', 'Pridať fotky')),
        (ncUserMode() || doc.nextcloud.url) ? h('button', { onclick: () => openNextcloud({ name: 'Prezentacia', onPhotos: (l) => { if (sl.kind === 'photos' || sl.kind === 'text' || sl.kind === 'info') { ensureBoard(); addToBoard(l, null); } else { sl.photos.push(...l); pcommit(); drawPh(); } } }) }, ico('cloud', 'Z cloudu')) : null));
    }
    const card = h('div', { class: 'card csec', id: 'sl-' + sl.id },
      h('div', { class: 'csec-h' }, h('span', { class: 'pres-n' }, String(i + 1)), title, kind,
        h('button', { class: 'ib', title: 'Náhľad snímky', onclick: () => presPreview(sl.id) }, ico('eye')),
        ...(sl.kind === 'title' ? [] : [
          h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => move(-1), disabled: i <= 1 }, ico('up')),
          h('button', { class: 'ib', title: 'Posunúť nižšie', onclick: () => move(1) }, ico('down')),
          h('button', { class: 'ib', title: 'Odstrániť snímku', onclick: () => { snapshot(); P.slides.splice(i, 1); pcommit(); render(); toast('Snímka je odstránená.', { label: 'Vrátiť', fn: undo }); } }, ico('trash'))]) ),
      body, pick);
    card.addEventListener('dragover', (e) => { if (hasImageFiles(e.dataTransfer)) e.preventDefault(); });
    card.addEventListener('drop', (e) => { const f = imageFiles(e.dataTransfer); if (!f.length || sl.kind === 'people') return; e.preventDefault(); e.stopPropagation(); addPh(f); });
    drawPh();
    return card;
  }
  // ---------- Prihlášky (module Casting): applicants from the talent admin page – generic form login + the largest table ----------
  const TALENT_URL = 'https://admin.talent.markiza.sk/admin/jobmanagement.php?pageType=contestants&jid=16233&tab=2508';   // S04 › Nové
  let talent = { user: '', key: '', url: '', loaded: false };
  let talentJar = {};   // session cookies (Mac/Windows keep them here; iOS URLSession keeps its own)
  const talentRows = { head: [], rows: [], at: 0, url: '' };
  async function talentPrefs() { if (talent.loaded) return; talent.loaded = true; try { const g = await Host.prefGet({ key: 'talent' }); if (g) Object.assign(talent, { user: g.user || '', key: g.key || '', url: g.url || '' }); } catch (_) {} }
  const talentCookie = () => Object.entries(talentJar).map(([k, v]) => k + '=' + v).join('; ');
  async function talentHttp(url, method, body) {
    let u = url, m = method || 'GET', b = body;
    for (let i = 0; i < 6; i++) {
      const hd = { 'User-Agent': 'Mozilla/5.0 RundownCompanion', Accept: 'text/html,*/*' };
      if (talentCookie()) hd.Cookie = talentCookie();
      if (b != null) hd['Content-Type'] = 'application/x-www-form-urlencoded';
      const r = await Host.http({ url: u, method: m, headers: hd, body: b, redirect: 'manual' });
      for (const c of r.setCookie || []) { const kv = String(c).split(';')[0]; const k = kv.split('=')[0].trim(); if (k) talentJar[k] = kv.slice(k.length + 1); }
      if (r.status >= 300 && r.status < 400 && r.location) { u = new URL(r.location, u).href; m = 'GET'; b = null; continue; }
      r.url = r.url || u; if (!r.url || r.url === 'about:blank') r.url = u; return r;
    }
    throw new Error('príliš veľa presmerovaní');
  }
  const loginForm = (docx) => [...docx.forms].find((f) => f.querySelector('input[type=password]'));
  async function talentLogin(url) {
    let r = await talentHttp(url);
    let d = new DOMParser().parseFromString(r.text, 'text/html');
    const f = loginForm(d);
    if (!f) return { r, d };
    if (!talent.user || !talent.key) throw new Error('Zadajte meno a heslo.');
    const data = new URLSearchParams(); let userSet = false;
    for (const el of f.querySelectorAll('input,select,textarea')) {
      if (!el.name) continue; const t = (el.type || '').toLowerCase();
      if (t === 'password') data.set(el.name, talent.key);
      else if (!userSet && (t === 'text' || t === 'email' || t === '') && el.tagName === 'INPUT') { data.set(el.name, talent.user); userSet = true; }
      else if (t === 'checkbox' || t === 'radio') { if (el.checked) data.append(el.name, el.value || 'on'); }
      else if (t !== 'submit' && t !== 'button' && t !== 'image') data.set(el.name, el.value || '');
    }
    const sb = f.querySelector('[type=submit][name],button[name]'); if (sb) data.set(sb.name, sb.value || '');
    const action = new URL(f.getAttribute('action') || r.url, r.url).href;
    r = await talentHttp(action, (f.getAttribute('method') || 'POST').toUpperCase(), data.toString());
    d = new DOMParser().parseFromString(r.text, 'text/html');
    if (!/usermgt/i.test(r.url)) { r = await talentHttp(url); d = new DOMParser().parseFromString(r.text, 'text/html'); }
    if (loginForm(d)) throw new Error('Prihlásenie sa nepodarilo – skontrolujte meno a heslo.');
    return { r, d };
  }
  // dátum prihlásenia z textu karty („Vytvorené dňa: 16/09/2026“, inak prvý dátum) → RRRRMMDD, '' ak sa nenašiel
  function talentDate(t) {
    const m = /Vytvoren[ée] d[ňn]a:?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i.exec(t) || /(\d{1,2})\/(\d{1,2})\/(20\d\d)/.exec(t); if (m) return m[3] + m[2].padStart(2, '0') + m[1].padStart(2, '0');
    const n = /(20\d\d)-(\d\d)-(\d\d)/.exec(t); return n ? n[1] + n[2] + n[3] : '';
  }
  // talent.markiza.sk (Advision): uchádzači nie sú v tabuľke, ale v blokoch s odkazmi viewcontester.php?app=<id> (12 na stranu, tlačidlo „Všetko“ v pageri)
  function talentCards(d, base) {
    const appOf = (a) => { const m = /[?&]app=(\d+)/.exec(a.getAttribute('href') || ''); return m ? m[1] : ''; };
    const ids = new Map();
    for (const a of d.querySelectorAll('a[href*="viewcontester"]')) { const id = appOf(a); if (id) { if (!ids.has(id)) ids.set(id, []); ids.get(id).push(a); } }
    if (ids.size < 2) return null;
    const only = (el, id) => [...el.querySelectorAll('a[href*="viewcontester"]')].every((a) => !appOf(a) || appOf(a) === id);
    const tab = (/[?&]tab=(\d+)/.exec(base || '') || [])[1] || '', tl = tab ? [...d.querySelectorAll(`a[href*="tab=${tab}"]`)].find((x) => !/viewcontester/i.test(x.getAttribute('href')) && /jobmanagement/i.test(x.getAttribute('href'))) : null;
    const stageTxt = tl ? tl.textContent.replace(/\s+/g, ' ').trim() : '', stage = stageTxt.replace(/\s*\(\d+\)\s*$/, ''), total = +((/\((\d+)\)\s*$/.exec(stageTxt) || [])[1] || 0);
    const stages = []; for (const x of d.querySelectorAll('a[href*="jobmanagement"][href*="tab="]')) {
      if (/viewcontester/i.test(x.getAttribute('href'))) continue; const tb = (/[?&]tab=(\d+)/.exec(x.getAttribute('href')) || [])[1], tx = x.textContent.replace(/\s+/g, ' ').trim(), mm = /^(.*?)\s*\((\d+)\)\s*$/.exec(tx);
      if (tb && tb !== '0' && mm && +mm[2] > 0 && !stages.some((y) => y.tab === tb)) stages.push({ tab: tb, label: mm[1], n: +mm[2] }); }
    const head = ['ID', 'Meno', 'Štádium', 'Údaje', 'Prihlásený'], rows = [];
    const skip = /^(pridať do|presunúť|odoslať|vymazať|obnoviť|vyber|označiť)/i;
    for (const [id, as] of ids) {
      let el = as[0]; while (el.parentElement && el.parentElement !== d.body && only(el.parentElement, id)) el = el.parentElement;
      const name = as.map((a) => a.textContent.replace(/\s+/g, ' ').trim()).filter((t) => t && !/^\d+$/.test(t)).sort((x, y) => y.length - x.length)[0] || '';
      const parts = []; const w = d.createTreeWalker(el, 4);
      for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.parentElement && n.parentElement.closest('script,style,noscript')) continue; const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t && t !== id && t !== name && !skip.test(t) && !parts.includes(t)) parts.push(t); }
      const img = [...el.querySelectorAll('img[src]')].find((i) => !/icon|arrow|btn|blank|spacer|sprite|loader/i.test(i.getAttribute('src')));
      const links = [...new Set([...as, ...el.querySelectorAll('a[href]')].map((x) => { try { return new URL(x.getAttribute('href'), base).href; } catch (_) { return ''; } }).filter((x) => x && !/^javascript:|#$/i.test(x)))];
      const txt = parts.join(' · ').slice(0, 600), dt = talentDate(txt);
      rows.push({ cells: [id, name, stage, txt, dt ? dt.slice(6) + '. ' + (+dt.slice(4, 6)) + '. ' + dt.slice(0, 4) : ''], d: dt, img: img ? new URL(img.getAttribute('src'), base).href : '', links });
    }
    const more = /Ďalej|\[2\]/.test(d.body ? d.body.textContent : '');
    return { head, rows, partial: total ? rows.length < total : more, total, stages, tab };
  }
  function talentParse(d, base) {
    const cards = talentCards(d, base); if (cards) return cards;
    const tables = [...d.querySelectorAll('table')].map((t) => ({ t, n: t.querySelectorAll('tr').length })).sort((a, b) => b.n - a.n);
    if (!tables.length) return { head: [], rows: [] };
    const t = tables[0].t, trs = [...t.querySelectorAll('tr')].filter((tr) => tr.closest('table') === t);
    const txt = (c) => c.textContent.replace(/\s+/g, ' ').trim();
    let head = []; const rows = [];
    for (const tr of trs) {
      const cells = [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName));
      if (!head.length && (tr.querySelector('th') || tr.parentElement.tagName === 'THEAD')) { head = cells.map(txt); continue; }
      if (!cells.length) continue;
      const img = tr.querySelector('img[src]'), a = [...tr.querySelectorAll('a[href]')].map((x) => new URL(x.getAttribute('href'), base).href).filter((x) => !/^javascript:/i.test(x));
      rows.push({ cells: cells.map(txt), img: img ? new URL(img.getAttribute('src'), base).href : '', links: a });
    }
    if (!head.length && rows.length) head = rows.shift().cells;
    return { head, rows: rows.filter((r) => r.cells.some(Boolean)) };
  }
  // Mac/Windows: the site is a normal web page in its own window (Host.talentOpen) – the person logs in there,
  // the app reads the page with the table (event talentPage, or Host.talentFetch with that window's cookies)
  const TALENT_WIN = !!(Host.talentOpen && Host.talentFetch);
  const talentListUrl = () => { const u = talent.url || ''; return !u || /login|usermgt/i.test(u) ? TALENT_URL : u; };
  const talentOpenWin = (u) => Host.talentOpen({ url: u || talent.url || TALENT_URL });
  // zoznam stiahnutých prihlášok + farebné označenia + „videné“ sa ukladajú do spoločného súboru 00 SYSTEM/casting/prihlasky.json
  // (synchronizuje Nextcloud/záloha) → kto sa prihlási do Nextcloudu, má prihlášky aj označenia hneď
  const TL_FILE = '00 SYSTEM/casting/prihlasky.json';
  const TL = { marks: {}, mt: {}, seen: {}, loaded: false, timer: null, again: null };
  async function tlLoad() {
    let o = null;
    try { const t = Host.sharedRead ? await Host.sharedRead({ name: TL_FILE }) : localStorage.getItem('rd.tlfile'); o = t ? JSON.parse(t) : null; } catch (_) {}
    if (o) {
      if (false && Array.isArray(o.rows) && o.rows.length && (o.at || 0) > (talentRows.at || 0)) Object.assign(talentRows, { head: o.head || [], rows: o.rows, at: o.at, url: o.url || '', stages: o.stages || [] });
      for (const [k, v] of Object.entries(o.marks || {})) { const c = v[0], t = v[1] || 0; if (t > (TL.mt[k] || 0)) { if (c) TL.marks[k] = c; else delete TL.marks[k]; TL.mt[k] = t; } }
      for (const k of Object.keys(o.seen || {})) TL.seen[k] = 1;
    } else if (!TL.loaded && Host.prefGet) {        // prvýkrát: prevezmeme označenia uložené v 1.5.4–1.5.8 iba v tomto počítači
      try { const m = await Host.prefGet({ key: 'talentMarks' }); if (m && typeof m === 'object') for (const [k, c] of Object.entries(m)) if (!TL.marks[k]) { TL.marks[k] = c; TL.mt[k] = Date.now(); } } catch (_) {}
      try { const m = await Host.prefGet({ key: 'talentSeen' }); if (m && typeof m === 'object') Object.assign(TL.seen, m); } catch (_) {}
      if (Object.keys(TL.marks).length || Object.keys(TL.seen).length) tlSaveSoon();
    }
    TL.loaded = true;
  }
  function tlSaveSoon() {
    clearTimeout(TL.timer);
    TL.timer = setTimeout(async () => {
      const ks = Object.keys(TL.seen); if (ks.length > 8000) for (const k of ks.slice(0, ks.length - 8000)) delete TL.seen[k];
      const marks = {}; for (const k of new Set([...Object.keys(TL.marks), ...Object.keys(TL.mt)])) marks[k] = [TL.marks[k] || 0, TL.mt[k] || 0];
      const text = JSON.stringify({ format: 'rundown-companion-applications', version: 1, m: Date.now(), at: talentRows.at || 0, url: talentRows.url || '', head: [], rows: [], stages: talentRows.stages || [], marks, seen: TL.seen });
      try { if (Host.sharedWrite) await Host.sharedWrite({ name: TL_FILE, text }); else localStorage.setItem('rd.tlfile', text); } catch (_) {}
    }, 1500);
  }
  function talentTake(html, url, noPartial) {
    const d = new DOMParser().parseFromString(html || '', 'text/html');
    if (loginForm(d)) return false;
    const t = talentParse(d, url);
    if (t.rows.length < 2 || t.head.length < 2) return false;
    if (t.partial && noPartial) return false;       // iba prvá strana zoznamu (12 z N) – radšej sa načíta celý v skrytom okne
    // tabuľka je uložená v appke (offline); načítanie z webu ju iba dopĺňa a aktualizuje – staršie prihlášky, ktoré v tomto výbere nie sú, ostanú
    const key = (r) => (r.links[0] || r.cells.join('|')).slice(0, 300);
    if (talentRows.rows.length && JSON.stringify(talentRows.head) === JSON.stringify(t.head)) {
      const have = new Map(talentRows.rows.map((r) => [key(r), r])), fresh = new Set(t.rows.map(key));
      t.rows = [...t.rows, ...talentRows.rows.filter((r) => !fresh.has(key(r)))];
      t.added = t.rows.filter((r) => !have.has(key(r))).length;
    }
    if (!t.stages || !t.stages.length) t.stages = talentRows.stages;
    Object.assign(talentRows, t, { at: Date.now(), url }); tlSaveSoon(); return true;
  }
  let talentHint = 0;
  if (TALENT_WIN && Host.on) Host.on('talentPage', async (x) => {
    if (x && talentTake(x.html, x.url)) { const m = { textContent: '' }; await talentToContacts(m); toast(m.textContent); if (view === 'cdir' || view === 'talent') render(); }
    else if (x && view === 'talent' && Date.now() - talentHint > 20000 && !/ident2factor|login/i.test(x.url || '')) { talentHint = Date.now(); toast('Stránka je načítaná, ale nenašla som v nej zoznam prihlášok. Prejdite v okne na zoznam prihlásených a stlačte „Skopírovať štruktúru okna“.'); } });
  // zoznam je rozdelený na štádiá (Nové, ANO, MOŽNO, NIE…) – prejdú sa všetky, aby v tabuľke boli všetky prihlášky
  async function talentStages(msg, url) {
    let sts = talentRows.stages || [];
    if (!sts.length) {      // v menu sa štádiá nenašli → skúsi sa zoznam „Všetko“ (tab=0) naraz
      const au = url.replace(/([?&]tab=)\d+/, '$10'); if (au !== url) { msg.textContent = 'Štádiá sa v menu nenašli – načítavam zoznam „Všetko“…'; try { const z = await Host.talentRender({ url: au, min: 3 }); if (z && z.ok) talentTake(z.html, z.url || au); } catch (_) {} }
      msg.textContent = `Načítané ${talentRows.rows.length} prihlášok (štádiá sa na stránke nenašli, preto sú bez štádia).`; return true;
    }
    const cur = (/[?&]tab=(\d+)/.exec(url) || [])[1], got = (st) => talentRows.rows.filter((r) => r.cells[2] === st.label).length;
    const more = sts.filter((x) => x.tab !== cur); talentRows.fails = [];
    for (const [i, st] of more.entries()) {
      const su = url.replace(/([?&]tab=)\d+/, '$1' + st.tab); if (su === url) break;
      for (let t = 0; t < 2 && got(st) < st.n; t++) {      // druhý pokus, ak sa štádium nenačítalo celé
        msg.textContent = `Načítavam štádium „${st.label}“ (${i + 1} z ${more.length}${t ? ', druhý pokus' : ''}) – v tabuľke je ${talentRows.rows.length} z ${sts.reduce((n, x) => n + x.n, 0)} prihlášok…`;
        try { const z = await Host.talentRender({ url: su, min: st.n }); if (z && z.ok) talentTake(z.html, z.url || su); } catch (_) {}
      }
    }
    const total = sts.reduce((n, x) => n + x.n, 0), miss = sts.filter((x) => got(x) < x.n);
    msg.className = miss.length ? 'err' : 'note-s';
    msg.textContent = `Načítané ${talentRows.rows.length} z ${total} prihlášok.` + (miss.length ? ` Chýba: ${miss.map((x) => `${x.label} ${got(x)}/${x.n}`).join(', ')} – kliknite na „Načítať prihlášky“ znova.` : ' Všetky štádiá sú načítané a uložené v appke (funguje aj offline).');
    return true;
  }
  async function talentLoad(msg) {
    await talentPrefs();
    msg.textContent = 'Načítavam prihlášky…'; msg.className = 'note-s';
    if (TALENT_WIN) {
      try {
        const u = talentListUrl(), r = await Host.talentFetch({ url: u });
        if (r.status < 400 && talentTake(r.text, r.url || u, true)) return await talentStages(msg, r.url || u);
        if (Host.talentRender) {      // stránka s JavaScriptom / prihlásením: vykreslí sa v skrytom okne, okno sa neotvára
          msg.textContent = 'Načítavam prihlášky (stránka sa prihlasuje a vykresľuje na pozadí, môže to trvať do minúty)…';
          const q = await Host.talentRender({ url: u });
          if (q && q.ok && talentTake(q.html, q.url || u)) return await talentStages(msg, q.url || u);
          await Host.talentOpen({ url: u, autoClose: true });      // po prihlásení a kóde 2FA okno samo prejde na zoznam, tabuľka sa načíta sem a okno sa zavrie
          const dg = q && q.diag;
          if (q && q.needCode) { msg.textContent = 'Stránka žiada kód 2FA a overenie „nie som robot“ (reCAPTCHA) – to sa na pozadí potvrdiť nedá. V okne zaškrtnite „dôverovať tomuto zariadeniu“ a potvrďte kód (appka ho vyplní sama alebo je v schránke – ⌘V). Appka potom sama otvorí zoznam prihlášok a nabudúce sa kód nebude pýtať (platí 60 dní).'; return false; }
          msg.textContent = 'Nepodarilo sa prihlásiť alebo nájsť tabuľku – stránka sa otvorila v okne, prihláste sa tam ručne a otvorte zoznam prihlásených. Prihlášky sa sem načítajú samé.'
            + (dg ? ` [Diagnostika: ${dg.creds ? 'údaje uložené' : 'údaje NIE sú uložené'}${dg.totp ? ', kľúč 2FA áno' : ', kľúč 2FA nie'}; stránka ${dg.url}; heslové pole ${dg.pw ? 'áno' : 'nie'}; tabuliek ${dg.tables}, najviac riadkov ${dg.rows}; rámov ${dg.frames}; kroky ${dg.auto || '—'}; polia ${(dg.inputs || []).join(', ') || '—'}; text „${dg.text}“]` : '');
          return false;
        }
        await talentOpenWin(/login/i.test(r.url || '') ? r.url : u);
        msg.textContent = 'Stránka sa otvorila v samostatnom okne – prihláste sa tam ako v prehliadači a otvorte zoznam prihlásených. Prihlášky sa sem načítajú samé.';
      } catch (e) { msg.textContent = 'Prihlášky: ' + e.message; msg.className = 'err'; }
      return false;
    }
    try {
      const url = talent.url || TALENT_URL;
      const { r, d } = await talentLogin(url);
      if (r.status >= 400) throw new Error('stránka odpovedala ' + r.status);
      const t = talentParse(d, r.url || url);
      Object.assign(talentRows, t, { at: Date.now(), url: r.url || url });
      msg.textContent = t.rows.length ? `Načítané ${t.rows.length} prihlášok.` : 'Na stránke sa nenašla tabuľka s prihláškami.';
      return true;
    } catch (e) { msg.textContent = 'Prihlášky: ' + e.message; msg.className = 'err'; return false; }
  }
  async function talentToPerson(row) {
    const H = talentRows.head, get = (re) => { const i = H.findIndex((x) => re.test(x)); return i >= 0 ? row.cells[i] : ''; };
    let name = get(/meno|name|priezvisko/i); const sur = get(/priezvisk|surname/i); if (sur && name && !name.includes(sur)) name += ' ' + sur;
    if (!name) name = row.cells.find((c) => /^[A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ][a-záäčďéíĺľňóôŕšťúýž]+\s+[A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/.test(c)) || row.cells[0] || '';
    let age = get(/^vek|age/i); const born = get(/narod|birth|dátum nar/i);
    if (!age && born) { const y = /(19|20)\d\d/.exec(born); if (y) age = String(new Date().getFullYear() - Number(y[0])); }
    const desc = H.map((hh, i) => row.cells[i] && !/meno|name|priezvisk|^vek|age/i.test(hh) ? `${hh}: ${row.cells[i]}` : '').filter(Boolean).join('\n');
    const q = newPerson({ name, age, role: 'prihláška', desc: desc ? RD.mdToHtml ? RD.mdToHtml(desc.replace(/\n/g, '  \n')) : desc : '' });
    if (row.img) { try { const r = TALENT_WIN ? await Host.http({ url: row.img, partition: 'talent' }) : await talentHttp(row.img); if (r.status < 300 && /^image\//.test(r.type || '')) q.photo = `data:${r.type.split(';')[0]};base64,${r.base64}`; } catch (_) {} }
    return q;
  }

  // ---------- načítané prihlášky idú rovno do Adresára prihlášok (zlúčia sa s kontaktmi z Excelu), nie do osobitného zoznamu ----------
  const MARKS = [['#E5484D', 'červená'], ['#F08C00', 'oranžová'], ['#E2B714', 'žltá'], ['#30A46C', 'zelená'], ['#3E63DD', 'modrá'], ['#8E4EC6', 'fialová'], ['#7C8089', 'sivá']];
  const foldN = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  function cdKeys(c) { return [c.appId && 'a:' + c.appId, ...(c.dups || []).map((d) => d.appId && 'a:' + d.appId), c.email && 'e:' + c.email.trim().toLowerCase(), c.phone && String(c.phone).replace(/\D/g, '').length >= 7 && 'p:' + String(c.phone).replace(/\D/g, '').slice(-9), c.name && 'n:' + foldN(c.name)].filter(Boolean); }
  // dvojice „štítok – hodnota“ zo stránky uchádzača (riadky tabuľky, dl/dt/dd, „Štítok: hodnota“)
  function talentPairs(d) {
    const out = [], clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
    const add = (l, v) => { l = clean(l).replace(/[:*\s]+$/, ''); v = clean(v); if (!l || !v || l.length > 90 || v.length > 4000 || /^(zavrieť|close|pridať|presunúť|odoslať|vymazať)/i.test(l) || out.some((x) => x[0] === l)) return; out.push([l, v]); };
    d.querySelectorAll('script,style,noscript,select,option').forEach((x) => x.remove());
    for (const tr of d.querySelectorAll('tr')) { if (tr.querySelector('tr')) continue; const cs = [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName)); if (cs.length >= 2 && cs.length <= 3) add(cs[0].textContent, cs.slice(1).map((c) => c.textContent).join(' ')); }
    for (const dt of d.querySelectorAll('dt')) { const dd = dt.nextElementSibling; if (dd && dd.tagName === 'DD') add(dt.textContent, dd.textContent); }
    for (const el of d.querySelectorAll('label,strong,b,.label,[class*=label]')) { const t = clean(el.textContent); if (t.length < 70 && /:\s*$/.test(t) && el.parentElement) { const pt = clean(el.parentElement.textContent); if (pt.length < 600) add(t, pt.replace(t, '')); } }
    return out;
  }
  async function talentEnrich(c) {      // podrobnosti uchádzača zo stránky prihlášky → rovnaké polia ako v Exceli (CD_COLS)
    const parse = (html) => talentPairs(new DOMParser().parseFromString(html || '', 'text/html'));
    let pairs = []; try { const r = await Host.talentFetch({ url: c.link }); if (r.status < 400) pairs = parse(r.text); } catch (_) {}
    if (pairs.length < 3 && Host.talentPageHtml) { try { const q = await Host.talentPageHtml({ url: c.link }); if (q && q.ok) pairs = parse(q.html); } catch (_) {} }
    if (!pairs.length) return false;
    const used = new Set(), extra = {};
    const LONG = new Set(['staff', 'flaws', 'web', 'audNote']);      // iba tieto polia môžu byť dlhý text; v ostatných by dlhý text len zaplavil zoznam
    for (const [label, value] of pairs) { const hit = CD_COLS.find(([, re]) => re.test(label)); if (hit && (LONG.has(hit[0]) || value.length <= 160)) { if (!used.has(hit[0])) { c[hit[0]] = value; used.add(hit[0]); } } else if (label.length <= 70) extra[label] = value; }
    if (used.has('first') || used.has('last')) c.name = [c.first, c.last].filter(Boolean).join(' ') || c.name;
    if (c.born && !c.age) { const y = /(19|20)\d\d/.exec(c.born); if (y) c.age = String(new Date().getFullYear() - Number(y[0])); }
    if (c.form) c.show = (/^(.*?)\s*\(/.exec(c.form) || [])[1] || c.form;
    if (Object.keys(extra).length) c.extra = Object.assign({}, c.extra, { 'Web': extra });
    c.webAt = Date.now(); return true;
  }
  async function talentToContacts(msg) {
    await cdirLoad(); await tlLoad();
    const idx = new Map(); const reindex = (c) => { for (const k of cdKeys(c)) if (!idx.has(k)) idx.set(k, c); };
    for (const c of cdir.contacts) reindex(c);
    let added = 0, upd = 0; const todo = [];
    for (const r of talentRows.rows) {
      const id = String(r.cells[0] || '').trim(), name = r.cells[1] || '', stage = r.cells[2] || '', txt = r.cells[3] || '', link = r.links[0] || '';
      const email = (/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(txt) || [''])[0], phone = (/Telef[óo]nn[ée]? č[íi]sl[aoe]:?\s*(\+?\d[\d ]{6,})/i.exec(txt) || ['', ''])[1].trim();
      const reg = (/Vytvoren[ée] d[ňn]a:?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i.exec(txt) || ['', ''])[1];
      if (!id && !name) continue;
      let c = (id && idx.get('a:' + id)) || (email && idx.get('e:' + email.toLowerCase())) || (phone && idx.get('p:' + phone.replace(/\D/g, '').slice(-9))) || (name && idx.get('n:' + foldN(name))) || null;
      if (c) {
        if (stage && c.stage !== stage) { c.stage = stage; c.updatedAt = Date.now(); upd++; }
        if (!c.appId && id) c.appId = id; if (!c.registered && reg) c.registered = reg; if (!c.email && email) c.email = email; if (!c.phone && phone) c.phone = phone;
        c.link = link || c.link; c.imgUrl = r.img || c.imgUrl; reindex(c);
      } else {
        const parts = name.split(/\s+/);
        c = { id: RD.rid('c'), note: '', tags: [], added: Date.now(), updatedAt: Date.now(), source: 'talent.markiza.sk', appId: id, name, first: parts[0] || '', last: parts.slice(1).join(' '), stage, registered: reg, email, phone, link, imgUrl: r.img || '', fresh: Date.now() };
        cdir.contacts.push(c); reindex(c); added++;
      }
      const mk = link && TL.marks[link.slice(0, 300)]; if (mk && !c.mark) c.mark = mk;
      if (c.link && !c.webAt) todo.push(c);
    }
    let done = 0, fail = 0, qi = 0;
    const worker = async () => { while (qi < todo.length) { const c = todo[qi++]; msg.textContent = `Dopĺňam podrobnosti prihlášok ${done + fail + 1} z ${todo.length}…`; if (await talentEnrich(c)) done++; else fail++; if ((done + fail) % 25 === 0) { cdir.m = Date.now(); await cdirSave(); } } };
    await Promise.all([worker(), worker(), worker()]);
    cdir.m = Date.now(); await cdirSave(); try { renderSide(); } catch (_) {}
    msg.className = fail ? 'err' : 'note-s';
    msg.textContent = `Hotovo: ${added} nových prihlášok, ${upd} zmien štádia, ${done} s podrobnosťami z webu. V zozname prihlášok je spolu ${cdir.contacts.length}.` + (cdDupGroups().length ? ` Našli sa duplikáty: ${cdDupGroups().length} skupín – tlačidlo „Duplikáty“.` : '') + (fail ? ` Podrobnosti sa nepodarilo načítať pri ${fail} prihláškach (základné údaje sú uložené) – stlačte „Skopírovať polia prihlášky“ a pošlite mi výsledok.` : '');
    return true;
  }
  // ---------- duplikáty: rovnaký e-mail / telefón (isté), rovnaké meno (možné) ----------
  const cdDate = (c) => { const m = /(\d+)\/(\d+)\/(\d+)/.exec(c.registered || ''); return m ? `${m[3]}${m[2].padStart(2, '0')}${m[1].padStart(2, '0')}` : ''; };
  function cdDupGroups() {
    const cs = cdir ? cdir.contacts : [], par = new Map(cs.map((c) => [c, c])), why = new Map();
    const find = (x) => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
    const buckets = new Map();
    for (const c of cs) {
      const k = [c.email && 'e:' + c.email.trim().toLowerCase(), c.phone && String(c.phone).replace(/\D/g, '').length >= 9 && 'p:' + String(c.phone).replace(/\D/g, '').slice(-9), c.name && foldN(c.name).split(' ').length >= 2 && 'n:' + foldN(c.name)].filter(Boolean);
      for (const x of k) { if (!buckets.has(x)) buckets.set(x, []); buckets.get(x).push(c); }
    }
    for (const [x, arr] of buckets) {
      if (arr.length < 2) continue;
      for (let i = 1; i < arr.length; i++) { const a = arr[0], b = arr[i]; if ((a.notDup || []).includes(b.id) || (b.notDup || []).includes(a.id)) continue; par.set(find(a), find(b)); }
      for (const c of arr) { const r = why.get(c) || new Set(); r.add(x[0]); why.set(c, r); }
    }
    const groups = new Map(); for (const c of cs) { if (!why.has(c)) continue; const r = find(c); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(c); }
    const p9 = (c) => String(c.phone || '').replace(/\D/g, '').slice(-9);
    return [...groups.values()].filter((g) => g.length > 1).map((g) => ({ items: g, strong: g.some((a) => g.some((b) => a !== b && ((a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()) || (p9(a).length >= 9 && p9(a) === p9(b)))))}))
      .sort((a, b) => (b.strong - a.strong) || a.items[0].name.localeCompare(b.items[0].name, 'sk'));
  }
  async function cdMerge(group) {      // novšia prihláška ostane hlavná, ostatné sa do nej zlejú (staré ID sa zapamätajú, aby ich načítanie z webu nevytvorilo znova)
    const sorted = [...group].sort((a, b) => cdDate(b).localeCompare(cdDate(a)) || (+b.appId || 0) - (+a.appId || 0)), main = sorted[0];
    const skip = new Set(['id', 'dups', 'extra', 'note', 'tags', 'mark', 'fresh', 'notDup', 'added', 'updatedAt', 'webAt', 'link', 'imgUrl']);
    for (const o of sorted.slice(1)) {
      for (const [k, v] of Object.entries(o)) if (!skip.has(k) && v && !main[k]) main[k] = v;
      if (!main.link && o.link) main.link = o.link; if (!main.imgUrl && o.imgUrl) main.imgUrl = o.imgUrl;
      main.dups = [...(main.dups || []), { appId: o.appId, link: o.link, stage: o.stage, registered: o.registered }, ...(o.dups || [])].filter((d) => d.appId);
      if (o.note && !(main.note || '').includes(o.note)) main.note = [main.note, o.note].filter(Boolean).join('\n');
      if (!main.mark && o.mark) main.mark = o.mark; if (o.fresh && !main.fresh) main.fresh = o.fresh; if (!main.webAt && o.webAt) main.webAt = o.webAt;
      main.extra = Object.assign({}, o.extra, main.extra); main.tags = [...new Set([...(main.tags || []), ...(o.tags || [])])];
      const k = cdir.contacts.indexOf(o); if (k >= 0) cdir.contacts.splice(k, 1);
    }
    main.updatedAt = Date.now(); cdir.m = Date.now(); await cdirSave();
  }
  async function talentRefresh(msg) {      // načíta všetky štádiá zo stránky a rovno ich zlúči do Adresára prihlášok
    talentRows.rows = []; talentRows.head = [];
    if (!(await talentLoad(msg))) return false;
    return await talentToContacts(msg);
  }
  async function contactToPersonP(c) {
    const q = contactToPerson(c);
    if (c.imgUrl) { try { const r = await Host.http({ url: c.imgUrl, partition: 'talent' }); if (r.status < 300 && /^image\//.test(r.type || '')) q.photo = `data:${r.type.split(';')[0]};base64,${r.base64}`; } catch (_) {} }
    return q;
  }
  function cMarkPop(btn, c, redraw) {
    document.querySelectorAll('.tl-pop').forEach((x) => x.remove());
    const b = btn.getBoundingClientRect(), set = async (v) => { if (v) c.mark = v; else delete c.mark; c.updatedAt = Date.now(); await cdirSave(); pop.remove(); redraw(); };
    const pop = h('div', { class: 'tl-pop', style: `left:${Math.max(8, b.left - 6)}px;top:${b.bottom + 4}px` },
      MARKS.map((m, i) => h('button', { class: 'tl-dot' + (c.mark === i + 1 ? ' on' : ''), style: `background:${m[0]}`, title: m[1], onclick: () => set(i + 1) })), h('button', { class: 'tl-dot none', title: 'Bez farby', onclick: () => set(0) }, '×'));
    document.body.append(pop);
    const away = (e) => { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('mousedown', away, true); } };
    setTimeout(() => document.addEventListener('mousedown', away, true), 0);
  }

  // ---------- Casting › Adresár: contacts of everybody who applied (Excel export of the talent site); lives in 00 SYSTEM/casting/contacts.json ----------
  const CDIR_FILE = '00 SYSTEM/casting/contacts.json';
  let cdir = null, cdirAuto = false;      // cdirAuto: klik na „Prihlášky" v menu = hneď načítať z webu do zoznamu
  async function cdirLoad() {
    if (cdir) return cdir;
    let t = null; try { t = Host.sharedRead ? await Host.sharedRead({ name: CDIR_FILE }) : null; } catch (_) {}
    if (t == null) { try { t = localStorage.getItem('rd.cdir'); } catch (_) {} }
    let o = null; try { o = t ? JSON.parse(t) : null; } catch (_) {}
    cdir = o && Array.isArray(o.contacts) ? o : { format: 'rundown-companion-casting-contacts', version: 1, contacts: [] };
    return cdir;
  }
  async function cdirSave() {
    const text = JSON.stringify(cdir, null, 1);
    try { if (Host.sharedWrite) await Host.sharedWrite({ name: CDIR_FILE, text }); else localStorage.setItem('rd.cdir', text); }
    catch (e) { toast('Adresár sa neuložil: ' + e.message); return false; }
    return true;
  }
  const cdKey = (c) => (c.email || '').trim().toLowerCase() || String(c.phone || '').replace(/\D/g, '') || (c.appId ? 'id' + c.appId : '');
  // header of the Excel export → field (first column of that name wins; the questions of the form are matched by their beginning)
  const CD_COLS = [['appId', /^systémové id/i], ['first', /^krstné/i], ['last', /^priezvisko/i], ['born', /^dátum narodenia/i], ['gender', /^pohlavie/i], ['email', /^e-?mail/i], ['phone', /^tel/i],
    ['region', /^country|^kraj/i], ['city', /^mesto/i], ['address', /^adresa/i], ['job', /^zamestnanie/i], ['registered', /^dátum registrácie|^vytvoren/i], ['age', /^vek/i], ['form', /^formulár/i], ['stage', /^priečinok/i],
    ['audStatus', /^stav konkurzu/i], ['audTime', /^čas konkurzu/i], ['audPlace', /^miesto konkurzu/i], ['audNote', /^poznámky ku konkurzu/i],
    ['venue', /^názov reštaurácie/i], ['venueCity', /^v ktorom meste/i], ['owner', /^ste majiteľom/i], ['position', /^aká je vaša pozícia/i], ['staff', /^počet zamestnancov/i], ['flaws', /^aké sú podľa vás/i], ['web', /^má vaša reštaurácia/i]];
  async function cdirImportFile(file) {
    const sheets = await window.RDDispImport.xlsxSheets(await file.arrayBuffer());        // VŠETKY hárky Excelu, nielen prvý
    const fold2 = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    const keysOf = cdKeys;
    await cdirLoad();
    const idx = new Map(); const reindex = (c) => { for (const k of keysOf(c)) if (!idx.has(k)) idx.set(k, c); };
    for (const c of cdir.contacts) reindex(c);
    let added = 0, updated = 0, read = 0; const sheetInfo = [], touched = new Set();
    for (const [si, sh] of sheets.entries()) {
      const rows = sh.rows;
      let hi = rows.findIndex((r) => r && r.some((c) => /krstné|priezvisko|e-?mail|systémové id/i.test(c)));      // hlavička = riadok s menom / e-mailom / id
      if (hi < 0) hi = rows.findIndex((r) => r && r.filter(Boolean).length >= 2);
      if (hi < 0) continue;
      const H = rows[hi].map((x) => String(x || '').trim()), col = {}, used = new Set();
      for (const [k, re] of CD_COLS) { const i = H.findIndex((x) => re.test(x)); if (i >= 0) { col[k] = i; used.add(i); } }
      let n = 0;
      for (const r of rows.slice(hi + 1)) {
        if (!r || !r.some((c) => c)) continue;
        const c = {}; for (const k of Object.keys(col)) c[k] = String(r[col[k]] || '').trim();
        c.name = [c.first, c.last].filter(Boolean).join(' ') || (H.findIndex((x) => /^meno$|^name$|celé meno/i.test(x)) >= 0 ? String(r[H.findIndex((x) => /^meno$|^name$|celé meno/i.test(x))] || '').trim() : '');
        const extra = {}; H.forEach((hh, i) => { if (!used.has(i) && hh && r[i] != null && String(r[i]).trim()) extra[hh] = String(r[i]).trim(); });
        if (!c.name && !c.email && !c.phone && !c.appId) continue;
        if (c.born && !c.age) { const y = /(19|20)\d\d/.exec(c.born); if (y) c.age = String(new Date().getFullYear() - Number(y[0])); }
        if (c.form) c.show = (/^(.*?)\s*\(/.exec(c.form) || [])[1] || c.form;
        let old = null; for (const k of keysOf(c)) { if (idx.has(k)) { old = idx.get(k); break; } }
        n++;
        if (old) {
          for (const [k, v] of Object.entries(c)) if (v !== '' && v != null) old[k] = v;       // prázdne bunky starý údaj neprepíšu
          if (Object.keys(extra).length) { old.extra = Object.assign({}, old.extra); old.extra[sh.name] = extra; }
          old.updatedAt = Date.now(); reindex(old); if (!touched.has(old)) { touched.add(old); updated++; }
        } else {
          const nc = Object.assign({ id: RD.rid('c'), note: '', tags: [], added: Date.now(), updatedAt: Date.now(), source: 'talent.markiza.sk' }, c);
          if (Object.keys(extra).length) nc.extra = { [sh.name]: extra };
          cdir.contacts.push(nc); reindex(nc); touched.add(nc); added++;
        }
      }
      read += n; sheetInfo.push(`${sh.name || 'hárok ' + (si + 1)}: ${n}`);
    }
    cdir.m = Date.now();
    if (!(await cdirSave())) throw new Error('Uloženie zlyhalo.');
    return { added, updated, total: cdir.contacts.length, read, sheets: sheetInfo };
  }
  function contactToPerson(c) {
    const lines = [c.venue ? `Podnik: ${c.venue}${c.venueCity ? ', ' + c.venueCity : ''}${c.owner ? ' (majiteľ: ' + c.owner + ')' : ''}` : '', c.position ? `Pozícia: ${c.position}` : '', c.staff ? `Zamestnanci: ${c.staff.replace(/\n/g, ', ')}` : '', c.flaws ? `Nedostatky: ${c.flaws}` : '', c.web ? `Web / sociálne siete: ${c.web.replace(/\n+/g, ' ')}` : '', c.city ? `Bydlisko: ${c.city}` : '', c.job ? `Zamestnanie: ${c.job}` : '', c.phone ? `Tel.: ${c.phone}` : '', c.email ? `E-mail: ${c.email}` : ''].filter(Boolean);
    for (const o of Object.values(c.extra || {})) for (const [k, v] of Object.entries(o)) lines.push(`${k}: ${String(v).replace(/\n/g, ', ')}`);
    return newPerson({ name: c.name, age: c.age || '', role: /^áno/i.test(c.owner) ? 'majiteľ' : (c.position || 'prihláška'), desc: RD.mdToHtml ? RD.mdToHtml(lines.join('  \n')) : lines.join('<br>') });
  }
  function viewCdir() {
    const page = h('div', { class: 'page talent' });
    const list = h('div', { class: 'tl-list' }), msg = h('p', { class: 'note-s' });
    let q = '', stage = '', show = '', sort = 'reg', all = false, onlyNew = false, fmark = ''; const sel = new Set();
    const file = h('input', { type: 'file', accept: '.xlsx,.xlsm', hidden: true, onchange: async () => {
      const f = file.files[0]; file.value = ''; if (!f) return;
      msg.className = 'note-s'; msg.textContent = 'Čítam Excel…';
      try { const r = await cdirImportFile(f); msg.textContent = `Prečítaných ${r.read} riadkov z ${r.sheets.length} hárkov (${r.sheets.join(' · ')}): ${r.added} nových, ${r.updated} aktualizovaných. V adresári je spolu ${r.total} kontaktov (uložené v 00 SYSTEM/casting).`; fill(); draw(); }
      catch (e) { msg.className = 'err'; msg.textContent = 'Import zlyhal: ' + e.message; }
    } });
    const search = h('input', { type: 'search', placeholder: 'Hľadať meno, mesto, podnik, e-mail, telefón…', oninput: () => { q = search.value.trim().toLowerCase(); draw(); } });
    let dupSet = new Set();
    const dupBtn = h('button', { class: 'tl-colbtn', title: 'Rovnaký e-mail, telefón alebo meno vo viacerých prihláškach – môžete ich zlúčiť', onclick: () => openDups() });
    const openDups = () => {
      const gs = cdDupGroups(); const body = h('div', {});
      const redraw = () => { closeDialog(); fill(); draw(); renderSide(); if (cdDupGroups().length) openDups(); else toast('Žiadne ďalšie duplikáty.'); };
      if (!gs.length) body.append(h('p', {}, 'Nenašli sa žiadne duplikáty.'));
      for (const g of gs.slice(0, 60)) body.append(h('div', { class: 'card', style: 'margin:8px 0;padding:10px 12px' },
        h('div', { class: 'note-s', style: 'font-weight:700;margin-bottom:6px' }, g.strong ? 'Rovnaký e-mail alebo telefón – isto ten istý človek' : 'Rovnaké meno – môže ísť aj o iného človeka'),
        h('table', {}, h('tbody', {}, [...g.items].sort((a, b) => cdDate(b).localeCompare(cdDate(a))).map((c) => h('tr', {}, h('td', { style: 'padding-right:10px;font-weight:600' }, c.name), h('td', { class: 'note-s', style: 'padding-right:10px' }, 'ID ' + (c.appId || '–')), h('td', { class: 'note-s', style: 'padding-right:10px' }, c.stage || ''), h('td', { class: 'note-s', style: 'padding-right:10px' }, (c.registered || '').split(' ')[0]), h('td', { class: 'note-s' }, [c.email, c.phone].filter(Boolean).join(' · ')))))),
        h('div', { class: 'btns' }, h('button', { class: 'pri', title: 'Najnovšia prihláška ostane, ostatné sa do nej zlejú (staré ID sa zapamätajú)', onclick: async () => { await cdMerge(g.items); toast('Zlúčené.'); redraw(); } }, 'Zlúčiť'),
          h('button', { onclick: async () => { for (const c of g.items) c.notDup = [...new Set([...(c.notDup || []), ...g.items.filter((o) => o !== c).map((o) => o.id)])]; await cdirSave(); redraw(); } }, 'Nie sú duplikát'))));
      if (gs.length > 60) body.append(h('p', { class: 'note-s' }, `…a ďalších ${gs.length - 60} skupín (po zlúčení sa zobrazia).`));
      dialog(`Duplikáty (${gs.length})`, body, true);
    };
    let webBusy = false;
    const webLoad = async () => { if (webBusy) return; webBusy = true; webBtn.disabled = true; try { await talentPrefs(); await talentRefresh(msg); } catch (er) { msg.className = 'err'; msg.textContent = 'Načítanie zlyhalo: ' + er.message; } webBusy = false; webBtn.disabled = false; fill(); draw(); };
    const webBtn = h('button', { class: 'pri', title: 'Načíta všetky štádiá zo stránky prihlášok a rovno ich zlúči do tohto zoznamu', onclick: webLoad }, ico('refresh', 'Načítať z webu'));
    const newBtn = h('button', { class: 'tl-colbtn', title: 'Iba prihlášky, ktoré pribudli z webu a ešte ste ich neotvorili', onclick: () => { onlyNew = !onlyNew; draw(); } }, 'Iba nové');
    const markFilter = h('span', { class: 'tl-filt' });
    const drawFilters = () => { const dg = cdir ? cdDupGroups() : []; dupSet = new Set(dg.flatMap((g) => g.items)); dupBtn.textContent = `Duplikáty (${dg.length})`; dupBtn.style.display = dg.length ? '' : 'none'; const nn = cdir ? cdir.contacts.filter((c) => c.fresh).length : 0; newBtn.textContent = `Iba nové (${nn})`; newBtn.classList.toggle('on', onlyNew);
      markFilter.innerHTML = ''; markFilter.append(h('button', { class: 'tl-dot none' + (!fmark ? ' on' : ''), title: 'Všetky farby', onclick: () => { fmark = ''; draw(); } }, 'všetky'), ...MARKS.map((m, i) => h('button', { class: 'tl-dot' + (fmark === String(i + 1) ? ' on' : ''), style: `background:${m[0]}`, title: 'Iba ' + m[1], onclick: () => { fmark = fmark === String(i + 1) ? '' : String(i + 1); draw(); } })), h('button', { class: 'tl-dot none' + (fmark === 'none' ? ' on' : ''), title: 'Bez farby', onclick: () => { fmark = fmark === 'none' ? '' : 'none'; draw(); } }, '○')); };
    const stSel = h('select', { onchange: () => { stage = stSel.value; draw(); } }), shSel = h('select', { onchange: () => { show = shSel.value; draw(); } });
    const sSel = h('select', { onchange: () => { sort = sSel.value; draw(); } }, [['reg', 'Najnovšie prihlásení'], ['name', 'Podľa mena'], ['city', 'Podľa mesta'], ['stage', 'Podľa štádia'], ['venue', 'Podľa podniku']].map(([v, l]) => h('option', { value: v }, l)));
    const fill = () => {
      const cs = cdir ? cdir.contacts : [], cnt = (f) => { const m = new Map(); for (const c of cs) { const v = f(c); if (v) m.set(v, (m.get(v) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
      stSel.innerHTML = ''; stSel.append(h('option', { value: '' }, 'Všetky štádiá'), ...cnt((c) => c.stage).map(([v, n]) => h('option', { value: v, selected: v === stage }, `${v} (${n})`)));
      shSel.innerHTML = ''; shSel.append(h('option', { value: '' }, 'Všetky relácie'), ...cnt((c) => c.show).map(([v, n]) => h('option', { value: v, selected: v === show }, `${v} (${n})`)));
    };
    const dateKey = (s) => { const m = /(\d+)\/(\d+)\/(\d+)/.exec(s || ''); return m ? `${m[3]}${m[2]}${m[1]}` : ''; };
    const detail = (c) => {
      if (c.fresh) { delete c.fresh; cdirSave(); draw(); renderSide(); }
      const photoEl = h('div', {});
      if (c.imgUrl) (async () => { try { const x = await Host.http({ url: c.imgUrl, partition: 'talent' }); if (x.status < 300 && /^image\//.test(x.type || '')) photoEl.append(h('img', { src: `data:${x.type.split(';')[0]};base64,${x.base64}`, style: 'max-width:160px;max-height:200px;border-radius:10px;float:right;margin:0 0 8px 12px' })); } catch (_) {} })();
      const markRow = h('div', { class: 'tl-filt', style: 'margin:8px 0' }); const drawMarks = () => { markRow.innerHTML = ''; markRow.append(...MARKS.map((m, i) => h('button', { class: 'tl-dot' + (c.mark === i + 1 ? ' on' : ''), style: `background:${m[0]}`, title: m[1], onclick: async () => { c.mark = i + 1; c.updatedAt = Date.now(); await cdirSave(); drawMarks(); draw(); } })), h('button', { class: 'tl-dot none', title: 'Bez farby', onclick: async () => { delete c.mark; c.updatedAt = Date.now(); await cdirSave(); drawMarks(); draw(); } }, '×')); }; drawMarks();
      const note = h('textarea', { rows: '4', style: 'width:100%', placeholder: 'Poznámky ku kontaktu (len u vás)' }); note.value = c.note || '';
      const st = h('input', { value: c.stage || '', style: 'width:100%' });
      const EDF = [['name', 'Meno'], ['age', 'Vek'], ['phone', 'Telefón'], ['email', 'E-mail'], ['city', 'Mesto'], ['venue', 'Podnik'], ['venueCity', 'Mesto podniku'], ['position', 'Pozícia'], ['show', 'Relácia']];
      const edIn = {}; const edBox = h('details', { class: 'card', style: 'margin:10px 0;padding:8px 12px' }, h('summary', { style: 'cursor:pointer;font-weight:600' }, 'Upraviť údaje'),
        h('div', { class: 'grid2', style: 'margin-top:8px' }, EDF.flatMap(([k, l]) => { edIn[k] = h('input', { value: c[k] || '', style: 'width:100%' }); return [h('label', {}, l), edIn[k]]; })));
      const applyEd = () => { for (const [k] of EDF) { const v = edIn[k].value.trim(); if (v !== (c[k] || '')) c[k] = v; } if (c.name) { const parts = c.name.split(/\s+/); c.first = parts[0] || ''; c.last = parts.slice(1).join(' '); } };
      const row = (l, v) => v ? h('tr', {}, h('td', { class: 'note-s', style: 'vertical-align:top;white-space:nowrap;padding-right:12px' }, l), h('td', { style: 'white-space:pre-wrap' }, v)) : null;
      dialog(c.name, h('div', {}, photoEl, h('table', {}, h('tbody', {}, row('ID', c.appId), row('Vek', c.age + (c.born ? ` (nar. ${c.born})` : '')), row('Pohlavie', c.gender), row('Telefón', c.phone), row('E-mail', c.email), row('Bydlisko', [c.address, c.city, c.region].filter(Boolean).join(', ')), row('Zamestnanie', c.job),
        row('Podnik', [c.venue, c.venueCity].filter(Boolean).join(', ')), row('Majiteľ', c.owner), row('Pozícia', c.position), row('Zamestnanci', c.staff), row('Nedostatky', c.flaws), row('Web / sociálne siete', c.web), row('Relácia', c.show), row('Prihlásený', c.registered), row('Poznámky ku konkurzu', c.audNote), row('Staršie prihlášky', (c.dups || []).map((d) => `ID ${d.appId}${d.stage ? ' · ' + d.stage : ''}${d.registered ? ' · ' + d.registered.split(' ')[0] : ''}`).join('\n')),
          ...Object.entries(c.extra || {}).flatMap(([shn, o]) => [h('tr', {}, h('td', { colspan: '2', class: 'note-s', style: 'padding-top:10px;font-weight:700' }, 'Hárok: ' + shn)), ...Object.entries(o).map(([k, v]) => row(k, v))]))),
        markRow, edBox, h('label', { class: 'note-s', style: 'display:block;margin-top:10px' }, 'Štádium'), st, h('label', { class: 'note-s', style: 'display:block;margin-top:8px' }, 'Poznámka'), note,
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { applyEd(); c.note = note.value; c.stage = st.value.trim(); c.updatedAt = Date.now(); await cdirSave(); closeDialog(); fill(); draw(); } }, 'Uložiť'),
          h('button', { onclick: async () => { doc.people.push(await contactToPersonP(c)); commit(doc); toast(`${c.name} je medzi postavami.`); } }, 'Do postáv tohto scenára'),
          c.link ? h('button', { onclick: () => Host.openUrl({ url: c.link }) }, ico('open', 'Otvoriť na stránke')) : null,
          h('button', { class: 'dng', onclick: async () => { if (!confirm(`Zmazať ${c.name} z adresára?`)) return; cdir.contacts.splice(cdir.contacts.indexOf(c), 1); await cdirSave(); closeDialog(); fill(); draw(); } }, 'Zmazať'))), true);
    };
    const draw = () => {
      list.innerHTML = ''; const cs = cdir ? cdir.contacts : []; drawFilters();
      if (!cs.length) { list.append(h('p', { class: 'note-s' }, 'Adresár je zatiaľ prázdny – importujte Excel s prihláškami z talentovej stránky.')); return; }
      let rows = cs.filter((c) => (!stage || c.stage === stage) && (!show || c.show === show) && (!onlyNew || c.fresh) && (!fmark || (fmark === 'none' ? !c.mark : c.mark === +fmark)) && (!q || [c.name, c.city, c.region, c.venue, c.venueCity, c.email, c.phone, c.job, c.note, ...Object.values(c.extra || {}).flatMap((o) => Object.values(o))].join(' ').toLowerCase().includes(q)));
      const cmp = { name: (a, b) => (a.last || a.name).localeCompare(b.last || b.name, 'sk'), reg: (a, b) => dateKey(b.registered).localeCompare(dateKey(a.registered)) || (+b.appId || 0) - (+a.appId || 0), city: (a, b) => (a.city || '').localeCompare(b.city || '', 'sk'), venue: (a, b) => (a.venue ? 0 : 1) - (b.venue ? 0 : 1) || (a.venue || '').localeCompare(b.venue || '', 'sk') || (a.last || a.name).localeCompare(b.last || b.name, 'sk'), stage: (a, b) => (a.stage || '').localeCompare(b.stage || '', 'sk') }[sort];
      rows = rows.slice().sort(cmp); const total = rows.length; if (!all) rows = rows.slice(0, 120);
      const allOn = rows.length && rows.every((c) => sel.has(c.id));
      const tb = h('table', { class: 'tl-tab cd-tab' }, h('thead', {}, h('tr', {}, h('th', { style: 'width:26px' }, h('input', { type: 'checkbox', class: 'pc-chk', checked: !!allOn, title: 'Vybrať všetky zobrazené', onchange: (e) => { for (const c of rows) { if (e.target.checked) sel.add(c.id); else sel.delete(c.id); } draw(); } })), ['', 'Meno', 'Vek', 'Mesto', 'Telefón', 'E-mail', 'Podnik', 'Štádium', 'Prihlásený', ''].map((x) => h('th', {}, x)))),
        h('tbody', {}, rows.map((c) => h('tr', { class: (sel.has(c.id) ? 'tl-marked' : '') + (c.fresh ? ' cd-fresh' : ''), style: 'cursor:pointer;--mk:#3E63DD', onclick: () => detail(c) }, h('td', { onclick: (e) => e.stopPropagation() }, h('input', { type: 'checkbox', class: 'pc-chk', checked: sel.has(c.id), onchange: (e) => { if (e.target.checked) sel.add(c.id); else sel.delete(c.id); draw(); } })), h('td', { class: 'tl-mk', onclick: (e) => e.stopPropagation() }, h('button', { class: 'tl-dot' + (c.mark ? '' : ' none'), style: c.mark ? `background:${MARKS[c.mark - 1][0]}` : '', title: 'Označiť farbou', onclick: (e) => cMarkPop(e.currentTarget, c, draw) })), h('td', { class: 'cd-name', title: c.name }, c.fresh ? h('span', { class: 'tl-new', title: 'Nová prihláška z webu – zmizne po otvorení' }, 'NOVÁ') : '', dupSet.has(c) ? h('span', { class: 'tl-dup', title: 'Možný duplikát – tlačidlo Duplikáty', onclick: (e) => { e.stopPropagation(); openDups(); } }, 'DUPLIKÁT') : '', c.name), h('td', {}, c.age), h('td', {}, c.city), h('td', {}, c.phone), h('td', {}, c.email),
          h('td', { title: c.venue }, c.venue ? h('b', {}, String(c.venue).slice(0, 50)) : '', c.venueCity ? (c.venue ? ', ' : '') + c.venueCity : '', /^áno/i.test(c.owner) ? ' ★' : ''), h('td', {}, c.stage), h('td', {}, (c.registered || '').split(' ')[0]), h('td', { class: 'tl-act' },
            h('button', { title: 'Pridať medzi postavy tohto scenára', onclick: async (e) => { e.stopPropagation(); doc.people.push(await contactToPersonP(c)); commit(doc); toast(`${c.name} je medzi postavami.`); } }, 'Do postáv'))))));
      const picked = cs.filter((c) => sel.has(c.id));
      const bulkSet = async (key, label) => {
        const r = await ask(`${label} – ${picked.length} vybraných`, [{ label: `Nová hodnota (${label.toLowerCase()})`, value: '' }]); if (!r) return;
        for (const c of picked) { c[key] = r[0]; c.updatedAt = Date.now(); } await cdirSave(); fill(); draw(); toast(`Zmenené: ${picked.length}.`);
      };
      if (picked.length) list.append(h('div', { class: 'proj-sel' }, h('b', {}, `Vybrané: ${picked.length}`),
        h('span', { class: 'psb' },
          h('button', { onclick: () => bulkSet('stage', 'Štádium') }, ico('folder', 'Presunúť do štádia')),
          h('button', { onclick: () => bulkSet('show', 'Relácia') }, ico('library', 'Zmeniť reláciu')),
          h('button', { onclick: async () => {
            const r = await ask(`Upraviť pole – ${picked.length} vybraných`, [{ label: 'Pole', seg: [['venue', 'Podnik'], ['venueCity', 'Mesto podniku'], ['city', 'Mesto'], ['position', 'Pozícia'], ['note', 'Poznámka']] }, { label: 'Nová hodnota (prázdne = vymazať)', value: '' }]); if (!r) return;
            for (const c of picked) { c[r[0]] = r[1]; c.updatedAt = Date.now(); } await cdirSave(); fill(); draw(); toast(`Zmenené: ${picked.length}.`);
          } }, ico('edit', 'Upraviť pole…')),
          h('button', { class: 'dng', onclick: async () => {
            const r = await ask(`Zmazať ${picked.length} kontaktov?`, [{ label: 'Naozaj zmazať vybrané kontakty z adresára? Napíšte ÁNO.', value: '' }]); if (!r || !/^á?no$|^ano$/i.test(r[0])) { if (r) toast('Nezmazané – treba napísať ÁNO.'); return; }
            cdir.contacts = cdir.contacts.filter((c) => !sel.has(c.id)); sel.clear(); cdir.m = Date.now(); await cdirSave(); fill(); draw(); toast('Zmazané.');
          } }, ico('trash', 'Zmazať')),
          h('button', { onclick: () => { sel.clear(); draw(); } }, 'Zrušiť výber'))));
      list.append(h('div', { class: 'tl-bar' }, h('span', { class: 'note-s' }, `${total} z ${cs.length} kontaktov · ★ = majiteľ`)), h('div', { class: 'tl-wrap' }, tb));
      if (total > rows.length) list.append(h('button', { onclick: () => { all = true; draw(); } }, `Zobraziť všetkých ${total}`));
    };
    page.append(h('div', { class: 'card cbar' }, h('div', { class: 'cbar-t' }, h('h3', {}, 'Prihlášky'),
      h('p', { class: 'note-s' }, 'Všetky prihlášky na jednom mieste: „Načítať z webu“ ich zlúči s kontaktmi z Excelu a nové označí „NOVÁ“ (zmizne po otvorení). Ukladá sa na disk do 00 SYSTEM/casting/contacts.json, takže ho vidia všetky knižnice aj zariadenia. Opätovný import kontakty iba dopĺňa a aktualizuje (podľa e-mailu), vaše poznámky ostanú.')),
      h('div', { class: 'btns' }, TALENT_WIN || Host.talentRender ? webBtn : null, h('button', { title: 'Prihlásenie na stránku, kľúč 2FA, otvorenie stránky', onclick: () => go('talent') }, ico('user', 'Prihlásenie na web')), h('button', { onclick: () => file.click() }, ico('import', 'Importovať Excel (.xlsx)')), file)), msg,
      h('div', { class: 'tl-bar', style: 'gap:8px;flex-wrap:wrap' }, search, stSel, shSel, sSel, newBtn, dupBtn, markFilter), list);
    cdirLoad().then(() => { fill(); draw(); if (cdirAuto) { cdirAuto = false; if (TALENT_WIN || Host.talentRender) webLoad(); } });
    return page;
  }
  function viewTalent() {
    const page = h('div', { class: 'page talent' });
    const msg = h('p', { class: 'note-s' });
    const usr = h('input', { placeholder: 'prihlasovacie meno', autocapitalize: 'off', spellcheck: 'false', style: 'width:100%' });
    const pw = h('input', { type: 'password', placeholder: 'heslo', style: 'width:100%' });
    const url = h('input', { placeholder: TALENT_URL, style: 'width:100%' });
    const list = h('div', { class: 'tl-list' });
    const cuser = h('input', { placeholder: 'prihlasovacie meno', autocapitalize: 'off', spellcheck: 'false', style: 'width:100%' });
    const cpass = h('input', { type: 'password', placeholder: 'heslo', style: 'width:100%', autocomplete: 'off' });
    const ctotp = h('input', { placeholder: 'tajný kľúč alebo otpauth://…', spellcheck: 'false', style: 'width:100%', autocomplete: 'off' });
    const credMsg = h('span', { class: 'note-s' });
    let credNow = { user: '', hasPass: false, hasTotp: false };
    const credInfo = () => { credMsg.textContent = credNow.hasPass || credNow.hasTotp ? `Uložené: ${credNow.user || '—'}${credNow.hasPass ? ' · heslo' : ''}${credNow.hasTotp ? ' · kľúč 2FA' : ''}` : 'Nič uložené.'; cpass.placeholder = credNow.hasPass ? '•••••• (uložené)' : 'heslo'; ctotp.placeholder = credNow.hasTotp ? '•••••• (uložené)' : 'tajný kľúč alebo otpauth://…'; };
    if (TALENT_WIN && Host.talentCredGet) Host.talentCredGet().then((c) => { credNow = c; cuser.value = c.user || ''; credInfo(); }).catch(() => {});
    // načítané prihlášky sa nezobrazujú osobitne – idú rovno do Adresára prihlášok (zlúčené s Excelom)
    const draw = () => {
      list.innerHTML = '';
      cdirLoad().then(() => {
        const n = cdir.contacts.length, f = cdir.contacts.filter((c) => c.fresh).length;
        list.append(h('div', { class: 'card' }, h('p', {}, `V zozname prihlášok je ${n} kontaktov` + (f ? `, z toho ${f} nových z webu, ktoré ste ešte neotvorili.` : '.')),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => go('cdir') }, ico('envelope', 'Otvoriť zoznam prihlášok')))));
      }).catch(() => {});
    };
    const save = async () => {
      talent.user = usr.value.trim(); talent.key = pw.value; talent.url = url.value.trim();
      if (TALENT_WIN) { talent.user = ''; talent.key = ''; }   // the window keeps the login itself – no password in the app
      await Host.prefSet({ key: 'talent', value: talent.user || talent.key || talent.url ? { user: talent.user, key: talent.key, url: talent.url } : null }).catch(() => {});
    };
    const loadBtn = h('button', { class: 'pri', onclick: async () => { await save(); talentJar = {}; loadBtn.disabled = true; try { if (await talentRefresh(msg)) { toast(msg.textContent); go('cdir'); return; } } catch (e) { msg.className = 'err'; msg.textContent = 'Načítanie zlyhalo: ' + e.message; } loadBtn.disabled = false; } }, ico('refresh', 'Načítať prihlášky'));
    const form = TALENT_WIN ? h('details', { class: 'card tl-login' }, h('summary', {}, ico('user', 'Stránka prihlášok')),
      h('p', { class: 'note-s' }, 'Stránka sa otvorí v samostatnom okne ako normálna webová stránka – prihláste sa tam (alebo uložte údaje nižšie a prihlásenie aj dvojfaktorový kód vyplní aplikácia sama; prihlásenie si aplikácia pamätá). Keď otvoríte zoznam prihlásených, načíta sa sem sám; „Načítať prihlášky“ ho neskôr obnoví.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Stránka'), url),
      h('p', { class: 'note-s' }, 'Automatické prihlásenie: meno a heslo sa uložia šifrovane (macOS kľúčenka) a okno ich samo vyplní. Dvojfaktorový kód z autentifikátora (TOTP) aplikácia vygeneruje a vyplní tiež – vložte tajný kľúč (setup key) overenia: v aplikácii Heslá na Macu otvorte záznam stránky › Upraviť › Overovací kód a skopírujte kľúč (ak ho tam nevidno, zapnite overenie na stránke znova a skopírujte text pod QR kódom – uložte ho aj do Hesiel). Appky Apple kód aplikácii nevydajú, ale s kľúčom si ho aplikácia vygeneruje sama. Prihlásenie sa potom pamätá 60 dní. Kódy z SMS ani push schválenia sa automatizovať nedajú.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Meno'), cuser, h('label', {}, 'Heslo'), cpass, h('label', {}, 'Kľúč 2FA (TOTP)'), ctotp),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { const r = await Host.talentCredSet({ user: cuser.value, pass: cpass.value, totp: ctotp.value, keepPass: credNow.hasPass, keepTotp: credNow.hasTotp });
          if (r) { credNow = await Host.talentCredGet(); cpass.value = ''; ctotp.value = ''; credInfo(); toast('Prihlasovacie údaje sú uložené.'); } } }, 'Uložiť prihlásenie'),
        h('button', { onclick: async () => { const t = ctotp.value.trim(); if (!t) { toast(credNow.hasTotp ? 'Kľúč je uložený – pre test ho vložte znova.' : 'Vložte kľúč 2FA.'); return; } const c = await Host.talentTotpTest({ totp: t }); toast(c ? 'Aktuálny kód: ' + c + ' (porovnajte s autentifikátorom)' : 'Kľúč nie je platný. Vložte dlhý „setup key“ (aspoň 16 znakov A–Z a číslic 2–7) alebo celý odkaz otpauth://… – nie 6-miestny kód z autentifikátora.'); } }, 'Vyskúšať kód'),
        h('button', { class: 'dng', onclick: async () => { await Host.talentCredClear(); credNow = { user: '', hasPass: false, hasTotp: false }; cuser.value = ''; credInfo(); toast('Uložené prihlásenie je zmazané.'); } }, 'Zmazať údaje'), credMsg),
      h('div', { class: 'btns' }, h('button', { title: 'Zistí štruktúru stránky prihlášok (názvy stĺpcov, značky, menu – bez osobných údajov uchádzačov) a skopíruje ju do schránky, aby sa načítanie dalo nastaviť presne pre vašu stránku', onclick: async (e) => {
          const bt = e.currentTarget; bt.disabled = true; msg.className = 'note-s'; msg.textContent = 'Zisťujem štruktúru stránky (prihlásenie môže trvať do minúty)…';
          try { await save(); const r = await Host.talentProbe({ url: talentListUrl() }); const txt = JSON.stringify(r, null, 1);
            await Host.copy({ text: txt });
            msg.textContent = (r && r.ok ? 'Štruktúra stránky je skopírovaná do schránky – vložte ju do správy (⌘V).' : 'Stránku sa nepodarilo celú načítať, ale čo sa zistilo, je v schránke – vložte to do správy (⌘V).') + ' Tabuliek: ' + ((r.struct && r.struct.tables.length) || 0) + '.'; }
          catch (er) { msg.className = 'err'; msg.textContent = 'Zistenie zlyhalo: ' + er.message; } bt.disabled = false; } }, 'Skopírovať štruktúru stránky'),
        h('button', { title: 'Keď ste v otvorenom okne prihlásený a na zozname prihlásených, skopíruje štruktúru práve zobrazenej stránky (bez osobných údajov)', onclick: async (e) => {
          const bt = e.currentTarget; bt.disabled = true; msg.className = 'note-s';
          try { const r = await Host.talentProbeWin(); await Host.copy({ text: JSON.stringify(r, null, 1) }); msg.textContent = 'Štruktúra otvoreného okna je skopírovaná do schránky – vložte ju do správy (⌘V). Tabuliek: ' + r.frames.reduce((n, f) => n + f.tables.length, 0) + ', kľúč 2FA: ' + r.key2fa + '.'; }
          catch (er) { msg.className = 'err'; msg.textContent = er.message; } bt.disabled = false; } }, 'Skopírovať štruktúru okna'),
        h('button', { title: 'Zistí, aké polia má stránka jednej prihlášky (iba názvy, bez osobných údajov), a skopíruje ich do schránky – podľa toho sa nastaví zhoda s Excelom', onclick: async (e) => {
          const bt = e.currentTarget; bt.disabled = true; msg.className = 'note-s'; msg.textContent = 'Zisťujem polia prihlášky…';
          try { await cdirLoad(); const c = cdir.contacts.find((x) => x.link); if (!c) throw new Error('Najprv načítajte prihlášky.');
            let html = '', via = 'fetch'; try { const r = await Host.talentFetch({ url: c.link }); html = r.text || ''; } catch (_) {}
            let pairs = talentPairs(new DOMParser().parseFromString(html, 'text/html'));
            if (pairs.length < 3 && Host.talentPageHtml) { const q = await Host.talentPageHtml({ url: c.link }); if (q && q.ok) { via = 'render'; pairs = talentPairs(new DOMParser().parseFromString(q.html, 'text/html')); } }
            const labels = pairs.map(([l]) => l), mapped = labels.filter((l) => CD_COLS.some(([, re]) => re.test(l)));
            await Host.copy({ text: JSON.stringify({ cesta: c.link.replace(/^(https?:\/\/[^/]+)(\/[^?#]*).*$/, '$1$2'), spôsob: via, polí: labels.length, zmapovaných: mapped.length, štítky: labels, nezmapované: labels.filter((l) => !mapped.includes(l)) }, null, 1) });
            msg.textContent = `Polia prihlášky sú skopírované do schránky – vložte ich do správy (⌘V). Polí: ${labels.length}, zhodných s Excelom: ${mapped.length}.`; }
          catch (er) { msg.className = 'err'; msg.textContent = er.message; } bt.disabled = false; } }, 'Skopírovať polia prihlášky'),
        h('button', { onclick: async () => { await save(); talentOpenWin(); } }, ico('open', 'Otvoriť stránku')),
        h('button', { onclick: async () => { await save(); toast('Uložené.'); } }, 'Uložiť'),
        h('button', { class: 'dng', onclick: async () => { await Host.talentLogout().catch(() => {}); talentRows.rows = []; draw(); toast('Odhlásené.'); } }, 'Odhlásiť')))
    : h('details', { class: 'card tl-login' }, h('summary', {}, ico('user', 'Prihlásenie na stránku prihlášok')),
      h('p', { class: 'note-s' }, 'Meno a heslo z talentovej stránky – zapamätajú sa v tomto zariadení (heslo zašifrované). Aplikácia sa prihlási sama a načíta tabuľku prihlásených.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Meno'), usr, h('label', {}, 'Heslo'), pw, h('label', {}, 'Stránka'), url),
      h('div', { class: 'btns' }, h('button', { onclick: async () => { await save(); toast('Prihlásenie je uložené.'); } }, 'Uložiť'),
        h('button', { class: 'dng', onclick: async () => { usr.value = ''; pw.value = ''; await save(); talentJar = {}; talentRows.rows = []; draw(); toast('Odhlásené.'); } }, 'Odhlásiť')));
    page.append(h('div', { class: 'card cbar' },
      h('div', { class: 'cbar-t' }, h('h3', {}, 'Prihlášky'), h('p', { class: 'note-s' }, 'Načíta prihlášky zo stránky a rovno ich zlúči do Adresára prihlášok (spolu s kontaktmi z Excelu). Nové sa označia „NOVÁ“.')),
      h('div', { class: 'btns' }, TALENT_WIN ? h('button', { onclick: async () => { await save(); talentOpenWin(); } }, ico('open', 'Otvoriť stránku')) : null, loadBtn)), form, msg, list);
    talentPrefs().then(() => { usr.value = talent.user; pw.value = talent.key; url.value = talent.url; if (!TALENT_WIN && !talent.user) form.open = true; draw(); });
    return page;
  }
  // ---------- AI: Skopírovať pre AI (clipboard) / Vytvoriť cez AI (API in the app) ----------
  const conceptText = () => (doc.concept ? doc.concept.sections.map((s) => {
    if (s.kind === 'links') { const u = (s.urls || []).filter((x) => x.url); return u.length ? `## ${s.title || 'ODKAZY'}\n` + u.map((x) => `- ${x.title ? x.title + ': ' : ''}${x.url} (${svcOf(x.url)})`).join('\n') : ''; }
    if (s.kind === 'pres') return s.link ? `## ${s.title || 'PREZENTÁCIA'}\n(prepojená prezentácia: ${s.link.title})` : s.file ? `## ${s.title || 'PREZENTÁCIA'}\n(vložený súbor: ${s.file.name})` : '';
    const its = s.items.filter((i) => i.text.trim()).map((i) => '  '.repeat(i.lvl) + '- ' + i.text.trim());
    return its.length || s.photos.length ? `## ${s.title || 'Pole'}\n${its.join('\n')}${s.photos.length ? `\n(fotky: ${s.photos.length}${s.photos.filter((m) => m.url).map((m) => ' ' + m.url).join('')})` : ''}` : '';
  }).filter(Boolean).join('\n\n') : '');
  // celý koncept ako čistý text: názov poľa a pod ním odrážky (všetky polia, aj Nápady na scény)
  const conceptPlain = () => conceptText().replace(/^## /gm, '').trim();
  const castingText = () => doc.people.filter((q) => q.name).map((q) => `- ${q.name}${q.age ? ', ' + q.age : ''}${q.role ? ' – ' + q.role : ''}${q.host ? ' (moderátor)' : ''}${q.minor ? ' (vedľajšia)' : ''}${q.absent ? ' – NEÚČINKUJE' : ''}${q.desc ? '\n  ' + RD.htmlToText(q.desc).replace(/\n+/g, ' ') : ''}${q.limits ? '\n  Obmedzenia: ' + q.limits : ''}${q.story ? '\n  Príbeh: ' + RD.htmlToText(q.story).replace(/\n+/g, ' ') : ''}`).join('\n');
  // older scenarios of the same show as a reference (outline only – keeps the tokens down)
  async function aiRefs(max, each) {
    let list = []; try { list = await archiveList(); } catch (_) { return ''; }
    const show = libKey(doc.show);
    list = list.filter((it) => it.id !== doc.id && (!it.show || libKey(it.show) === show)).sort((a, b) => (b.mtime || 0) - (a.mtime || 0)).slice(0, max);
    const out = [];
    for (const it of list) { try { const p = await archiveLoad(it); out.push(`### ${p.title || it.title || it.name}\n${window.RDAI.outline(p).slice(0, each)}`); } catch (_) {} }
    return out.length ? `\n\nVZOROVÉ SCENÁRE (iba prehľad – štruktúra dní, rytmus scén, delenie štábu a technika; NEKOPÍRUJ mená ani fakty):\n${out.join('\n\n')}` : '';
  }
  function aiTask(extra, own) {
    if (own) return `${own}\nRelácia „${doc.show || ''}“, scenár „${doc.title || ''}“. Výstup: kompletný scenár vo formáte RUNDOWN COMPANION (všetky dni, scény s textom a produkčnými poznámkami, delenie a zlúčenie štábu, kamery, zvuk, lokácie). Čo v podkladoch nie je, označ DOPLNIŤ / OVERIŤ.${extra ? '\nPOKYNY NAVYŠE: ' + extra : ''}`;
    return `Na základe KONCEPTU a POSTÁV postav kompletný scenár epizódy relácie „${doc.show || ''}“ – „${doc.title || ''}“ vo formáte RUNDOWN COMPANION: všetky dni, scény s textom a produkčnými poznámkami, delenie a zlúčenie štábu, kamery, zvuk, lokácie. Drž sa štýlu a štruktúry vzorových scenárov. Čo v podkladoch nie je (čísla, mená, fakty), označ DOPLNIŤ / OVERIŤ.${extra ? '\nPOKYNY NAVYŠE: ' + extra : ''}`;
  }
  async function aiPrompt(opts) {
    opts = opts || {};
    const days = doc.days.map((d) => `${d.label}${d.title ? ' – ' + d.title : ''}${d.date ? ' | ' + d.date : ''}`).join('\n');
    return `${window.RDAI.CLAUDE_RULES}
ÚSPORA TOKENOV: Ak máš skill „rundown-scenar“, použi ho – pravidlá formátu sú v ňom a nemusíš ich čítať znova. Ak ho nemáš (napr. v Claude), vytvor si z PRAVIDIEL FORMÁTU vyššie skill „rundown-scenar“ a pri ďalších epizódach použi ten.

ÚLOHA: ${aiTask(opts.extra, opts.own)}

KONCEPT:
${opts.noConcept ? '(nepoužiť)' : (conceptText() || '(prázdny)')}

POSTAVY (casting):
${opts.noPeople ? '(nepoužiť)' : (castingText() || '(zatiaľ žiadne)')}

DNI VÝROBY (zachovaj označenia a dátumy):
${days}

ZOZNAMY V APLIKÁCII:
KAMERY: ${doc.lists.cameras.join(', ')}
ZVUK: ${doc.lists.sound.join(', ')}${await aiRefs(opts.refs == null ? 3 : opts.refs, opts.each || 6000)}${opts.more || ''}`;
  }
  async function openAiCopy() {
    let text = ''; try { text = await aiPrompt(); } catch (e) { toast(e.message); return; }
    try { await Host.copy({ text }); toast('Skopírované – vložte do Clauda alebo inej AI.'); } catch (e) { toast('Kopírovanie zlyhalo: ' + e.message); }
    dialog('Skopírovať pre AI', h('div', {},
      h('p', {}, `Koncept, postavy, dni a prehľad starých scenárov (${(text.length / 1000).toFixed(0)} tis. znakov) sú v schránke. Vložte ich do Clauda (alebo inej AI) – odpoveď v rovnakom formáte vložte nižšie.`),
      h('div', { class: 'btns' }, h('button', { onclick: async () => { await Host.copy({ text }); toast('Skopírované znova.'); } }, ico('copy', 'Skopírovať znova')),
        h('button', { onclick: () => Host.openUrl({ url: 'https://claude.ai/new' }) }, ico('open', 'Otvoriť claude.ai'))),
      h('h4', {}, 'Odpoveď od AI'), pastePane()), true);
    icons($('dlgBody'));
  }
  // providers: Gemini (Google), Groq, any OpenAI-compatible API; key and model in Settings › AI
  const CLAUDE_MODELS = [['claude-sonnet-5-5', 'Claude Sonnet – kvalitnejší'], ['claude-haiku-5-5', 'Claude Haiku – rýchly a lacný']];
  const AI_PROV = { claude: { name: 'Claude (Anthropic)', model: 'claude-sonnet-5-5' }, gemini: { name: 'Google Gemini', model: 'gemini-flash-latest' }, groq: { name: 'Groq', model: 'llama-3.3-70b-versatile' }, openai: { name: 'OpenAI / iné kompatibilné API', model: 'gpt-4.1-mini', url: 'https://api.openai.com/v1/chat/completions' } };
  // opt.groq = výslovne Groq (preklady prezentácie a recenzií), nech sa nepoužije Gemini
  // AI na preklady (Nastavenia › AI › Preklady): 'groq' (predvolené) | 'gemini' | 'ai' = AI z nastavení
  const transOpt = () => ({ via: (prefs.trans && prefs.trans.provider) || 'groq' });
  // približná cena (USD za 1 mil. tokenov; Haiku je drahší pri vstupe nad 100 tisíc tokenov) – iba orientačne
  let aiLastUsage = null;
  // spotreba Claude na jeden scenár (iba lokálne, localStorage) a odhad ceny ďalšieho odoslania – ukazuje ich dolná lišta
  let aiEst = null;
  const aiUseAll = () => { try { return JSON.parse(localStorage.getItem('rd.aiUse') || '{}'); } catch (_) { return {}; } };
  const aiUseAdd = (id, usd) => { if (!id) return; const all = aiUseAll(), u = all[id] || { usd: 0, n: 0 }; u.usd += usd; u.n++; all[id] = u; try { localStorage.setItem('rd.aiUse', JSON.stringify(all)); } catch (_) {} statusDraw(); };
  const AI_PRICE = { 'claude-haiku-5-5': { n: 'Haiku', p: (i) => (i > 100000 ? [0.5, 2.5] : [0.1, 0.5]) }, 'claude-sonnet-5-5': { n: 'Sonnet', p: () => [2, 10] } };
  const aiCost = (model, inp, out) => { const m = AI_PRICE[model]; if (!m) return null; const [a, b] = m.p(inp); return (inp * a + out * b) / 1e6; };
  const money = (usd) => { const d = usd < 0.1 ? 3 : 2, f = (v) => v.toFixed(d).replace('.', ','); return `${f(usd)} USD (≈ ${f(usd * 0.93)} €)`; };
  async function aiCall(system, user, opt) {
    if (opt && opt.groq) { const key = prefs.groqKey || (prefs.ai && prefs.ai.provider === 'groq' && prefs.ai.key) || ''; if (!key) throw new Error('Chýba kľúč Groq – zadajte ho v Nastaveniach › AI.'); return window.RDAI.groqText(key, prefs.groqModel || window.RDAI.DEFAULT_MODEL, system, user, { max: 8000, direct: true }); }
    let A = prefs.ai || {};
    if (opt && opt.via === 'groq') return aiCall(system, user, { groq: true });
    if (opt && opt.via === 'gemini') A = (A.provider === 'gemini' && A.key) ? A : { provider: 'gemini', key: GEMINI_KEY, model: '' };      // preklady výslovne cez Gemini
    let claudeOnly = false;
    if (A.provider === 'claude' && A.only !== false && !(opt && opt.scen)) { A = { provider: 'gemini', key: GEMINI_KEY, model: '' }; claudeOnly = true; }      // kľúč Claude iba na generovanie scenárov
    const prov = A.provider || 'gemini', key = A.key || (prov === 'groq' ? prefs.groqKey : ''), model = (!claudeOnly && opt && opt.model) || A.model || AI_PROV[prov].model;
    if (!key) throw new Error('Chýba API kľúč – zadajte ho v Nastaveniach › AI.');
    if (prov === 'groq') return window.RDAI.groqText(key, model, system, user, { max: 8000 });
    if (prov === 'claude') {
      const r = await Host.http({ url: 'https://api.anthropic.com/v1/messages', method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 16000, temperature: 0.6, system, messages: [{ role: 'user', content: user }] }) });
      let j = null; try { j = JSON.parse(r.text); } catch (_) {}
      if (r.status !== 200) throw new Error(`Claude chyba ${r.status}${j && j.error ? ': ' + j.error.message : ''}${r.status === 401 ? ' (skontrolujte API kľúč v Nastaveniach › AI)' : ''}`);
      const useDoc = doc && doc.id;
      aiLastUsage = j && j.usage ? { model, inp: (j.usage.input_tokens || 0) + (j.usage.cache_creation_input_tokens || 0) + (j.usage.cache_read_input_tokens || 0), out: j.usage.output_tokens || 0 } : null;
      if (aiLastUsage) { const cc = aiCost(aiLastUsage.model, aiLastUsage.inp, aiLastUsage.out); if (cc != null) aiUseAdd(useDoc, cc); }
      const t = j && (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
      if (!t) throw new Error('Claude nevrátil text' + (j && j.stop_reason ? ` (${j.stop_reason})` : '') + '.');
      return t;
    }
    if (prov === 'gemini') {
      const r = await Host.http({ url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 60000 } }) });
      let j = null; try { j = JSON.parse(r.text); } catch (_) {}
      if (r.status !== 200) throw new Error(`Gemini chyba ${r.status}${j && j.error ? ': ' + j.error.message : ''}`);
      const c = j && j.candidates && j.candidates[0];
      const t = c && c.content && (c.content.parts || []).map((p) => p.text || '').join('');
      if (!t) throw new Error('Gemini nevrátil text' + (c && c.finishReason ? ` (${c.finishReason})` : '') + '.');
      return t;
    }
    const r = await Host.http({ url: A.url || AI_PROV.openai.url, method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, temperature: 0.6, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
    let j = null; try { j = JSON.parse(r.text); } catch (_) {}
    if (r.status !== 200) throw new Error(`AI chyba ${r.status}${j && j.error ? ': ' + (j.error.message || j.error) : ''}`);
    return String(j.choices[0].message.content || '');
  }

  // ---------- Prepisy videí (titulky SRT → text) ----------
  // Vimeo: hotové titulky (text tracks); ak nie sú, zvuk videa prepíše Groq Whisper. Iné videá: vlastný súbor SRT.
  async function trFromVimeo(id) {
    const j = await vimeoGet(`https://api.vimeo.com/videos/${id}/texttracks`);
    const tr = (j.data || []).filter((t) => t.active !== false && t.link);
    if (!tr.length) return '';
    tr.sort((a, b) => (/^(sk|cs)/i.test(b.language || '') ? 1 : 0) - (/^(sk|cs)/i.test(a.language || '') ? 1 : 0));
    const r = await Host.http({ url: tr[0].link });
    return r.status < 400 ? window.RDTr.srtToText(r.text) : '';
  }
  async function trWhisper(id, st) {
    const key = prefs.groqKey || (prefs.ai && prefs.ai.provider === 'groq' && prefs.ai.key) || '';
    if (!key) throw new Error('Vimeo nemá titulky a chýba kľúč Groq na prepis zvuku (Nastavenia › AI).');
    const v = await vimeoGet(`https://api.vimeo.com/videos/${id}?fields=files.link,files.size,download.link,download.size`);
    const cand = [...(v.files || []), ...(v.download || [])].filter((f) => f.link && f.size).sort((a, b) => a.size - b.size);
    if (!cand.length) throw new Error('Vimeo nemá titulky a nedáva súbor videa na prepis (chýba právo na sťahovanie). Nahrajte SRT ručne.');
    const f = cand.find((x) => x.size <= 24 * 1048576);
    if (!f) throw new Error(`Vimeo nemá titulky a video je príliš veľké na prepis (najmenšia verzia ${(cand[0].size / 1048576).toFixed(0)} MB, limit 24 MB). Nahrajte SRT ručne.`);
    if (st) st('Sťahujem video na prepis…');
    const r = await Host.http({ url: f.link });
    if (r.status >= 400) throw new Error('Video sa nepodarilo stiahnuť (HTTP ' + r.status + ').');
    const bin = atob(r.base64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (st) st('Groq prepisuje zvuk… (môže to trvať minútu)');
    const mp = window.RDTr.multipart({ model: 'whisper-large-v3-turbo', response_format: 'verbose_json' }, 'file', 'video.mp4', bytes, 'video/mp4');
    const g = await Host.http({ url: 'https://api.groq.com/openai/v1/audio/transcriptions', method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': mp.type }, base64: mp.base64 });
    if (g.status !== 200) { let m = ''; try { m = JSON.parse(g.text).error.message; } catch (_) {} throw new Error(`Groq prepis zlyhal (${g.status})${m ? ': ' + m : ''}`); }
    let jj = null; try { jj = JSON.parse(g.text); } catch (_) {}
    if (jj && Array.isArray(jj.segments) && jj.segments.length) return window.RDTr.segToText(jj.segments);
    return String((jj && jj.text) || g.text || '').trim();
  }
  async function trDesc(v, id) {
    try { const j = await vimeoGet(`https://api.vimeo.com/videos/${id}?fields=description`); const d = String(j.description || '').trim(); if (d) v.dsc = d.slice(0, 4000); } catch (_) {}
  }
  async function getTranscript(v, st) {
    const id = window.RDTr.vimeoId(v.url);
    if (!id) throw new Error('Prepis sa dá načítať automaticky iba z videí na Vimeo. Pri iných videách nahrajte súbor SRT.');
    if (st) st('Hľadám titulky na Vimeo…');
    let t = ''; try { t = await trFromVimeo(id); } catch (_) {}
    if (!t) t = await trWhisper(id, st);
    if (!t) throw new Error('Prepis je prázdny.');
    await trDesc(v, id);
    return t;
  }
  // po pridaní videa z Vimeo sa prepis načíta sám: Vimeo video najprv spracúva, preto sa skúša opakovane (hneď, 1, 3, 7, 15, 30, 60 min)
  // – najprv titulky z Vimeo, od 3. pokusu aj prepis zvuku cez Groq; pri otvorení Postáv sa to skúsi znova (najviac raz za 3 min)
  const trState = new Map();
  function autoTranscript(v, done, quiet) {
    const id = window.RDTr.vimeoId(v.url);
    if (!id || v.tr) return;
    const st = trState.get(v.id);
    if (st && (st.run || (quiet && Date.now() - st.at < 180000))) return;
    trState.set(v.id, { run: true, at: Date.now() });
    const delays = [0, 60, 120, 240, 480, 900, 1800, 3600];
    const step = async (i) => {
      if (v.tr) { trState.delete(v.id); return; }
      let t = ''; try { t = await trFromVimeo(id); } catch (_) {}
      if (!t && (i === 3 || i === 6)) { try { t = await trWhisper(id); } catch (_) {} }
      if (t) { v.tr = t; await trDesc(v, id); trState.delete(v.id); done(); toast('Prepis videa je načítaný.'); return; }
      if (i + 1 < delays.length) setTimeout(() => step(i + 1), delays[i + 1] * 1000);
      else trState.set(v.id, { run: false, at: Date.now() });
    };
    trState.set(v.id, { run: true, at: Date.now() });
    step(0);
  }
  function trBtn(q, v, redraw) {
    return h('div', { class: 'mbtns', style: 'margin:0 0 8px 30px' }, h('button', { title: v.tr ? 'Prepis videa (z titulkov SRT)' : 'Načíta titulky z Vimeo, alebo ich prepíše Groq; môžete nahrať aj vlastný SRT', onclick: () => openTranscript(q, v, redraw) }, ico('list', 'Prepis videa' + (v.tr ? '' : ' – načítať'))));
  }
  // prepis ako odseky s časovou značkou (kliknutie na značku otvorí video v tom čase) + hľadanie kľúčových slov so zvýraznením a prechodom medzi zhodami
  function trViewer(v) {
    const fold = (t) => { let o = ''; for (let k = 0; k < t.length; k++) o += ((t[k].normalize('NFD')[0] || t[k]).toLowerCase()[0]) || t[k]; return o; };
    const ps = window.RDTr.parts(v.tr), vid = window.RDTr.vimeoId(v.url);
    const q = h('input', { type: 'search', placeholder: 'Hľadať v prepise…', style: 'flex:1;min-width:140px', 'aria-label': 'Hľadať v prepise' });
    const cnt = h('span', { class: 'note-s', style: 'min-width:92px;text-align:right' }, '');
    const only = h('input', { type: 'checkbox' });
    const list = h('div', { class: 'tr-list' });
    let marks = [], cur = -1;
    const go = (d) => { if (!marks.length) return; if (marks[cur]) marks[cur].classList.remove('cur'); cur = (cur + d + marks.length) % marks.length; marks[cur].classList.add('cur'); marks[cur].scrollIntoView({ block: 'center' }); cnt.textContent = `${cur + 1} / ${marks.length}`; };
    const draw = () => {
      const w = fold(q.value.trim()); list.innerHTML = ''; marks = []; cur = -1;
      for (const p of ps) {
        const ft = w ? fold(p.text) : '', hit = w && ft.includes(w);
        if (w && only.checked && !hit) continue;
        const txt = h('span', { class: 'tr-t' });
        if (hit) { let at = 0, ix; while ((ix = ft.indexOf(w, at)) >= 0) { if (ix > at) txt.append(p.text.slice(at, ix)); const m = h('mark', {}, p.text.slice(ix, ix + w.length)); marks.push(m); txt.append(m); at = ix + w.length; } txt.append(p.text.slice(at)); }
        else txt.append(p.text);
        list.append(h('div', { class: 'tr-p' + (hit ? ' hit' : '') },
          p.tc ? h('a', { class: 'tr-tc', 'data-tc': p.tc, title: vid ? 'Otvoriť video v tomto čase' : '', href: '#', onclick: (e) => { e.preventDefault(); if (vid) Host.openUrl({ url: `https://vimeo.com/${vid}#t=${window.RDTr.tcSec(p.tc)}s` }); } }) : h('span', { class: 'tr-tc' }, ''), txt));
      }
      cnt.textContent = !w ? '' : marks.length ? `1 / ${marks.length}` : 'nič sa nenašlo';
      if (marks.length) go(1);
    };
    q.addEventListener('input', draw); only.addEventListener('change', draw);
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(e.shiftKey ? -1 : 1); } });
    draw();
    const noTc = !ps.some((p) => p.tc);
    return [h('div', { style: 'display:flex;gap:8px;align-items:center;margin:0 0 8px;flex-wrap:wrap' }, q, h('button', { class: 'ib', title: 'Predošlá zhoda', onclick: () => go(-1) }, ico('up')), h('button', { class: 'ib', title: 'Ďalšia zhoda (Enter)', onclick: () => go(1) }, ico('down')), cnt, h('label', { class: 'chk' }, only, ' iba odseky so zhodou')),
      ...(noTc ? [h('p', { class: 'note-s' }, 'Tento prepis je uložený bez časových značiek. Kliknite na „Prepísať znova“ a načíta sa s nimi.')] : []), list];
  }
  async function openTranscript(q, v, redraw) {
    const body = h('div', {}), title = `Prepis videa – ${q.name || 'postava'}${v.title ? ' – ' + v.title : ''}`;
    let withTc = false;
    const trOut = () => (withTc ? v.tr : window.RDTr.stripTc(v.tr));      // značky sú samostatný stĺpec – kopíruje sa čistý text, kým si ich nezapnete
    dialog(title, body, true);
    const show = () => {
      body.innerHTML = '';
      const words = v.tr ? window.RDTr.stripTc(v.tr).split(/\s+/).length : 0;
      const sf = h('input', { type: 'file', accept: '.srt,.vtt,.txt', hidden: true, onchange: () => { const f = sf.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const t = window.RDTr.srtToText(String(r.result)); if (!t) { toast('Súbor je prázdny.'); return; } v.tr = t; redraw(); show(); toast('Prepis je uložený pri videu.'); }; r.readAsText(f); sf.value = ''; } });
      body.append(sf);
      if (!v.tr) { body.append(h('p', { class: 'note-s' }, 'Video zatiaľ nemá prepis.'), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: load }, ico('refresh', 'Načítať prepis')), h('button', { onclick: () => sf.click() }, ico('import', 'Nahrať SRT')))); icons(body); return; }
      body.append(h('p', { class: 'note-s' }, `${words} slov. Prepis je uložený pri videu postavy a číta ho aj AI pri tvorbe scenára.`), ...(v.dsc ? [h('div', { style: 'white-space:pre-wrap;margin:0 0 10px;padding:10px 12px;background:var(--bg2,#f3f4f6);border-radius:8px;user-select:text' }, h('b', {}, 'Popis videa: '), v.dsc)] : []),
        ...trViewer(v),
        h('div', { class: 'btns' },
          h('label', { class: 'chk', title: 'Časové značky sa do kopírovaného textu a súboru TXT dostanú iba keď je toto zapnuté' }, h('input', { type: 'checkbox', onchange: (e) => { withTc = e.target.checked; } }), ' s časovými značkami'),
          h('button', { onclick: async () => { await Host.copy({ text: trOut() }); toast('Prepis je skopírovaný' + (withTc ? ' (s časovými značkami).' : '.')); } }, ico('copy', 'Kopírovať')),
          h('button', { onclick: async () => { try { await Host.exportFile({ name: `Prepis_${(q.name || 'postava').replace(/[^\p{L}\p{N}]+/gu, '_')}_${(v.title || 'video').replace(/[^\p{L}\p{N}]+/gu, '_')}.txt`, text: trOut() }); } catch (e) { toast('Uloženie zlyhalo: ' + e.message); } } }, ico('export', 'Uložiť ako TXT')),
          h('button', { onclick: () => sf.click() }, ico('import', 'Nahrať SRT')),
          h('button', { onclick: load }, ico('refresh', 'Prepísať znova')),
          h('button', { onclick: closeDialog }, 'Zavrieť')));
      icons(body);
    };
    const load = async () => {
      body.innerHTML = ''; const pr = progress('Načítavam prepis…'); pr.set(null, null); body.append(pr.el);
      try { v.tr = await getTranscript(v, (t) => pr.set(t, null)); redraw(); show(); }
      catch (e) { body.innerHTML = ''; const sf = h('input', { type: 'file', accept: '.srt,.vtt,.txt', hidden: true, onchange: () => { const f = sf.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { v.tr = window.RDTr.srtToText(String(r.result)); redraw(); show(); }; r.readAsText(f); } });
        body.append(sf, h('p', { class: 'err' }, e.message), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => sf.click() }, ico('import', 'Nahrať SRT')), h('button', { onclick: load }, 'Skúsiť znova'), h('button', { onclick: closeDialog }, 'Zavrieť'))); icons(body); }
    };
    if (!v.tr && window.RDTr.vimeoId(v.url)) load(); else show();
  }

  // ---------- AI (modul Scenár): zadanie pre knižnicu, zdroje (koncept, archív, prezentácia, prepisy videí) → scenár priamo v aplikácii ----------
  let AIS = null, aiLib = null, aiTimer = 0;
  const aiFile = () => '01 LIBRARY/' + (aiLib || 'Bez relácie') + '/ai.json';
  const AI_DEFAULT_TASK = 'Vytvor scenár epizódy podľa mustry, konceptu, prezentácie postáv, prepisov videí postáv a všetkých scenárov z archívu. Drž sa štýlu, štruktúry a rytmu vzorových scenárov. Z prepisov videí použi to, čo postavy skutočne hovoria (situácie, vzťahy, konflikty), nič nevymýšľaj.';
  async function aiLoad() {
    aiLib = muLibNow(); let o = null;
    try { const t = await Host.sharedRead({ name: aiFile() }); if (t) o = JSON.parse(t); } catch (_) {}
    AIS = Object.assign({ task: AI_DEFAULT_TASK, mustra: true, concept: true, people: true, pres: true, arch: true, trans: true, nref: 3 }, o || {});
  }
  function aiSave() {
    clearTimeout(aiTimer); const name = aiFile(), A = AIS;
    aiTimer = setTimeout(() => { try { Host.sharedWrite({ name, text: JSON.stringify(Object.assign({ format: 'rundown-companion-ai', version: 1 }, A, { m: Date.now() })) }); } catch (_) {} }, 500);
  }
  // Skilly z Claude (SKILL.md alebo ZIP/.skill) – ukladajú sa v ai.json knižnice a pripájajú k zadaniu pre AI
  function skillParse(name, raw) {
    let t = String(raw || '').replace(/^\uFEFF/, ''), nm = name.replace(/\.[^.]+$/, ''), desc = '';
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(t);
    if (m) { const n = /^name:\s*(.+)$/m.exec(m[1]), d = /^description:\s*(.+)$/m.exec(m[1]); if (n) nm = n[1].trim().replace(/^["']|["']$/g, ''); if (d) desc = d[1].trim(); t = t.slice(m[0].length); }
    return { id: 'sk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: nm, desc, text: t.trim().slice(0, 80000), on: true };
  }
  async function skillsFromFile(f) {
    if (/\.(zip|skill)$/i.test(f.name)) {
      const z = await window.RDImport.unzip(await f.arrayBuffer()), td = new TextDecoder();
      const main = z.names.find((n) => /(^|\/)SKILL\.md$/i.test(n)); if (!main) throw new Error('V balíku chýba SKILL.md.');
      const dir = main.replace(/SKILL\.md$/i, '');
      let txt = td.decode(await z.get(main));
      for (const n of z.names) if (n !== main && n.startsWith(dir) && /\.(md|txt)$/i.test(n) && !/\/$/.test(n)) { const b = await z.get(n); if (b && txt.length < 120000) txt += `\n\n### ${n.slice(dir.length)}\n` + td.decode(b); }
      return skillParse(dir ? dir.replace(/\/$/, '').split('/').pop() : f.name, txt);
    }
    return skillParse(f.name, await f.text());
  }
  function aiSkillsText() {
    const on = (AIS.skills || []).filter((x) => x.on && x.text); if (!on.length) return '';
    return '\n\nSKILLY (pravidlá a postupy, ktoré musíš dodržať):\n' + on.map((x) => `### ${x.name}${x.desc ? ' – ' + x.desc : ''}\n${x.text}`).join('\n\n');
  }
  async function aiPresText() {
    const sec = doc.concept && doc.concept.sections.find((x) => x.kind === 'pres' && x.link);
    let pres = null, people = [];
    try {
      if (sec && sec.link.own) { pres = doc.pres; people = doc.people; }
      else if (sec) { const j = JSON.parse(await Host.castingRead({ path: sec.link.path })); pres = j.pres; people = Array.isArray(j.people) ? j.people : []; }
      else if (doc.pres && doc.pres.slides && doc.pres.slides.length) { pres = doc.pres; people = doc.people; }
    } catch (_) {}
    if (!pres || !(pres.slides || []).length) return '';
    const sl = pres.slides.map((x) => [x.title, RD.htmlToText(x.text || '')].filter((t) => t && t.trim()).join(': ')).filter(Boolean).join('\n');
    return sl ? `\n\nPREZENTÁCIA${sec && sec.link ? ' – ' + (sec.link.title || '') : ''}:\n${sl.slice(0, 20000)}` : '';
  }
  async function aiMustraText() {
    try { if (!MU || muLib !== muLibNow()) await muLoad(); } catch (_) {}
    const M = MU; if (!M) return '';
    const t = (M.sections || []).map((x) => { const its = (x.items || []).filter((i) => i.text && i.text.trim()).map((i) => '  '.repeat(i.lvl || 0) + '- ' + RD.htmlToText(i.text).trim()); return its.length ? `## ${x.title || 'Pole'}\n${its.join('\n')}` : ''; }).filter(Boolean).join('\n\n');
    return t ? `\n\nMUSTRA – základný vzor výroby tejto knižnice (všeobecný scenár; drž sa jeho štruktúry a pravidiel):\n${t.slice(0, 30000)}` : '';
  }
  // celý archív knižnice: všetky staršie scenáre (najnovšie prvé) v plnom texte, kým sa zmestia do limitu
  async function aiArchiveFull(max, st, full) {
    let list = []; try { list = await archiveList(); } catch (_) { return ''; }
    const own = libKey(doc.show), sel = new Set((AIS.archLibs || []).map(libKey)), scope = AIS.archFrom || 'this';
    list = list.filter((it) => it.id !== doc.id && (scope === 'all' || (scope === 'pick' ? sel.has(libKey(it.show)) : (!it.show || libKey(it.show) === own)))).sort((a, b) => (b.mtime || 0) - (a.mtime || 0));
    const out = []; let n = 0, skipped = 0;
    const lim = AIS.archN === 'last' ? Math.max(1, Number(AIS.archCount) || 3) : 1e9;
    for (const [i, it] of list.entries()) {
      if (out.length >= lim) break;
      if (n >= max) { skipped = list.length - i; break; }
      if (st) st(`Čítam archív ${i + 1}/${list.length}…`);
      try {
        const p = await archiveLoad(it); if (p.kind && p.kind !== 'scen') continue;
        const t = (full ? RD.toText(p, { logs: true }) : window.RDAI.outline(p)).slice(0, Math.min(full ? 80000 : 4000, max - n)); n += t.length;
        out.push(`### ${scope !== 'this' && it.show ? it.show + ' › ' : ''}${p.title || it.title || it.name}\n${t}`);
      } catch (_) {}
    }
    return out.length ? `\n\nARCHÍV – ${full ? 'celé texty' : 'prehľad'} ${out.length} scenárov${skipped ? ` (${skipped} najstarších sa nezmestilo do limitu)` : ''}. Prečítaj ich: štýl, štruktúra, rytmus, delenie štábu, technika a skúsenosti z výroby; NEKOPÍRUJ mená ani fakty:\n${out.join('\n\n')}` : '';
  }
  const vidsOf = () => doc.people.flatMap((q) => (q.videos || []).map((v) => ({ q, v })));
  function aiTransText(max, per) {
    const out = []; let n = 0;
    for (const { q, v } of vidsOf()) {
      if (!v.tr) continue;
      const t = window.RDTr.stripTc(v.tr).slice(0, per); if (n + t.length > max) break; n += t.length;
      out.push(`### ${q.name}${v.title ? ' – ' + v.title : ''}\n${t}${v.tr.length > per ? ' […]' : ''}`);
    }
    return out.length ? `\n\nPREPISY VIDEÍ POSTÁV (čo postavy hovoria):\n${out.join('\n\n')}` : '';
  }
  function viewAi() {
    const page = h('div', { class: 'page head' });
    if (!AIS || aiLib !== muLibNow()) { page.append(h('p', { class: 'note-s' }, 'Načítavam…')); aiLoad().then(() => { if (view === 'ai') renderMain(); }); return page; }
    const A = prefs.ai || {}, prov = A.provider || 'gemini', claude = prov === 'claude';
    const hasKey = !!(A.key || (prov === 'groq' && prefs.groqKey));
    const task = h('textarea', { style: 'min-height:170px;font:inherit;width:100%', oninput: () => { AIS.task = task.value; aiSave(); } }); task.value = AIS.task;
    const chk = (k, label, tip) => h('label', { class: 'chk', title: tip || '', style: 'display:flex;gap:8px;align-items:center;margin:4px 0' }, h('input', { type: 'checkbox', checked: !!AIS[k], onchange: (e) => { AIS[k] = e.target.checked; aiSave(); } }), label);
    const opt = (v, n, cur) => h('option', { value: v, selected: v === cur }, n);
    const archN = h('select', { onchange: () => { AIS.archN = archN.value; cnt.hidden = archN.value !== 'last'; aiSave(); } }, [opt('all', 'Všetky scenáre', AIS.archN || 'all'), opt('last', 'Posledných…', AIS.archN || 'all')]);
    const cnt = h('input', { type: 'number', min: '1', max: '200', value: String(AIS.archCount || 3), style: 'width:70px', hidden: (AIS.archN || 'all') !== 'last', oninput: () => { AIS.archCount = Number(cnt.value) || 3; aiSave(); } });
    const libsBox = h('div', { style: 'margin:4px 0 4px 26px' });
    const drawLibs = (names) => { libsBox.innerHTML = ''; libsBox.hidden = (AIS.archFrom || 'this') !== 'pick'; for (const n of names) libsBox.append(h('label', { style: 'display:flex;gap:8px;align-items:center;margin:2px 0' }, h('input', { type: 'checkbox', checked: (AIS.archLibs || []).includes(n), onchange: (e) => { const set = new Set(AIS.archLibs || []); e.target.checked ? set.add(n) : set.delete(n); AIS.archLibs = [...set]; aiSave(); } }), n)); };
    let libNames = []; (Host.libTree ? Host.libTree() : Promise.resolve([])).then((t) => { libNames = t.filter((x) => !x.archive).map((x) => x.name); drawLibs(libNames); }).catch(() => {});
    const archFrom = h('select', { onchange: () => { AIS.archFrom = archFrom.value; drawLibs(libNames); aiSave(); } }, [opt('this', 'Iba z tejto knižnice', AIS.archFrom || 'this'), opt('all', 'Zo všetkých knižníc', AIS.archFrom || 'this'), opt('pick', 'Z vybraných knižníc…', AIS.archFrom || 'this')]);
    const nref = h('select', { onchange: () => { AIS.archMode = nref.value; aiSave(); } }, [['full', 'Všetky scenáre – celý text'], ['outline', 'Všetky scenáre – len prehľad (rýchlejšie a lacnejšie)']].map(([v, n]) => h('option', { value: v, selected: v === (AIS.archMode || 'full') }, n)));
    const cmodel = claude ? h('select', {}, CLAUDE_MODELS.map(([v, n]) => h('option', { value: v, selected: v === (A.model || AI_PROV.claude.model) }, n))) : null;
    const vids = vidsOf(), have = vids.filter((x) => x.v.tr).length;
    const status = h('p', { class: 'note-s' }, vids.length ? `Videá postáv: ${vids.length}, s prepisom: ${have}. Chýbajúce prepisy sa pri generovaní načítajú samy (Vimeo titulky, inak Groq).` : 'Postavy nemajú videá – prepisy sa nepoužijú.');
    const skillsCard = () => {
      const box = h('div', {});
      const draw = () => {
        box.innerHTML = ''; const L = AIS.skills || [];
        if (!L.length) box.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadny skill.'));
        for (const sk of L) box.append(h('div', { class: 'btns', style: 'align-items:center;gap:8px' },
          h('label', { class: 'chk', style: 'flex:1' }, h('input', { type: 'checkbox', checked: sk.on, onchange: (e) => { sk.on = e.target.checked; aiSave(); } }), ' ', h('b', {}, sk.name), sk.desc ? h('span', { class: 'note-s' }, ' – ' + sk.desc.slice(0, 90)) : null, h('span', { class: 'note-s' }, ` (${Math.round(sk.text.length / 1000)} tis. znakov)`)),
          h('button', { class: 'ib', title: 'Odstrániť skill', onclick: () => { AIS.skills = L.filter((x) => x !== sk); aiSave(); draw(); } }, ico('trash'))));
      };
      const add = (sk) => { AIS.skills = [...(AIS.skills || []), sk]; aiSave(); draw(); };
      const pasteBox = h('div', { hidden: true }, h('input', { placeholder: 'Názov skillu', style: 'width:100%;margin:6px 0' }), h('textarea', { rows: 6, placeholder: 'Vložte text skillu (obsah SKILL.md)', style: 'width:100%' }),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { const [n, t] = pasteBox.querySelectorAll('input,textarea'); if (!t.value.trim()) return; const sk = skillParse(n.value.trim() || 'Skill', t.value); if (n.value.trim()) sk.name = n.value.trim(); add(sk); n.value = t.value = ''; pasteBox.hidden = true; } }, 'Pridať')));
      const pick = () => { const inp = h('input', { type: 'file', accept: '.md,.txt,.zip,.skill', multiple: true, hidden: true }); document.body.append(inp);
        inp.onchange = async () => { const fs = [...(inp.files || [])]; inp.remove(); for (const f of fs) { try { add(await skillsFromFile(f)); toast('Skill pridaný.'); } catch (e) { toast('Skill sa nepodarilo načítať: ' + e.message); } } }; inp.click(); };
      draw();
      return h('div', { class: 'card' }, h('h3', {}, 'Skilly'),
        h('p', { class: 'note-s' }, 'Skilly z Claude (SKILL.md alebo balík .zip / .skill stiahnutý z Claude › Nastavenia › Skilly) sa pripoja k zadaniu pri generovaní aj pri úprave scenára. Ukladajú sa k tejto knižnici; aplikácia sa na váš účet Claude sama nepripája.'),
        box, h('div', { class: 'btns' }, h('button', { onclick: pick }, ico('import', 'Pridať skill zo súboru…')), h('button', { onclick: () => { pasteBox.hidden = !pasteBox.hidden; } }, ico('paste', 'Vložiť text skillu'))), pasteBox);
    };
    const run = h('div', {}), est = h('div', {}), editEst = h('p', { class: 'note-s' });
    // úprava iba tohto scenára: AI číta iba otvorený scenár (nie archív ani podklady), pravidlá formátu a voliteľne Mustru
    const EK = 'rd.aiEdit.' + doc.id;
    const editQ = h('textarea', { rows: 4, placeholder: 'Čo má AI v tomto scenári zmeniť? Napr. „Skráť deň 2 a pridaj konfrontáciu v kuchyni“, „Prepíš texty scén v štýle Mustry“, „Oprav kontinuitu postáv“…', style: 'width:100%' }, localStorage.getItem(EK) || '');
    editQ.addEventListener('input', () => { try { localStorage.setItem(EK, editQ.value); } catch (_) {} });
    const editMu = h('input', { type: 'checkbox', checked: true });
    const editEstimate = () => { const n = RD.toText(doc, { logs: true }).length + editQ.value.length + 3000, mid = cmodel ? cmodel.value : (A.model || AI_PROV.claude.model), c0 = claude ? aiCost(mid, Math.round(n / 2.6), Math.round(Math.min(n, 40000) / 2.6)) : null; editEst.textContent = c0 != null ? `Odhad ceny jednej úpravy: ≈ ${money(c0)} (číta sa iba tento scenár).` : 'Číta sa iba tento scenár.'; if (c0 != null) { aiEst = { id: doc.id, usd: c0 }; statusDraw(); } };
    page.append(h('div', { class: 'card cbar' }, h('div', { class: 'cbar-t' }, h('h3', {}, `AI – scenár pre knižnicu „${aiLib}“`), h('p', { class: 'note-s' }, 'Zadanie platí pre celú knižnicu. AI prečíta zvolené zdroje a vygeneruje scenár priamo do tohto dokumentu (Cmd+Z ho vráti).'))),
      h('div', { class: 'card' }, h('h3', {}, 'Zadanie pre AI'), task,
        h('div', { class: 'btns' }, h('button', { onclick: () => { task.value = AI_DEFAULT_TASK; AIS.task = AI_DEFAULT_TASK; aiSave(); } }, 'Vrátiť predvolené'))),
      skillsCard(),
      h('div', { class: 'card' }, h('h3', {}, 'Čo má AI prečítať'),
        chk('mustra', 'Mustra – základný vzor výroby knižnice'), chk('concept', 'Koncept'), chk('people', 'Postavy (casting)'), chk('pres', 'Prezentácia (prepojená v Koncepte)'), chk('trans', 'Prepisy videí postáv'),
        chk('arch', 'Archív scenárov'), h('div', { style: 'margin-left:26px;display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, archFrom, archN, cnt, nref), libsBox, status),
      h('div', { class: 'card' }, h('h3', {}, 'Úprava tohto scenára'),
        h('p', { class: 'note-s' }, 'AI prečíta iba tento scenár (bez archívu, konceptu a prepisov), upraví ho podľa vášho zadania a pravidiel formátu a vloží späť (Cmd+Z vráti). Použije model z karty Vygenerovať.'),
        editQ, h('label', { class: 'chk' }, editMu, ' Pridať Mustru knižnice ako vzor štýlu'), editEst,
        hasKey ? h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => editThis() }, ico('edit', 'Upraviť tento scenár'))) : null),
      h('div', { class: 'card' }, h('h3', {}, 'Vygenerovať'),
        h('p', { class: 'note-s' }, `${AI_PROV[prov].name}${claude ? '' : ' (' + (A.model || AI_PROV[prov].model) + ')'} – kľúč a poskytovateľ sú v Nastaveniach › AI.`),
        cmodel ? h('div', { class: 'grid2' }, h('label', {}, 'Model'), cmodel) : null, est,
        hasKey ? h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => generate() }, ico('star', 'Vygenerovať scenár')), h('button', { onclick: () => estimate() }, ico('list', 'Odhadnúť cenu'))) : h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => openSettings('ai') }, 'Nastaviť AI a kľúč')), run));
    const buildUser = async (st) => {
      const big = prov !== 'groq';
      const more = (AIS.arch ? await aiArchiveFull(big ? 350000 : 12000, st, (AIS.archMode || 'full') === 'full') : '') + (AIS.mustra ? await aiMustraText() : '') + (AIS.pres ? await aiPresText() : '') + (AIS.trans ? aiTransText(big ? 90000 : 9000, big ? 15000 : 2500) : '') + aiSkillsText();
      return aiPrompt({ own: AIS.task, refs: 0, each: 0, noConcept: !AIS.concept, noPeople: !AIS.people, more });
    };
    const estimate = async () => {
      est.innerHTML = ''; est.append(h('p', { class: 'note-s' }, 'Počítam…'));
      try {
        const u = await buildUser(); const inp = Math.round(u.length / 2.6), out = 12000;
        { const mid = cmodel ? cmodel.value : (A.model || AI_PROV.claude.model), c0 = aiCost(mid, inp, out); if (c0 != null) { aiEst = { id: doc.id, usd: c0 }; statusDraw(); } }
        est.innerHTML = '';
        est.append(h('p', { class: 'note-s' }, `Odhadovaná cena jedného vygenerovania scenára (podklady ${(u.length / 1000).toFixed(0)} tis. znakov):`),
          h('ul', { class: 'note-s' }, ...CLAUDE_MODELS.map(([id, n]) => h('li', {}, `${n.split(' – ')[0]}: ≈ ${money(aiCost(id, inp, out))}`))),
          h('p', { class: 'note-s' }, 'Orientačný odhad podľa cenníka Anthropic; prepisy videí, ktoré sa ešte len načítajú, sú v ňom až po načítaní. Presná cena sa ukáže po vygenerovaní.'));
      } catch (e) { est.innerHTML = ''; est.append(h('p', { class: 'err' }, e.message)); }
    };
    if (hasKey && claude) { setTimeout(() => estimate(), 60); cmodel.addEventListener('change', () => estimate()); }
    const editThis = async () => {
      const q = editQ.value.trim(); if (!q) { toast('Napíšte, čo má AI upraviť.'); return; }
      if (!doc.days.some((d) => d.blocks.length)) { toast('Scenár je prázdny – použite Vygenerovať.'); return; }
      run.innerHTML = ''; const pr = progress('AI upravuje scenár…'); pr.set(null, null); run.append(pr.el);
      try {
        const mu = editMu.checked ? await aiMustraText() : '';
        const user = `${window.RDAI.CLAUDE_RULES}\n\nÚLOHA: Uprav IBA tento scenár podľa zadania. Zachovaj všetko, čo zadanie nemení (dni, bloky, časy, postavy, názvy). Vráť CELÝ upravený scenár vo formáte RUNDOWN COMPANION.\n\nZADANIE NA ÚPRAVU:\n${q}${mu}${aiSkillsText()}\n\nAKTUÁLNY SCENÁR:\n${RD.toText(doc, { logs: true })}`;
        const text = await aiCall('Si scenárista reality TV. Odpovedáš IBA textom vo formáte RUNDOWN COMPANION, bez úvodu a bez vysvetlenia.', user, Object.assign({ scen: true }, cmodel ? { model: cmodel.value } : {}));
        const last = text.replace(/^```[a-z]*\n?|```\s*$/g, '').trim();
        let r = null; try { r = RD.fromText(last, JSON.parse(JSON.stringify(doc))); } catch (_) {}
        if (!r || !r.days) { run.innerHTML = ''; run.append(h('p', { class: 'err' }, 'Odpoveď AI nie je vo formáte scenára.'), h('pre', { class: 'ai-raw' }, last.slice(0, 3000))); return; }
        snapshot(); doc = r.project; commit(doc); go('all');
        const u = aiLastUsage, cost = u ? aiCost(u.model, u.inp, u.out) : null;
        toast(`Scenár je upravený.${cost != null ? ' Cena ≈ ' + money(cost) + '.' : ''}`, { label: 'Vrátiť', fn: undo });
      } catch (e) { run.innerHTML = ''; run.append(h('p', { class: 'err' }, e.message), h('div', { class: 'btns' }, h('button', { onclick: editThis }, 'Skúsiť znova'))); }
    };
    editEstimate(); editQ.addEventListener('input', editEstimate); if (cmodel) cmodel.addEventListener('change', editEstimate);
    const generate = async () => {
      if (doc.days.some((d) => d.blocks.length) && !confirm('Scenár už má obsah – nahradí sa vygenerovaným (Cmd+Z ho vráti). Pokračovať?')) return;
      run.innerHTML = ''; const pr = progress('Pripravujem podklady…'); pr.set(null, null); run.append(pr.el);
      try {
        if (AIS.trans) {
          const todo = vidsOf().filter((x) => !x.v.tr && window.RDTr.vimeoId(x.v.url)); let got = 0;
          for (const [i, { q, v }] of todo.entries()) { pr.set(`Prepis videa ${i + 1}/${todo.length} – ${q.name}…`, null); try { v.tr = await getTranscript(v, (t) => pr.set(`Prepis ${i + 1}/${todo.length} – ${q.name}: ${t}`, null)); got++; } catch (e) { toast(`Prepis (${q.name}): ${e.message}`); } }
          if (got) commit(doc, { side: false });
        }
        pr.set(`AI píše scenár… (môže to trvať aj niekoľko minút)`, null);
        const user = await buildUser((t) => pr.set(t, null));
        const text = await aiCall('Si scenárista reality TV. Odpovedáš IBA textom vo formáte RUNDOWN COMPANION, bez úvodu a bez vysvetlenia.', user, Object.assign({ scen: true }, cmodel ? { model: cmodel.value } : {}));
        const last = text.replace(/^```[a-z]*\n?|```\s*$/g, '').trim();
        let r = null; try { r = RD.fromText(last, JSON.parse(JSON.stringify(doc))); } catch (_) {}
        if (!r || !r.days) { run.innerHTML = ''; run.append(h('p', { class: 'err' }, 'Odpoveď AI nie je vo formáte scenára.'), h('pre', { class: 'ai-raw' }, last.slice(0, 3000)), h('div', { class: 'btns' }, h('button', { onclick: async () => { await Host.copy({ text: last }); toast('Text je v schránke.'); } }, 'Kopírovať text'), h('button', { onclick: generate }, 'Skúsiť znova'))); return; }
        snapshot(); doc = r.project; commit(doc); go('all');
        const u = aiLastUsage, cost = u ? aiCost(u.model, u.inp, u.out) : null;
        toast(`Scenár z AI je vložený: ${r.days} ${r.days === 1 ? 'deň' : r.days < 5 ? 'dni' : 'dní'}, ${r.blocks} blokov.${cost != null ? ' Cena ≈ ' + money(cost) + '.' : ''}`, { label: 'Vrátiť', fn: undo });
      } catch (e) { run.innerHTML = ''; run.append(h('p', { class: 'err' }, e.message), h('div', { class: 'btns' }, h('button', { onclick: generate }, 'Skúsiť znova'))); }
    };
    return page;
  }
  // PDF-like preview of a project: a real PDF on the Mac, the print HTML elsewhere
  async function previewInto(wrap, html, footer) {
    wrap.innerHTML = ''; wrap.append(h('p', { class: 'hint' }, 'Pripravujem náhľad…'));
    if (Host.renderPdf && Host.kind === 'mac') {
      try {
        const b64 = await Host.renderPdf({ html, watermark: doc.watermark || '', footer: footer || '' });
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        wrap.innerHTML = ''; wrap.append(h('iframe', { class: 'pv-frame sm', src: URL.createObjectURL(new Blob([u], { type: 'application/pdf' })) })); return;
      } catch (_) {}
    }
    wrap.innerHTML = ''; const fr = h('iframe', { class: 'pv-frame sm' }); fr.srcdoc = html; wrap.append(fr);
  }
  async function openAiCreate() {
    const A = prefs.ai || {}, prov = A.provider || 'gemini';
    const body = h('div', {});
    dialog('Vytvoriť scenár cez AI', body, true);
    const hasKey = !!(A.key || (prov === 'groq' && prefs.groqKey));
    if (!hasKey) { body.append(h('p', {}, 'Najprv vyberte AI a zadajte jej API kľúč v Nastaveniach › AI (napr. Google Gemini).'), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); openSettings('ai'); } }, 'Otvoriť nastavenia AI'))); return; }
    const extra = h('textarea', { placeholder: 'Pokyny navyše (nepovinné) – napr. „Deň 2 viac o kampani, menej scén v kuchyni“', style: 'min-height:60px;font:inherit;width:100%' });
    const nref = h('select', {}, [0, 1, 2, 3, 5].map((n) => h('option', { value: String(n), selected: n === (prov === 'groq' ? 1 : 3) }, n ? `${n} posledné scenáre relácie` : 'bez vzorov')));
    body.append(h('p', { class: 'note-s' }, `${AI_PROV[prov].name} (${prov === 'claude' ? 'Haiku alebo Sonnet' : (A.model || AI_PROV[prov].model)}) dostane koncept, postavy, dni a prehľad starých scenárov ako vzor. Výsledok uvidíte ako náhľad – schválite ho, alebo dáte prerobiť.`),
      h('div', { class: 'grid2' }, h('label', {}, 'Vzory'), nref, h('label', {}, 'Pokyny'), extra),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => run('') }, ico('spark', 'Vytvoriť'))));
    let last = '';
    const cmodel = prov === 'claude' ? h('select', {}, CLAUDE_MODELS.map(([v, n]) => h('option', { value: v, selected: v === (A.model || AI_PROV.claude.model) }, n))) : null;
    if (cmodel) { const g = body.querySelector('.grid2'); g.append(h('label', {}, 'Model'), cmodel); }
    const run = async (feedback) => {
      body.innerHTML = ''; const pr = progress('AI píše scenár… (môže to trvať aj minútu)'); body.append(pr.el);
      let text;
      try {
        const user = await aiPrompt({ extra: extra.value.trim(), refs: Number(nref.value), each: prov === 'groq' ? 2500 : 6000 });
        text = await aiCall('Si scenárista reality TV. Odpovedáš IBA textom vo formáte RUNDOWN COMPANION.', feedback ? `${user}\n\nPREDOŠLÝ NÁVRH:\n${last}\n\nPRIPOMIENKY K NÁVRHU: ${feedback}\nVráť celý upravený scenár.` : user, Object.assign({ scen: true }, cmodel ? { model: cmodel.value } : {}));
      } catch (e) { body.innerHTML = ''; body.append(h('p', { class: 'err' }, e.message), h('div', { class: 'btns' }, h('button', { onclick: () => run(feedback) }, 'Skúsiť znova'))); return; }
      last = text.replace(/^```[a-z]*\n?|```\s*$/g, '').trim();
      let r; try { r = RD.fromText(last, JSON.parse(JSON.stringify(doc))); } catch (e) { r = null; }
      body.innerHTML = '';
      if (!r || !r.days) { body.append(h('p', { class: 'err' }, 'Odpoveď AI nie je vo formáte scenára.'), h('pre', { class: 'ai-raw' }, last.slice(0, 3000)), h('div', { class: 'btns' }, h('button', { onclick: () => run('Dodrž presne formát RUNDOWN COMPANION.') }, 'Prerobiť'))); return; }
      const wrap = h('div', {}), fb = h('textarea', { placeholder: 'Čo zmeniť? (pri prerobení)', style: 'min-height:50px;font:inherit;width:100%' });
      body.append(h('p', { class: 'note-s' }, `Návrh: ${r.days} ${r.days === 1 ? 'deň' : r.days < 5 ? 'dni' : 'dní'}, ${r.blocks} blokov.`), wrap, fb,
        h('div', { class: 'btns' },
          h('button', { class: 'pri', onclick: () => { snapshot(); doc = r.project; commit(doc); closeDialog(); go('all'); toast('Scenár z AI je vložený. ⌘Z vráti zmenu.', { label: 'Vrátiť', fn: undo }); } }, ico('check', 'Schváliť')),
          h('button', { onclick: () => run(fb.value.trim() || 'Vylepši návrh.') }, ico('refresh', 'Prerobiť')),
          h('button', { onclick: async () => { await Host.copy({ text: last }); toast('Text návrhu je v schránke.'); } }, ico('copy', 'Kopírovať text')),
          h('button', { onclick: closeDialog }, 'Zahodiť')));
      icons(body);
      previewInto(wrap, window.RDPrint.html(r.project, {}), RD.footerText(r.project, RD.fileBase(r.project)));
    };
    icons(body);
  }
  // ---------- Scenár lite: z textu scény súhrn + dôležité body (tučné a červené). Názov, čas, pravý stĺpec, odkazy, fotky, poznámky, hlavička aj postavy ostávajú. ----------
  const liteScenes = (p) => p.days.flatMap((d) => d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz' || ((b.type === 'band' || b.type === 'note') && (b.type === 'note' || RD.sceneLike(b)))).map((b) => ({ d, b })));
  // text scény → vety s označením (b = tučné, r = červené, a = odkaz)
  function liteParse(html) {
    const tpl = document.createElement('template'); tpl.innerHTML = String(html || '');
    const lines = [[]]; const nl = () => { if (lines[lines.length - 1].length) lines.push([]); };
    (function walk(n, f) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { const t = c.nodeValue.replace(/\s+/g, ' '); if (t) lines[lines.length - 1].push(Object.assign({ t }, f)); continue; }
        if (c.nodeType !== 1) continue;
        const k = c.tagName;
        if (k === 'BR') { nl(); continue; }
        const g = Object.assign({}, f); if (k === 'B' || k === 'STRONG') g.b = true; if ((k === 'SPAN' && c.classList.contains('r')) || k === 'FONT') g.r = true; if (k === 'A') g.a = c.getAttribute('href');
        const blk = /^(DIV|P|LI|UL|OL)$/.test(k); if (blk) nl(); walk(c, g); if (blk) nl();
      }
    })(tpl.content, {});
    const out = [];
    lines.forEach((runs, li) => {
      const txt = runs.map((x) => x.t).join(''); if (!txt.trim()) return;
      const cuts = [0, ...[...txt.matchAll(/[.!?…]["”“)]*\s+(?=["„“(]?[\p{Lu}\d])/gu)].filter((m) => !/(^|\s)(\d+|[\p{L}]{1,2}|napr|resp|atď|cca|min|hod|tzv|pozn)\.\s*$/iu.test(txt.slice(0, m.index + 1))).map((m) => m.index + m[0].length), txt.length];
      for (let c = 0; c + 1 < cuts.length; c++) {
        const part = []; let pos = 0;
        for (const x of runs) { const a = Math.max(cuts[c], pos), z = Math.min(cuts[c + 1], pos + x.t.length); if (z > a) part.push(Object.assign({}, x, { t: x.t.slice(a - pos, z - pos) })); pos += x.t.length; }
        const t = part.map((x) => x.t).join('').trim(); if (/[\p{L}\d]/u.test(t)) out.push({ line: li, runs: part, t, mark: part.some((x) => (x.b || x.r) && /[\p{L}\d].*[\p{L}\d]/u.test(x.t)), red: part.some((x) => x.r && /[\p{L}\d]/u.test(x.t)) });
      }
    });
    return out;
  }
  const liteHtml = (sn) => sn.runs.map((x) => { let t = RD.esc(x.t); if (x.b) t = `<b>${t}</b>`; if (x.r) t = `<span class="r">${t}</span>`; if (x.a) t = `<a href="${RD.esc(x.a)}">${t}</a>`; return t; }).join('').trim();
  const liteWords = (t) => (String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || []);
  // súhrn + body → HTML; čo bolo tučné alebo červené a v súhrne chýba, sa doplní celou vetou; odkazy ostanú všetky
  function liteBuild(sents, sum, pts, src) {
    const plain = (x) => x.replace(/<[^>]+>/g, ' '), have = new Set(liteWords(plain([...sum, ...pts].join(' ')).replace(/&[a-z]+;/g, ' ')));
    const all = sents.reduce((a, x) => a + x.t.length, 0), bold = sents.filter((x) => x.mark).reduce((a, x) => a + x.t.length, 0), must = sents.filter((x) => x.red || (x.mark && bold < all * 0.6));
    for (const x of must) {
      const w = liteWords(x.runs.filter((q) => q.b || q.r).map((q) => q.t).join(' ')); if (!w.length) continue;
      if (w.filter((q) => have.has(q) || [...have].some((z) => z.length > 4 && q.length > 4 && z.slice(0, 5) === q.slice(0, 5))).length < w.length * 0.6) { const l = liteHtml(x); pts.push(l); liteWords(x.t).forEach((q) => have.add(q)); }
    }
    let out = (sum.length ? `<div>${sum.join(' ')}</div>` : '') + (pts.length ? `<ul>${pts.map((x) => `<li>${x}</li>`).join('')}</ul>` : '');
    const tpl = document.createElement('template'); tpl.innerHTML = out; const got = new Set([...tpl.content.querySelectorAll('a')].map((a) => a.getAttribute('href')));
    const t0 = document.createElement('template'); t0.innerHTML = src; const miss = [...t0.content.querySelectorAll('a')].filter((a) => !got.has(a.getAttribute('href')));
    if (miss.length) out += miss.map((a) => `<div>${a.outerHTML}</div>`).join('');
    return RD.htmlToText(out).length < RD.htmlToText(src).length * 0.92 ? out : src;
  }
  const liteShort = (b) => RD.htmlToText(b.text || '').trim().length <= 240;      // krátky text sa neskracuje
  // bez AI: vyberú sa celé vety (nikdy sa nerežú) – úvod scény, vety s tučným/červeným textom a najvýznamnejšie zo zvyšku
  function liteQuick(b) {
    const S0 = liteParse(b.text); if (S0.length < 4) return b.text;
    const freq = {}; for (const x of S0) for (const w of new Set(liteWords(x.t))) if (w.length > 4) freq[w.slice(0, 6)] = (freq[w.slice(0, 6)] || 0) + 1;
    const free = S0.filter((x) => !x.mark), score = (x) => { const w = liteWords(x.t).filter((q) => q.length > 4); return (w.reduce((a, q) => a + freq[q.slice(0, 6)], 0) / Math.sqrt(w.length + 3)) * (x.t.length < 25 ? 0.5 : 1); };
    const want = Math.max(1, Math.min(3, Math.round(free.length * 0.3))), sum = new Set(free.length ? [free[0]] : []);
    for (const x of free.slice(1).sort((a, c) => score(c) - score(a))) { if (sum.size >= want) break; sum.add(x); }
    const end = (t) => (/[.!?…:"”“]$/.test(t.replace(/<[^>]+>/g, '').trim()) ? t : t + '.');
    return liteBuild(S0, S0.filter((x) => sum.has(x)).map((x) => end(liteHtml(x))), S0.filter((x) => x.mark).map(liteHtml), b.text);
  }
  async function liteAi(items, onProg) {
    const out = {}; let batch = [], size = 0; const batches = [];
    const tag = (sn) => sn.runs.map((x) => (x.r ? `<r>${x.t}</r>` : x.b ? `<b>${x.t}</b>` : x.t)).join('');
    for (const { d, b } of items) {
      const ls = new Map(); for (const x of liteParse(b.text)) ls.set(x.line, (ls.get(x.line) || '') + tag(x));
      const t = `{${b.id}} ${d.label} › ${b.title || ''}\n${[...ls.values()].join('\n').slice(0, 9000)}`;
      if (size + t.length > 9000 && batch.length) { batches.push(batch); batch = []; size = 0; }
      batch.push(t); size += t.length;
    }
    if (batch.length) batches.push(batch);
    let err = '';
    for (const [k, bt] of batches.entries()) {
      if (onProg) onProg(k, batches.length);
      try {
        const txt = await aiCall('Si skúsený scenárista a produkčný reality TV. Píšeš stručnú verziu scenára. Odpovedz IBA JSON objektom.',
          `Pre každú scénu napíš SÚHRN jej textu, z ktorého štáb pochopí celú scénu bez čítania originálu.
- "s": 1–3 plynulé celé vety: čo sa v scéne deje, kto v nej je, ako sa vyvíja a čím končí.
- "p": 1–6 dôležitých bodov (celé, zrozumiteľné vety alebo heslá). Dôležité je hlavne to, čo je v texte tučné <b>…</b> alebo červené <r>…</r> – také veci NESMÚ chýbať; značky <b> a <r> pri nich ponechaj. Potom otázky a repliky, bez ktorých scéna nefunguje.
- Zachovaj fakty, mená, čísla a jazyk textu. Nič nevymýšľaj, neopakuj názov scény, nepíš to isté v "s" aj v "p".
Odpovedz JSON: {"<id scény bez zátvoriek>": {"s": "súhrn", "p": ["bod", "bod"]}}\n\nSCÉNY:\n${bt.join('\n\n')}`);
        let j = null; try { j = JSON.parse(txt.replace(/^```(json)?\s*|```\s*$/g, '').trim()); } catch (_) { const m = /\{[\s\S]*\}/.exec(txt); if (m) try { j = JSON.parse(m[0]); } catch (_) {} }
        if (j) Object.assign(out, j);
      } catch (e) { err = e.message; }
    }
    if (err && !Object.keys(out).length) throw new Error(err);
    return out;
  }
  const liteTag = (t) => RD.esc(String(t || '').trim()).replace(/&lt;(\/?)b&gt;/g, '<$1b>').replace(/&lt;r&gt;/g, '<span class="r">').replace(/&lt;\/r&gt;/g, '</span>');
  function liteText(b, a) {
    if (!a || typeof a !== 'object' || !(a.s || (Array.isArray(a.p) && a.p.length))) return null;
    return RD.cleanHtml(liteBuild(liteParse(b.text), a.s ? [liteTag(a.s)] : [], (Array.isArray(a.p) ? a.p : []).filter((x) => typeof x === 'string' && x.trim()).map(liteTag), b.text));
  }
  async function openLite() {
    const items = liteScenes(doc).filter(({ b }) => !liteShort(b));
    const A = prefs.ai || {}, canAi = !!(A.key || prefs.groqKey);
    const body = h('div', {}); dialog('Scenár lite – súhrn scén', body, true);
    let how = canAi ? 'ai' : 'quick';
    const seg = h('div', { class: 'seg' });
    const drawSeg = () => { seg.innerHTML = ''; for (const [k, n] of [['ai', 'Zhrnúť cez AI'], ['quick', 'Rýchlo bez AI']]) seg.append(h('button', { type: 'button', class: how === k ? 'on' : '', disabled: k === 'ai' && !canAi ? true : null, onclick: () => { how = k; drawSeg(); } }, n)); };
    drawSeg();
    body.append(h('p', { class: 'note-s' }, 'Text každej scény sa nahradí súhrnom s dôležitými bodmi (tučné a červené veci ostanú). Názov, čas, pravý stĺpec, poznámky, odkazy, fotky, hlavička a postavy sa nemenia. PDF má na každej strane označenie LITE a tlmené farby; pôvodný scenár sa nemení.'),
      h('p', { class: 'note-s' }, `Scény na skrátenie: ${items.length}`), ...(canAi ? [] : [h('p', { class: 'note-s' }, 'Súhrn cez AI potrebuje kľúč v Nastaveniach › AI.')]),
      seg, h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => run() }, ico('list', 'Vytvoriť lite'))));
    icons(body);
    const run = async () => {
      body.innerHTML = ''; const pr = progress('Zhŕňam scény…'); body.append(pr.el);
      const lite = JSON.parse(JSON.stringify(doc)); lite.id = RD.newProject().id; lite.m = Date.now(); delete lite.concept;      // Koncept sú iba poznámky autora
      let ai = {};
      if (how === 'ai') { try { ai = await liteAi(items, (k, n) => pr.set(`Zhŕňam scény cez AI… ${k + 1}/${n}`, (k + 0.5) / n)); } catch (e) { toast('AI: ' + e.message + ' – použijem rýchle zhrnutie.'); } }
      const map = new Map(liteScenes(lite).map(({ b }) => [b.id, b]));
      let noAi = 0;
      for (const { b } of items) { const lb = map.get(b.id); if (!lb) continue; const t = how === 'ai' ? liteText(b, ai[b.id]) : null; if (how === 'ai' && t == null) noAi++; lb.text = t == null ? liteQuick(b) : t; }
      if (noAi && noAi < items.length) toast(`Scény zhrnuté bez AI: ${noAi}`);
      body.innerHTML = '';
      const wrap = h('div', {});
      const base = RD.fileBase(lite) + '_LITE';
      body.append(wrap, h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { try { await xPdf('scen', { html: window.RDPrint.html(lite, { lite: true }), name: base + '.pdf', watermark: lite.watermark || '', footer: RD.footerText(lite, base) }); closeDialog(); } catch (e) { toast('PDF zlyhalo: ' + e.message); } } }, ico('export', 'Exportovať PDF lite')),
        h('button', { onclick: closeDialog }, 'Zavrieť')));
      icons(body);
      previewInto(wrap, window.RDPrint.html(lite, { lite: true }), RD.footerText(lite, base));
    };
  }
  function renderMain() {
    const m = $('main'); m.innerHTML = '';
    if (view === 'head') m.append(viewHead());
    else if (view === 'people') m.append(viewPeople());
    else if (view === 'concept') m.append(viewConcept());
    else if (view === 'muster') m.append(viewMuster());
    else if (view === 'ai') m.append(viewAi());
    else if (view === 'pres') m.append(viewPres());
    else if (view === 'talent') m.append(viewTalent());
    else if (view === 'cdir') m.append(viewCdir());
    else if (view === 'venue') m.append(viewVenue());
    else if (view === 'menu') m.append(viewMenu());
    else if (view === 'dispo') m.append(viewDispo());
    else if (view === 'lists') m.append(viewLists());
    else if (view === 'projects') m.append(viewProjects());
    else if (view === 'presbrowser') m.append(viewPresBrowser());
    else if (view === 'logger') m.append(viewLogger());
    else if (view === 'plan') m.append(viewPlan());
    else if (view === 'planrep') m.append(viewPlanRep());
    else if (view === 'planlist') m.append(viewPlanList());
    else if (view === 'noscen') m.append(viewNoScen());
    else if (view === 'all') { if (!doc.days.length) { view = 'head'; m.append(viewHead()); } else for (const d of doc.days) m.append(viewDay(d)); }
    else { const d = curDay(); if (!d) { view = 'head'; m.append(viewHead()); } else m.append(viewDay(d)); }
    icons(m);
    drawTwins(); setTimeout(drawTwins, 250);
  }
  // zátvorka vľavo spája hlavné okno PREDTÁČANIA / DOTÁČANIA s jeho malým oknom (ak sú obe na obrazovke)
  function drawTwins() {
    const m = $('main'); if (!m) return;
    m.querySelectorAll('.twin-br').forEach((x) => x.remove());
    const mr = m.getBoundingClientRect(); let k = 0;
    for (const d of doc.days) for (const b of d.blocks) {
      if (b.type !== 'band' || !b.twin) continue;
      const a = m.querySelector(`.blk[data-id="${b.id}"]`), z = m.querySelector(`.blk[data-id="${b.twin}"]`); if (!a || !z) continue;
      const ra = a.getBoundingClientRect(), rz = z.getBoundingClientRect();
      const ya = ra.top - mr.top + m.scrollTop + Math.min(26, ra.height / 2), yz = rz.top - mr.top + m.scrollTop + rz.height / 2;
      const top = Math.min(ya, yz), hgt = Math.abs(yz - ya); if (hgt < 6) continue;
      const col = getComputedStyle(a).getPropertyValue('--band') || '#2F6BEB';
      m.append(h('div', { class: 'twin-br', style: `left:${ra.left - mr.left + m.scrollLeft - 20 - (k++ % 3) * 9}px;top:${top}px;height:${hgt}px;border-color:${col}` }));
    }
  }
  addEventListener('resize', () => { try { drawTwins(); } catch (_) {} });
  let twinSig = '';
  setInterval(() => { try { const m = $('main'); if (!m || !m.querySelector('.blk.band')) return; const g = m.scrollHeight + '|' + m.clientWidth + '|' + [...m.querySelectorAll('.blk.band')].map((e) => e.offsetTop + ':' + e.offsetHeight).join(','); if (g !== twinSig) { twinSig = g; drawTwins(); } } catch (_) {} }, 400);

  function setActive(id) {
    if (active === id) return;
    active = id;
    document.querySelectorAll('.blk.act').forEach((e) => e.classList.remove('act'));
    const el = document.querySelector(`.blk[data-id="${id}"]`); if (el) el.classList.add('act');
  }

  function viewDay(d) {
    const page = h('div', { class: 'page' + (d.unassigned ? ' unas' : '') });
    const head = h('div', { class: 'dayhead' },
      h('input', { class: 'dl', value: d.label, placeholder: 'DEŇ 1', oninput: (e) => { d.label = e.target.value; commit(d); } }),
      h('input', { class: 'dt', value: d.title, placeholder: 'Názov dňa – napr. „NIE SME KOLIBA“', oninput: (e) => { d.title = e.target.value; commit(d); } }),
      h('input', { class: 'dd', type: 'date', value: d.date, onchange: (e) => { d.date = e.target.value; commit(d); dt.textContent = RD.fmtDate(d.date); } }),
      h('button', { class: 'ib', title: 'Vybrať dátum z kalendára (harmonogramu)', onclick: () => planPick((v) => { d.date = v; d.m = Date.now(); commit(d); dt.textContent = RD.fmtDate(d.date); head.querySelector('.dd').value = v; }) }, ico('calendar')),
      h('button', { class: 'ib', title: 'Deň – ďalšie možnosti', onclick: (e) => dayMenu(e, d) }, ico('more')));
    const dt = h('div', { class: 'datetxt' }, RD.fmtDate(d.date));
    head.append(dt, wxMark(d.id));
    const wxb = wxDayBox(d); if (wxb) head.querySelector('.dd').before(wxb);
    page.append(head);
    const box = h('div', { class: 'blocks' });
    const map = RD.crewMap(d);
    d.blocks.forEach((b, i) => {
      box.append(insLine(d, i));
      box.append(blockEl(d, b, map.get(b.id)));
    });
    if (!d.blocks.length) box.append(h('div', { class: 'empty' }, 'Deň je prázdny – pridajte prvú scénu.'));
    page.append(box);
    // at the end of the day: the same menu as the floating „+“ between blocks, always visible
    page.append(insLine(d, d.blocks.length, true));
    return page;
  }
  // floating „+“ between blocks: hover (or tap on iPad) shows Scéna / Playout / Pás / Poznámka / ďalšie
  // položky hover menu medzi blokmi; poradie a viditeľnosť si používateľ nastaví („…“ › Upraviť poradie)
  const INS_ALL = [['scene', 'Scéna'], ['sync', 'Synchrón'], ['band', 'Pás'], ['tmz', 'Playout'], ['note', 'Poznámka'], ['pres', 'Z prezentácie'], ['pred', 'Predtáčanie'], ['dot', 'Dotáčanie'], ['split', 'Delenie štábu'], ['merge', 'Zlúčenie štábu'], ['slate', 'Klapka']];
  const INS_DEF = { order: INS_ALL.map((x) => x[0]), shown: ['scene', 'sync', 'band', 'tmz', 'note', 'pres', 'pred', 'dot'] };
  const insCfg = () => { try { const c = JSON.parse(localStorage.getItem('rd.insMenu') || 'null'); if (c && Array.isArray(c.order) && Array.isArray(c.shown)) { const order = c.order.filter((k) => INS_ALL.some((x) => x[0] === k)); for (const [k] of INS_ALL) if (!order.includes(k)) order.push(k); return { order, shown: c.shown }; } } catch (_) {} return JSON.parse(JSON.stringify(INS_DEF)); };
  function insRun(k, d, i) { if (k === 'pres') insertFromPres(d, i); else if (k === 'pred' || k === 'dot') insertBlock(d, i, 'band', k); else insertBlock(d, i, k); }
  function insEdit() {
    const c = insCfg(), box = h('div', {});
    const save = () => { try { localStorage.setItem('rd.insMenu', JSON.stringify(c)); } catch (_) {} renderMain(); };
    const draw = () => {
      box.innerHTML = '';
      c.order.forEach((k, n) => { const lab = INS_ALL.find((x) => x[0] === k)[1];
        box.append(h('div', { class: 'btns', style: 'align-items:center;margin:3px 0' },
          h('label', { class: 'chk', style: 'flex:1' }, h('input', { type: 'checkbox', checked: c.shown.includes(k), onchange: (e) => { c.shown = c.shown.filter((x) => x !== k); if (e.target.checked) c.shown.push(k); save(); } }), ' ' + lab),
          h('button', { class: 'ib', title: 'Vyššie', disabled: n ? null : true, onclick: () => { c.order.splice(n, 1); c.order.splice(n - 1, 0, k); save(); draw(); } }, ico('up')),
          h('button', { class: 'ib', title: 'Nižšie', disabled: n < c.order.length - 1 ? null : true, onclick: () => { c.order.splice(n, 1); c.order.splice(n + 1, 0, k); save(); draw(); } }, ico('down')))); });
      icons(box);
    };
    draw();
    dialog('Hover menu medzi blokmi – poradie a výber', h('div', {}, h('p', { class: 'note-s' }, 'Zaškrtnuté položky sú priamo v lište, ostatné sú v menu „…“. Poradie meníte šípkami.'), box,
      h('div', { class: 'btns' }, h('button', { onclick: () => { c.order = INS_DEF.order.slice(); c.shown = INS_DEF.shown.slice(); save(); draw(); } }, 'Predvolené'), h('button', { class: 'pri', onclick: closeDialog }, 'Hotovo'))));
  }
  function insLine(d, i, always) {
    const c = insCfg(), lab = (k) => INS_ALL.find((x) => x[0] === k)[1];
    const vis = c.order.filter((k) => c.shown.includes(k)), rest = c.order.filter((k) => !c.shown.includes(k));
    return h('div', { class: 'ins' + (always ? ' ins-end' : '') }, h('div', { class: 'insbar', tabindex: '-1' },
      h('span', { class: 'insdot' }, '+'),
      vis.map((k) => h('button', { class: 'ins-' + (k === 'pred' || k === 'dot' ? k : k), title: 'Vložiť sem: ' + lab(k), onclick: () => insRun(k, d, i) }, '+ ' + lab(k))),
      h('button', { title: 'Ďalšie', onclick: (e) => menu(e, rest.map((k) => ({ label: lab(k), fn: () => insRun(k, d, i) })).concat([{ label: 'Upraviť poradie a výber…', fn: insEdit }])) }, '…')));
  }
  // časť castingovej prezentácie (recenzie, menu, fotky, text, údaje) → poznámka v scenári
  function slideToBlock(sl) {
    const e = RD.esc, media = (sl.photos || []).map((m) => Object.assign(JSON.parse(JSON.stringify(m)), { id: RD.rid('m') }));
    let title = sl.title || (RDPres.KINDS[sl.kind] || 'Prezentácia'), text = '';
    if (sl.kind === 'reviews' && sl.reviews) {
      const R = sl.reviews, st = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
      title = `${sl.title || 'RECENZIE'}${R.place ? ' – ' + R.place : ''}`;
      text = (R.rating ? `<p><b>${e(String(R.rating).replace('.', ','))} ★</b>${R.count ? ' (' + R.count + ' recenzií na Google Mapách)' : ''}</p>` : '') +
        (R.items || []).filter((x) => x.on !== false && x.text).map((x) => `<p><b>${st(x.rating)} ${e(x.author)}</b>${x.when || x.date ? ' · ' + e(x.when || x.date) : ''}<br>${x.html ? RD.cleanHtml(x.html) : e(x.text)}${x.link ? ` <a href="${e(x.link)}">pôvodná recenzia</a>` : ''}</p>`).join('');
      for (const x of R.items || []) if (x.on !== false && x.photo) media.push({ id: RD.rid('m'), kind: 'photo', url: '', thumb: x.photo, title: x.author || '' });
    } else if (sl.kind === 'menu' && doc.menu) {
      title = `${sl.title || 'MENU'}${doc.menu.place ? ' – ' + doc.menu.place : ''}`;
      text = doc.menu.sections.map((c) => `<p><b>${e(c.title)}</b></p><ul>${c.items.filter((i) => i.name).map((i) => `<li>${e(i.name)}${i.price ? ' – ' + e(i.price) : ''}${i.desc ? '<br><i>' + e(i.desc) + '</i>' : ''}</li>`).join('')}</ul>`).join('') + (doc.menu.url ? `<p><a href="${e(doc.menu.url)}">Menu na webe</a></p>` : '');
    } else if (sl.kind === 'info') {
      text = ((doc.venue && doc.venue.fields) || []).filter((f) => f.label && (f.value || f.note)).map((f) => `<p><b>${e(f.label)}:</b> ${e(f.value)}${f.note ? ' <i>(' + e(f.note) + ')</i>' : ''}</p>`).join('');
    } else if (sl.kind === 'people') {
      text = (doc.people || []).filter((q) => q.name && !q.absent).map((q) => `<p><b>${e(q.name)}</b>${q.age ? ', ' + e(q.age) : ''}${q.role ? ' – ' + e(q.role) : ''}</p>`).join('');
    } else {
      text = sl.text ? (/</.test(sl.text) ? sl.text : sl.text.split(/\n\s*\n/).map((x) => `<p>${e(x)}</p>`).join('')) : '';
      if (sl.addr) text += `<p>${e(sl.addr)}</p>`;
    }
    if (sl.link) text += `<p><a href="${e(sl.link)}">${e(sl.link)}</a></p>`;
    return { title, text, media };
  }
  function insertFromPres(d, i) {
    const slides = ((doc.pres && doc.pres.slides) || []).slice();
    if (doc.menu && !slides.some((x) => x.kind === 'menu')) slides.push({ id: 'm_menu', kind: 'menu', title: 'MENU', photos: [] });
    if (!slides.length) { toast('Prezentácia zatiaľ nemá snímky – vytvorte ich v Casting › Prezentácia.'); return; }
    const list = h('div', { class: 'exp' }, slides.map((sl, k) => h('button', { onclick: () => {
      const x = slideToBlock(sl); const b = applySceneDefaults(RD.newBlock('note')); b.title = x.title; b.text = x.text; b.media = x.media;
      d.blocks.splice(i, 0, b); closeDialog(); commit(b); active = b.id; renderMain(); toast('Vložené z prezentácie: ' + x.title);
    } }, h('b', {}, `${k + 1}. ${sl.title || RDPres.KINDS[sl.kind] || 'Snímka'}`), h('small', {}, RDPres.KINDS[sl.kind] || ''))));
    dialog('Vložiť do scenára z prezentácie', h('div', {}, h('p', { class: 'note-s' }, 'Vyberte snímku – vloží sa ako poznámka (recenzie, menu, fotky, text, údaje o podniku) na toto miesto v scenári.'), list));
  }
  // drag & drop of blocks inside a day (grip in the block's tools; mouse and touch)
  function startDrag(e, d, b) {
    const src = document.querySelector(`#main .blk[data-id="${b.id}"]`); if (!src) return;
    e.preventDefault();
    const ind = h('div', { class: 'dropind' });
    const ghost = h('div', { class: 'dragghost' }, (b.time ? b.time + ' ' : '') + (b.title || RD.BLOCK_TYPES[b.type].short));
    document.body.append(ghost); src.classList.add('dragging'); document.body.classList.add('dragmode');
    let target = null, scr = null;
    const m = $('main');
    const mv = (ev) => {
      ghost.style.left = ev.clientX + 14 + 'px'; ghost.style.top = ev.clientY + 10 + 'px';
      const els = [...m.querySelectorAll('.blocks > .blk')].filter((x) => x !== src);
      target = null;
      for (const x of els) { const r = x.getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { target = { el: x, before: true }; break; } target = { el: x, before: false }; }
      if (target) { if (target.before) target.el.before(ind); else target.el.after(ind); }
      const R = m.getBoundingClientRect(); clearInterval(scr);
      const sp = ev.clientY < R.top + 60 ? -14 : ev.clientY > R.bottom - 60 ? 14 : 0;
      if (sp) scr = setInterval(() => { m.scrollTop += sp; }, 16);
    };
    const up = () => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      clearInterval(scr); ghost.remove(); ind.remove(); src.classList.remove('dragging'); document.body.classList.remove('dragmode');
      if (!target) return;
      const tid = target.el.dataset.id, td = doc.days.find((x) => x.blocks.some((y) => y.id === tid)); if (!td) return;      // cieľ môže byť aj v inom dni
      const k = d.blocks.indexOf(b); d.blocks.splice(k, 1);
      let j = td.blocks.findIndex((x) => x.id === tid); if (j < 0) { d.blocks.splice(k, 0, b); return; }
      if (!target.before) j++;
      td.blocks.splice(j, 0, b);
      // malé okno PREDTÁČANIA musí byť za hlavným, DOTÁČANIA pred ním (aj hlavné okno sa nesmie presunúť za/pred malé)
      const all = doc.days.flatMap((x) => x.blocks), main = b.of ? all.find((x) => x.id === b.of) : b.twin ? b : null, mark = b.of ? b : b.twin ? all.find((x) => x.id === b.twin) : null;
      if (main && mark && !RD.twinOk(doc, main, mark)) {
        td.blocks.splice(td.blocks.indexOf(b), 1); d.blocks.splice(k, 0, b);
        toast(main.color === 'dot' ? 'Malé okno DOTÁČANIA musí byť PRED hlavným oknom.' : 'Malé okno PREDTÁČANIA musí byť ZA hlavným oknom.'); return;
      }
      if (td !== d && b.crew) b.crew = '';
      if (td !== d || j !== k) { commit(b); renderMain(); }
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    mv(e);
  }
  // Settings › Nová scéna: chips ticked in advance in every new scene
  function applySceneDefaults(b) {
    const sd = prefs.sceneDef; if (!sd || b.type !== 'scene') return b;
    for (const k of ['cams', 'sound']) for (const v of sd[k] || []) if (!b[k].includes(v)) b[k].push(v);
    if (sd.location && !b.location) b.location = sd.location;
    if (sd.host) for (const q of doc.people) if (q.host && !b.people.includes(q.id)) b.people.push(q.id);
    return b;
  }
  function insertBlock(d, i, type, kind) {
    const b = applySceneDefaults(RD.newBlock(type));
    if (type === 'scene' || type === 'tmz') {
      const tmp = { blocks: d.blocks.slice(0, i).concat([b]) };
      const info = RD.crewMap(tmp).get(b.id);
      if (info && info.inside) { const prev = d.blocks[i - 1]; b.crew = prev && prev.crew ? prev.crew : (info.split.crews[0] || {}).id || 'A'; }
    }
    d.blocks.splice(i, 0, b);
    // DELENIE ŠTÁBU → a scene for crew A, one for crew B and ZLÚČENIE ŠTÁBU right away
    if (type === 'split') d.blocks.splice(i + 1, 0, applySceneDefaults(RD.newBlock('scene', { crew: 'A' })), applySceneDefaults(RD.newBlock('scene', { crew: 'B' })), RD.newBlock('merge'));
    if (type === 'band' && !d.blocks.some((x) => x.type === 'band' && x !== b)) b.title = 'STOPTRIK';
    if (type === 'band' && kind && RD.BAND_KINDS[kind]) { b.color = kind; b.title = RD.BAND_KINDS[kind]; }
    if (type === 'band' && (kind === 'pred' || kind === 'dot')) {      // vzniknú dve okná: hlavné a malé (spojené zátvorkou); malé sa potiahne na miesto, kam patrí
      const mk = RD.newBlock('band', { color: kind, title: '', of: b.id }); b.twin = mk.id;
      d.blocks.splice(kind === 'dot' ? d.blocks.indexOf(b) : d.blocks.indexOf(b) + 1, 0, mk);
      setTimeout(() => toast('Malé okno potiahnite za úchyt na miesto v scenári, kam patrí (aj do iného dňa).'), 400);
    }
    if (type === 'sync') b.items = RD.syncItems(doc, b).map((it) => Object.assign({}, it, { id: RD.rid('s') }));
    commit(b); active = b.id; renderMain();
    setTimeout(() => { const el = document.querySelector(`.blk[data-id="${b.id}"]`); if (el) { el.scrollIntoView({ block: 'center' }); const t = el.querySelector('input.title'); if (t && type !== 'merge') { t.focus(); t.select(); } } }, 30);
  }
  function menu(ev, items) {
    ev.stopPropagation();
    document.querySelectorAll('.menu').forEach((m) => m.remove());
    const m = h('div', { class: 'menu' });
    for (const it of items) m.append(it === '-' ? h('hr') : h('button', { class: it.cls || '', onclick: () => { m.remove(); it.fn(); } }, it.label));
    document.body.append(m);
    const r = ev.currentTarget.getBoundingClientRect();
    m.style.left = Math.max(6, Math.min(r.left, innerWidth - m.offsetWidth - 6)) + 'px';
    m.style.top = Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 6) + 'px';
    setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }), 0);
  }
  function dayMenu(e, d) {
    const i = doc.days.indexOf(d);
    menu(e, [
      { label: 'Posunúť blok/deň vyššie', fn: () => { if (i > 0) { doc.days.splice(i - 1, 0, doc.days.splice(i, 1)[0]); commit(d); render(); } } },
      { label: 'Posunúť blok/deň nižšie', fn: () => { if (i < doc.days.length - 1) { doc.days.splice(i + 1, 0, doc.days.splice(i, 1)[0]); commit(d); render(); } } },
      { label: 'Kopírovať blok/deň pre Clauda', fn: () => openClaude(d.id) },
      { label: 'Exportovať iba tento blok/deň (PDF)', fn: () => exportPdf({ day: d.id }) },
      '-',
      { label: 'Vymazať blok/deň', cls: 'dng', fn: () => removeDay(d, () => go('head')) },
    ]);
  }

  // ----- one block -----
  // chips you can add to / remove from right in the scene (the lists are shared by the whole scenario)
  function chipEditor(b, key, listKey, opts) {
    opts = opts || {};
    const chips = h('div', { class: 'chips' });
    const draw = () => {
      chips.innerHTML = '';
      const list = doc.lists[listKey];
      const all = list.concat(b[key].filter((c) => !list.includes(c)));
      for (const c of all) {
        const on = b[key].includes(c);
        const chip = h('span', { class: 'chip' + (on ? ' on' : ''), role: 'button', title: 'Klik = zakliknúť · × = odstrániť zo zoznamu' }, c);
        chip.addEventListener('click', (e) => {
          if (e.target.classList.contains('cx')) return;
          const i = b[key].indexOf(c); if (i >= 0) b[key].splice(i, 1); else b[key].push(c);
          b[key].sort((x, y) => all.indexOf(x) - all.indexOf(y));
          if (!opts.local) commit(opts.owner || b, { side: false }); draw(); if (opts.onChange) opts.onChange();
        });
        chip.append(h('span', { class: 'cx', title: 'Odstrániť štítok zo zoznamu', onclick: () => {
          const li = list.indexOf(c); const was = b[key].includes(c);
          if (li >= 0) list.splice(li, 1);
          const bi = b[key].indexOf(c); if (bi >= 0) b[key].splice(bi, 1);
          commit(b, { side: false }); draw(); if (opts.onChange) opts.onChange();
          toast(`Štítok „${c}“ odstránený.`, { label: 'Vrátiť', fn: () => { if (li >= 0) list.splice(li, 0, c); if (was) b[key].push(c); commit(b, { side: false }); draw(); if (opts.onChange) opts.onChange(); } });
        } }, '×'));
        chips.append(chip);
      }
      if (opts.extra) chips.append(opts.extra);
      chips.append(h('span', { class: 'chip add', role: 'button', title: 'Pridať nový štítok', onclick: async () => {
        const r = await ask('Nový štítok – ' + (opts.label || ''), [{ label: 'Názov', ph: listKey === 'cameras' ? 'napr. DRON' : 'napr. ZVUK C' }]);
        const v = r && r[0] && r[0].toUpperCase(); if (!v) return;
        if (!list.includes(v)) list.push(v);
        if (!b[key].includes(v)) b[key].push(v);
        commit(b, { side: false }); draw(); if (opts.onChange) opts.onChange();
      } }, '+'));
    };
    draw();
    return chips;
  }
  // characters in the scene – tick who is there
  // tímy postáv: doc.teams {on, m, list [{id, name, color}]}, postava q.team; keď sú vypnuté, všade sa ignorujú
  const TEAM_COL = ['#E53935', '#1E88E5', '#43A047', '#FB8C00', '#8E24AA', '#00ACC1', '#FDD835', '#6D4C41'];
  const teamsOn = () => (doc.teams && doc.teams.on ? doc.teams.list : []);
  function peopleEditor(obj, key, onChange) {
    const chips = h('div', { class: 'chips' });
    const order = () => obj[key].sort((x, y) => doc.people.findIndex((p) => p.id === x) - doc.people.findIndex((p) => p.id === y));
    const draw = () => {
      chips.innerHTML = '';
      const teams = teamsOn(), inTeam = (t) => doc.people.filter((q) => q.name && q.team === t.id);
      const groups = [...teams.map((t) => [t, inTeam(t)]).filter((x) => x[1].length), [null, doc.people.filter((q) => q.name && !teams.some((t) => t.id === q.team))]];
      for (const [t, list] of groups) {
        const row = t ? h('div', { class: 'teamrow', style: `--tc:${t.color}` }) : chips;
        if (t) {      // klik na tím = zapne / vypne všetkých jeho členov; každý sa dá zakliknúť aj zvlášť
          const ids = list.filter((q) => !q.absent).map((q) => q.id), n = ids.filter((id) => obj[key].includes(id)).length, full = ids.length > 0 && n === ids.length;
          row.append(h('span', { class: 'chip team' + (full ? ' on' : n ? ' part' : ''), role: 'button', title: full ? 'Zrušiť celý tím' : 'Vybrať celý tím', onclick: () => {
            if (full) obj[key] = obj[key].filter((id) => !ids.includes(id)); else for (const id of ids) if (!obj[key].includes(id)) obj[key].push(id);
            order(); onChange(); draw();
          } }, t.name || 'TÍM', h('small', {}, `${n}/${ids.length}`)));
          chips.append(row);
        }
      for (const q of list) {
        const on = obj[key].includes(q.id);
        row.append(h('span', { class: 'chip person-chip' + (on ? ' on' : '') + (q.absent ? ' abs' : ''), role: 'button', title: q.role || '', onclick: () => {
          const i = obj[key].indexOf(q.id); if (i >= 0) obj[key].splice(i, 1); else obj[key].push(q.id);
          obj[key].sort((x, y) => doc.people.findIndex((p) => p.id === x) - doc.people.findIndex((p) => p.id === y));
          onChange(); draw();
        } }, h('img', { src: RD.photoOf(q) }), q.name));
      }
      }
      const all = doc.people.filter((q) => q.name && !q.absent).map((q) => q.id);
      const allOn = all.length && all.every((id) => obj[key].includes(id));
      if (all.length > 1) chips.append(h('span', { class: 'chip all' + (allOn ? ' on' : ''), role: 'button', title: allOn ? 'Zrušiť všetkých' : 'Vybrať všetkých účinkujúcich (okrem tých, čo neúčinkujú)', onclick: () => {
        if (allOn) obj[key] = obj[key].filter((id) => !all.includes(id)); else for (const id of all) if (!obj[key].includes(id)) obj[key].push(id);
        obj[key].sort((x, y) => doc.people.findIndex((p) => p.id === x) - doc.people.findIndex((p) => p.id === y));
        onChange(); draw();
      } }, 'VŠETCI'));
      chips.append(h('span', { class: 'chip add', role: 'button', title: 'Nová postava', onclick: async () => {
        const r = await ask('Pridať postavu', [{ label: 'Druh', seg: [['minor', 'Vedľajšia postava'], ['main', 'Nová postava (hlavná)']], value: 'minor' }, { label: 'Meno', ph: 'napr. PATRÍCIA' }, { label: 'Rola (voliteľné)', ph: 'majiteľka' }]);
        if (!r || !r[1]) return;
        const minor = r[0] === 'minor';
        const q = newPerson({ name: minor ? r[1] : r[1].toUpperCase(), role: r[2] || '', minor }); doc.people.push(q); obj[key].push(q.id); onChange(); draw();
      } }, '+'));
    };
    draw();
    return chips;
  }
  const newPerson = (x) => Object.assign({ id: RD.rid('p'), name: '', age: '', role: '', desc: '', story: '', photo: '', phone: '', email: '', absent: false, host: false, minor: false, videos: [] }, x || {});

  let listShow = 'all';
  // small grey fields under the scene text: "Poznámka" + own fields with your own name
  function subFields(d, b) {
    const box = h('div', { class: 'subs' });
    const draw = () => {
      box.innerHTML = '';
      // poznámka, rekvizity, PP – the last two go to the výpisy in dispozície (with day, time and scene)
      for (const [k, lab, ph] of [['note', 'Poznámka', 'Poznámka…'], ['props', 'Rekvizity', 'Rekvizity – oddeľte čiarkou alebo každú na nový riadok (vypíšu sa v dispozíciách)'], ['pp', 'PP', 'Product placement – oddeľte čiarkou (vypíše sa v dispozíciách)'], ['cliff', 'Cliffhanger', 'Cliffhanger – výrazné oranžové upozornenie v scenári aj v exporte']])
        box.append(h('div', { class: 'sub sub-' + k + ((k === 'cliff' ? plain(b[k]) : b[k]) ? '' : ' emptysub') }, h('div', { class: 'sublab' }, lab), rt(b[k] || '', (v) => { b[k] = v; if (k === 'cliff') box.querySelector('.sub-cliff').classList.toggle('emptysub', !plain(v)); commit(b, { side: false }); }, ph, 'small')));
      b.fields.forEach((f, k) => box.append(h('div', { class: 'sub' },
        h('div', { class: 'subhead' }, h('input', { class: 'sublab', value: f.label, placeholder: 'NÁZOV POĽA', oninput: (e) => { f.label = e.target.value; commit(b, { side: false }); } }),
          h('button', { class: 'x', title: 'Odstrániť pole', onclick: () => { const c = b.fields.splice(k, 1)[0]; commit(b); draw(); toast(`Pole „${c.label || 'bez názvu'}“ odstránené.`, { label: 'Vrátiť', fn: () => { b.fields.splice(k, 0, c); commit(b); draw(); } }); } }, '×')),
        rt(f.text, (v) => { f.text = v; commit(b, { side: false }); }, 'Text…', 'small'))));
      box.append(h('div', { class: 'ed subadd' }, h('button', { onclick: () => { b.fields.push({ id: RD.rid('f'), label: '', text: '' }); commit(b); draw(); setTimeout(() => { const l = box.querySelectorAll('input.sublab'); l[l.length - 1].focus(); }, 20); } }, ico('plus', 'Vlastné pole'))));
      icons(box);
    };
    draw();
    return box;
  }

  // trvanie scény na spodku bloku (Nastavenia › Scenár) – od času scény po čas nasledujúcej
  const durFill = (el) => { const d = doc.days.find((x) => x.blocks.some((b) => b.id === el.dataset.dur)), t = prefs.dur && d ? RD.durOf(d, d.blocks.find((b) => b.id === el.dataset.dur)) : ''; el.hidden = !t; el.innerHTML = ''; if (t) el.append(ico('clock'), h('span', {}, 'Trvanie'), h('b', {}, t)); };
  const durEl = (d, b) => { const el = h('div', { class: 'bdur', 'data-dur': b.id, title: 'Od času tejto scény po čas nasledujúcej' }); durFill(el); return el; };
  const drawDurs = () => document.querySelectorAll('.bdur').forEach(durFill);
  function durCard() {
    return h('div', { class: 'card' }, h('h3', {}, 'Trvanie scén'), h('label', { class: 'chk', style: 'display:flex;gap:8px' }, h('input', { type: 'checkbox', 'data-durset': '1', checked: !!prefs.dur, onchange: (e) => { prefs.dur = e.target.checked; RDPrint.setDur(prefs.dur); Host.prefSet({ key: 'dur', value: prefs.dur ? 1 : 0 }); drawDurs(); } }), 'Zobrazovať trvanie (duration) na spodku bloku scény'),
      h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Počíta sa z času scény a času nasledujúcej scény, napr. 9:00 a 10:30 = 1 h 30 min. Posledná scéna dňa trvanie nemá. Zobrazí sa aj v PDF a Worde scenára.'));
  }
  function blockEl(d, b, info) {
    const inside = !!(info && info.inside);
    const cls = ['blk', b.type];
    if (inside && b.crew && (b.type === 'scene' || b.type === 'tmz')) cls.push('crew-' + b.crew);
    if (b.type === 'band') cls.push('c-' + (b.color || 'red'));
    if (b.status === 'cut') cls.push('cut');
    if (active === b.id) cls.push('act');
    const el = h('div', { class: cls.join(' '), 'data-id': b.id, onmousedown: () => setActive(b.id) });
    el.append(tools(d, b));
    const title = (ph) => h('input', { class: 'title', value: b.title, placeholder: ph, spellcheck: 'true', oninput: (e) => {
      const t = e.target; if (b.type === 'scene' || b.type === 'tmz' || b.type === 'band' || b.type === 'slate') { const c = t.selectionStart; t.value = t.value.toLocaleUpperCase('sk'); t.setSelectionRange(c, c); }
      b.title = t.value; commit(b);
    } });

    if (b.type === 'band' && b.of) {      // malé okno PREDTÁČANIA / DOTÁČANIA – pás spojený s hlavným oknom
      const o = RD.twinOf(doc, b), main = o && o.b, bad = main && !RD.twinOk(doc, main, b);
      el.classList.add('twin');
      el.append(h('div', { class: 'twinbar' + (bad ? ' bad' : '') },
        h('span', { class: 'tw-t' }, (b.color === 'dot' ? 'DOTOČENÉ' : 'PREDTOČENÉ') + (main ? ': ' + (main.title || '…') : ' – hlavné okno sa nenašlo')),
        main ? h('span', { class: 'tw-w' }, (b.color === 'dot' ? '↓ ' : '↑ ') + (o.d.label || '') + (main.time ? ' · ' + main.time : '')) : null,
        bad ? h('span', { class: 'tw-e' }, b.color === 'dot' ? 'musí byť pred hlavným oknom' : 'musí byť za hlavným oknom') : null,
        ...(main ? [h('button', { onclick: () => go(o.d.id, main.id) }, ico('eye', 'Prejsť na hlavné')), h('button', { onclick: () => twinPlace(main) }, ico('move', 'Zmeniť miesto…'))] : [])));
      return el;
    }
    if (b.type === 'split') { el.append(splitEl(d, b)); return el; }
    if (b.type === 'merge') { el.append(h('div', { class: 'bar' }, h('span', { class: 'mergelab' }, 'ZLÚČENIE ŠTÁBU'))); return el; }
    if (b.type === 'sync') { el.append(syncEl(d, b)); return el; }
    // scene / playout / pás (červený) / poznámka (sivá) – all with the same fields; colours in Nastavenia › Farby blokov
    const crewBadge = inside && b.crew ? h('span', { class: 'crewbadge' }, RD.crewLabel(b.crew) + (crewOf(info, b.crew) && crewOf(info, b.crew).name ? ' · ' + crewOf(info, b.crew).name : '')) : null;
    const L = h('div', { class: 'L' },
      h('div', { class: 'thead' }, b.type === 'tmz' ? h('span', { class: 'tmzb' }, 'PLAYOUT') : b.type === 'band' ? h('span', { class: 'tmzb bandb' }, RD.bandLabel(b)) : b.type === 'note' ? h('span', { class: 'tmzb noteb' }, 'POZNÁMKA') : b.type === 'slate' ? h('span', { class: 'tmzb slateb' }, 'KLAPKA') : null,
        b.status === 'cut' ? h('span', { class: 'cutb', title: 'Scéna bola na výrobe zrušená (Timecode Logger) – ostáva v scenári' }, 'ZRUŠENÁ') : null,
        b.type === 'slate' ? h('input', { class: 'time tc', value: b.tc || '', placeholder: 'TC', title: 'Timecode klapky', oninput: (e) => { b.tc = e.target.value.trim(); commit(b); } }) : null,
        h('input', { class: 'time', value: b.time, placeholder: 'čas', title: 'Čas (voliteľné), napr. 16:00', oninput: (e) => { b.time = e.target.value.trim(); commit(b); drawDurs(); } }),
        title(b.type === 'tmz' ? 'ČO SA HRÁ Z PLAYOUTU' : b.type === 'slate' ? 'KLAPKA' : b.type === 'band' ? 'STOPTRIK / PREDTÝM – POTOM…' : b.type === 'note' ? 'Nadpis (voliteľný)' : 'NÁZOV SCÉNY'), crewBadge),
      (() => { const t = rt(b.text, (v) => { b.text = v; commit(b, { side: false }); }, b.type === 'tmz' ? 'Čo púšťame z playoutu a kedy…' : b.type === 'note' ? 'Text poznámky…' : b.type === 'slate' ? 'Poznámka ku klapke…' : b.type === 'band' ? 'Čo sa deje (voliteľné)…' : 'Čo sa v scéne deje – priebeh, repliky, otázky…'); t.classList.add('scenetext'); return t; })(),
      subFields(d, b),
      mediaEl(d, b, true), b.type === 'scene' || b.type === 'tmz' ? durEl(d, b) : null);
    const R = h('div', { class: 'R' });
    // summary (visible when the block is not active)
    const sum = h('div', { class: 'sum' });
    const drawSum = () => {
      sum.innerHTML = '';
      if (b.location) sum.append(h('div', { class: 'loc' }, b.location));
      const t = RD.techSummary(b); sum.append(h('div', { class: t ? 'tech' : 'muted' }, t || 'kamery, zvuk, postavy – kliknite'));
      const pn = RD.peopleNames(doc, b); if (pn.length) sum.append(h('div', { class: 'ppl-s' }, pn.join(', ')));
      if (b.type === 'tmz' && b.tmz && b.tmz.source) sum.append(h('div', { class: 'links' }, 'Súbor: ', h('a', { href: b.tmz.source, onclick: openLink }, fileLabel(b.tmz.source))));
      if (b.goal) sum.append(h('div', { class: 'goal' }, 'CIEĽ: ' + b.goal));
      if (b.map && b.map.img) sum.append(h('img', { class: 'bmap', src: b.map.img, alt: b.map.addr || 'Mapa', title: (b.map.addr ? b.map.addr + ' – ' : '') + 'kliknutím mapu upravíte', onclick: (e) => { e.stopPropagation(); mapPicker(b.map, (m) => { if (m) b.map = m; else delete b.map; commit(b); rerender(d, b); }); } }));
    };
    drawSum();
    const ed = h('div', { class: 'ed' });
    const locId = 'loc-' + b.id;
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Lokácia'),
      h('input', { class: 'loc', onfocus: (e) => attachSuggest(e.target, (it) => { const v = it.known ? it.name : (it.name && it.addr && !it.addr.startsWith(it.name) ? `${it.name}, ${it.addr}` : (it.addr || it.name || '')); e.target.value = b.location = v; if (!doc.lists.locations.includes(v)) { doc.lists.locations.push(v); } commit(b, { side: false }); drawSum(); },
          (qq) => { const t = qq.trim().toLowerCase(); return doc.lists.locations.filter((l) => !t || l.toLowerCase().includes(t)).slice(0, 6).map((l) => ({ known: true, name: l, addr: 'zo zoznamu', label: l })); }), value: b.location, placeholder: 'Vyberte alebo napíšte…', oninput: (e) => { b.location = e.target.value; commit(b, { side: false }); drawSum(); },
        onchange: (e) => { const v = e.target.value.trim(); if (v && !doc.lists.locations.includes(v)) { doc.lists.locations.push(v); commit(null, { side: false }); } } }),
      ));
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Kamery'), chipEditor(b, 'cams', 'cameras', { label: 'kamery', onChange: () => { if (b.cams.length) b.camCount = 0; drawSum(); } })));
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Zvuk'), chipEditor(b, 'sound', 'sound', { label: 'zvuk', onChange: drawSum })));
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Postavy v scéne'), peopleEditor(b, 'people', () => { commit(b, { side: false }); drawSum(); })));
    if (b.type !== 'scene' && b.type !== 'tmz') { /* pás, poznámka: no crew split */ } else if (inside) {
      const row = h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Štáb'));
      const chips = h('div', { class: 'chips' });
      for (const c of info.split.crews) chips.append(h('span', { class: `chip c${c.id}` + (b.crew === c.id ? ' on' : ''), role: 'button', onclick: () => setCrew(d, b, c.id) }, RD.crewLabel(c.id) + (c.name ? ' · ' + c.name : '')));
      chips.append(h('span', { class: 'chip' + (!b.crew ? ' on' : ''), role: 'button', title: 'Scéna je už so spojeným štábom – pred ňu sa dá ZLÚČENIE ŠTÁBU', onclick: () => setCrew(d, b, '') }, 'spolu (zlúčiť)'));
      row.append(chips); ed.append(row);
    } else {
      // Delenie štábu right from the scene: right after a ZLÚČENIE the split continues (merge moves below), otherwise a dialog
      const i = d.blocks.indexOf(b), prev = d.blocks[i - 1];
      const prevSplit = prev && prev.type === 'merge' ? (RD.crewMap(d).get(prev.id) || {}).split : null;
      const row = h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Delenie štábu'));
      const chips = h('div', { class: 'chips' });
      chips.append(h('span', { class: 'chip on', title: 'Scénu robí celý štáb spolu' }, 'celý štáb'));
      if (prevSplit) for (const c of prevSplit.crews) chips.append(h('span', { class: `chip c${c.id}`, role: 'button', title: 'Štáb je ešte rozdelený – ZLÚČENIE sa posunie až za túto scénu', onclick: () => {
        d.blocks.splice(i - 1, 1); d.blocks.splice(i, 0, prev); b.crew = c.id;
        if (!b.cams.length && !b.sound.length) { b.cams = c.cams.slice(); b.sound = c.sound.slice(); }
        commit(b); renderMain(); toast(`Scéna patrí ${RD.crewLabel(c.id)} – ZLÚČENIE ŠTÁBU je až za ňou.`);
      } }, RD.crewLabel(c.id) + (c.name ? ' · ' + c.name : '')));
      chips.append(h('span', { class: 'chip', role: 'button', title: 'Pred scénu vloží DELENIE ŠTÁBU a za ňu ZLÚČENIE ŠTÁBU', onclick: () => openSplitDialog(d, b) }, prevSplit ? 'nové delenie…' : 'rozdeliť štáb…'));
      row.append(chips); ed.append(row);
    }
    if (b.type === 'band' && RD.BAND_KINDS[b.color] && !b.of) {
      const tw = RD.twinOf(doc, b);
      ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Malé okno'),
        h('div', { class: 'mbtns' }, tw ? h('span', { class: 'note-s', style: 'align-self:center' }, RD.blockWhere(doc, tw)) : null,
          h('button', { onclick: () => twinPlace(b) }, ico(tw ? 'move' : 'plus', tw ? 'Zmeniť miesto…' : 'Vložiť malé okno…')),
          tw ? h('button', { onclick: () => go(tw.d.id, tw.b.id) }, ico('eye', 'Prejsť na malé okno')) : null,
          tw ? h('button', { onclick: () => twinDrop(b) }, ico('trash', 'Zrušiť malé okno')) : null)));
    }
    if (b.type === 'tmz') {
      const src = h('input', { class: 'src', value: b.tmz.source, placeholder: 'https://… alebo cesta k súboru', oninput: (e) => { b.tmz.source = e.target.value; commit(b, { side: false }); drawSum(); } });
      const setSrc = (v) => { b.tmz.source = v; src.value = v; commit(b, { side: false }); drawSum(); };
      ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Súbor na playout (odkaz)'), src,
        h('div', { class: 'mbtns' },
          Host.pickFile ? h('button', { onclick: async () => { const f = await Host.pickFile({ title: 'Súbor na playout' }); if (f) setSrc(f); } }, ico('folder', 'Súbor…')) : null,
          h('button', { onclick: () => openNextcloud({ name: `${d.label}_${b.title}`, onLinks: (l) => setSrc(l[0].url), pickOne: true }) }, ico('cloud', 'Vlastný cloud')),
          h('button', { title: 'Nahrá video na Vimeo alebo do vlastného cloudu a vloží odkaz', onclick: () => openVideoUpload((l) => { if (l && l[0]) setSrc(l[0].url); }, 'playout_' + (b.title || d.label || '')) }, ico('up', 'Nahrať video…')),
          b.tmz.source ? h('button', { onclick: () => Host.openUrl({ url: b.tmz.source }) }, ico('open', 'Otvoriť')) : null)));
      ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Dĺžka'), h('input', { value: b.tmz.dur, placeholder: '0:45', style: 'width:90px', oninput: (e) => { b.tmz.dur = e.target.value; commit(b, { side: false }); } })));
    }
    if (b.map && b.map.img) ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Mapa'), mapLegsEl(b.map), h('img', { class: 'bmap', style: 'max-width:100%', src: b.map.img, alt: b.map.addr || 'Mapa', title: (b.map.addr ? b.map.addr + ' – ' : '') + 'kliknutím mapu upravíte', onclick: () => mapPicker(b.map, (m) => { if (m) b.map = m; else delete b.map; commit(b); rerender(d, b); }) })));
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Cieľ'), h('input', { class: 'goal', value: b.goal, placeholder: 'CIEĽ scény (červeno)', oninput: (e) => { b.goal = e.target.value; commit(b, { side: false }); drawSum(); } })));
    R.append(sum, ed, h('div', { class: 'lab', style: 'margin-top:6px' }, 'Produkčná poznámka'),
      rt(b.notes, (v) => { b.notes = v; commit(b, { side: false }); }, 'Produkčná poznámka…'), mediaEl(d, b, false));
    if (b.log && b.log.length || b.prod || b.status) {
      const lb = h('div', { class: 'logbox' }, h('b', {}, 'Z VÝROBY (TC Logger)'));
      if (b.status === 'shot') lb.append(h('div', { style: 'color:#2b7a3d;font-weight:bold' }, 'NAKRÚTENÉ'));
      if (b.prod) lb.append(h('div', { html: b.prod }));
      for (const e of b.log || []) lb.append(h('div', {}, h('code', {}, e.tc), ' ', e.label ? h('b', {}, e.label + ' ') : null, e.note));
      R.append(lb);
    }
    el.append(L, R);
    // drop photos straight onto the scene
    el.addEventListener('dragover', (e) => { if (hasImageFiles(e.dataTransfer)) { e.preventDefault(); el.classList.add('dropping'); } });
    el.addEventListener('dragleave', () => el.classList.remove('dropping'));
    el.addEventListener('drop', (e) => { el.classList.remove('dropping'); const f = imageFiles(e.dataTransfer); if (!f.length) return; e.preventDefault(); e.stopPropagation(); addPhotoFiles(f, `${d.label}_${b.title}`, (l) => { b.media.push(...l); commit(b); rerender(d, b); }); });
    return el;
  }
  const crewOf = (info, id) => info && info.split ? info.split.crews.find((c) => c.id === id) : null;
  const fileLabel = (u) => { try { if (/^file:/i.test(u) || u.startsWith('/')) return decodeURIComponent(u.split('/').pop()); const x = new URL(u); return decodeURIComponent((x.searchParams.get('files') || x.pathname.split('/').pop() || x.host)); } catch (_) { return u; } };

  // a scene in a split gets a crew; "spolu" = the crews are together again → ZLÚČENIE ŠTÁBU goes right before it
  function setCrew(d, b, id) {
    const info = RD.crewMap(d).get(b.id);
    b.crew = id;
    if (!id && info && info.inside) {
      const [st, en] = splitRange(d, info.split);
      const hadMerge = d.blocks[en] && d.blocks[en].type === 'merge';
      const merge = hadMerge ? d.blocks[en] : RD.newBlock('merge');
      const seg = d.blocks.slice(st + 1, en);
      const crewed = seg.filter((x) => x.crew), rest = seg.filter((x) => !x.crew);
      d.blocks.splice(st + 1, en - st - 1 + (hadMerge ? 1 : 0), ...crewed, merge, ...rest);
      toast('Štáb je spolu – pred scénu som dal ZLÚČENIE ŠTÁBU.');
    }
    // the crew's cameras and sound when the scene has none yet
    const c = info && info.split && info.split.crews.find((x) => x.id === id);
    if (c && !b.cams.length && !b.sound.length) { b.cams = c.cams.slice(); b.sound = c.sound.slice(); }
    commit(b); renderMain();
  }

  // ----- crew split: who goes with which crew (cameras, sound, people, notes) + scenes for each crew -----
  function splitEl(d, b) {
    const box = h('div', {});
    box.append(h('div', { class: 'bar' }, h('span', { class: 'mergelab' }, 'DELENIE ŠTÁBU'),
      h('input', { class: 'title subt', value: b.title === 'DELENIE ŠTÁBU' ? '' : b.title, placeholder: 'poznámka k deleniu (voliteľné)', oninput: (e) => { b.title = e.target.value.trim() || 'DELENIE ŠTÁBU'; commit(b); } })));
    const defs = h('div', { class: 'crewdef' });
    const draw = () => {
      defs.innerHTML = '';
      b.crews.forEach((c, k) => {
        const scenes = scenesOfCrew(d, b, c.id);
        defs.append(h('div', { class: 'cd c' + c.id },
          h('div', { class: 'cdh' }, h('span', { class: 'sw' }, RD.crewLabel(c.id)),
            h('input', { class: 'cname', value: c.name, placeholder: 'typ štábu – napr. KUCHYŇA, MAŤO, VONKU', oninput: (e) => { c.name = e.target.value; commit(b); } }),
            b.crews.length > 2 ? h('button', { class: 'ib', title: 'Odstrániť štáb', onclick: () => { b.crews.splice(k, 1); commit(b); draw(); } }, ico('x')) : null),
          h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Kamery'), chipEditor(c, 'cams', 'cameras', { label: 'kamery', owner: b })),
          h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Zvuk'), chipEditor(c, 'sound', 'sound', { label: 'zvuk', owner: b })),
          h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Postavy'), peopleEditor(c, 'people', () => commit(b, { side: false }))),
          h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Kto ide (štáb, auto…)'), h('input', { value: c.who, placeholder: 'réžia, kameraman, zvukár, auto…', oninput: (e) => { c.who = e.target.value; commit(b, { side: false }); } })),
          h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Poznámka'), rt(c.notes, (v) => { c.notes = v; commit(b, { side: false }); }, 'Produkčná poznámka pre štáb ' + c.id + '…', 'small box')),
          h('div', { class: 'cdscenes' }, scenes.length ? h('small', {}, 'Scény: ' + scenes.map((x) => x.title || '(bez názvu)').join(' · ')) : h('small', {}, 'Zatiaľ bez scén'),
            h('button', { onclick: () => addCrewScene(d, b, c.id) }, ico('plus', 'Scéna pre štáb ' + c.id)))));
      });
      if (b.crews.length < 4) defs.append(h('div', {}, h('button', { onclick: () => { const id = 'ABCD'[b.crews.length]; b.crews.push(RD.newCrew(id)); commit(b); draw(); } }, ico('plus', 'Pridať štáb'))));
      icons(defs);
    };
    draw(); box.append(defs);
    return box;
  }
  // dialog: who is in crew A / B, which crew does this scene → DELENIE ŠTÁBU before the scene, ZLÚČENIE ŠTÁBU after it
  function openSplitDialog(d, b) {
    // prefilled from the last split before this scene (this day, else earlier days) – cameras, sound, people and who are remembered
    let last = null;
    for (const dd of doc.days) { for (const x of dd.blocks) { if (dd === d && x === b) break; if (x.type === 'split') last = x; } if (dd === d) break; }
    const crews = last && last.crews.length ? last.crews.map((c) => RD.newCrew(c.id, JSON.parse(JSON.stringify(c)))) : [RD.newCrew('A'), RD.newCrew('B')];
    let mine = 'A';
    const seg = h('div', { class: 'seg' });
    const drawSeg = () => { seg.innerHTML = ''; for (const c of crews) seg.append(h('button', { class: mine === c.id ? 'on' : '', onclick: () => { mine = c.id; drawSeg(); } }, RD.crewLabel(c.id))); };
    drawSeg();
    const box = h('div', { class: 'splitdlg crewdef' });
    for (const c of crews) box.append(h('div', { class: 'cd c' + c.id },
      h('div', { class: 'cdh' }, h('span', { class: 'sw' }, RD.crewLabel(c.id)), h('input', { value: c.name || '', placeholder: 'typ štábu – napr. KUCHYŇA, MAŤO, VONKU', oninput: (e) => { c.name = e.target.value; } })),
      h('div', { class: 'note-s' }, 'Kto ide (štáb)'), h('input', { value: c.who || '', placeholder: 'napr. kamera Simon, zvuk Zajo, réžia', oninput: (e) => { c.who = e.target.value; } }),
      h('div', { class: 'note-s' }, 'Kamery a zvuk'), chipEditor(c, 'cams', 'cameras', { label: 'kamery', local: true }), chipEditor(c, 'sound', 'sound', { label: 'zvuk', local: true }),
      h('div', { class: 'note-s' }, 'Postavy'), peopleEditor(c, 'people', () => {})));
    dialog('Delenie štábu – ' + (b.title || 'scéna'), h('div', {}, box,
      h('div', { class: 'row', style: 'display:flex;gap:10px;align-items:center;margin-top:12px' }, h('b', {}, 'Táto scéna je pre:'), seg),
      h('p', { class: 'note-s' }, 'Pred scénu sa vloží DELENIE ŠTÁBU a za ňu ZLÚČENIE ŠTÁBU. Ak dáte delenie aj nasledujúcej scéne, zlúčenie sa posunie za ňu.'),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: () => {
          const split = RD.newBlock('split'); split.crews = crews;
          const i = d.blocks.indexOf(b);
          d.blocks.splice(i, 0, split); d.blocks.splice(i + 2, 0, RD.newBlock('merge'));
          b.crew = mine; const c = crews.find((x) => x.id === mine);
          if (c && !b.cams.length && !b.sound.length) { b.cams = c.cams.slice(); b.sound = c.sound.slice(); }
          if (c && c.people.length && !b.people.length) b.people = c.people.slice();
          closeDialog(); commit(split); renderMain();
        } }, 'Rozdeliť štáb'),
        h('button', { onclick: closeDialog }, 'Zrušiť'))), true);
  }
  function splitRange(d, split) {
    const s = d.blocks.indexOf(split);
    let e = d.blocks.findIndex((x, i) => i > s && (x.type === 'merge' || x.type === 'split'));
    if (e < 0) e = d.blocks.length;
    return [s, e];
  }
  const scenesOfCrew = (d, split, id) => { const [s, e] = splitRange(d, split); return d.blocks.slice(s + 1, e).filter((x) => x.crew === id); };
  function addCrewScene(d, split, id) {
    const [s, e] = splitRange(d, split);
    const c = split.crews.find((x) => x.id === id) || {};
    // after the last scene of this crew (or at the end of the split)
    const mine = d.blocks.slice(s + 1, e).map((x, i) => (x.crew === id ? s + 1 + i : -1)).filter((i) => i >= 0);
    const at = mine.length ? mine[mine.length - 1] + 1 : e;
    const nb = RD.newBlock('scene', { crew: id, cams: (c.cams || []).slice(), sound: (c.sound || []).slice(), people: (c.people || []).slice() });
    d.blocks.splice(at, 0, nb);
    if (!d.blocks.some((x, i) => i > at && x.type === 'merge' && i <= splitRange(d, split)[1])) {
      const [, e2] = splitRange(d, split); if (!d.blocks[e2] || d.blocks[e2].type !== 'merge') d.blocks.splice(e2, 0, RD.newBlock('merge'));
    }
    commit(nb); active = nb.id; renderMain();
    setTimeout(() => { const el = document.querySelector(`.blk[data-id="${nb.id}"]`); if (el) { el.scrollIntoView({ block: 'center' }); const t = el.querySelector('input.title'); if (t) t.focus(); } }, 30);
  }

  // ----- SYNCHRÓNY: a box for each character with the questions -----
  function syncEl(d, b) {
    const box = h('div', { class: 'syncw' });
    box.append(h('div', { class: 'syncbar' }, h('input', { class: 'title', value: b.title, placeholder: 'SYNCHRÓNY', oninput: (e) => { b.title = e.target.value; commit(b); } })));
    const grid = h('div', { class: 'syncgrid' });
    const draw = () => {
      grid.innerHTML = '';
      b.items.forEach((it, k) => {
        const q = doc.people.find((x) => x.id === it.person);
        grid.append(h('div', { class: 'syncit' },
          h('div', { class: 'synch' },
            q ? h('img', { src: RD.photoOf(q) }) : null,
            h('input', { class: 'sname', value: it.name, list: 'ppl-' + b.id, placeholder: 'MENO', oninput: (e) => { it.name = e.target.value; const p = doc.people.find((x) => x.name.toLowerCase() === it.name.trim().toLowerCase()); it.person = p ? p.id : ''; commit(b, { side: false }); } }),
            h('input', { class: 'ssub', value: it.sub, placeholder: '– samostatne a potom spolu', oninput: (e) => { it.sub = e.target.value; commit(b, { side: false }); } }),
            h('button', { class: 'x', title: 'Odstrániť', onclick: () => { const c = b.items.splice(k, 1)[0]; commit(b); draw(); toast(`Odstránené: ${c.name}`, { label: 'Vrátiť', fn: () => { b.items.splice(k, 0, c); commit(b); draw(); } }); } }, '×')),
          q ? h('div', { class: 'synclink' }, ico('user'), 'Potrebujeme počuť – rovnaký text ako pri postave') : null,
          rt((q && RD.htmlToText(q.hear || '').trim() ? q.hear : it.text) || '<ul><li><br></li></ul>', (v) => { it.text = v; if (q) { q.hear = v; commit(q, { side: false }); } commit(b, { side: false }); }, 'otázky, témy…')));
      });
      grid.append(h('datalist', { id: 'ppl-' + b.id }, doc.people.map((q) => h('option', { value: q.name }))));
    };
    draw();
    if (!b.items.length) grid.append(h('p', { class: 'note-s' }, 'Prázdne – v exporte sa sem dajú všetky postavy s vyplneným „Potrebujeme počuť“. Tlačidlom Všetky postavy ich pridáte sem a môžete upravovať poradie aj podnadpis.'));
    box.append(grid, h('div', { class: 'mbtns ed' },
      h('button', { onclick: () => { b.items.push({ id: RD.rid('s'), name: '', sub: '', text: '', person: '' }); commit(b); draw(); } }, ico('plus', 'Postava')),
      h('button', { title: 'Pridá všetky postavy, ktoré tu ešte nie sú', onclick: () => { for (const q of doc.people) if (q.name && !q.absent && !b.items.some((x) => x.person === q.id)) b.items.push({ id: RD.rid('s'), name: q.name, sub: '', text: q.hear || '', person: q.id }); commit(b); draw(); } }, ico('user', 'Všetky postavy'))));
    return box;
  }
  const rerender = (d, b) => { const el = document.querySelector(`.blk[data-id="${b.id}"]`); if (!el) return renderMain(); const map = RD.crewMap(d); const n = blockEl(d, b, map.get(b.id)); el.replaceWith(n); icons(n); };

  function tools(d, b) {
    const i = () => d.blocks.indexOf(b);
    const move = (dir) => { const k = i(), j = k + dir; if (j < 0 || j >= d.blocks.length) return; d.blocks.splice(j, 0, d.blocks.splice(k, 1)[0]); commit(b); renderMain(); setTimeout(() => { const el = document.querySelector(`.blk[data-id="${b.id}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); }, 10); };
    const sel = h('select', { title: 'Typ', onchange: (e) => {
      b.type = e.target.value;
      if (b.type === 'tmz' && !b.tmz) b.tmz = { source: '', dur: '' };
      if (b.type === 'split' && !b.crews) b.crews = [RD.newCrew('A'), RD.newCrew('B')];
      if (b.type === 'sync' && !b.items) b.items = [];
      commit(b); renderMain();
    } }, Object.keys(RD.BLOCK_TYPES).map((t) => h('option', { value: t, selected: t === b.type }, RD.BLOCK_TYPES[t].short)));
    const box = h('div', { class: 'tools' }, sel,
      b.type === 'band' ? h('select', { title: 'Farba pásu', onchange: (e) => { b.color = e.target.value; commit(b); rerender(d, b); } },
        [['red', 'červený'], ['navy', 'modrý'], ['grey', 'sivý'], ['dot', 'DOTÁČANIE'], ['pred', 'PREDTÁČANIE']].map(([v, n]) => h('option', { value: v, selected: (b.color || 'red') === v }, n))) : null,
      h('button', { class: 'grip', title: 'Potiahnite a presuňte (alebo šípky)', onpointerdown: (e) => startDrag(e, d, b) }, ico('grip')),
      h('button', { title: 'Vyššie', onclick: () => move(-1) }, ico('up')),
      h('button', { title: 'Nižšie', onclick: () => move(1) }, ico('down')),
      h('button', { title: 'Verzie a zmeny', onclick: () => openVersions({ id: doc.id, title: doc.title, mtime: doc.m, current: true }) }, ico('clock')),
      h('button', { title: 'Ďalšie', onclick: (e) => menu(e, [
        { label: 'Duplikovať', fn: () => { const c = RD.normalize({ days: [{ blocks: [JSON.parse(JSON.stringify(b))] }] }).days[0].blocks[0]; c.id = RD.rid('b'); delete c.log; d.blocks.splice(i() + 1, 0, c); commit(c); renderMain(); } },
        { label: 'Presunúť do iného dňa…', fn: () => moveToDay(d, b) },
        { label: 'Kopírovať blok/deň pre Clauda', fn: () => openClaude(d.id) },
      ]) }, ico('more')),
      h('button', { title: 'Vymazať', class: 'dng', onclick: () => {
        const k = i(); const copy = JSON.stringify(b); d.blocks.splice(k, 1); (doc.gone = doc.gone || {})[b.id] = Date.now(); commit(null); renderMain();
        toast(`Vymazané: ${b.title || RD.BLOCK_TYPES[b.type].short}`, { label: 'Vrátiť', fn: () => { delete doc.gone[b.id]; d.blocks.splice(k, 0, JSON.parse(copy)); commit(null); renderMain(); } });
      } }, ico('trash')));
    return box;
  }
  // PREDTÁČANIE / DOTÁČANIE: malé okno (pás `of`) sa dá vložiť kamkoľvek (aj do iného dňa) – pri PREDTÁČANÍ až ZA hlavné okno, pri DOTÁČANÍ PRED ním
  function twinSlots(main, skip) {
    const out = []; let n = 0, mainOrd = -1;
    for (const d of doc.days) for (const x of d.blocks) { if (x.id === skip) continue; if (x.id === main.id) mainOrd = n; n++; }
    n = 0;
    for (const d of doc.days) {
      const items = d.blocks.filter((x) => x.id !== skip);
      out.push({ d, at: 0, key: n - 0.5, label: 'na začiatku dňa' });
      items.forEach((x, k) => { out.push({ d, at: k + 1, key: n + 0.5, label: 'za: ' + (x.type === 'split' || x.type === 'merge' ? RD.BLOCK_TYPES[x.type].short : (x.time ? x.time + ' ' : '') + (x.title || RD.BLOCK_TYPES[x.type].short)) }); n++; });
    }
    return out.filter((o) => (main.color === 'dot' ? o.key < mainOrd : o.key > mainOrd));
  }
  function twinPlace(main) {
    const mk = main.twin ? doc.days.flatMap((d) => d.blocks).find((x) => x.id === main.twin) : null;
    const slots = twinSlots(main, mk && mk.id), days = doc.days.filter((d) => slots.some((o) => o.d === d));
    if (!slots.length) { toast(main.color === 'dot' ? 'Pred dotáčaním nie je kam malé okno vložiť.' : 'Za predtáčaním nie je kam malé okno vložiť.'); return; }
    const first = mk ? (RD.twinOf(doc, main) || {}).d : null;
    let dd = days.includes(first) ? first : days[0];
    const dsel = h('select', { onchange: (e) => { dd = doc.days.find((x) => x.id === e.target.value); fill(); } }, days.map((d) => h('option', { value: d.id, selected: d === dd }, d.label + (d.title ? ' – ' + d.title : ''))));
    const psel = h('select', { style: 'width:100%' });
    const fill = () => { psel.innerHTML = ''; const l = slots.filter((o) => o.d === dd); for (const o of l) psel.append(h('option', { value: String(slots.indexOf(o)) }, o.label)); psel.value = String(slots.indexOf(main.color === 'dot' ? l[l.length - 1] : l[0])); };
    fill();
    dialog(main.color === 'dot' ? 'Malé okno DOTÁČANIA – kam patrí' : 'Malé okno PREDTÁČANIA – kam patrí', h('div', {},
      h('p', { class: 'note-s' }, main.color === 'dot' ? 'Malé okno ukáže, kde v scenári sa dotočené použije – musí byť PRED hlavným oknom (aj v inom dni).' : 'Malé okno ukáže, kde v scenári sa predtočené použije – musí byť ZA hlavným oknom (aj v inom dni).'),
      h('label', {}, 'Blok/Deň'), dsel, h('label', { style: 'margin-top:8px;display:block' }, 'Miesto v dni'), psel,
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => {
        const o = slots[+psel.value]; if (!o) return;
        let m2 = mk; if (m2) { for (const d of doc.days) { const k = d.blocks.indexOf(m2); if (k >= 0) d.blocks.splice(k, 1); } } else { m2 = RD.newBlock('band', { color: main.color, title: '', of: main.id }); }
        const items = o.d.blocks.filter((x) => x !== m2); const ref = o.at < items.length ? items[o.at] : null;
        const idx = ref ? o.d.blocks.indexOf(ref) : o.d.blocks.length; o.d.blocks.splice(idx, 0, m2);
        main.twin = m2.id; m2.m = Date.now(); commit(main); closeDialog(); renderMain(); go(o.d.id, m2.id);
      } }, 'Vložiť'), h('button', { onclick: closeDialog }, 'Zavrieť'))));
  }
  function twinDrop(main) {
    const mk = doc.days.flatMap((d) => d.blocks).find((x) => x.id === main.twin);
    if (mk) { for (const d of doc.days) { const k = d.blocks.indexOf(mk); if (k >= 0) { d.blocks.splice(k, 1); (doc.gone = doc.gone || {})[mk.id] = Date.now(); } } }
    delete main.twin; commit(main); renderMain();
  }
  function moveToDay(d, b) {
    menu({ stopPropagation() {}, currentTarget: document.querySelector(`.blk[data-id="${b.id}"] .tools`) }, doc.days.filter((x) => x !== d).map((x) => ({ label: x.label + (x.title ? ' – ' + x.title : ''), fn: () => {
      d.blocks.splice(d.blocks.indexOf(b), 1); x.blocks.push(b); if (b.crew) b.crew = ''; commit(b); go(x.id, b.id);
    } })));
  }

  // ----- photos and links -----
  function openLink(e) { e.preventDefault(); Host.openUrl({ url: e.currentTarget.getAttribute('href') }); }
  function lightbox(m) {
    const lb = h('div', { class: 'lightbox', onclick: () => lb.remove() }, h('img', { src: m.thumb || m.url }));
    if (m.url) lb.append(h('button', { style: 'position:fixed;top:14px;right:14px', onclick: (e) => { e.stopPropagation(); Host.openUrl({ url: m.url }); } }, ico('open', 'Originál')));
    document.body.append(lb); icons(lb);
  }
  // a photo as it will be cut in the export (RD.cropOf: own setting or automatic)
  function cropThumb(m, count, onclick) {
    const c = RD.cropOf(m, count), src = m.thumb || m.url;
    if (!c.r) return h('img', { class: 'whole', src, loading: 'lazy', draggable: 'false', onclick });
    const pos = `${(c.x * 100).toFixed(1)}% ${(c.y * 100).toFixed(1)}%`;
    return h('div', { class: 'cropbox', style: `aspect-ratio:${c.r}`, onclick },
      h('img', { src, loading: 'lazy', draggable: 'false', style: `object-position:${pos};transform-origin:${pos};transform:scale(${c.z})` }));
  }
  const CROPS = [['auto', 'Automaticky'], [0, 'Celá fotka'], [3 / 2, 'Na šírku 3:2'], [4 / 3, '4:3'], [16 / 9, '16:9'], [1, 'Štvorec'], [3 / 4, 'Na výšku 3:4']];
  // Orezať: whole photo or a frame – ratio, drag the picture, zoom
  function openCrop(m, count, done, fixed) {   // fixed = ratio of the slot (presentation): only position and zoom
    let auto = !m.crop;
    const c = Object.assign({}, RD.cropOf(m, count), fixed ? { r: (m.crop && !m.crop.r) ? 0 : fixed } : {});
    if (fixed && !m.crop) { c.x = 0.5; c.y = 0.5; c.z = 1; }
    const img = h('img', { src: m.thumb || m.url, draggable: 'false' });
    const frame = h('div', { class: 'cropframe' }, img);
    const zoom = h('input', { type: 'range', min: '1', max: '4', step: '0.01', value: String(c.z) });
    const zoomRow = h('label', { class: 'croprow' }, 'Priblíženie ', zoom);
    const seg = h('div', { class: 'seg cropseg' });
    const hint = h('div', { class: 'note-s' });
    let nw = 0, nh = 0;
    const draw = () => {
      [...seg.children].forEach((x) => x.classList.toggle('on', x.dataset.v === (auto ? 'auto' : String(c.r))));
      const max = Math.min(520, window.innerWidth - 80), maxH = 340;
      if (!c.r) {
        frame.className = 'cropframe whole'; frame.style.width = ''; frame.style.height = '';
        img.style.cssText = `max-width:${max}px;max-height:${maxH}px`;
      } else {
        let fw = max, fh = fw / c.r; if (fh > maxH) { fh = maxH; fw = fh * c.r; }
        frame.className = 'cropframe'; frame.style.width = fw + 'px'; frame.style.height = fh + 'px';
        const pos = `${(c.x * 100).toFixed(2)}% ${(c.y * 100).toFixed(2)}%`;
        img.style.cssText = `width:100%;height:100%;object-fit:cover;object-position:${pos};transform-origin:${pos};transform:scale(${c.z})`;
      }
      zoomRow.hidden = !c.r; zoom.value = String(c.z);
      hint.textContent = auto && fixed ? 'Automaticky: fotka vyplní políčko zo stredu.' : auto ? (count === 1 ? 'Automaticky: jedna fotka v scéne sa neoreže; viac fotiek má rovnaký tvar.' : 'Automaticky: všetky fotky v scéne majú rovnaký tvar, výrez zo stredu.')
        : c.r ? 'Potiahnite fotku myšou (prstom) na miesto, ktoré má ostať. Priblíženie posuvníkom alebo kolieskom.' : fixed ? 'Fotka sa v políčku ukáže celá, bez orezania.' : 'Fotka sa v PDF aj vo Worde ukáže celá, bez orezania.';
    };
    for (const [v, label] of (fixed ? [['auto', 'Automaticky'], [0, 'Celá fotka'], [fixed, 'Vyplniť rámik']] : CROPS)) seg.append(h('button', { 'data-v': String(v), onclick: () => {
      if (v === 'auto') { auto = true; Object.assign(c, fixed ? { r: fixed, x: 0.5, y: 0.5, z: 1 } : RD.cropOf({}, count)); }
      else { auto = false; if (c.r !== v) { c.r = v; c.x = 0.5; c.y = 0.5; c.z = 1; } }
      draw();
    } }, label));
    zoom.addEventListener('input', () => { c.z = Number(zoom.value); auto = false; draw(); });
    frame.addEventListener('wheel', (e) => { if (!c.r) return; e.preventDefault(); c.z = Math.min(4, Math.max(1, c.z * (e.deltaY < 0 ? 1.06 : 1 / 1.06))); auto = false; draw(); }, { passive: false });
    let drag = null;
    frame.addEventListener('pointerdown', (e) => { if (!c.r || !nw) return; drag = { px: e.clientX, py: e.clientY, x: c.x, y: c.y }; frame.setPointerCapture(e.pointerId); frame.classList.add('grab'); });
    frame.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = RD.cropRect(nw, nh, c), fw = frame.clientWidth;
      const k = r.sw / fw;                                   // source px per frame px
      if (nw - r.sw > 0.5) c.x = Math.min(1, Math.max(0, drag.x - (e.clientX - drag.px) * k / (nw - r.sw)));
      if (nh - r.sh > 0.5) c.y = Math.min(1, Math.max(0, drag.y - (e.clientY - drag.py) * k / (nh - r.sh)));
      auto = false; draw();
    });
    const up = () => { drag = null; frame.classList.remove('grab'); };
    frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up);
    img.onload = () => { nw = img.naturalWidth; nh = img.naturalHeight; };
    dialog('Orezať fotku', h('div', { class: 'cropdlg' }, seg, h('div', { class: 'cropstage' }, frame), zoomRow, hint,
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: () => { if (auto) delete m.crop; else m.crop = { r: c.r, x: +c.x.toFixed(4), y: +c.y.toFixed(4), z: +c.z.toFixed(3) }; closeDialog(); done(); } }, 'Použiť'),
        h('button', { onclick: closeDialog }, 'Zrušiť'))), true);
    draw();
  }
  function mediaEl(d, b, photos) {
    const box = h('div', {});
    if (photos) {
      const list = b.media.filter((m) => m.kind === 'photo');
      if (list.length) {
        const g = h('div', { class: 'media' + (list.length === 1 ? ' one' : '') });
        for (const m of list) g.append(h('div', { class: 'ph', draggable: 'true', 'data-mid': m.id,
          ondragstart: (e) => { e.dataTransfer.setData('text/x-rd-photo', b.id + '|' + m.id); e.dataTransfer.effectAllowed = 'move'; e.currentTarget.classList.add('drag'); },
          ondragend: (e) => e.currentTarget.classList.remove('drag'),
          ondragover: (e) => { if ([...e.dataTransfer.types].includes('text/x-rd-photo')) { e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.add('dropto'); } },
          ondragleave: (e) => e.currentTarget.classList.remove('dropto'),
          ondrop: (e) => {
            const v = e.dataTransfer.getData('text/x-rd-photo'); e.currentTarget.classList.remove('dropto'); if (!v) return;
            e.preventDefault(); e.stopPropagation();
            const [bid, mid] = v.split('|'); if (bid !== b.id || mid === m.id) return;
            const from = b.media.findIndex((x) => x.id === mid); const mv = b.media.splice(from, 1)[0];
            const r = e.currentTarget.getBoundingClientRect(); const after = e.clientX > r.left + r.width / 2;
            b.media.splice(b.media.findIndex((x) => x.id === m.id) + (after ? 1 : 0), 0, mv);
            commit(b); rerender(d, b);
          } },
          cropThumb(m, list.length, () => lightbox(m)),
          h('input', { value: m.title, placeholder: 'popis', oninput: (e) => { m.title = e.target.value; commit(b, { side: false }); } }),
          h('button', { class: 'x', title: 'Odstrániť fotku', onclick: () => { b.media.splice(b.media.indexOf(m), 1); commit(b); rerender(d, b); } }, '×'),
          h('button', { class: 'cropbtn', title: 'Orezať – celá fotka, pomer strán a výrez', onclick: () => openCrop(m, list.length, () => { commit(b); rerender(d, b); }) }, ico('crop'))));
        box.append(g);
      }
      return box;
    }
    const links = b.media.filter((m) => m.kind === 'link');
    if (links.length) {
      const l = h('div', { class: 'links' });
      for (const m of links) l.append(h('div', {}, h('a', { href: m.url, onclick: openLink }, m.title || m.url), h('button', { class: 'x', title: 'Odstrániť odkaz', onclick: () => { b.media.splice(b.media.indexOf(m), 1); commit(b); rerender(d, b); } }, '×')));
      box.append(l);
    }
    box.append(h('div', { class: 'mbtns ed' }, photoBtns(d, b),
      h('button', { onclick: async () => { const r = await ask('Odkaz', [{ label: 'Adresa', ph: 'https://…' }, { label: 'Názov (voliteľné)', ph: 'napr. fotky jedál prvého kuchára' }]); if (!r || !r[0]) return; b.media.push({ id: RD.rid('m'), kind: 'link', url: /^https?:/i.test(r[0]) ? r[0] : 'https://' + r[0], title: r[1] }); commit(b); rerender(d, b); } }, ico('link', 'Odkaz'))));
    return box;
  }

  function photoBtns(d, b) {
    const add = (list) => { b.media.push(...list); commit(b); rerender(d, b); };
    return h('span', { class: 'mbtns', style: 'margin:0;display:contents' },
      h('button', { title: 'Fotku môžete aj pretiahnuť na scénu alebo vložiť ⌘V', onclick: () => pickPhotos(add, `${d.label}_${b.title}`) }, ico('photo', 'Pridať obrázok')),
      h('button', { title: 'Vybrať fotky a odkazy z cloudu', onclick: () => openNextcloud({ name: `${d.label}_${b.title}`, onPhotos: add, onLinks: add }) }, ico('cloud', 'Pridať obrázok z cloudu')),
      h('button', { title: 'Vybrať bod na mape – mapka sa zobrazí v scéne pri kamerách a postavách', onclick: () => mapPicker(b.map, (m) => { if (m) b.map = m; else delete b.map; commit(b); rerender(d, b); }) }, ico('pin', 'Mapa')),
      h('button', { title: 'Pridať fotky a odkazy zo snímky castingovej prezentácie (recenzie, menu, mapa, fotky…)', onclick: () => pickPresMedia(add) }, ico('list', 'Z prezentácie')));
  }
  // fotky a odkazy zo snímok prezentácie → médiá bloku
  function presMediaOf(sl) {
    const out = (sl.photos || []).map((m) => Object.assign(JSON.parse(JSON.stringify(m)), { id: RD.rid('m') }));
    const link = (url, title) => { if (/^https?:/i.test(url || '')) out.push({ id: RD.rid('m'), kind: 'link', url, title }); };
    if (sl.kind === 'title' && sl.map) out.push({ id: RD.rid('m'), kind: 'photo', url: '', thumb: sl.map, title: sl.addr || 'Mapa' });
    if (sl.kind === 'title' && sl.map2) out.push({ id: RD.rid('m'), kind: 'photo', url: '', thumb: sl.map2, title: 'Poloha v štáte' });
    if (sl.kind === 'reviews' && sl.reviews) { link(sl.reviews.url, 'Všetky recenzie – ' + (sl.reviews.place || '')); for (const x of sl.reviews.items || []) if (x.on !== false) { if (x.photo) out.push({ id: RD.rid('m'), kind: 'photo', url: '', thumb: x.photo, title: x.author || '' }); link(x.link, 'Recenzia – ' + (x.author || '')); } }
    if (sl.kind === 'videos') for (const v of sl.vids || []) link(v.url, v.cap || v.title || 'Video');
    if (sl.kind === 'docs') for (const v of sl.docs || []) link(v.url, v.cap || v.title || 'Dokument');
    if (sl.kind === 'menu' && doc.menu) { link(doc.menu.url, 'Menu na webe'); for (const l of doc.menu.links || []) link(l.url, l.title || 'Menu'); }
    link(sl.link, sl.title || 'Odkaz');
    return out;
  }
  function pickPresMedia(add) {
    const slides = ((doc.pres && doc.pres.slides) || []).slice();
    if (doc.menu && !slides.some((x) => x.kind === 'menu')) slides.push({ id: 'm_menu', kind: 'menu', title: 'MENU', photos: [] });
    const items = slides.map((sl) => ({ sl, media: presMediaOf(sl) })).filter((x) => x.media.length);
    if (!items.length) { toast('V prezentácii zatiaľ nie sú žiadne fotky ani odkazy na pridanie.'); return; }
    dialog('Z prezentácie – fotky a odkazy', h('div', {}, h('p', { class: 'note-s' }, 'Vyberte snímku – jej fotky a odkazy sa pridajú k tomuto bloku.'),
      h('div', { class: 'exp' }, items.map(({ sl, media }) => h('button', { onclick: () => { closeDialog(); add(media); toast(`Pridané ${media.length} z prezentácie.`); } }, h('b', {}, sl.title || RDPres.KINDS[sl.kind] || 'Snímka'), h('small', {}, `${RDPres.KINDS[sl.kind] || ''} · ${media.length}`))))));
  }
  const hasImageFiles = (dt) => !!dt && [...(dt.items || [])].some((i) => i.kind === 'file' && /^image\//.test(i.type));
  const imageFiles = (dt) => (dt ? [...dt.files].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|gif|webp|heic)$/i.test(f.name)) : []);
  async function addPhotoFiles(files, name, cb) {
    const out = [];
    for (const [k, f] of files.entries()) {
      try {
        const { data, w, hgt } = await shrink(f, 1400);
        const m = { id: RD.rid('m'), kind: 'photo', url: '', title: '', thumb: data, w, h: hgt };
        if (ncReady()) { toast(`Nahrávam do cloudu ${k + 1}/${files.length}…`); try { m.url = await ncUpload(f, name); } catch (err) { toast('Vlastný cloud: ' + err.message + ' – fotka je uložená v scenári.'); } }
        out.push(m);
      } catch (err) { toast('Fotku sa nepodarilo načítať: ' + err.message); }
    }
    if (out.length) { cb(out); toast(out.length === 1 ? 'Fotka pridaná.' : `Pridané ${out.length} fotky.`); }
  }
  // ⌘V of a photo: into the scene (or the character) where the cursor is
  document.addEventListener('paste', (e) => {
    const files = imageFiles(e.clipboardData); if (!files.length) return;
    const blk = e.target.closest && e.target.closest('.blk'), per = e.target.closest && e.target.closest('.person');
    if (blk) { const f = findBlock(blk.dataset.id); if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); addPhotoFiles(files, `${f.d.label}_${f.b.title}`, (l) => { f.b.media.push(...l); commit(f.b); rerender(f.d, f.b); }); return; }
    if (per) { const q = doc.people.find((x) => x.id === per.dataset.id); if (!q) return; e.preventDefault(); e.stopImmediatePropagation(); addPhotoFiles(files.slice(0, 1), 'postava_' + q.name, (l) => { q.photo = l[0].thumb; commit(doc); renderMain(); }); }
  }, true);
  document.addEventListener('keydown', (e) => {   // ⌘V on a selected (active) scene that has no cursor in a text field
    if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'v') || !active) return;
    const t = e.target; if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (!navigator.clipboard || !navigator.clipboard.read) return;
    navigator.clipboard.read().then(async (items) => {
      const files = [];
      for (const it of items) { const ty = it.types.find((x) => /^image\//.test(x)); if (ty) files.push(new File([await it.getType(ty)], 'foto.' + ty.split('/')[1], { type: ty })); }
      const f = findBlock(active); if (!files.length || !f) return;
      addPhotoFiles(files, `${f.d.label}_${f.b.title}`, (l) => { f.b.media.push(...l); commit(f.b); rerender(f.d, f.b); });
    }).catch(() => {});
  });

  // photo → resized copy in the project (works offline, in PDF and Word) + original to Nextcloud (if set)
  let pickCb = null, pickName = '';
  function pickPhotos(cb, name) { pickCb = cb; pickName = name || 'foto'; const f = $('filePick'); f.multiple = true; f.value = ''; f.click(); }
  $('filePick').addEventListener('change', async (e) => {
    const files = [...e.target.files]; if (!files.length || !pickCb) return;
    const cb = pickCb; pickCb = null;
    addPhotoFiles(files, pickName, cb);
  });
  // HEIC / HEIF (fotky z iPhonu): Safari a iOS ich vedia čítať samy; Electron (Chromium) nie – vtedy sa pred spracovaním prevedú na JPEG knižnicou heic2any (načíta sa až pri prvom takom súbore)
  const isHeic = (f) => /^image\/hei[cf]/i.test(f.type || '') || /\.(heic|heif)$/i.test(f.name || '');
  let heicLib = null, heicQ = Promise.resolve();
  async function heicToJpeg(file, tmo) {
    if (!heicLib) heicLib = new Promise((ok, no) => { if (window.heic2any) return ok(window.heic2any); const sc = document.createElement('script'); sc.src = 'vendor/heic2any.min.js'; sc.onload = () => ok(window.heic2any); sc.onerror = () => no(new Error('Prevod HEIC sa nepodarilo načítať.')); document.head.append(sc); });
    const run = heicQ.then(async () => {      // po jednom – prevod je náročný na pamäť
      const nm = String(file.name || 'foto').replace(/\.(heic|heif)$/i, '') + '.jpg';
      if (Host.heicConvert) {                  // Mac: systémový prevod (zvláda aj HDR fotky z novších iPhonov)
        try { const b64 = await Host.heicConvert({ base64: Host.b64(new Uint8Array(await file.arrayBuffer())), max: 2400 }); return new File([b64ToBlob(b64, 'image/jpeg')], nm, { type: 'image/jpeg' }); } catch (_) {}
      }
      const conv = await heicLib;
      const out = await Promise.race([conv({ blob: file, toType: 'image/jpeg', quality: 0.9 }), new Promise((_, no) => setTimeout(() => no(new Error('prevod trval príliš dlho')), tmo || 45000))]);
      const blob = Array.isArray(out) ? out[0] : out;
      return new File([blob], nm, { type: 'image/jpeg' });
    });
    heicQ = run.catch(() => {});
    return run;
  }
  function shrink(file, max) {
    const load = (f) => new Promise((resolve, reject) => {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        { const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); }
        URL.revokeObjectURL(url);
        resolve({ data: c.toDataURL('image/jpeg', 0.86), w: c.width, hgt: c.height });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('neznámy formát obrázka')); };
      img.src = url;
    });
    return load(file).catch(async (e) => { if (!isHeic(file)) throw e; try { return await load(await heicToJpeg(file)); } catch (e2) { throw new Error('HEIC sa nepodarilo previesť: ' + e2.message); } });
  }
  // ---------- Nextcloud ----------
  // 1) account (recommended): server + user name + password (app password), remembered on this device (encrypted on the Mac)
  //    → the whole Nextcloud, links /f/<fileid> for the team, previews, uploads to the project folder
  // 2) public share of the project folder (…/s/KÓD) – the older way, still works
  let ncAcc = { server: '', user: '', key: '', type: 'nextcloud' };
  // favourite Nextcloud folders (e.g. one folder per scenario), remembered on this device
  // default folder on Nextcloud for everything the app creates there (Settings › Súbory a cloud › Predvolený priečinok)
  let ncRoot = '/RUNDOWN APPS';
  if (Host.prefGet) Host.prefGet({ key: 'ncSync' }).then((c) => { if (c && c.root && !/^\/?Rundown Companion\/?$/i.test(c.root)) ncRoot = '/' + String(c.root).split('/').filter(Boolean).join('/'); }).catch(() => {});
  let ncFav = [];
  const ncFavSave = () => Host.prefSet({ key: 'ncFav', value: ncFav }).catch(() => {});
  const ncFavName = (path) => path.split('/').filter(Boolean).pop() || 'Vlastný cloud';
  const ncUserMode = () => !!(ncAcc.server && ncAcc.user && ncAcc.key);
  const ncServer = () => ncAcc.server.trim().replace(/\/+$/, '').replace(/\/index\.php$/, '');
  const ncReady = () => (ncUserMode() && !!doc.nextcloud.dir) || !!doc.nextcloud.url;
  function ncParts() {
    const m = /^(https?:\/\/[^/]+(?:\/[^/]+)*?)\/(?:index\.php\/)?s\/([A-Za-z0-9]+)/.exec((doc.nextcloud.url || '').trim());
    if (!m) throw new Error('Odkaz na cloud nemá tvar https://…/s/KÓD');
    return { base: m[1], token: m[2] };
  }
  const ncEnc = (p) => p.split('/').map(encodeURIComponent).join('/');
  let ncMode = '';                       // public share: 'dav' (Nextcloud 29+) or 'webdav' (older)
  const ncAuth = () => {
    if (ncUserMode()) return 'Basic ' + btoa(unescape(encodeURIComponent(ncAcc.user + ':' + ncAcc.key)));
    const { token } = ncParts(); return 'Basic ' + btoa(token + ':' + (doc.nextcloud.password || ''));
  };
  async function ncReq(path, method, opts) {
    opts = opts || {};
    const hdr = Object.assign({ 'X-Requested-With': 'XMLHttpRequest', 'OCS-APIRequest': 'true' }, opts.headers || {});
    if (ncUserMode()) {
      return Host.http({ url: (ncAcc.type === 'webdav' ? ncServer() : `${ncServer()}/remote.php/dav/files/${encodeURIComponent(ncAcc.user)}`) + ncEnc(path), method, headers: Object.assign({ Authorization: ncAuth() }, hdr), body: opts.body, base64: opts.base64 });
    }
    const { base, token } = ncParts();
    const tryOne = async (mode) => {
      const url = mode === 'dav' ? `${base}/public.php/dav/files/${token}${ncEnc(path)}` : `${base}/public.php/webdav${ncEnc(path)}`;
      const h2 = mode === 'webdav' || doc.nextcloud.password ? Object.assign({ Authorization: ncAuth() }, hdr) : hdr;
      return Host.http({ url, method, headers: h2, body: opts.body, base64: opts.base64 });
    };
    if (ncMode) return tryOne(ncMode);
    const r = await tryOne('dav'); if (r.status >= 200 && r.status < 300) { ncMode = 'dav'; return r; }
    const r2 = await tryOne('webdav'); if (r2.status >= 200 && r2.status < 300) { ncMode = 'webdav'; return r2; }
    return r2.status === 404 ? r : r2;
  }
  const PROPFIND = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><d:getcontenttype/><d:getcontentlength/><d:getlastmodified/><d:resourcetype/><oc:fileid/></d:prop></d:propfind>';
  function ncParse(text, dir, self0) {
    const xml = new DOMParser().parseFromString(text, 'application/xml');
    const D = 'DAV:', OC = 'http://owncloud.org/ns', out = [];
    const tag = (el, n, ns) => { const x = el.getElementsByTagNameNS(ns || D, n)[0]; return x ? x.textContent : ''; };
    const resps = [...xml.getElementsByTagNameNS(D, 'response')];
    const hrefs = resps.map((x) => decodeURIComponent(tag(x, 'href')));
    const self = self0 ? '' : hrefs.reduce((a, b) => (a.length <= b.length ? a : b), hrefs[0] || '');
    resps.forEach((x, i) => {
      const href = hrefs[i]; if (href === self) return;
      const name = href.replace(/\/$/, '').split('/').pop();
      const folder = x.getElementsByTagNameNS(D, 'collection').length > 0;
      out.push({ name, folder, path: self0 ? dir : (dir.replace(/\/$/, '') + '/' + name), type: tag(x, 'getcontenttype'), size: Number(tag(x, 'getcontentlength')) || 0, mtime: Date.parse(tag(x, 'getlastmodified')) || 0, fileid: tag(x, 'fileid', OC) });
    });
    return out;
  }
  async function ncList(dir) {
    const r = await ncReq(dir.endsWith('/') ? dir : dir + '/', 'PROPFIND', { headers: { Depth: '1', 'Content-Type': 'application/xml' }, body: PROPFIND });
    if (r.status === 401 || r.status === 403) throw new Error(ncUserMode() ? 'Vlastný cloud odmietol prihlásenie – skontrolujte meno a heslo (pri dvojstupňovom overení použite heslo aplikácie).' : 'Vlastný cloud odmietol prístup – skontrolujte heslo zdieľania.');
    if (r.status === 404) throw new Error('Priečinok sa nenašiel.');
    if (r.status !== 207) throw new Error('Vlastný cloud neodpovedá (' + r.status + ') – skontrolujte adresu servera.');
    return ncParse(r.text, dir).sort((a, b) => (b.folder - a.folder) || a.name.localeCompare(b.name, 'sk', { numeric: true }));
  }
  async function ncStat(path) {
    const r = await ncReq(path, 'PROPFIND', { headers: { Depth: '0', 'Content-Type': 'application/xml' }, body: PROPFIND });
    return r.status === 207 ? ncParse(r.text, path, true)[0] || null : null;
  }
  const ncIsImg = (it) => /^image\//.test(it.type) || /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(it.name);
  const ncDirOf = (it) => (it.folder ? it.path : it.path.slice(0, it.path.lastIndexOf('/')) || '/');
  function ncLink(it, download) {
    if (ncUserMode()) {
      if (it.fileid) return `${ncServer()}/f/${it.fileid}`;
      return `${ncServer()}/apps/files/?dir=${encodeURIComponent(ncDirOf(it))}${it.folder ? '' : '&scrollto=' + encodeURIComponent(it.name)}`;
    }
    const { base, token } = ncParts();
    const dir = ncDirOf(it);
    if (it.folder) return `${base}/index.php/s/${token}?path=${encodeURIComponent(dir)}`;
    return download ? `${base}/index.php/s/${token}/download?path=${encodeURIComponent(dir)}&files=${encodeURIComponent(it.name)}`
      : `${base}/index.php/s/${token}?path=${encodeURIComponent(dir)}&openfile=true&scrollto=${encodeURIComponent(it.name)}`;
  }
  const b64ToBlob = (b64, type) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: type || 'application/octet-stream' });
  // preview image: Nextcloud's own preview first (small), the file itself as fallback
  const ncThumbs = new Map();
  // trvalá pamäť náhľadov (IndexedDB): kľúč = cloud + cesta + veľkosť + čas zmeny súboru → náhľad sa nesťahuje znova ani po zatvorení aplikácie
  const thDb = (() => { let p = null; return () => (p = p || new Promise((ok) => { try { const r = indexedDB.open('rd-thumbs', 1); r.onupgradeneeded = () => r.result.createObjectStore('th'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (_) { ok(null); } })); })();
  const thGet = async (k) => { const db = await thDb(); if (!db) return ''; return new Promise((ok) => { try { const q = db.transaction('th').objectStore('th').get(k); q.onsuccess = () => ok(q.result || ''); q.onerror = () => ok(''); } catch (_) { ok(''); } }); };
  const thPut = async (k, v) => { const db = await thDb(); if (!db || !v) return; try { db.transaction('th', 'readwrite').objectStore('th').put(v, k); } catch (_) {} };
  const thKey = (it, size) => [ncUserMode() ? ncServer() : (doc.nextcloud.url || ''), it.path, size, it.size || 0, it.mtime || 0].join('|');
  async function ncPreview(it, size) {
    const k = it.path + '|' + size; if (ncThumbs.has(k)) return ncThumbs.get(k);
    const p = (async () => {
      const pk = thKey(it, size), hit = await thGet(pk); if (hit) return hit;
      const done = (v) => { if (v) thPut(pk, v); return v; };
      try {
        let url, hdr = { Authorization: ncAuth() };
        if (ncUserMode()) url = `${ncServer()}/index.php/core/preview?fileId=${it.fileid}&x=${size}&y=${size}&a=1`;
        else { const { base, token } = ncParts(); url = `${base}/index.php/apps/files_sharing/publicpreview/${token}?file=${encodeURIComponent(it.path)}&x=${size}&y=${size}&a=1`; if (!doc.nextcloud.password) hdr = {}; }
        if (!ncUserMode() || it.fileid) {
          const r = await Host.http({ url, headers: hdr });
          if (r.status === 200 && /^image\//.test(r.type)) return done((await shrink(b64ToBlob(r.base64, r.type), size)).data);
        }
      } catch (_) {}
      if (it.size > 40e6) return '';
      const r = await ncReq(it.path, 'GET');
      if (r.status !== 200) return '';
      const blob = isHeic(it) ? new File([b64ToBlob(r.base64, it.type || r.type)], it.name, { type: 'image/heic' }) : b64ToBlob(r.base64, it.type || r.type);
      try { return done((await shrink(blob, size)).data); } catch (_) {}
      return '';
    })().then((v) => v, () => '');
    const lim = new Promise((ok) => setTimeout(() => ok(''), isHeic(it) ? 70000 : 40000));
    const pr = Promise.race([p, lim]);
    ncThumbs.set(k, pr);
    return pr;
  }
  // a few downloads at a time
  function limiter(n) { let act = 0; const q = []; const next = () => { if (act >= n || !q.length) return; act++; const [fn, res, rej] = q.shift(); fn().then(res, rej).finally(() => { act--; next(); }); }; return (fn) => new Promise((res, rej) => { q.push([fn, res, rej]); next(); }); }
  const ncLimit = limiter(4);
  // upload a photo / video into the project folder, returns the link for the scenario
  async function ncUpload(file, nameHint, dirIn) {
    const ext = (/\.([a-z0-9]+)$/i.exec(file.name) || [, 'jpg'])[1].toLowerCase();
    const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const safe = (nameHint + '_' + stamp).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 80);
    let dir = '/';
    if (dirIn && ncUserMode()) { dir = dirIn; await ncMkdirs(dir); }
    else if (ncUserMode()) {
      if (!doc.nextcloud.dir) { doc.nextcloud.dir = ncDefDir(); commit(doc); }
      dir = doc.nextcloud.dir; await ncMkdirs(dir);
    }
    const path = dir.replace(/\/$/, '') + '/' + `${safe}.${ext}`;
    const r = await ncReq(path, 'PUT', { headers: { 'Content-Type': file.type || 'application/octet-stream' }, base64: Host.b64(new Uint8Array(await file.arrayBuffer())) });
    if (r.status === 401 || r.status === 403) throw new Error(ncUserMode() ? 'nemáte právo zapisovať do priečinka projektu' : 'zdieľanie nepovoľuje nahrávanie (v cloude zapnite „Povoliť nahrávanie a úpravy“)');
    if (!(r.status >= 200 && r.status < 300)) throw new Error('nahrávanie zlyhalo (' + r.status + ')');
    const it = { name: path.split('/').pop(), path, folder: false };
    if (ncUserMode()) { const s = await ncStat(path).catch(() => null); if (s) it.fileid = s.fileid; }
    return ncLink(it, true);
  }

  // default folder of a scenario's files: /Rundown Companion/Podklady/<RELÁCIA>/<názov>
  const ncSafeSeg = (x) => String(x || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  function ncDefDir(title) {
    return ncRoot + '/01 LIBRARY/' + (ncSafeSeg(doc.show) || 'Bez relácie') + '/' + (ncSafeSeg(title != null ? title : doc.title) || 'Nový scenár') + '/PODKLADY';
  }
  const ncMade = new Set();
  async function ncMkdirs(dir) {
    const segs = dir.split('/').filter(Boolean); let cur = '';
    for (const s of segs) {
      cur += '/' + s; if (ncMade.has(cur)) continue;
      const r = await ncReq(cur + '/', 'MKCOL');
      if (!(r.status === 201 || r.status === 405 || (r.status >= 200 && r.status < 300))) throw new Error('priečinok sa nedá vytvoriť (' + r.status + ')');
      ncMade.add(cur);
    }
  }
  // new episode: choose / create the Nextcloud folder for its files
  function ncEpisodeSplash() {
    if (!ncUserMode() || doc.nextcloud.dir) return;
    const inp = h('input', { value: ncDefDir(doc.title || ''), style: 'width:100%' });
    const msg = h('p', { class: 'note-s' });
    dialog('Kam ukladať fotky a videá?', h('div', {},
      h('p', { class: 'note-s' }, 'Sem sa budú nahrávať všetky fotky a videá, ktoré počas písania pridáte, a tu sa otvorí prehliadač cloudu, v ktorom si súbory prezriete a pridáte. Zadajte priečinok (vytvorí sa, ak ešte neexistuje) alebo vyberte existujúci.'),
      inp, msg,
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => {
          const d = '/' + inp.value.split('/').map((x) => x.trim()).filter(Boolean).join('/');
          if (d === '/') { msg.textContent = 'Zadajte priečinok.'; return; }
          msg.textContent = 'Vytváram…'; msg.className = 'note-s';
          try { await ncMkdirs(d); } catch (e) { msg.textContent = 'Vlastný cloud: ' + e.message; msg.className = 'err'; return; }
          doc.nextcloud.dir = d; commit(doc); closeDialog(); toast('Priečinok epizódy: ' + d);
        } }, 'Vytvoriť a použiť'),
        h('button', { onclick: () => { closeDialog(); openNextcloud({ name: doc.title || 'subor' }); toast('Prejdite do priečinka a kliknite na „Priečinok projektu“.'); } }, 'Vybrať existujúci'),
        h('button', { onclick: closeDialog }, 'Neskôr'))));
    setTimeout(() => inp.focus(), 50);
  }

  // first run: where to log in (Nextcloud, AI) – once per device; Mapy.com is preset
  async function welcomeSplash() {
    let seen = false; try { seen = !!(await Host.prefGet({ key: 'welcome' })) || !!localStorage.getItem('rd.welcome'); } catch (_) {}
    if (seen || ncAcc.server || (prefs.ai && prefs.ai.key) || document.querySelector('#dlg:not([hidden])')) return;
    const done = () => { try { localStorage.setItem('rd.welcome', '1'); } catch (_) {} Host.prefSet({ key: 'welcome', value: Date.now() }).catch(() => {}); };
    const row = (icon, t, d, btn, fn) => h('div', { class: 'wl-row' }, h('div', { class: 'wl-ic' }, ico(icon)), h('div', { class: 'wl-t' }, h('b', {}, t), h('p', { class: 'note-s' }, d)), h('button', { onclick: () => { done(); closeDialog(); fn(); } }, btn));
    done();   // once – also when closed with ×
    dialog('Vitajte v Rundown Companion', h('div', { class: 'welcome' },
      h('p', {}, 'Pred prvou prácou sa oplatí prihlásiť do služieb, s ktorými aplikácia spolupracuje. Všetko sa dá zmeniť neskôr v Nastaveniach; heslá a kľúče ostávajú zašifrované v tomto zariadení.'),
      row('cloud', 'Vlastný cloud', 'Fotky a súbory epizód, synchronizácia a záloha knižníc.', 'Prihlásiť', () => ncSetup()),
      row('spark', 'AI na scenáre', 'Vytvoriť cez AI, Scenár lite – kľúč pre Google Gemini, Groq alebo inú AI.', 'Zadať kľúč', () => openSettings('ai')),
      row('route', 'Mapy.com', 'Trasy a časy presunov v dispozíciách – kľúč je prednastavený.', 'Nastavenia', () => openSettings()),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { done(); closeDialog(); } }, 'Začať'))));
  }

  // First run (a new user / a new computer): where the libraries live – Nextcloud (pulls the team's RUNDOWN APPS), the Nextcloud desktop app folder, iCloud or only this computer.
  // Shown once; also from Nastavenia › Pomoc. Never for someone who already works (a chosen storage, a login or scenarios).
  async function firstRunWizard(force) {
    if (!Host.storageSet) return;
    const mark = () => { try { localStorage.setItem('rd.welcome2', '1'); } catch (_) {} Host.prefSet({ key: 'welcome2', value: Date.now() }).catch(() => {}); };
    if (!force) {
      let seen = false; try { seen = !!(await Host.prefGet({ key: 'welcome2' })) || !!localStorage.getItem('rd.welcome2'); } catch (_) {}
      if (seen || document.querySelector('#dlg:not([hidden])')) return;
      let busy = ncUserMode();
      try { const pd = await Host.projDir(); if (pd && pd.storage) busy = true; } catch (_) {}
      try { const t = await Host.libTree(); if (t.some((l) => (l.files || []).length)) busy = true; } catch (_) {}
      if (busy) { mark(); return; }
    }
    mark();
    let nca = {}, bk = {}; try { nca = (Host.ncClient && await Host.ncClient()) || {}; } catch (_) {} try { bk = (Host.backupStatus && await Host.backupStatus()) || {}; } catch (_) {}
    const W = { srv: ncAcc.server || '', usr: ncAcc.user || '', pw: '', root: '/RUNDOWN APPS', found: null, libs: [], err: '' };
    const dots = (n) => h('div', { class: 'wz-dots' }, ...[0, 1, 2].map((i) => h('i', { class: i === n ? 'on' : '' })));
    const card = (icon, t, d, fn, off) => h('button', { class: 'wz-card', disabled: !!off, onclick: fn }, h('div', { class: 'wl-ic' }, ico(icon)), h('div', { class: 'wl-t' }, h('b', {}, t), h('p', { class: 'note-s' }, d)));
    const skip = h('button', { onclick: closeDialog }, 'Preskočiť – nastavím neskôr');
    const stepWelcome = () => dialog('Vitajte v Rundown Companion', h('div', { class: 'welcome' }, dots(0),
      h('p', {}, 'Za pár minút si nastavíte, kde budú vaše knižnice a scenáre. Ak sa pripájate do tímu, ktorý už má v cloude priečinok RUNDOWN APPS, appka si z neho hneď stiahne knižnice a uvidíte presne to isté ako kolegovia.'),
      h('ol', { class: 'note-s steps' }, h('li', {}, 'Vyberiete úložisko (Vlastný cloud, iCloud alebo len tento počítač).'), h('li', {}, 'Prihlásite sa (pri cloude).'), h('li', {}, 'Appka stiahne knižnice a môžete pracovať.')),
      h('p', { class: 'note-s' }, 'Všetko sa dá neskôr zmeniť v Nastaveniach › Súbory a cloud. Hesla ostávajú zašifrované iba v tomto zariadení.'),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: stepWhere }, 'Začať'), skip)));
    const finish = async (msg) => {
      try { await libRefresh(); } catch (_) {}
      const names = (await Host.libTree().catch(() => [])).filter((l) => !l.archive);
      dialog('Hotovo', h('div', { class: 'welcome' }, dots(2), h('p', {}, msg),
        names.length ? h('div', {}, h('b', {}, 'Knižnice, ktoré vidíte:'), h('ul', { class: 'note-s' }, names.map((l) => h('li', {}, `${l.name} – ${(l.files || []).length} scenárov`)))) : h('p', { class: 'note-s' }, 'Zatiaľ tu nie je žiadna knižnica – založíte ju tlačidlom „Nová knižnica“ alebo prvým scenárom.'),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); go('projects'); } }, 'Otvoriť knižnice'), h('button', { onclick: closeDialog }, 'Zavrieť'))));
    };
    const useStorage = async (v, label) => {
      const PG = progress(label); dialog('Nastavujem úložisko…', h('div', {}, PG.el)); PG.set(label, null);
      try { await Host.storageSet({ value: v }); if (Host.syncNow && v !== 'ncapp') { PG.set('Sťahujem knižnice…', null); try { syncSt = await Host.syncNow(); } catch (_) {} } await finish(`Úložisko je nastavené.${syncSt && v === 'nextcloud' ? ' ' + syncText(syncSt) : ''}`); }
      catch (e) { dialog('Nepodarilo sa', h('div', {}, h('p', { class: 'err' }, ipcErr(e)), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: stepWhere }, 'Späť'), skip))); }
    };
    const stepWhere = () => dialog('Kde budú vaše knižnice?', h('div', { class: 'welcome' }, dots(1),
      card('cloud', 'Vlastný cloud – tím', 'Prihlásite sa do cloudu. Ak tam už je priečinok RUNDOWN APPS, appka z neho stiahne knižnice a bude ich držať zhodné s ostatnými.', stepNc),
      nca.local && !nca.vfs ? card('folder', 'Aplikácia cloud v tomto počítači', `Našiel som priečinok RUNDOWN APPS, ktorý už synchronizuje aplikácia cloud (${nca.local}). Použijem ho priamo.`, () => useStorage('ncapp', 'Pripájam priečinok aplikácie cloud…')) : null,
      bk.icloud ? card('cloud', 'iCloud Drive', 'Knižnice budú v iCloud Drive (priečinok Rundown Companion) – vidí ich aj iPhone a iPad.', () => useStorage('icloud', 'Nastavujem iCloud…')) : null,
      card('box', 'Iba tento počítač', 'Všetko ostane v priečinku projektov v tomto počítači. Vlastný cloud môžete pridať kedykoľvek neskôr.', async () => { await finish('Pracujete lokálne – knižnice sú v priečinku projektov tohto počítača. Vlastný cloud pridáte v Nastaveniach › Súbory a cloud.'); }),
      h('div', { class: 'btns' }, h('button', { onclick: stepWelcome }, 'Späť'), skip)));
    const stepNc = () => {
      const srv = h('input', { value: W.srv, placeholder: 'https://cloud.vasa-firma.sk', style: 'width:100%', oninput: (e) => { W.srv = e.target.value; } });
      const usr = h('input', { value: W.usr, placeholder: 'prihlasovacie meno', autocapitalize: 'off', spellcheck: 'false', style: 'width:100%', oninput: (e) => { W.usr = e.target.value; } });
      const pw = h('input', { type: 'password', value: W.pw, placeholder: 'heslo aplikácie', style: 'width:100%', oninput: (e) => { W.pw = e.target.value; } });
      const msg = h('p', { class: 'note-s' }, W.err); if (W.err) msg.className = 'err';
      dialog('Prihlásenie do cloudu', h('div', { class: 'welcome' }, dots(1),
        h('p', { class: 'note-s' }, 'Zadajte adresu cloudu a svoje meno. Namiesto hesla použite „heslo aplikácie“ – bezpečnejšie je a funguje aj pri dvojstupňovom overení:'),
        h('ol', { class: 'note-s steps' }, h('li', {}, 'Otvorte cloud v prehliadači a prihláste sa.'), h('li', {}, 'Vpravo hore váš profil › Nastavenia › Zabezpečenie.'), h('li', {}, 'Dole „Zariadenia a relácie“ › názov „Rundown Companion“ › Vytvoriť nové heslo aplikácie.'), h('li', {}, 'Skopírované heslo vložte sem.')),
        h('div', { class: 'grid2' }, h('label', {}, 'Adresa servera'), srv, h('label', {}, 'Meno'), usr, h('label', {}, 'Heslo aplikácie'), pw), msg,
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async (ev) => {
          const b = ev.currentTarget; let sv = srv.value.trim().replace(/\/+$/, ''); if (!sv || !usr.value.trim() || !pw.value) { msg.textContent = 'Vyplňte adresu, meno aj heslo.'; msg.className = 'err'; return; }
          if (!/^https?:\/\//i.test(sv)) sv = 'https://' + sv;
          Object.assign(W, { srv: sv, usr: usr.value.trim(), pw: pw.value, err: '' }); b.disabled = true; msg.textContent = 'Overujem prihlásenie a hľadám RUNDOWN APPS…'; msg.className = 'note-s';
          const keep = ncAcc; ncAcc = { server: W.srv, user: W.usr, key: W.pw }; ncMode = '';
          try {
            const root = await ncList('/');
            const hit = root.find((x) => x.folder && /^rundown apps$/i.test(x.name));
            W.found = !!hit; W.root = hit ? hit.path.replace(/\/$/, '') : '/RUNDOWN APPS'; W.libs = [];
            if (hit) { try { const l = await ncList(W.root + '/01 LIBRARY'); W.libs = l.filter((x) => x.folder).map((x) => x.name); } catch (_) {} }
            stepFound();
          } catch (e) { ncAcc = keep; W.err = e.message; b.disabled = false; msg.textContent = e.message; msg.className = 'err'; }
        } }, 'Overiť a pokračovať'), h('button', { onclick: stepWhere }, 'Späť'), skip)));
      setTimeout(() => (W.srv ? pw : srv).focus(), 50);
    };
    const stepFound = () => dialog(W.found ? 'Našiel som váš RUNDOWN APPS' : 'Prihlásenie funguje', h('div', { class: 'welcome' }, dots(1),
      W.found ? h('div', {}, h('p', {}, `V cloude je priečinok ${W.root}.`), W.libs.length ? h('div', {}, h('b', {}, 'Knižnice, ktoré sa stiahnu:'), h('ul', { class: 'note-s' }, W.libs.map((n) => h('li', {}, n)))) : h('p', { class: 'note-s' }, 'Zatiaľ v ňom nie sú žiadne knižnice – naplnia sa, keď ich niekto založí.'),
        h('p', { class: 'note-s' }, 'Pripojením dostanete rovnaké knižnice a scenáre ako ostatní a zmeny sa budú zlučovať.'))
        : h('p', {}, 'Priečinok RUNDOWN APPS na tomto cloude ešte nie je. Založí sa pri prvom uložení. Ak ho máte pod iným názvom alebo v podpriečinku, vyberte ho nižšie.'),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => {
          const PG = progress('Pripájam…'); dialog('Pripájam cloud…', h('div', {}, PG.el)); PG.set('Ukladám prihlásenie…', null);
          try {
            await Host.prefSet({ key: 'nc', value: { server: ncAcc.server, user: ncAcc.user, key: ncAcc.key, type: ncAcc.type } });
            ncRoot = W.root; await Host.prefSet({ key: 'ncSync', value: { on: true, root: W.root, libs: [] } });
            await useStorage('nextcloud', 'Sťahujem knižnice z cloudu…');
          } catch (e) { dialog('Nepodarilo sa', h('div', {}, h('p', { class: 'err' }, ipcErr(e)), h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: stepNc }, 'Späť'), skip))); }
        } }, W.found ? 'Pripojiť a stiahnuť knižnice' : 'Pripojiť'),
        h('button', { onclick: async () => { const p = await ncPickFolder('Priečinok RUNDOWN APPS v cloude', W.root.split('/').slice(0, -1).join('/') || '/'); if (p) { W.root = p; W.found = true; try { const l = await ncList(p + '/01 LIBRARY'); W.libs = l.filter((x) => x.folder).map((x) => x.name); } catch (_) { W.libs = []; } } stepFound(); } }, 'Vybrať iný priečinok…'),
        h('button', { onclick: stepNc }, 'Späť'))));
    stepWelcome();
  }

  // login: server, user, password – remembered on this device
  function ncSetup(after) {
    const typ = h('select', { style: 'width:100%' }, ...[['nextcloud', 'Nextcloud'], ['owncloud', 'ownCloud'], ['webdav', 'Iný cloud s WebDAV (Synology, Seafile, pCloud…)']].map(([v, l]) => h('option', { value: v, selected: (ncAcc.type || 'nextcloud') === v }, l)));
    const tnote = h('p', { class: 'note-s' });
    const tsync = () => { tnote.textContent = typ.value === 'webdav' ? 'Zadajte celú WebDAV adresu (napr. https://nas.firma.sk/webdav). Zdieľané odkazy a živé náhľady fungujú naplno iba v Nextcloude a ownCloude.' : 'iCloud, Disk Google a Dropbox WebDAV nemajú – ich odkazy vkladajte cez „Odkaz“ (schránka).'; };
    typ.addEventListener('change', tsync); tsync();
    const srv = h('input', { value: ncAcc.server, placeholder: 'https://cloud.vasa-firma.sk', style: 'width:100%' });
    const usr = h('input', { value: ncAcc.user, placeholder: 'prihlasovacie meno', style: 'width:100%', autocapitalize: 'off', spellcheck: 'false' });
    const pw = h('input', { type: 'password', value: ncAcc.key, placeholder: 'heslo (alebo heslo aplikácie)', style: 'width:100%' });
    const shr = h('input', { value: doc.nextcloud.url, placeholder: 'https://…/s/KÓD (nepovinné)', style: 'width:100%' });
    const spw = h('input', { type: 'password', value: doc.nextcloud.password, placeholder: 'heslo zdieľania (ak je)', style: 'width:100%' });
    const msg = h('p', { class: 'note-s' });
    const save = async (test) => {
      ncAcc = { server: srv.value.trim().replace(/\/+$/, ''), user: usr.value.trim(), key: pw.value, type: typ.value };
      if (ncAcc.server && !/^https?:\/\//i.test(ncAcc.server)) ncAcc.server = 'https://' + ncAcc.server;
      doc.nextcloud.url = shr.value.trim(); doc.nextcloud.password = spw.value; ncMode = ''; ncThumbs.clear();
      if (test && (ncUserMode() || doc.nextcloud.url)) {
        msg.textContent = 'Overujem…'; msg.className = 'note-s';
        try { await ncList('/'); } catch (e) { msg.textContent = e.message; msg.className = 'err'; return false; }
      }
      await Host.prefSet({ key: 'nc', value: { server: ncAcc.server, user: ncAcc.user, key: ncAcc.key, type: ncAcc.type } }).catch(() => {});
      commit(doc); return true;
    };
    dialog('Vlastný cloud – prihlásenie', h('div', {},
      h('p', { class: 'note-s' }, 'Zadajte adresu vášho cloudu, meno a heslo. Aplikácia si ich zapamätá v tomto zariadení (heslo je zašifrované) a potom si fotky a súbory vyberáte priamo z cloudu. Ak máte zapnuté dvojstupňové overenie, v cloude si vytvorte heslo aplikácie (Nastavenia › Zabezpečenie).'),
      h('div', { class: 'grid2' }, h('label', {}, 'Typ cloudu'), typ, h('label', {}, 'Adresa servera'), srv, h('label', {}, 'Meno'), usr, h('label', {}, 'Heslo'), pw),
      h('details', { style: 'margin-top:12px' }, h('summary', { class: 'note-s', style: 'cursor:pointer' }, 'Alebo iba zdieľaný odkaz na priečinok projektu (bez prihlásenia)'),
        h('div', { class: 'grid2', style: 'margin-top:8px' }, h('label', {}, 'Odkaz'), shr, h('label', {}, 'Heslo zdieľania'), spw)),
      tnote, msg,
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { if (await save(true)) { closeDialog(); toast('Vlastný cloud je pripojený.'); if (after) after(); } } }, 'Prihlásiť a pokračovať'),
        ncAcc.server ? h('button', { class: 'dng', onclick: async () => { ncAcc = { server: '', user: '', key: '', type: 'nextcloud' }; await Host.prefSet({ key: 'nc', value: null }).catch(() => {}); closeDialog(); toast('Odhlásené z cloudu.'); } }, 'Odhlásiť') : null,
        h('button', { onclick: closeDialog }, 'Zrušiť'))));
    setTimeout(() => (ncAcc.server ? pw : srv).focus(), 50);
  }

  // the browser. opts.onPhotos(list of media), opts.onLinks(list of media), opts.name = hint for uploaded file names, opts.pickOne
  function openNextcloud(opts) {
    if (!ncUserMode() && !doc.nextcloud.url) { ncSetup(() => openNextcloud(opts)); return; }
    if (!ncUserMode()) { try { ncParts(); } catch (e) { toast(e.message); ncSetup(() => openNextcloud(opts)); return; } }
    const key = 'rd.nc.dir.' + (ncUserMode() ? 'u.' : '') + doc.id;
    let dir = (ncUserMode() && doc.nextcloud.dir) || localStorage.getItem(key) || ncRoot;
    const sel = new Map();
    const crumbs = h('div', { class: 'nc-crumbs' });
    const grid = h('div', { class: 'nc-grid' });
    const status = h('span', { class: 'note-s' });
    const upl = h('input', { type: 'file', multiple: true, hidden: true });
    const addPhotos = h('button', { class: 'pri', disabled: true }, 'Pridať fotky');
    const addLinks = h('button', { disabled: true }, 'Pridať ako odkaz');
    const curLink = h('button', { title: 'Pridá odkaz na tento priečinok' }, ico('link', 'Odkaz na priečinok'));
    const upBtn = h('button', { title: 'Nahrať súbory do tohto priečinka', onclick: () => { upl.value = ''; upl.click(); } }, ico('import', 'Nahrať sem'));
    const projBtn = ncUserMode() ? h('button', { title: 'Sem sa budú nahrávať fotky pridané do scenára a tu sa prehliadač otvorí', onclick: () => { doc.nextcloud.dir = dir; commit(doc); projBtn.classList.add('on'); toast('Priečinok projektu: ' + dir); } }, ico('folder', 'Priečinok projektu')) : null;
    const web = h('button', { title: 'Otvoriť v prehliadači', onclick: () => Host.openUrl({ url: ncLink({ folder: true, path: dir, name: '' }) }) }, ico('open'));
    const gear = h('button', { title: 'Prihlásenie do cloudu', onclick: () => ncSetup(() => openNextcloud(opts)) }, ico('gear'));
    const favs = h('div', { class: 'nc-favs' });
    const drawFavs = () => {
      favs.innerHTML = ''; if (!ncUserMode()) { favs.hidden = true; return; }
      const list = ncFav.slice(); if (doc.nextcloud.dir && !list.some((f) => f.path === doc.nextcloud.dir)) list.unshift({ path: doc.nextcloud.dir, name: ncFavName(doc.nextcloud.dir), proj: true });
      favs.hidden = !list.length;
      favs.append(h('span', { class: 'lab' }, ico('star'), 'Obľúbené'));
      for (const f of list) {
        const c = h('span', { class: 'chip' + (f.path === dir ? ' on' : ''), role: 'button', title: f.path + (f.proj ? ' – priečinok tohto scenára' : ''), onclick: (e) => { if (!e.target.classList.contains('cx')) load(f.path); } }, (f.proj ? '◆ ' : '') + f.name);
        if (!f.proj) c.append(h('span', { class: 'cx', title: 'Odobrať z obľúbených', onclick: () => { ncFav = ncFav.filter((x) => x.path !== f.path); ncFavSave(); drawFavs(); upFav(); } }, '×'));
        favs.append(c);
      }
      icons(favs);
    };
    const favBtn = ncUserMode() ? h('button', { title: 'Pridať tento priečinok do obľúbených / odobrať', onclick: () => {
      const i = ncFav.findIndex((f) => f.path === dir);
      if (i >= 0) ncFav.splice(i, 1); else ncFav.push({ path: dir, name: ncFavName(dir) });
      ncFavSave(); drawFavs(); upFav(); toast(i >= 0 ? 'Odobraté z obľúbených.' : 'Pridané do obľúbených: ' + ncFavName(dir));
    } }, ico('star')) : null;
    const upFav = () => { if (favBtn) favBtn.classList.toggle('on', ncFav.some((f) => f.path === dir)); };
    const upd = () => {
      const ph = [...sel.values()].filter((x) => !x.folder && ncIsImg(x)).length;
      addPhotos.disabled = !ph || !opts.onPhotos; addPhotos.textContent = ph ? `Pridať ${ph} ${ph === 1 ? 'fotku' : ph < 5 ? 'fotky' : 'fotiek'}` : 'Pridať fotky';
      addLinks.disabled = !sel.size || !opts.onLinks; addLinks.textContent = opts.pickOne ? 'Vybrať' : sel.size ? `Pridať ${sel.size} ako ${sel.size === 1 ? 'odkaz' : 'odkazy'}` : 'Pridať ako odkaz';
    };
    let curItems = [], searchRun = 0;
    function drawItems(items, emptyMsg) {
      grid.innerHTML = '';
      if (!items.length) grid.append(h('p', { class: 'note-s' }, emptyMsg || 'Priečinok je prázdny – nahrajte sem súbory tlačidlom Nahrať sem.'));
      const io = new IntersectionObserver((ents) => { for (const en of ents) if (en.isIntersecting) { io.unobserve(en.target); en.target._load(); } }, { root: grid, rootMargin: '200px' });
      for (const it of items) {
        const img = ncIsImg(it);
        const cell = h('div', { class: 'nc-it' + (it.folder ? ' dir' : img ? ' img' : ' file'), title: it.path || it.name });
        const pic = h('div', { class: 'nc-pic' }, it.folder ? ico('folder') : img ? h('span', { class: 'ld' }) : ico(/\.(mp4|mov|m4v|mxf|avi)$/i.test(it.name) ? 'film' : 'doc'));
        cell.append(pic, h('div', { class: 'nc-n' }, it.name));
        if (img) { cell._load = () => ncLimit(() => ncPreview(it, 320)).then((src) => { pic.innerHTML = ''; if (src) pic.append(h('img', { src })); else { pic.append(ico('photo')); if (isHeic(it)) { pic.append(h('div', { class: 'muted', style: 'font-size:10px;margin-top:2px' }, 'HEIC – bez náhľadu')); pic.title = 'Náhľad HEIC sa nepodarilo vytvoriť, fotku možno aj tak pridať.'; } } icons(pic); }); io.observe(cell); }
        cell.addEventListener('click', (e) => {
          if (it.folder && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.target.closest('.nc-chk')) { load(it.path); return; }
          if (opts.pickOne) { sel.clear(); grid.querySelectorAll('.nc-it.on').forEach((x) => x.classList.remove('on')); }
          if (sel.has(it.path)) sel.delete(it.path); else sel.set(it.path, it);
          cell.classList.toggle('on', sel.has(it.path)); upd();
        });
        if (it.folder) cell.append(h('span', { class: 'nc-chk', title: 'Označiť priečinok (pre odkaz)' }, '✓'));
        if (img && opts.onPhotos) cell.addEventListener('dblclick', () => { sel.clear(); sel.set(it.path, it); addPhotos.click(); });
        grid.append(cell);
      }
      icons(grid);
    }
    async function load(d) {
      dir = d || '/'; sel.clear(); upd();
      try { localStorage.setItem(key, dir); } catch (_) {}
      if (projBtn) projBtn.classList.toggle('on', doc.nextcloud.dir === dir);
      upFav(); drawFavs();
      crumbs.innerHTML = '';
      const parts = dir.split('/').filter(Boolean);
      crumbs.append(h('button', { onclick: () => load('/') }, ico('cloud', ncUserMode() ? 'Vlastný cloud' : 'Projekt')));
      parts.forEach((p, i) => crumbs.append(h('span', {}, '›'), h('button', { onclick: () => load('/' + parts.slice(0, i + 1).join('/')) }, p)));
      grid.innerHTML = ''; grid.append(h('p', { class: 'note-s' }, 'Načítavam…'));
      let items;
      try { items = await ncList(dir); } catch (e) { grid.innerHTML = ''; grid.append(h('p', { class: 'err' }, e.message), h('button', { onclick: () => ncSetup(() => openNextcloud(opts)) }, 'Prihlásenie…')); return; }
      curItems = items; searchQ.value = ''; drawItems(items);
    }
    addPhotos.addEventListener('click', async () => {
      const list = [...sel.values()].filter((x) => !x.folder && ncIsImg(x)); if (!list.length) return;
      addPhotos.disabled = true; const out = [];
      for (let i = 0; i < list.length; i++) {
        const it = list[i]; status.textContent = `Pripravujem fotku ${i + 1} z ${list.length}…`;
        let thumb = '';
        try { const r = await ncReq(it.path, 'GET'); if (r.status === 200) thumb = (await shrink(b64ToBlob(r.base64, it.type || r.type), 1400)).data; } catch (_) {}
        if (!thumb) thumb = await ncPreview(it, 1024).catch(() => '');      // e.g. HEIC – Nextcloud's preview
        out.push({ id: RD.rid('m'), kind: 'photo', url: ncLink(it, true), title: it.name.replace(/\.[^.]+$/, ''), thumb });
      }
      status.textContent = ''; closeDialog(); opts.onPhotos(out);
      toast(`Pridané ${out.length} ${out.length === 1 ? 'fotka' : out.length < 5 ? 'fotky' : 'fotiek'} z cloudu.`);
    });
    addLinks.addEventListener('click', () => {
      const out = [...sel.values()].map((it) => ({ id: RD.rid('m'), kind: 'link', url: ncLink(it, false), title: it.folder ? 'Vlastný cloud › ' + it.name : it.name }));
      closeDialog(); opts.onLinks(out); if (!opts.pickOne) toast('Odkazy pridané.');
    });
    curLink.addEventListener('click', () => { const nm = dir === '/' ? 'Vlastný cloud' : 'Vlastný cloud › ' + dir.split('/').filter(Boolean).pop(); ncStat(dir).catch(() => null).then((s) => { closeDialog(); opts.onLinks([{ id: RD.rid('m'), kind: 'link', url: ncLink(Object.assign({ folder: true, path: dir, name: '' }, s ? { fileid: s.fileid } : {})), title: nm }]); toast('Odkaz na priečinok pridaný.'); }); });
    upl.addEventListener('change', async () => {
      const files = [...upl.files]; if (!files.length) return;
      for (let i = 0; i < files.length; i++) {
        status.textContent = `Nahrávam ${i + 1} z ${files.length}…`;
        try {
          const r = await ncReq(dir.replace(/\/$/, '') + '/' + files[i].name, 'PUT', { headers: { 'Content-Type': files[i].type || 'application/octet-stream' }, base64: Host.b64(new Uint8Array(await files[i].arrayBuffer())) });
          if (r.status === 401 || r.status === 403) throw new Error('nemáte právo nahrávať do tohto priečinka');
          if (!(r.status >= 200 && r.status < 300)) throw new Error('chyba ' + r.status);
        } catch (e) { toast(`${files[i].name}: ${e.message}`); }
      }
      status.textContent = ''; ncThumbs.clear(); load(dir);
    });
    if (!opts.onLinks || opts.pickOne) curLink.hidden = true;
    const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const searchQ = h('input', { type: 'search', class: 'nc-q', placeholder: 'Hľadať (Enter = aj v podpriečinkoch)', style: 'min-width:180px;flex:1', oninput: () => { searchRun++; const q = fold(searchQ.value.trim()); sel.clear(); upd(); drawItems(q ? curItems.filter((it) => fold(it.name).includes(q)) : curItems, 'V tomto priečinku nič nezodpovedá. Enter hľadá aj v podpriečinkoch.'); } });
    searchQ.addEventListener('keydown', async (e) => {
      if (e.key !== 'Enter') return; const q = fold(searchQ.value.trim()); if (!q) return;
      const run = ++searchRun, found = [], queue = [dir]; let seen = 0;
      sel.clear(); upd();
      while (queue.length && run === searchRun && seen < 300 && found.length < 300) {
        const d = queue.shift(); seen++;
        status.textContent = `Hľadám… ${found.length} nájdených (${seen} priečinkov)`;
        let list = []; try { list = await ncList(d); } catch (_) { continue; }
        for (const it of list) { if (it.folder) queue.push(it.path); if (fold(it.name).includes(q)) found.push(it); }
      }
      if (run !== searchRun) return;
      status.textContent = queue.length ? `Hľadanie skončilo po ${seen} priečinkoch.` : '';
      drawItems(found.map((it) => Object.assign({}, it, { name: it.name })), 'Nič sa nenašlo.');
    });
    dialog('Vlastný cloud', h('div', { class: 'nc' },
      h('div', { class: 'nc-bar' }, crumbs, h('span', { class: 'grow' }), favBtn, projBtn, upBtn, curLink, web, gear),
      h('div', { style: 'display:flex;margin:6px 0' }, searchQ), favs, grid, upl,
      h('div', { class: 'btns nc-foot' }, opts.onPhotos ? addPhotos : null, opts.onLinks ? addLinks : null, status, h('span', { class: 'grow' }),
        h('span', { class: 'note-s' }, 'Klik = označiť · priečinok otvoríte klikom'), h('button', { onclick: closeDialog }, 'Zavrieť'))), true);
    load(dir);
  }

  // production days: name + date from a small pop-up calendar; as many days as you like (they are the days of the scenario)
  const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const MONTHS = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
  // dátumy z harmonogramu (kalendára) knižnice: výroby, ktoré sedia na názov tohto scenára, sú hore
  async function planPick(onPick) {
    const L = libMetas[actLib().toLowerCase()], files = ((L && L.files) || []).filter((f) => f.kind === 'plan');
    const mine = [], other = [];
    for (const f of files) {
      try {
        const p = RD.normalize(await Host.archiveRead({ path: f.path })); if (!p.plan) continue;
        const P = p.plan, ent = RDPlan.expand(P).entries;
        for (const e of ent) {
          const q = P.prods.find((x) => x.id === e.prod) || {};
          (RDPlan.docsFor(q, 'scen', [{ kind: 'scen', title: doc.title, name: doc.title }]).length ? mine : other).push(e);
        }
      } catch (_) {}
    }
    if (!mine.length && !other.length) { toast('V knižnici nie je kalendár s výrobami a dátumami.'); return; }
    const box = h('div', { class: 'card' });
    const list = (arr, title) => {
      if (!arr.length) return;
      box.append(h('h3', {}, title));
      arr.sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((e) => box.append(h('button', { class: 'plpick', style: 'display:flex;gap:12px;width:100%;text-align:left;margin:2px 0', onclick: () => { closeDialog(); onPick(e.date); } },
        h('b', {}, RDPlan.fmt(e.date)), h('span', {}, [e.code, e.name].filter(Boolean).join(' · ')))));
    };
    list(mine, 'Výroba tohto scenára'); list(other, mine.length ? 'Ostatné výroby' : 'Výroby v kalendári');
    dialog('Dátum z kalendára', box, false);
  }
  function miniCal(anchor, value, onPick) {
    document.querySelectorAll('.minical').forEach((m) => m.remove());
    const used = new Map(doc.days.filter((d) => d.date).map((d) => [d.date, d.label]));
    const t0 = value ? new Date(value + 'T12:00:00') : (() => { const l = doc.days.map((d) => d.date).filter(Boolean).sort().pop(); return l ? new Date(l + 'T12:00:00') : new Date(); })();
    let month = new Date(t0.getFullYear(), t0.getMonth(), 1);
    const box = h('div', { class: 'minical cal', onclick: (e) => e.stopPropagation() });
    const draw = () => {
      box.innerHTML = '';
      const today = isoOf(new Date());
      const grid = h('div', { class: 'calg' }, ['po', 'ut', 'st', 'št', 'pi', 'so', 'ne'].map((w) => h('span', { class: 'cw' }, w)));
      const first = new Date(month), lead = (first.getDay() + 6) % 7;
      for (let k = 0; k < lead; k++) grid.append(h('span'));
      for (let d = new Date(first); d.getMonth() === first.getMonth(); d.setDate(d.getDate() + 1)) {
        const v = isoOf(d), lab = used.get(v);
        grid.append(h('button', { class: 'cd' + (v === value ? ' on' : lab ? ' used' : '') + (v === today ? ' today' : '') + (d.getDay() % 6 === 0 ? ' we' : ''), title: lab || '', onclick: () => { close(); onPick(v); } }, String(d.getDate()), lab ? h('small', {}, lab.replace(/^DEŇ\s*/i, 'D')) : null));
      }
      const mv = (k) => { month = new Date(month.getFullYear(), month.getMonth() + k, 1); draw(); };
      box.append(h('div', { class: 'calh' }, h('button', { class: 'ib', title: 'Predošlý mesiac', onclick: () => mv(-1) }, '‹'), h('b', {}, `${MONTHS[month.getMonth()]} ${month.getFullYear()}`), h('button', { class: 'ib', title: 'Ďalší mesiac', onclick: () => mv(1) }, '›')), grid);
      if (value) box.append(h('button', { class: 'lnk', onclick: () => { close(); onPick(''); } }, 'Zrušiť dátum'));
    };
    const close = () => { box.remove(); document.removeEventListener('click', close); };
    draw(); document.body.append(box);
    const r = anchor.getBoundingClientRect();
    box.style.left = Math.max(6, Math.min(r.left, innerWidth - box.offsetWidth - 6)) + 'px';
    box.style.top = (r.bottom + box.offsetHeight + 6 > innerHeight ? Math.max(6, r.top - box.offsetHeight - 4) : r.bottom + 4) + 'px';
    setTimeout(() => document.addEventListener('click', close), 0);
  }
  function removeDay(d, after) {
    const i = doc.days.indexOf(d); if (i < 0) return;
    const copy = JSON.stringify(d); doc.days.splice(i, 1); (doc.gone = doc.gone || {})[d.id] = Date.now(); if (!doc.days.length) doc.days.push(RD.newDay('DEŇ 0'));
    commit(null); if (after) after();
    toast(`Blok/deň „${d.label}“ vymazaný${d.blocks.length ? ` (${d.blocks.length} blokov)` : ''}.`, { label: 'Vrátiť', fn: () => { delete doc.gone[d.id]; doc.days.splice(i, 0, JSON.parse(copy)); commit(null); if (after) after(); else render(); } });
  }
  function daysEditor(after) {
    const box = h('div', { class: 'pdays' });
    const changed = () => { commit(doc); renderSideSoon(); if (after) after(); };
    const draw = () => {
      box.innerHTML = '';
      doc.days.forEach((d, i) => {
        const dateBtn = h('button', { class: 'pdate' + (d.date ? '' : ' nodate'), title: 'Vybrať dátum v kalendári', onclick: (e) => { e.stopPropagation(); miniCal(dateBtn, d.date, (v) => { d.date = v; d.m = Date.now(); changed(); draw(); }); } },
          ico('calendar', d.date ? RD.fmtDate(d.date) : 'vybrať dátum'));
        const calBtn = h('button', { class: 'ib', title: 'Vybrať dátum z kalendára (harmonogramu)', onclick: () => planPick((v) => { d.date = v; d.m = Date.now(); changed(); draw(); }) }, ico('import'));
        box.append(h('div', { class: 'pday' },
          h('input', { class: 'plab', value: d.label, placeholder: 'DEŇ ' + i, title: 'Označenie bloku/dňa (napr. DEŇ 1 alebo BLOK 1)', oninput: (e) => { d.label = e.target.value; d.m = Date.now(); commit(doc); renderSideSoon(); } }),
          h('input', { class: 'ptit', value: d.title, placeholder: 'pomenovanie bloku/dňa (napr. INŠTALÁCIA, DIAGNÓZA…)', oninput: (e) => { d.title = e.target.value; d.m = Date.now(); commit(doc); renderSideSoon(); } }),
          dateBtn, calBtn,
          h('button', { class: 'ib', title: 'Vymazať blok/deň' + (d.blocks.length ? ` (aj ${d.blocks.length} blokov – dá sa vrátiť)` : ''), onclick: () => removeDay(d, () => { renderSideSoon(); draw(); if (after) after(); }) }, ico('x'))));
      });
      box.append(h('button', { class: 'addsm', onclick: () => {
        const last = doc.days[doc.days.length - 1]; const n = /(\d+)\s*$/.exec(last ? last.label : '');
        const nd = RD.newDay(n ? last.label.replace(/\d+\s*$/, String(Number(n[1]) + 1)) : 'DEŇ ' + doc.days.length);
        const ld = doc.days.map((d) => d.date).filter(Boolean).sort().pop();
        if (ld) { const t = new Date(ld + 'T12:00:00'); t.setDate(t.getDate() + 1); nd.date = isoOf(t); }
        doc.days.push(nd); changed(); draw();
        setTimeout(() => { const l = box.querySelectorAll('.ptit'); if (l.length) l[l.length - 1].focus(); }, 20);
      } }, ico('plus', 'Pridať blok/deň')));
    };
    draw();
    return box;
  }
  // odkaz do riadku hlavičky (PREZENTÁCIA, VŠETKY FOTKY, 360°…): z Nextcloudu, zo schránky (iCloud, Disk, Dropbox…) alebo súbor z počítača
  function headLink(e, r, redraw) {
    const put = (url) => { url = String(url || '').trim(); if (!url) return; r.value = r.value && r.value.trim() ? r.value.trim() + ' ' + url : url; commit(doc); redraw(); toast('Odkaz je vložený.'); };
    const items = [];
    if (ncUserMode() || doc.nextcloud.url) items.push({ label: 'Z cloudu…', fn: () => openNextcloud({ name: r.label || 'Podklad', pickOne: true, onLinks: (l) => put(l[0] && l[0].url) }) });
    items.push({ label: 'Vložiť odkaz zo schránky (iCloud, Disk, Dropbox…)', fn: async () => { let t = ''; try { t = (await navigator.clipboard.readText()).trim(); } catch (_) {} if (!/^https?:\/\//i.test(t)) { toast('V schránke nie je odkaz. Skopírujte „Zdieľať › Kopírovať odkaz“ v iCloude, na Disku alebo inom cloude.'); return; } put(t); } });
    if (ncUserMode() || doc.nextcloud.url) items.push({ label: 'Súbor z počítača → nahrať do cloudu', fn: () => { const pk = h('input', { type: 'file', hidden: true }); pk.addEventListener('change', async () => { const f = pk.files[0]; pk.remove(); if (!f) return; try { toast('Nahrávam do cloudu…'); put(await ncUpload(f, (r.label || 'podklad') + '_' + f.name.replace(/\.[^.]+$/, ''))); } catch (er) { toast('Vlastný cloud: ' + er.message); } }); document.body.append(pk); pk.click(); } });
    if (Host.pickFile) items.push({ label: 'Súbor z počítača (iba cesta na tomto Macu)', fn: async () => { const f = await Host.pickFile({ title: r.label || 'Súbor' }); if (f) put(/^[a-z]+:\/\//i.test(f) ? f : 'file://' + encodeURI(f)); } });
    menu(e, items);
  }
  function viewHead() {
    const p = doc;
    const page = h('div', { class: 'page head' });
    const inp = (obj, key, ph, extra) => h('input', Object.assign({ value: obj[key] || '', placeholder: ph || '', style: 'width:100%', oninput: (e) => { obj[key] = e.target.value; commit(p); } }, extra || {}));
    const epPrev = h('b', { class: 'epcode' }, RD.epCode(p));
    // the logo: chosen and cropped here; when the library has its own logo, the change goes to the library (all its scenarios take it over)
    const setLogo = async (d) => {
      if (!d) return;
      if (libOf(p.show).logo) { const n = await setLibLogo(p.show, d); p.logo = d; renderMain(); toast(`Logo knižnice ${p.show} je zmenené (${n} scenárov).`); return; }
      p.logo = d; commit(p); renderMain();
    };
    const logoIn = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => { const f = logoIn.files[0]; logoIn.value = ''; if (!f) return; try { await setLogo(await cropLogo(await fileUrl(f), 600)); } catch (e) { toast(e.message); } } });
    const logo = h('div', { class: 'logo-prev', title: 'Kliknite pre logo relácie – vyberiete obrázok a orežete ho', onclick: () => logoIn.click() });
    if (p.logo) logo.append(h('img', { src: p.logo })); else logo.append('Logo relácie');
    const logoBox = h('div', { class: 'logo-wrap' }, logo, logoIn, p.logo ? h('button', { type: 'button', class: 'logo-crop', title: 'Orezať logo', onclick: async () => setLogo(await cropLogo(p.logo, 600)) }, ico('crop', 'Orezať')) : null);
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Relácia'),
      h('div', { style: 'display:flex;gap:12px;flex-wrap:wrap' }, logoBox,
        h('div', { class: 'grid2', style: 'flex:1;min-width:260px' },
          h('label', {}, 'Relácia'), inp(p, 'show', 'NA NOŽE, HOTEL SK…', { list: 'showList', onchange: () => rememberShow(p.show) }),
          h('datalist', { id: 'showList' }, knownShows().map((x) => h('option', { value: x }))),
          h('label', {}, 'Názov'), inp(p, 'title', 'REŠTAURÁCIA U LIPY'),
          h('label', {}, 'Séria / epizóda'), h('div', { class: 'epw' }, inp(p, 'season', 'séria (napr. 3)', { class: 'ep', oninput: (e) => { p.season = e.target.value.trim(); commit(p); epPrev.textContent = RD.epCode(p); } }),
            inp(p, 'episode', 'epizóda (napr. 5)', { class: 'ep', oninput: (e) => { p.episode = e.target.value.trim(); commit(p); epPrev.textContent = RD.epCode(p); } }), epPrev),
          h('label', {}, 'Podtitul'), inp(p, 'tagline', 'ĽUDIA, KTORÍ…'),
          h('label', {}, 'Záhlavie'), inp(p, 'watermark', 'text hore na každej strane (prázdne = nič)'),
          h('label', {}, 'Päta'), inp(p, 'footer', 'text dole na každej strane (prázdne = názov dokumentu)'),
          h('label', {}, 'Farba hlavičky'), colorPicker(p)))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Bloky/Dni nakrúcania'),
      h('p', { class: 'note-s' }, 'Bloky/dni scenára – označenie (DEŇ 1, BLOK 1…), pomenovanie a dátum (ťuknite na dátum, otvorí sa kalendár). Môže ich byť koľko chcete; v exporte sú v riadku VÝROBA a dispozície ich prevezmú automaticky.'),
      daysEditor()));
    const rows = h('div', {});
    const drawRows = () => {
      rows.innerHTML = '';
      p.header.forEach((r, i) => rows.append(h('div', { class: 'hrow' },
        h('input', { class: 'l', value: r.label, oninput: (e) => { r.label = e.target.value; commit(p); } }),
        /^(V[ÝY]ROBA|TERM[ÍI]N)/i.test(r.label) && RD.prodText(p) ? h('input', { value: RD.prodText(p).replace(/\n/g, ' · '), disabled: true, title: 'Výrobné dni s dátumami – menia sa v časti Bloky/Dni nakrúcania' }) :
        (() => {
          const inp = h('input', { value: r.value, placeholder: /^(V[ÝY]ROBA|TERM[ÍI]N)/i.test(r.label) ? 'v exporte sa vypíšu výrobné dni s dátumami (Bloky/Dni nakrúcania)' : /^MIEST/i.test(r.label) ? 'začnite písať názov – napr. Restaurace Laguna – a vyberte z návrhov' : 'text alebo odkaz; **tučné**, [360° #1](https://…)', oninput: (e) => { r.value = e.target.value; commit(p); } });
          inp.addEventListener('focus', () => { if (/^MIEST/i.test(r.label)) attachSuggest(inp, (it) => { inp.value = r.value = it.name && it.addr && !it.addr.startsWith(it.name) ? `${it.name}, ${it.addr}` : (it.addr || it.name || ''); commit(p); }); });
          return inp;
        })(),
        /^(V[ÝY]ROBA|TERM[ÍI]N)/i.test(r.label) ? null : h('button', { class: 'ib', title: 'Vložiť odkaz: Vlastný cloud, iCloud, Disk, iný cloud alebo súbor z počítača', onclick: (e) => headLink(e, r, drawRows) }, ico('link')),
        h('button', { class: 'ib', title: 'Odstrániť riadok', onclick: () => { p.header.splice(i, 1); commit(p); drawRows(); } }, ico('x')))));
      rows.append(h('button', { onclick: () => { p.header.push({ label: 'NOVÝ', value: '' }); commit(p); drawRows(); } }, ico('plus', 'Riadok')));
      icons(rows);
    };
    drawRows();
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Hlavička (miesto, výroba, prezentácia, fotky, 360°)'), rows,
      h('div', { class: 'grid2', style: 'margin-top:8px' }, h('label', {}, 'QR kód vedie na'), inp(p, 'qr', 'prázdne = odkaz z riadku PREZENTÁCIA'))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Témy, riešenie'), rt(p.intro, (v) => { p.intro = v; commit(p, { side: false }); }, 'TÉMA 1: … RIEŠENIE: …', 'box')));
    const place = p.place;
    const pl = h('div', { class: 'media' });
    for (const m of place.photos) pl.append(h('div', { class: 'ph' }, h('img', { src: m.thumb || m.url, onclick: () => lightbox(m) }),
      h('input', { value: m.title, placeholder: 'popis', oninput: (e) => { m.title = e.target.value; commit(p); } }),
      h('button', { class: 'x', onclick: () => { place.photos.splice(place.photos.indexOf(m), 1); commit(p); renderMain(); } }, '×')));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Doplňujúce informácie'),
      h('div', { class: 'grid2' }, h('label', {}, 'Nadpis'), inp(place, 'title', 'DOPLŇUJÚCE INFORMÁCIE')), pl,
      h('div', { class: 'mbtns' }, h('button', { onclick: () => pickPhotos((l) => { place.photos.push(...l); commit(p); renderMain(); }, 'kde_sme') }, ico('photo', 'Pridať fotky')),
        h('button', { onclick: () => openNextcloud({ onPhotos: (l) => { place.photos.push(...l); commit(p); renderMain(); } }) }, ico('cloud', 'Z cloudu'))),
      h('div', { style: 'margin-top:8px' }, rt(place.text, (v) => { place.text = v; commit(p, { side: false }); }, 'Text o mieste (voliteľné)…', 'box'))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Vlastný cloud – fotky a súbory projektu'),
      h('p', { class: 'note-s' }, ncUserMode() ? `Prihlásený: ${ncAcc.user} @ ${ncServer().replace(/^https?:\/\//, '')}` + (doc.nextcloud.dir ? ` · priečinok projektu ${doc.nextcloud.dir}` : ' · priečinok projektu ešte nie je vybraný (v prehliadači: Priečinok projektu)')
        : doc.nextcloud.url ? 'Zdieľaný odkaz na priečinok projektu.' : 'Prihláste sa do cloudu (adresa servera, meno, heslo) – potom si fotky a súbory vyberáte priamo v aplikácii.'),
      h('div', { class: 'mbtns' }, h('button', { class: 'pri', onclick: () => ncSetup(() => renderMain()) }, ico('gear', ncUserMode() ? 'Prihlásenie…' : 'Prihlásiť sa…')),
        h('button', { onclick: () => openNextcloud({}) }, ico('cloud', 'Prehliadať')))));
    const listArea = (key, label, sep) => h('div', { class: 'listedit' }, h('div', { class: 'note-s' }, label),
      h('textarea', { value: p.lists[key].join('\n'), oninput: (e) => { p.lists[key] = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); commit(p, { side: false }); } }));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Zoznamy na zaklikávanie (ako v TC Loggeri)'),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px' },
        listArea('cameras', 'Kamery (jedna na riadok)'), listArea('sound', 'Zvuk'), listArea('locations', 'Lokácie'))));
    return page;
  }

  // ---------- dispozície (call sheet) ----------
  // remembered per show: client, base (where the crew leaves from), contacts, notice, reserve
  const dispoKey = () => 'rd.dispo.' + String(doc.show || '').toUpperCase();
  function dispoDefaults() { try { return JSON.parse(localStorage.getItem(dispoKey()) || 'null'); } catch (_) { return null; } }
  function rememberDispo() { const D = doc.dispo; try { localStorage.setItem(dispoKey(), JSON.stringify({ client: D.client, baseName: D.baseName, base: D.base, notice: D.notice, reserve: D.reserve, contacts: D.contacts, cars: D.cars })); } catch (_) {} }
  // adresár: štáb (pozícia, meno, telefón) a lokácie (názov, adresa) – pre knižnicu (reláciu); zaškrtnuté „všade“ = pre všetky knižnice a projekty
  // stored in the iCloud folder next to the scenarios: <RELÁCIA>/adresar.json (library) and adresar.json („zapamätať“ = all libraries);
  // the app prefs keep a copy for offline; items carry m (newer wins), deleted ids go to gone {id: ts}
  const dir = { show: null, at: 0, lib: { crew: [], places: [], people: [], gone: {} }, all: { crew: [], places: [], people: [], gone: {} } };
  const dirShow = () => String(doc.show || '').toUpperCase() || '(BEZ RELÁCIE)';
  // folders: Rundown Companion / 01 Rundown (scenarios) · 02 Addressbook · 03 Archive · 04 System; old names are read as a fallback (iPhone, older copies)
  const ADDR = '02 Addressbook/', SYS = '00 SYSTEM/';   // jadro (main.js) číta aj starý „04 System“
  const dirOld = (scope) => scope === 'all' ? 'adresar.json' : dirShow().replace(/[\/\\:*?"<>|]+/g, '-').replace(/^\.+/, '').trim().slice(0, 80) + '/adresar.json';
  const dirFile = (scope) => ADDR + dirOld(scope);
  async function sharedGet(name, old) {
    let t = null;
    if ((!Host.libTree || Host.kind === 'ios') && ADDR_W.test(name)) return addrComposeW(name);    // iOS / prehliadač: adresár rozdelený na lokácie, štáb, postavy
    try { t = Host.sharedRead ? await Host.sharedRead({ name }) : null; } catch (_) {}
    if (t == null && /^00 SYSTEM\//.test(name)) { try { t = await Host.sharedRead({ name: name.replace(/^00 SYSTEM\//, '04 System/') }); } catch (_) {} }
    if (t == null && old) { try { t = await Host.sharedRead({ name: old }); } catch (_) {} }
    return t;
  }
  // rovnaké rozdelenie ako main.js (addrCompose/addrSplit), pre zariadenia bez jadra v main procese
  const ADDR_W = /^02 Addressbook\/(?:(.+)\/)?adresar\.json$/;
  const addrFiles = (lib) => [['02 LOCATIONS/locations.json', 'places'], [lib ? `03 CREW/${lib}/crew.json` : '03 CREW/crew.json', 'crew'], [lib ? `04 STARS/${lib}/stars.json` : '04 STARS/stars.json', 'people']];
  async function addrComposeW(name) {
    const lib = (ADDR_W.exec(name) || [])[1] || '';
    let out = { crew: [], places: [], people: [], gone: {} }, any = false;
    const legacy = lib ? [`${lib}/adresar.json`] : ['adresar.json'];
    for (const n of [...legacy, ...addrFiles(lib).map((x) => x[0])]) { try { const t = await Host.sharedRead({ name: n }); if (t) { any = true; out = dirMerge(out, JSON.parse(t)); } } catch (_) {} }
    return any ? JSON.stringify(Object.assign({ format: 'rundown-companion-adresar', version: 1 }, out)) : null;
  }
  async function addrSplitW(name, text) {
    const lib = (ADDR_W.exec(name) || [])[1] || '', d = JSON.parse(text);
    for (const [n, key] of addrFiles(lib)) {
      let old = {}; try { const t = await Host.sharedRead({ name: n }); if (t) old = JSON.parse(t); } catch (_) {}
      const m = dirMerge({ [key]: old[key] || [], gone: old.gone || {} }, { [key]: d[key] || [], gone: d.gone || {} });
      await Host.sharedWrite({ name: n, text: JSON.stringify({ format: 'rundown-companion-' + key, version: 1, [key]: m[key], gone: m.gone }, null, 1) });
    }
  }
  const normA = (a) => String(a || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const dirFix = (v) => ({ crew: Array.isArray(v && v.crew) ? v.crew.filter((x) => x && x.id) : [], places: Array.isArray(v && v.places) ? v.places.filter((x) => x && x.id) : [], people: Array.isArray(v && v.people) ? v.people.filter((x) => x && x.id) : [], gone: v && v.gone && typeof v.gone === 'object' ? v.gone : {} });
  function dirMerge(a, b) {
    a = dirFix(a); b = dirFix(b);
    const gone = Object.assign({}, a.gone);
    for (const [k, t] of Object.entries(b.gone)) gone[k] = Math.max(gone[k] || 0, t);
    const out = { gone };
    for (const k of ['crew', 'places', 'people']) {
      const m = new Map();
      for (const it of a[k].concat(b[k])) { const o = m.get(it.id); if (!o || (it.m || 0) > (o.m || 0)) m.set(it.id, it); }
      out[k] = [...m.values()].filter((it) => !(gone[it.id] && gone[it.id] >= (it.m || 0)));
    }
    return out;
  }
  async function dirReadFile(scope) { try { const t = await sharedGet(dirFile(scope), dirOld(scope)); return t ? JSON.parse(t) : null; } catch (_) { return null; } }
  async function dirLoad(force) {
    const sh = dirShow(); if (!force && dir.show === sh && Date.now() - dir.at < 20000) return false;
    let lib = null, all = null;
    try { lib = await Host.prefGet({ key: 'dir.' + sh }); } catch (_) {}
    try { all = await Host.prefGet({ key: 'dirAll' }); } catch (_) {}
    const before = JSON.stringify([dir.lib, dir.all]);
    dir.lib = dirMerge(lib, await dirReadFile('lib')); dir.all = dirMerge(all, await dirReadFile('all'));
    if (!lib && !dir.lib.crew.length) { const old = dispoDefaults(); if (old && Array.isArray(old.crew)) dir.lib.crew = old.crew.filter((c) => c && c.name).map((c) => ({ id: c.id, role: c.role || '', name: c.name, phone: c.phone || '', m: 1 })); }
    const changed = dir.show !== sh || before !== JSON.stringify([dir.lib, dir.all]);
    dir.show = sh; dir.at = Date.now();
    return changed;
  }
  let dirSaveT = null;
  function dirSave() {
    Host.prefSet({ key: 'dir.' + dir.show, value: dir.lib }); Host.prefSet({ key: 'dirAll', value: dir.all });
    clearTimeout(dirSaveT);
    dirSaveT = setTimeout(async () => {
      if (!Host.sharedWrite) return;
      for (const scope of ['lib', 'all']) {
        try {
          const merged = dirMerge(dir[scope], await dirReadFile(scope));        // someone else (other device) may have changed it
          dir[scope] = merged;
          { const txt = JSON.stringify(Object.assign({ format: 'rundown-companion-adresar', version: 1 }, merged), null, 1); if (!Host.libTree || Host.kind === 'ios') await addrSplitW(dirFile(scope), txt); else await Host.sharedWrite({ name: dirFile(scope), text: txt }); }
        } catch (_) {}
      }
    }, 800);
  }
  const dirList = (k) => { const out = [...dir.lib[k]]; for (const x of dir.all[k]) if (!out.some((y) => y.id === x.id)) out.push(x); return out.map((x) => Object.assign({}, x, { keep: dir.all[k].some((y) => y.id === x.id) })); };
  const dirClean = (k, it) => k === 'people' ? { id: it.id, name: it.name || '', age: it.age || '', role: it.role || '', desc: it.desc || '', story: it.story || '', limits: it.limits || '', hear: it.hear || '', phone: it.phone || '', email: it.email || '', src: it.host ? '' : it.src || dirSrcOf(it.id) || doc.title || '', photo: it.photo || '', videos: (it.videos || []).map((v) => ({ id: v.id, kind: 'video', url: v.url, title: v.title || '' })), host: !!it.host, autoNew: it.host ? it.autoNew !== false : undefined, minor: !!it.minor, m: Date.now() } : k === 'crew' ? { id: it.id, role: it.role || '', name: it.name || '', phone: it.phone || '', email: it.email || '', m: Date.now() } : { id: it.id, name: it.name || '', addr: it.addr || '', m: Date.now() };
  // where a character comes from (podnik / epizóda = title of the scenario it was saved from)
  const dirSrcOf = (id) => { for (const L of [dir.lib && dir.lib.people, dir.all && dir.all.people]) { const x = (L || []).find((y) => y.id === id); if (x && x.src) return x.src; } return ''; };
  // store an edited item into the library directory (and into „zapamätať“ when it is there)
  function dirPut(k, it) {
    const clean = dirClean(k, it);
    if (k === 'places' ? !clean.addr : !clean.name) return;
    for (const L of [dir.lib[k], dir.all[k]]) { const i = L.findIndex((y) => y.id === clean.id); if (i >= 0) L[i] = clean; else if (L === dir.lib[k]) L.push(clean); }
    delete dir.lib.gone[clean.id]; delete dir.all.gone[clean.id];
    dirSave();
    if (k === 'people' && clean.host) syncHostAuto(clean);
  }
  // moderátor z adresára postáv: zoznam „automaticky v novom scenári“ (localStorage podľa relácie) sa drží podľa Archívu postáv
  function syncHostAuto(it) {
    const l = rememberedHosts() || [], o = l.find((x) => x.id === it.id), e = { id: it.id, name: it.name, age: it.age, role: it.role, desc: it.desc, story: it.story, photo: it.photo, phone: it.phone, email: it.email, host: true, videos: it.videos || [], autoNew: it.autoNew !== false };
    if (o) Object.assign(o, e); else l.push(e);
    try { localStorage.setItem(hostKey(), JSON.stringify(l)); } catch (_) {}
  }
  function dirKeep(k, it, on) {
    const L = dir.all[k], i = L.findIndex((y) => y.id === it.id);
    if (on && i < 0) { dirPut(k, it); L.push(dirClean(k, it)); delete dir.all.gone[it.id]; }
    if (!on && i >= 0) { L.splice(i, 1); dir.all.gone[it.id] = Date.now(); }
    dirSave();
  }
  function dirDrop(k, id) { dir.lib[k] = dir.lib[k].filter((y) => y.id !== id); dir.all[k] = dir.all[k].filter((y) => y.id !== id); dir.lib.gone[id] = dir.all.gone[id] = Date.now(); dirSave(); }
  function dirPlace(name, addr) {
    if (!normA(addr)) return;
    const hit = dirList('places').find((x) => normA(x.addr) === normA(addr));
    if (hit) { if (name && !hit.name) dirPut('places', Object.assign(hit, { name })); return; }
    dirPut('places', { id: RD.rid('l'), name: name || '', addr });
  }
  const dcommit = () => { doc.dispo.m = Date.now(); commit(doc, { side: false }); };
  const normTime = (v) => {
    v = String(v || '').trim().toLowerCase().replace(/^(od|o|cca|asi|približne)\s+/, '');
    let m = /^(\d{1,2})\s*(?:[:.,h ]\s*(\d{2}))?\s*(?:h|hod\.?|min)?\b/.exec(v) || (/^\d{3,4}\b/.test(v) ? /^(\d{1,2})(\d{2})/.exec(v) : null);
    if (!m) return '';
    const H = Number(m[1]), M = Number(m[2] || 0);
    return H < 24 && M < 60 ? `${H}:${String(M).padStart(2, '0')}` : '';
  };
  // re-draw after a change, keep the scroll and the focused field
  function dispoRedraw(force) {
    setTimeout(() => {
      if (view !== 'dispo') return;
      // while typing an address (suggestions open), wait until the field is left – a redraw would close them
      const fa = document.activeElement;
      if (!force && fa && fa._sg && fa.closest && fa.closest('#main')) { if (!fa._pend) { fa._pend = true; fa.addEventListener('blur', () => dispoRedraw(true), { once: true }); } return; }
      const a = document.activeElement, k = a && a.dataset ? a.dataset.k : '', st = $('main').scrollTop;
      renderMain(); $('main').scrollTop = st;
      if (k) { const n = document.querySelector(`#main [data-k="${CSS.escape(k)}"]`); if (n) n.focus(); }
    }, 0);
  }
  let dispoRouting = false, dispoMsg = '', dispoAutoT = null;
  async function dispoRoutes(force) {
    if (dispoRouting) return;
    dispoRouting = true; dispoMsg = 'Počítam trasy…'; dispoRedraw();
    try {
      const r = await RDDisp.updateRoutes(doc, (i, n, j) => { dispoMsg = `Počítam trasu ${i + 1}/${n}: ${j.from} → ${j.to}`; const s = document.querySelector('#main .dstatus'); if (s) s.textContent = dispoMsg; }, force);
      if (r.done) dcommit();
      dispoMsg = r.errors.length ? r.errors.join(' ') : r.done ? `Trasy vypočítané (${r.done}).` + (r.approx.length ? ' Niektoré adresy sa našli iba približne (obec) – skontrolujte km.' : '') : '';
    } catch (e) { dispoMsg = 'Trasy sa nepodarilo vypočítať: ' + e.message; }
    dispoRouting = false; dispoRedraw();
  }
  // missing routes are computed by themselves (a moment after an address changes)
  function dispoAuto() {
    clearTimeout(dispoAutoT);
    dispoAutoT = setTimeout(() => { if (view === 'dispo' && !dispoRouting && RDDisp.plan(doc).some((d) => d.needsRet || d.departs.some((g) => g.needsRoute))) dispoRoutes(false); }, 1500);
  }
  // dropdown under an address field: Mapy.com suggestions while typing (debounced)
  function attachSuggest(inp, onPick, known) {
    if (inp._sg) return; inp._sg = true;
    let t = null, box = null, items = [], cur = -1, seq = 0;
    const close = () => { if (box) box.remove(); box = null; };
    const show = () => {
      close(); if (!items.length || document.activeElement !== inp) return;
      const r = inp.getBoundingClientRect();
      box = h('div', { class: 'sugg', style: `left:${r.left}px;top:${r.bottom + 2}px;width:${Math.max(r.width, 300)}px` },
        items.map((it, i) => h('div', { class: 'si' + (i === cur ? ' on' : ''), onmousedown: (e) => { e.preventDefault(); close(); items = []; onPick(it); } }, h('b', {}, it.label), h('small', {}, it.addr))),
        h('div', { class: 'sfoot' }, RDDisp.usesMapy() ? 'Mapy.com' : '© OpenStreetMap (Photon)'));
      document.body.append(box);
    };
    inp.addEventListener('input', () => { clearTimeout(t); const q = inp.value; const my = ++seq; t = setTimeout(async () => { try { const kn = known ? known(q) : []; const l = kn.concat(await RDDisp.suggest(q)); if (my === seq) { items = l; cur = -1; show(); } } catch (_) {} }, 350); });
    inp.addEventListener('keydown', (e) => {
      if (!box) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; show(); }
      else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); const it = items[cur]; close(); items = []; onPick(it); }
      else if (e.key === 'Escape') close();
    });
    inp.addEventListener('blur', () => setTimeout(close, 150));
  }
  const DISPO_INS = [['meal', 'RAŇAJKY ŠTÁB', 'Raňajky štáb'], ['meal', 'OBED ŠTÁB', 'Obed štáb'], ['meal', 'VEČERA ŠTÁB', 'Večera štáb'], ['break', 'PRESTÁVKA', 'Prestávka'], ['note', '', 'Poznámka']];
  function viewDispo() {
    if (RDDisp.ensure(doc, dispoDefaults())) { doc.dispo.m = Date.now(); commit(doc, { side: false }); }
    const D = doc.dispo;
    dirLoad().then((ch) => { if (ch) dispoRedraw(); });
    setTimeout(wxAuto, 300);
    const page = h('div', { class: 'page head dispo' });
    // text field: writes while typing, re-draws the computed plan when left
    const fld = (obj, key, k, ph, o) => {
      o = o || {};
      const tag = o.area ? 'textarea' : 'input';
      return h(tag, Object.assign({ 'data-k': k, value: obj[key] == null ? '' : String(obj[key]), placeholder: ph || '', class: o.cls || '',
        oninput: (e) => { obj[key] = o.num ? Number(e.target.value) || 0 : e.target.value; if (o.touch) o.touch(); dcommit(); if (o.remember) rememberDispo(); },
        onfocus: (e) => { if (o.place) attachSuggest(e.target, (it) => { const [nk, ak] = o.place; if (it.name && (key === nk || !obj[nk])) obj[nk] = it.name; obj[ak] = it.addr; if (o.touch) o.touch(); dcommit(); dirPlace(obj[nk], obj[ak]); if (o.remember) rememberDispo(); dispoRedraw(true); dispoAuto(); }); },
        onchange: (e) => { if (o.time) { const t = normTime(e.target.value); obj[key] = t; e.target.value = t; if (o.touch) o.touch(); dcommit(); } if (o.place) dirPlace(obj[o.place[0]], obj[o.place[1]]); if (o.after) o.after(); dispoRedraw(); dispoAuto(); } }, o.attrs || {}));
    };
    // name + address with a pick from the library's locations (adresár); a new address is remembered there
    const placeFld = (obj, nk, ak, k, phN, phA, o) => {
      o = o || {};
      const L = dirList('places').filter((x) => x.addr);
      const sel = L.length ? h('select', { class: 'dpick', title: 'Vybrať z adresára lokácií', 'data-k': k + 'pick', onchange: (e) => {
        const it = L[Number(e.target.value)]; if (!it) return; obj[nk] = it.name; obj[ak] = it.addr; if (o.touch) o.touch(); dcommit(); if (o.remember) rememberDispo(); dispoRedraw(); dispoAuto(); } },
        h('option', { value: '' }, 'Vybrať uloženú adresu…'), L.map((x, i) => h('option', { value: String(i) }, (x.name ? x.name + ' – ' : '') + x.addr))) : null;
      const po = Object.assign({}, o, { place: [nk, ak] });
      return h('div', { class: 'two pl' }, fld(obj, nk, k + 'n', phN, po), fld(obj, ak, k + 'a', phA, po), sel);
    };
    const tfld = (obj, key, k, ph, o) => fld(obj, key, k, ph || 'hh:mm', Object.assign({ time: true, cls: 'tm' }, o || {}));
    const plan = RDDisp.plan(doc);

    // a day only in the dispozície (not shot): kind + where it goes; the date follows from the neighbour day
    async function addDispoDay() {
      const a = await ask('Deň iba v dispozíciách', [{ seg: [['INŠTALÁCIA TECHNIKY', 'Inštalácia'], ['DEINŠTALÁCIA', 'Deinštalácia'], ['CESTOVNÝ DEŇ', 'Cestovný deň'], ['', 'Iný']] },
        { seg: [['start', 'Na začiatok'], ['end', 'Na koniec']] }, { label: 'Názov', ph: 'názov dňa (pri „Iný“)' }]);
      if (!a) return;
      const label = (a[0] || a[2] || 'DEŇ BEZ NAKRÚCANIA').toUpperCase(), atEnd = a[1] === 'end';
      const nd = { id: RD.rid('x'), dayId: '', label, date: '', start: '', end: '', departs: [{ id: RD.rid('g'), time: '', who: '', vehicle: '', fromName: '', from: '', toName: '', to: '', arrive: '', route: null }], ret: null, retName: '', retTo: '', retRoute: null, rows: [], who: {}, hide: [], lodging: [], stay: {}, m: 0 };
      const dated = plan.filter((x) => x.date), nb = atEnd ? dated[dated.length - 1] : dated[0];
      if (nb) { const t = new Date(nb.date + 'T12:00:00'); t.setDate(t.getDate() + (atEnd ? 1 : -1)); nd.date = t.toISOString().slice(0, 10); }
      if (atEnd) D.days.push(nd); else D.days.unshift(nd);
      dcommit(); renderSide(); dispoRedraw(); toast(`${label} – deň je iba v dispozíciách, scenár sa nemení.`);
    }
    page.append(h('div', { class: 'card dtop' },
      h('div', { class: 'dbar' }, h('h3', {}, 'Dispozície'),
        h('div', { class: 'mbtns' },
          h('button', { title: 'Vypočíta km a čas jazdy pre všetky presuny (Mapy.com alebo OpenStreetMap) a podľa nich čas zrazu a príchodu', onclick: () => dispoRoutes(true), disabled: dispoRouting }, ico('route', 'Prepočítať trasy')),
          h('button', { title: 'Deň, ktorý sa netočí a je iba v dispozíciách – inštalácia, deinštalácia, cestovný deň…', onclick: () => addDispoDay() }, ico('plus', 'Pridať deň')),
          h('button', { class: doc.dispo.online ? 'on' : '', title: 'Odkaz na dispozície, ktoré sa samé aktualizujú (cez cloud)', onclick: () => openOnline() }, ico('cloud', doc.dispo.online ? 'Online ✓' : 'Online odkaz')),
          h('button', { title: 'Načítať existujúce dispozície z Excelu (.xlsx) alebo PDF a vypísať ich do tabuľky', onclick: () => importDispo() }, ico('import', 'Import')),
          h('button', { title: 'Archív dispozícií – dispozície archivovaných scenárov (zobraziť, PDF, prevziať štáb a autá)', onclick: () => openDispoArc() }, ico('archive', 'Archív')),
          h('button', { title: 'PDF alebo Excel – s výpismi, bez nich alebo iba výpisy', onclick: () => openExport('dispo') }, ico('export', 'Export')))),
      h('p', { class: 'note-s' }, `Dni a program sa berú zo scenára. Pri písaní adresy sa ponúkajú miesta; keď zmeníte adresu odkiaľ alebo kam, km a čas jazdy sa prepočítajú samé (${RDDisp.usesMapy() ? 'Mapy.com' : 'OpenStreetMap; Mapy.com sa dajú zapnúť v Nastaveniach'}) a s nimi aj zraz: začiatok výroby − rezerva − jazda. Ak zadáte zraz ručne, príchod sa vypočíta: zraz + jazda. Všetko sa dá prepísať ručne.`),
      h('div', { class: 'dstatus' }, dispoMsg)));

    if (D.imported) page.append(importedCard(D, plan));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Hlavička'),
      h('div', { class: 'grid2' },
        h('label', {}, 'Relácia'), fld(D, 'client', 'client', doc.show || 'názov relácie', { remember: true }),
        h('label', {}, 'Termín'), h('div', {}, daysEditor(() => dispoRedraw()),
          h('details', { class: 'own', open: !!D.terms }, h('summary', { class: 'note-s' }, 'Vlastný text termínu (nepovinné)'), fld(D, 'terms', 'terms', RDDisp.terms(Object.assign({}, doc, { dispo: Object.assign({}, D, { terms: '' }) })) || 'prázdne = podľa kalendára', { area: true }))),
        h('label', {}, 'Miesto nakrúcania'), placeFld(D, 'placeName', 'placeAddr', 'place', 'názov (napr. REŠTAURÁCIA PRI PIECKE)', 'adresa – ulica a číslo, obec (sem sa jazdí)'),
        h('label', {}, 'Miesto – kontakt'), fld(D, 'placeNote', 'placeNote', 'napr. majiteľka a telefón'),
        h('label', {}, 'Nemocnica'), fld(D, 'hospital', 'hospital', 'najbližšia nemocnica – názov, adresa, telefón (v call sheete)'),
        h('label', {}, 'Odkiaľ sa vyráža'), placeFld(D, 'baseName', 'base', 'base', 'názov (napr. základňa)', 'adresa, odkiaľ sa vyráža', { remember: true }),
        h('label', {}, 'Rezerva (min)'), h('div', {}, fld(D, 'reserve', 'reserve', '15', { num: true, remember: true, cls: 'tm', attrs: { type: 'number', min: '0', step: '5' } }), h('small', { class: 'note-s' }, ' príchod na miesto pred začiatkom výroby')))));

    const ct = h('div', { class: 'dlist' });
    D.contacts.forEach((c, i) => ct.append(h('div', { class: 'drow4' },
      fld(c, 'role', 'c' + i + 'r', 'funkcia (Plac, Produkcia…)', { remember: true }), fld(c, 'name', 'c' + i + 'n', 'meno', { remember: true }),
      fld(c, 'phone', 'c' + i + 'p', 'telefón', { remember: true }), fld(c, 'email', 'c' + i + 'e', 'e-mail', { remember: true }),
      h('button', { class: 'ib', title: 'Odstrániť', onclick: () => { D.contacts.splice(i, 1); dcommit(); rememberDispo(); dispoRedraw(); } }, ico('x')))));
    ct.append(h('button', { onclick: () => { D.contacts.push({ role: '', name: '', phone: '', email: '' }); dcommit(); dispoRedraw(); } }, ico('plus', 'Kontakt')));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Kontakty'), ct));
    // štáb, autá, hotely – the crew can be split over several hotels night by night (in each day below)
    const listCard = (title, arrKey, cols, empty, newItem, note) => {
      const box = h('div', { class: 'dlist' });
      D[arrKey].forEach((it, i) => box.append(h('div', { class: 'drowN', style: `grid-template-columns:${cols.map((c) => c.w || '1fr').join(' ')} auto` },
        cols.map((c) => c.render ? c.render(it, i) : fld(it, c.k, arrKey + i + c.k, c.ph, { remember: arrKey !== 'hotels', after: c.after, place: c.place })),
        h('button', { class: 'ib', title: 'Odstrániť', onclick: () => { D[arrKey].splice(i, 1); dcommit(); rememberDispo(); dispoRedraw(); } }, ico('x')))));
      box.append(h('button', { onclick: () => { D[arrKey].push(newItem()); dcommit(); dispoRedraw(); setTimeout(() => { const n = document.querySelector(`#main [data-k="${arrKey}${D[arrKey].length - 1}${cols[0].k}"]`); if (n) n.focus(); }, 30); } }, ico('plus', empty)));
      return h('div', { class: 'card' }, h('h3', {}, title), note ? h('p', { class: 'note-s' }, note) : null, box);
    };
    // štáb tohto scenára: pozícia, meno, telefón; každý sa zapíše do adresára knižnice, „všade“ = aj do ďalších knižníc a projektov
    {
      const box = h('div', { class: 'dlist' }), roles = [...new Set(['réžia', 'produkcia', 'kamera', 'zvuk', 'svetlo', 'moderátor', 'vodič', 'asistent réžie', 'skriptka'].concat(dirList('crew').map((c) => c.role)).filter(Boolean))];
      const kept = (c) => dir.all.crew.some((y) => y.id === c.id);
      D.crew.forEach((c, i) => {
        const o = { after: () => dirPut('crew', c) };
        box.append(h('div', { class: 'drowN', style: 'grid-template-columns:1fr 1.2fr .9fr 1.2fr auto' },
          fld(c, 'role', 'crew' + i + 'role', 'pozícia', Object.assign({ attrs: { list: 'dRoles' } }, o)), fld(c, 'name', 'crew' + i + 'name', 'meno', o), fld(c, 'phone', 'crew' + i + 'phone', 'telefón', Object.assign({ attrs: { type: 'tel' } }, o)), fld(c, 'email', 'crew' + i + 'email', 'e-mail', Object.assign({ attrs: { type: 'email' } }, o)),
          h('button', { class: 'ib', title: 'Odstrániť z tohto scenára (v adresári ostáva)', onclick: () => { D.crew.splice(i, 1); dcommit(); dispoRedraw(); } }, ico('x'))));
        // days on set (none ticked = the whole time → nothing is printed) + a note to this person
        c.days = c.days || [];
        const whole = !c.days.length || c.days.length >= D.days.length;
        const togg = (id) => { const k = c.days.indexOf(id); if (k >= 0) c.days.splice(k, 1); else c.days.push(id); if (c.days.length >= D.days.length) c.days = []; dcommit(); dispoRedraw(); };
        box.append(h('div', { class: 'crew-sub' },
          D.days.length > 1 ? h('div', { class: 'chips' }, h('span', { class: 'chip' + (whole ? ' on' : ''), role: 'button', title: 'Na pľaci celý čas', onclick: () => { c.days = []; dcommit(); dispoRedraw(); } }, 'celý čas'),
            D.days.map((x) => h('span', { class: 'chip' + (!whole && c.days.includes(x.id) ? ' on' : ''), role: 'button', title: 'Na pľaci iba v tieto dni', onclick: () => togg(x.id) }, x.label || (doc.days.find((y) => y.id === x.dayId) || {}).label || 'deň'))) : null,
          fld(c, 'note', 'crew' + i + 'note', 'poznámka (napr. príde až poobede, má vlastné auto)')));
      });
      const free = dirList('crew').filter((c) => c.name && !D.crew.some((y) => y.id === c.id));
      const addSel = free.length ? searchPick(free, `Pridať z adresára (${free.length}) – hľadať meno, pozíciu…`, (c) => [c.role, c.name].filter(Boolean).join(' – ') + (c.phone ? '  ' + c.phone : '') + (c.keep ? '  ★' : ''),
        (pick) => { for (const c of pick) D.crew.push({ id: c.id, role: c.role || '', name: c.name, phone: c.phone || '', email: c.email || '' }); dcommit(); dispoRedraw(); }, 'Pridať všetkých') : null;
      box.append(h('div', { class: 'two' }, h('button', { onclick: () => { D.crew.push({ id: RD.rid('c'), name: '', role: '', phone: '', email: '' }); dcommit(); dispoRedraw(); setTimeout(() => { const n = document.querySelector(`#main [data-k="crew${D.crew.length - 1}role"]`); if (n) n.focus(); }, 30); } }, ico('plus', 'Nový člen štábu')), addSel),
        h('datalist', { id: 'dRoles' }, roles.map((r) => h('option', { value: r }))));
      page.append(h('div', { class: 'card' }, h('div', { class: 'dbar' }, h('h3', {}, 'Štáb'), h('button', { onclick: () => openDir() }, ico('box', 'Adresár'))),
        h('p', { class: 'note-s' }, `Každý člen sa zapíše do adresára relácie „${dir.show || dirShow()}“ a v ďalšom scenári ho vyberiete. Ľudí môžete pridávať aj priamo v Adresári štábu.`), box));
    }
    const driverSel = (it) => h('select', { 'data-k': 'carsdrv' + it.id, onchange: (e) => { it.driver = e.target.value; dcommit(); rememberDispo(); dispoRedraw(); } },
      h('option', { value: '' }, 'vodič…'), D.crew.filter((c) => c.name).map((c) => h('option', { value: c.id, selected: it.driver === c.id }, c.name)));
    page.append(listCard('Autá', 'cars', [{ k: 'name', ph: 'auto (8-miestne, Cupra…)', w: '1.4fr' }, { k: 'plate', ph: 'ŠPZ', w: '.8fr' }, { k: 'seats', ph: 'miest', w: '70px' }, { k: 'driver', w: '1.1fr', render: driverSel }], 'Auto',
      () => ({ id: RD.rid('a'), name: '', plate: '', seats: '', driver: '' })));
    page.append(listCard('Ubytovanie (hotely, penzióny)', 'hotels', [{ k: 'name', ph: 'názov', w: '1.2fr', place: ['name', 'addr'] }, { k: 'addr', ph: 'adresa', w: '1.6fr', place: ['name', 'addr'] }, { k: 'note', ph: 'telefón, poznámka', w: '1fr' }, { k: 'pick', w: '110px', render: (it) => {
        const L = dirList('places').filter((q) => q.addr);
        return L.length ? h('select', { class: 'dpick', title: 'Vybrať z adresára lokácií', onchange: (e) => { const q = L[Number(e.target.value)]; if (!q) return; it.name = q.name; it.addr = q.addr; dcommit(); dispoRedraw(); dispoAuto(); } }, h('option', { value: '' }, 'Vybrať uloženú adresu…'), L.map((q, i) => h('option', { value: String(i) }, (q.name ? q.name + ' – ' : '') + q.addr))) : h('span');
      } }], 'Hotel',
      () => ({ id: RD.rid('h'), name: '', addr: '', note: '' }), 'Kto kde spí, sa nastavuje pri každom dni (Noc). Štáb môže byť v rôznych hoteloch.'));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Upozornenie (červeným)'), fld(D, 'notice', 'notice', 'napr. systém portovania…', { area: true, remember: true, cls: 'notice' })));

    if (plan.length > 1 && plan.some((d) => !(d.x.wx && d.x.wx.on))) page.append(h('div', { class: 'btns' }, h('button', { title: 'Predpoveď pod každý blok/deň podľa jeho dátumu a miest', onclick: () => { const xs = plan.map((d) => d.x).filter((x) => !(x.wx && x.wx.on)); xs.forEach((x) => { x.wx = { on: true, at: 0, date: '', msg: '', items: [] }; }); dcommit(); dispoRedraw(); wxLoad(xs); } }, ico('weather', 'Pridať počasie ku všetkým dňom'))));
    plan.forEach((d, di) => {
      const x = d.x;
      const card = h('div', { class: 'card dday', id: 'dd-' + x.id });
      const dayTitle = x.dayId
        ? h('h3', {}, d.label + (d.title ? ' – ' + d.title : ''), wxMark(doc.kind === 'dispo' ? x.id : x.dayId), h('small', {}, d.date ? '  ' + RD.fmtDate(d.date) : '  (dátum dňa doplňte v scenári)'))
        : h('div', { class: 'two' }, fld(x, 'label', di + 'lab', 'NÁZOV DŇA'), fld(x, 'date', di + 'date', '', { attrs: { type: 'date' } }),
          h('button', { class: 'ib', title: 'Odstrániť deň', onclick: () => { D.days.splice(D.days.indexOf(x), 1); dcommit(); dispoRedraw(); } }, ico('trash')));
      card.append(dayTitle);
      card.append(h('div', { class: 'grid2' },
        h('label', {}, 'Začiatok výroby'), (() => {
          // start of production = time of the first scene of the day – written into the scenario too (both ways)
          const first = d.sd ? d.sd.blocks.find((b) => (b.type === 'scene' || b.type === 'tmz') && !x.hide.includes(b.id)) : null;
          const val = x.start || (first && first.time) || '';
          return h('div', {}, h('input', { 'data-k': di + 'st', class: 'tm', value: val, placeholder: d.start != null ? RDDisp.fmt(d.start) : 'hh:mm',
            onchange: (e) => { const t = normTime(e.target.value); if (first) { first.time = t; first.m = Date.now(); x.start = ''; commit(first); } else x.start = t; dcommit(); dispoRedraw(); dispoAuto(); } }),
            h('small', { class: 'note-s' }, first ? `  = čas prvej scény v scenári (${first.title || 'scéna'})` : '  deň nemá scény – čas len pre dispozície'));
        })(),
        h('label', {}, 'Koniec výroby'), tfld(x, 'end', di + 'end')));
      card.append(wxRow(d));
      // departures
      const prevLod = d.prevLod.filter((l) => l.addr);
      d.departs.forEach((dp, gi) => {
        const g = dp.g, k = di + 'g' + gi;
        const fromSel = h('select', { 'data-k': k + 'fs', onchange: (e) => {
          const v = e.target.value;
          if (v === 'auto') { g.from = ''; g.fromName = ''; } else if (v === 'base') { g.from = D.base; g.fromName = D.baseName; } else if (v === 'own') { g.from = g.from || ' '; } else { const l = prevLod[Number(v)]; g.from = l.addr; g.fromName = l.name; }
          g.route = null; dcommit(); dispoRedraw(); dispoAuto(); } },
          h('option', { value: 'auto', selected: !g.from }, 'Automaticky – ' + (prevLod.length ? 'z ubytovania' : 'zo základne')),
          h('option', { value: 'base', selected: !!g.from && g.from === D.base }, 'Základňa' + (D.baseName ? ' – ' + D.baseName : '')),
          prevLod.map((l, li) => h('option', { value: String(li), selected: !!g.from && g.from === l.addr && g.from !== D.base }, 'Ubytovanie – ' + (l.name || l.addr))),
          h('option', { value: 'own', selected: !!g.from && g.from !== D.base && !prevLod.some((l) => l.addr === g.from) }, 'Iná adresa'));
        const ownFrom = !!g.from && g.from !== D.base && !prevLod.some((l) => l.addr === g.from);
        const touch = () => { g.route = g.route && g.route.manual ? g.route : null; };
        const r = dp.route;
        const km = h('input', { 'data-k': k + 'km', class: 'tm', type: 'number', min: '0', value: r ? String(r.km) : '', placeholder: 'km', onchange: (e) => { g.route = { key: dp.key, km: Number(e.target.value) || 0, min: g.route ? g.route.min : 0, manual: true }; dcommit(); dispoRedraw(); } });
        const mn = h('input', { 'data-k': k + 'min', class: 'tm', type: 'number', min: '0', step: '5', value: r ? String(r.min) : '', placeholder: 'min', onchange: (e) => { g.route = { key: dp.key, km: g.route ? g.route.km : 0, min: Number(e.target.value) || 0, manual: true }; dcommit(); dispoRedraw(); } });
        card.append(h('div', { class: 'dep' },
          h('div', { class: 'dephead' }, h('b', {}, `ODCHOD ${d.departs.length > 1 ? gi + 1 : ''}`),
            h('span', { class: 'zraz' }, dp.zraz != null ? `ZRAZ ${RDDisp.fmt(dp.zraz)}` : 'ZRAZ – čas sa nedá vypočítať', dp.route && !dp.same ? ` · ${RDDisp.travel(dp.route)}` : '', dp.arrive != null ? ` · príchod ${RDDisp.fmt(dp.arrive)}` : ''),
            d.departs.length > 1 ? h('button', { class: 'ib', title: 'Odstrániť odchod', onclick: () => { x.departs.splice(gi, 1); dcommit(); dispoRedraw(); } }, ico('x')) : null),
          h('div', { class: 'grid2' },
            D.cars.length ? h('label', {}, 'Auto') : null, D.cars.length ? h('select', { 'data-k': k + 'car', onchange: (e) => { g.car = e.target.value; dcommit(); dispoRedraw(); } }, h('option', { value: '' }, '—'),
              D.cars.map((c) => h('option', { value: c.id, selected: g.car === c.id }, [c.name, c.plate].filter(Boolean).join(' ') + (c.seats ? ` (${c.seats} miest)` : '')))) : null,
            D.crew.length ? h('label', {}, 'Kto ide') : null, D.crew.length ? h('div', { class: 'chips' }, D.crew.filter((c) => c.name).map((c) => {
              const on = g.crew.includes(c.id), other = d.departs.some((o) => o !== dp && o.g.crew.includes(c.id));
              return h('span', { class: 'chip' + (on ? ' on' : '') + (other && !on ? ' abs' : ''), role: 'button', title: other && !on ? 'Ide iným autom' : c.role, onclick: () => { const i = g.crew.indexOf(c.id); if (i < 0) g.crew.push(c.id); else g.crew.splice(i, 1); dcommit(); dispoRedraw(); dispoAuto(); } }, c.name);
            }), h('span', { class: 'chip all', role: 'button', onclick: () => { const free = D.crew.filter((c) => c.name && !d.departs.some((o) => o !== dp && o.g.crew.includes(c.id))).map((c) => c.id); g.crew = g.crew.length === free.length ? [] : free; dcommit(); dispoRedraw(); dispoAuto(); } }, 'VŠETCI')) : null,
            h('label', {}, D.crew.length ? 'Ďalší / poznámka' : 'Kto ide'), fld(g, 'who', k + 'who', D.crew.length ? 'napr. + asistent zvuku' : 'Vodič 1, réžia, zvuk, kamera… (stĺpec Zodpovedný)'),
            D.cars.length ? null : h('label', {}, 'Auto'), D.cars.length ? null : fld(g, 'vehicle', k + 'veh', 'napr. 8-miestne auto, Cupra'),
            dp.mixed ? h('div', { class: 'dwarn', style: 'grid-column:1/-1' }, dp.mixedTxt + ' – pridajte ďalší odchod (iné auto) alebo nastavte Odkiaľ.') : null,
            h('label', {}, 'Odkiaľ'), h('div', { class: 'two' }, fromSel, ownFrom ? placeFld(g, 'fromName', 'from', k + 'f', 'názov', 'adresa, odkiaľ sa vyráža', { touch }) : h('span', { class: 'note-s' }, [dp.fromName, dp.from].filter(Boolean).join(', ') || 'doplňte adresu základne hore')),
            h('label', {}, 'Kam'), placeFld(g, 'toName', 'to', k + 't', D.placeName || 'názov', D.placeAddr || 'adresa (prázdne = miesto nakrúcania)', { touch }),
            h('label', {}, 'Príchod'), h('div', {}, tfld(g, 'arrive', k + 'arr', dp.arrive != null && !g.arrive ? RDDisp.fmt(dp.arrive) : 'hh:mm'), h('small', { class: 'note-s' }, g.arrive ? '' : g.time ? '  automaticky: zraz + jazda' : '  automaticky: začiatok výroby − rezerva'),
              dp.late ? h('div', { class: 'dwarn' }, `Príchod o ${RDDisp.dur(dp.late)} neskôr, ako treba (začiatok výroby − rezerva) – posuňte zraz.`) : null),
            h('label', {}, 'Zraz'), h('div', {}, tfld(g, 'time', k + 'z', dp.zraz != null && !g.time ? RDDisp.fmt(dp.zraz) : 'hh:mm'), h('small', { class: 'note-s' }, g.time ? '  zadané ručne' : '  automaticky: príchod − jazda (zaokrúhlené na 5 min)')),
            dp.same ? null : h('label', {}, 'Jazda'), dp.same ? null : h('div', { class: 'two' }, km, h('span', {}, 'km'), mn, h('span', {}, 'min'),
              h('button', { title: 'Vypočítať podľa adries', disabled: dispoRouting || !dp.from || !dp.to, onclick: async () => {
                dispoMsg = 'Počítam trasu…'; dispoRedraw();
                try { const rr = await RDDisp.route(dp.from, dp.to); g.route = { key: dp.key, km: rr.km, min: rr.min, manual: false }; dispoMsg = rr.approx ? 'Adresa sa našla iba približne – skontrolujte km.' : ''; dcommit(); }
                catch (e) { dispoMsg = e.message; }
                dispoRedraw(); } }, ico('route', 'Vypočítať')),
              h('button', { title: 'Ukázať trasu v Mapy.com', disabled: !dp.from || !dp.to, onclick: async () => Host.openUrl({ url: await RDDisp.mapsUrl(dp.from, dp.to) }) }, ico('open', 'Mapa')),
              r && r.manual ? h('small', { class: 'note-s' }, 'zadané ručne') : null))));
      });
      card.append(h('button', { class: 'addsm', onclick: () => { x.departs.push({ id: RD.rid('g'), time: '', who: '', vehicle: '', fromName: '', from: '', toName: '', to: '', arrive: '', route: null }); dcommit(); dispoRedraw(); } }, ico('plus', 'Ďalší odchod (napr. iné auto)')));

      // program
      const tb = h('table', { class: 'dtab' }, h('thead', {}, h('tr', {}, h('th', {}, 'čas'), h('th', {}, 'Výkon'), h('th', {}, 'Zodpovedný'), h('th', {}))));
      const body = h('tbody', {});
      // floating + between rows (like in the scenario): RAŇAJKY / OBED / VEČERA ŠTÁB, PRESTÁVKA, Poznámka
      const insRow = (after, afterRow) => {
        const add = (kind, text) => {
          const nr = { id: RD.rid('r'), after, time: '', text, who: '', shade: kind === 'meal' || kind === 'break', kind };
          const at = afterRow ? x.rows.indexOf(afterRow) + 1 : after === 'end' ? x.rows.length : (() => { const j = x.rows.findIndex((q) => q.after === after); return j < 0 ? x.rows.length : j; })();
          x.rows.splice(at, 0, nr); dcommit(); dispoRedraw();
          setTimeout(() => { const n = document.querySelector(`#main [data-k="${di}r${x.rows.indexOf(nr)}${kind === 'note' ? 'x' : 't'}"]`); if (n) n.focus(); }, 30);
        };
        return h('tr', { class: 'insr' }, h('td', { colspan: '4' }, h('div', { class: 'ins' }, h('div', { class: 'insbar', tabindex: '-1' },
          h('span', { class: 'insdot' }, '+'),
          DISPO_INS.map(([kind, text, label]) => h('button', { title: 'Vložiť sem: ' + label, onclick: () => add(kind, text) }, '+ ' + label)),
          d.sd ? h('button', { class: 'ins-scen', title: 'Nová položka sa zapíše aj do scenára (ako scéna v tomto dni)', onclick: () => toScenario(after) }, '+ Aj do scenára') : null))));
      };
      // a new item that also goes into the scenario: a scene in this scenario day, right after the scene it follows here
      const toScenario = async (after, row) => {
        let title = row ? (row.text || '').split('\n')[0] : '', time = row ? row.time : '';
        if (!row) { const a = await ask('Položka aj do scenára', [{ label: 'Názov', ph: 'napr. NÁKUP SUROVÍN' }, { label: 'Čas', ph: 'hh:mm (nepovinné)' }]); if (!a || !a[0].trim()) return; title = a[0].trim(); time = normTime(a[1]); }
        const sd = d.sd, nb = RD.newBlock(row && row.kind === 'note' ? 'note' : 'scene', { title: title.toUpperCase(), time });
        if (row && row.kind === 'note') nb.text = row.text;
        const j = after && after !== 'end' ? sd.blocks.findIndex((b) => b.id === after) : -1;
        sd.blocks.splice(after === 'end' || (after && j < 0) ? sd.blocks.length : j + 1, 0, nb);
        if (row) x.rows.splice(x.rows.indexOf(row), 1);
        commit(nb); dcommit(); dispoRedraw(); toast(`„${nb.title || 'Položka'}“ je aj v scenári (${sd.label || 'deň'}).`, { label: 'Ukázať', fn: () => go(sd.id, nb.id) });
      };
      body.append(insRow(''));
      const timeIn = (k, val, ph, set) => h('input', { 'data-k': k, class: 'tm', value: val || '', placeholder: ph || 'hh:mm', title: 'Zmeniť čas', onchange: (e) => { const v = e.target.value.trim(); set(v ? normTime(v) || v : ''); dcommit(); dispoRedraw(); } });
      for (const r of d.rows) {
        if (r.kind === 'scene') {
          const b = r.block;
          body.append(h('tr', { class: 'scene' + (r.hidden ? ' hid' : '') + (r.crew ? ' crew' + r.crew : '') },
            h('td', {}, h('input', { 'data-k': di + 'bt' + b.id, class: 'tm', value: b.time || '', placeholder: 'hh:mm', title: 'Čas scény – zmena sa prepíše aj do scenára', onchange: (e) => { const t = normTime(e.target.value); b.time = t || e.target.value.trim(); b.m = Date.now(); commit(b, { side: false }); dispoRedraw(); } })),
            h('td', {}, h('div', { class: 'tx' }, r.text), r.sub ? h('div', { class: 'sub' }, r.sub) : null),
            h('td', {}, h('input', { 'data-k': di + 'bw' + b.id, value: r.who || '', placeholder: '', oninput: (e) => { x.who[b.id] = e.target.value; dcommit(); } })),
            h('td', { class: 'act' }, h('button', { class: 'ib', title: r.hidden ? 'Zobraziť v dispozíciách' : 'Nezobrazovať v dispozíciách', onclick: () => { const i = x.hide.indexOf(b.id); if (i < 0) x.hide.push(b.id); else x.hide.splice(i, 1); dcommit(); dispoRedraw(); } }, ico(r.hidden ? 'eyeoff' : 'eye')))));
          body.append(insRow(b.id));
        } else if (r.kind === 'own') {
          const o = r.row, i = x.rows.indexOf(o);
          body.append(h('tr', { class: 'own' + (o.shade ? ' shade' : '') + (o.kind === 'note' ? ' dnote' : '') },
            h('td', {}, tfld(o, 'time', di + 'r' + i + 't', 'hh:mm')),
            h('td', {}, fld(o, 'text', di + 'r' + i + 'x', o.kind === 'note' ? 'Poznámka' : 'napr. OBED ŠTÁB', { area: true, attrs: { rows: '1' } })),
            h('td', {}, fld(o, 'who', di + 'r' + i + 'w', '')),
            h('td', { class: 'act' },
              h('button', { class: 'ib' + (o.shade ? ' on' : ''), title: 'Sivý riadok (napr. obed)', onclick: () => { o.shade = !o.shade; dcommit(); dispoRedraw(); } }, ico('fill')),
              d.sd ? h('button', { class: 'ib', title: 'Dať aj do scenára (riadok sa stane scénou v scenári)', onclick: () => toScenario(o.after, o) }, ico('film')) : null,
              h('button', { class: 'ib', title: 'Odstrániť riadok', onclick: () => { x.rows.splice(i, 1); dcommit(); dispoRedraw(); } }, ico('x')))));
          body.append(insRow(o.after, o));
        } else {
          // ZRAZ / Príchod / Koniec výroby: the time can be changed right here (ručne); empty = automatically again
          let tc = r.time || '';
          if (r.kind === 'zraz' && r.dp) tc = timeIn(di + 'z' + r.dp.g.id, r.dp.g.time, r.time || 'hh:mm', (v) => { r.dp.g.time = v; });
          else if (r.kind === 'arrive' && r.dp) tc = timeIn(di + 'a' + r.dp.g.id, r.dp.g.arrive, r.time || 'hh:mm', (v) => { r.dp.g.arrive = v; });
          else if (r.kind === 'end') tc = timeIn(di + 'endp', x.end, r.time, (v) => { x.end = v; });
          body.append(h('tr', { class: 'auto ' + r.kind }, h('td', {}, tc), h('td', {}, h('div', { class: 'tx' }, r.text), r.sub ? h('div', { class: 'sub' }, r.sub) : null), h('td', {}, r.who || ''), h('td', {})));
        }
      }
      body.append(insRow('end'));
      tb.append(body);
      // chronologically: own rows (obed, prestávka, poznámka…) go after the last scene that starts at or before their time
      const sortByTime = () => {
        const prog = d.rows.filter((r) => r.kind === 'scene' && RDDisp.toMin(r.time) != null);
        const tm = (v) => RDDisp.toMin(normTime(v) || v);
        for (const o of x.rows) {
          if (normTime(o.time)) o.time = normTime(o.time);
          const t = tm(o.time); if (t == null) continue;
          const before = prog.filter((r) => RDDisp.toMin(r.time) <= t);
          o.after = before.length ? before[before.length - 1].id : (prog.length ? '' : o.after);
        }
        const pos = new Map(['', ...d.rows.filter((r) => r.kind === 'scene').map((r) => r.id), 'end'].map((id, k) => [id, k]));
        x.rows.sort((a, b) => ((pos.get(a.after) ?? 999) - (pos.get(b.after) ?? 999)) || ((tm(a.time) ?? 9999) - (tm(b.time) ?? 9999)));
        dcommit(); dispoRedraw(); toast('Program je zoradený podľa času.');
      };
      const scT = d.rows.filter((r) => r.kind === 'scene').map((r) => RDDisp.toMin(r.time)).filter((t) => t != null);
      const unsorted = scT.some((t, k) => k && t < scT[k - 1]);
      card.append(h('div', { class: 'dsec dsec-bar' }, 'Program', h('button', { class: 'addsm', title: 'Obedy, prestávky a poznámky s časom sa zaradia medzi scény podľa času', onclick: sortByTime }, ico('clock', 'Zoradiť podľa času')),
        unsorted ? h('small', { class: 'warnt' }, 'Scény v scenári nie sú po sebe podľa času – poradie scén meňte v scenári.') : null), tb);

      // return + lodging
      const retChk = h('input', { type: 'checkbox', checked: d.ret, onchange: (e) => { x.ret = e.target.checked; dcommit(); dispoRedraw(); dispoAuto(); } });
      card.append(...[h('div', { class: 'dsec' }, 'Koniec dňa'),
        h('label', { class: 'chk' }, retChk, ' Návrat na konci dňa', h('small', { class: 'note-s' }, x.ret == null ? (d.ret ? '  (automaticky – bez ubytovania)' : '  (automaticky nie – štáb spí na mieste)') : '')),
        d.ret ? h('div', { class: 'grid2' }, h('label', {}, 'Kam'), placeFld(x, 'retName', 'retTo', di + 'r', D.baseName || 'názov', D.base || 'adresa (prázdne = základňa)', { touch: () => { if (x.retRoute && !x.retRoute.manual) x.retRoute = null; } }),
          h('label', {}, 'Jazda'), h('div', { class: 'two' },
            h('input', { 'data-k': di + 'rkm', class: 'tm', type: 'number', value: d.retRoute ? String(d.retRoute.km) : '', placeholder: 'km', onchange: (e) => { x.retRoute = { key: d.retKey, km: Number(e.target.value) || 0, min: x.retRoute ? x.retRoute.min : 0, manual: true }; dcommit(); dispoRedraw(); } }), h('span', {}, 'km'),
            h('input', { 'data-k': di + 'rmin', class: 'tm', type: 'number', step: '5', value: d.retRoute ? String(d.retRoute.min) : '', placeholder: 'min', onchange: (e) => { x.retRoute = { key: d.retKey, km: x.retRoute ? x.retRoute.km : 0, min: Number(e.target.value) || 0, manual: true }; dcommit(); dispoRedraw(); } }), h('span', {}, 'min'))) : null].filter(Boolean));
      if (D.crew.some((c) => c.name) && D.hotels.length) {
        const hotOpt = (sel) => [h('option', { value: '' }, '— nespí tu / domov'), D.hotels.map((ht) => h('option', { value: ht.id, selected: sel === ht.id }, ht.name || ht.addr || 'hotel'))];
        const grid = h('div', { class: 'staygrid' });
        for (const c of D.crew.filter((c) => c.name)) grid.append(h('span', {}, c.name, c.role ? h('small', { class: 'note-s' }, ' ' + c.role) : null),
          h('select', { 'data-k': di + 'stay' + c.id, onchange: (e) => { if (e.target.value) x.stay[c.id] = e.target.value; else delete x.stay[c.id]; dcommit(); dispoRedraw(); dispoAuto(); } }, hotOpt(x.stay[c.id])));
        card.append(h('div', { class: 'dsec' }, 'Noc – kto kde spí'),
          h('div', { class: 'two', style: 'margin-bottom:6px' }, h('span', { class: 'note-s' }, 'Všetci do:'), h('select', { onchange: (e) => { for (const c of D.crew) { if (e.target.value) x.stay[c.id] = e.target.value; else delete x.stay[c.id]; } dcommit(); dispoRedraw(); dispoAuto(); } }, h('option', { value: '-' , selected: true }, 'vybrať…'), hotOpt('-').slice(0, 1), hotOpt('-')[1]),
            D.days.indexOf(x) > 0 ? h('button', { onclick: () => { const pv = D.days[D.days.indexOf(x) - 1]; x.stay = Object.assign({}, pv.stay); dcommit(); dispoRedraw(); } }, 'ako predošlú noc') : null),
          grid);
      }
      const lod = h('div', { class: 'dlist' });
      x.lodging.forEach((l, li) => lod.append(h('div', { class: 'drow3' }, fld(l, 'who', di + 'l' + li + 'w', 'kto (napr. štáb BA)'), fld(l, 'name', di + 'l' + li + 'n', 'ubytovanie (názov)'), (() => { const el = fld(l, 'addr', di + 'l' + li + 'a', 'adresa'); const inp = el && (el.tagName === 'INPUT' ? el : el.querySelector && el.querySelector('input')); if (inp) inp.addEventListener('focus', () => attachSuggest(inp, (it) => { if (it.name && !l.name) l.name = it.name; l.addr = it.addr || it.name || ''; dcommit(); dispoRedraw(); })); return el; })(),
        h('button', { class: 'ib', title: 'Odstrániť', onclick: () => { x.lodging.splice(li, 1); dcommit(); dispoRedraw(); dispoAuto(); } }, ico('x')))));
      lod.append(h('button', { class: 'addsm', onclick: () => { x.lodging.push({ who: '', name: '', addr: '' }); dcommit(); dispoRedraw(); } }, ico('plus', 'Ubytovanie na noc')));
      card.append(h('div', { class: 'dsec' }, D.hotels.length ? 'Iné ubytovanie (mimo zoznamu)' : 'Ubytovanie'), lod);
      if (x.lodging.length) card.append(h('p', { class: 'note-s' }, 'Ďalší deň sa automaticky vyráža z prvého ubytovania.'));
      page.append(card);
    });
    // výpisy: postavy, PP, rekvizity – kedy (deň, čas, scéna) ich treba; PP a rekvizity sa píšu do poznámky pod scénou
    {
      const S = RD.sceneLists(doc); { const m = new Set(); for (const d of RD.dayLists(doc)) for (const c of [...d.cams, ...d.sound]) m.add(c.name); S.tech = [...m]; }
      const card = h('div', { class: 'card' }, h('h3', {}, 'Výpisy'),
        h('p', { class: 'note-s' }, 'Postavy sa berú zo scén (Postavy v scéne), rekvizity a PP z polí Rekvizity a PP v scéne (viac položiek oddeľte čiarkou alebo novým riadkom). Zaškrtnuté sa pridajú na koniec PDF a Excelu.'));
      for (const [k, t, empty] of [['tech', 'Výpis techniky (kamery a zvuk)', 'V scénach zatiaľ nie sú zakliknuté kamery ani zvuk.'], ['people', 'Výpis postáv', 'V scénach zatiaľ nie sú vybrané postavy.'], ['pp', 'Výpis PP', 'Zatiaľ žiadne – vyplňte pole PP v scéne.'], ['props', 'Výpis rekvizít', 'Zatiaľ žiadne – vyplňte pole Rekvizity v scéne.']]) {
        const L = S[k];
        card.append(h('label', { class: 'chk dsec' }, h('input', { type: 'checkbox', checked: D.lists[k] !== false, onchange: (e) => { D.lists[k] = e.target.checked; dcommit(); } }), ` ${t} (${L.length})`));
        if (!L.length) card.append(h('p', { class: 'note-s' }, empty));
      }
      card.append(h('button', { class: 'addsm', onclick: () => go('lists') }, ico('list', 'Zobraziť výpisy')));
      page.append(card);
    }
    dispoAuto();
    return page;
  }
  // ---------- výpisy (Produkcia › Výpisy): rekvizity, PP, postavy – kedy ich treba; klik na scénu = skok do scenára ----------
  function viewLists() {
    const page = h('div', { class: 'page head dispo lists' }), DL = RD.dayLists(doc);
    const seg = h('div', { class: 'seg' });
    for (const [k, n] of [['all', 'Všetko'], ['people', 'Postavy'], ['tech', 'Technika'], ['pp', 'PP'], ['props', 'Rekvizity']]) seg.append(h('button', { class: listShow === k ? 'on' : '', onclick: () => { listShow = k; renderMain(); } }, n));
    const on = (k) => listShow === 'all' || listShow === k;
    const only = () => (listShow === 'all' ? {} : { people: on('people'), tech: on('tech'), pp: on('pp'), props: on('props') });
    const dayT = (d) => d.label + (d.title ? ' – ' + d.title : '') + (d.date ? ' · ' + RD.fmtDate(d.date) : '');
    const text = () => DL.map((d) => {
      const o = ['=== ' + dayT(d) + ' ==='], uses = (it) => it.uses.forEach((u) => o.push('   ' + (u.time ? u.time + '  ' : '') + u.title));
      if (d.note) o.push('Poznámka: ' + d.note);
      if (on('tech')) { if (d.cams.length || d.camCount) o.push('KAMERY: ' + [d.camCount ? d.camCount + '× CAM' : '', ...d.cams.map((c) => c.name)].filter(Boolean).join(', ')); if (d.sound.length) o.push('ZVUK: ' + d.sound.map((c) => c.name).join(', ')); if (d.techNote) o.push('Poznámka: ' + d.techNote); }
      for (const [k, t] of [['people', 'POSTAVY'], ['pp', 'PP'], ['props', 'REKVIZITY']]) if (on(k) && d[k].length) { o.push('', t); for (const it of d[k]) { o.push('• ' + it.name); uses(it); if (it.note) o.push('   Poznámka: ' + it.note); } }
      return o.join('\n');
    }).join('\n\n');
    // vlastná poznámka vo výpise – uloží sa do scenára (doc.lnotes) a ide aj do PDF a Wordu
    const note = (key, ph) => {
      const cur = ((doc.lnotes || {})[key] || {}).t || '';
      const ta = h('textarea', { class: 'lnote' + (cur ? '' : ' empty'), rows: '1', placeholder: ph, oninput: (e) => { fit(); ta.classList.toggle('empty', !ta.value); (doc.lnotes = doc.lnotes || {})[key] = { t: e.target.value, m: Date.now() }; commit(doc, { side: false }); } });
      ta.value = cur; const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.max(26, ta.scrollHeight) + 'px'; }; if (cur) setTimeout(fit, 0);
      return ta;
    };
    page.append(h('div', { class: 'card' }, h('div', { class: 'lsth' }, h('h2', {}, 'Výpisy po dňoch'), h('span', { class: 'mbtns' },
      h('button', { title: 'Skopírovať výpis ako text', onclick: () => Host.copy({ text: text() }).then(() => toast('Výpis skopírovaný.')) }, ico('copy', 'Kopírovať')),
      h('button', { title: 'Uložiť iba výpisy ako PDF', onclick: async () => { toast('Pripravujem PDF…'); try { await xPdf(doc.kind === 'dispo' ? 'dispo' : 'scen', { html: RDPrint.listsHtml(doc, only()), name: RD.fileBase(doc) + '_VYPISY.pdf', watermark: doc.watermark || '', footer: RD.footerText(doc, RD.fileBase(doc)) }); } catch (e) { toast('PDF zlyhalo: ' + e.message); } } }, ico('export', 'PDF')))),
      h('p', { class: 'note-s' }, 'Pre každý blok/deň: technika (kamery a zvuk zo scén a štábov), postavy so scénami pod sebou, PP a rekvizity z polí v scéne. Klik na scénu vás do nej prenesie. Výpisy aj s poznámkami sú na konci PDF a Wordu scenára.'), seg));
    if (!DL.length) page.append(h('div', { class: 'card' }, h('p', { class: 'note-s' }, 'V scénach zatiaľ nie sú vybrané postavy, technika, PP ani rekvizity.')));
    const scenes = (it) => it.uses.map((u) => h('a', { href: '#', class: 'lsu', onclick: (e) => { e.preventDefault(); go(u.dayId, u.id); } }, h('b', {}, u.time || ''), h('span', {}, u.title)));
    for (const d of DL) {
      const card = h('div', { class: 'card lday' }, h('h3', { class: 'ldt' }, dayT(d)), note(d.id, 'Poznámka k dňu…'));
      if (on('tech')) {
        const row = (t, a, x) => (a.length || x ? h('div', { class: 'ltech' }, h('div', { class: 'lab' }, t), h('div', { class: 'chips' }, ...(x ? [h('span', { class: 'chip on still' }, x)] : []), ...a.map((c) => h('span', { class: 'chip on still', title: c.n ? `${c.n}× v scénach` : 'v štábe pri delení' }, c.name)))) : null);
        const c = row('Kamery', d.cams, d.camCount ? d.camCount + '× CAM' : ''), z = row('Zvuk', d.sound);
        if (c || z) card.append(...[c, z].filter(Boolean), note(RD.lnoteKey(d.id, 'tech', ''), 'Poznámka k technike…'));
      }
      if (on('people') && d.people.length) card.append(h('div', { class: 'lab lsh' }, 'Postavy'), h('div', { class: 'lpg' }, d.people.map((it) => {
        const q = doc.people.find((x) => x.name === it.name);
        return h('div', { class: 'lpc' + (it.team ? ' tm' : ''), style: it.team ? `--tc:${it.team.color}` : null }, it.team ? h('small', { class: 'tmn' }, it.team.name || 'TÍM') : null, h('div', { class: 'lpn' }, ...(q ? [h('img', { src: RD.photoOf(q) })] : []), h('b', {}, it.name), h('small', {}, it.uses.length + '×')), scenes(it), note(RD.lnoteKey(d.id, 'people', it.name), 'Poznámka…'));
      })));
      for (const [k, t] of [['pp', 'PP'], ['props', 'Rekvizity']]) if (on(k) && d[k].length) card.append(h('div', { class: 'lab lsh' }, t), h('div', { class: 'lsx' }, d[k].map((it) => h('div', { class: 'lsxr' }, h('b', {}, it.name), h('div', {}, scenes(it))))));
      page.append(card);
    }
    return page;
  }
  // ---------- import of existing dispozície (Excel / PDF) → table + header, štáb, autá, ubytovanie ----------
  function importDispo(file) {
    if (!file) {
      const pick = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel', hidden: true });
      pick.addEventListener('change', () => { if (pick.files[0]) importDispo(pick.files[0]); pick.remove(); });
      document.body.append(pick); pick.click(); return;
    }
    dispoMsg = `Čítam ${file.name}…`; dispoRedraw();
    RDDispImport.read(file, (i, n) => { const s = document.querySelector('#main .dstatus'); if (s) s.textContent = `Čítam PDF – strana ${i}/${n}`; }).then((r) => {
      if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
      const D = doc.dispo, f = (v) => String(v || '').trim().toLowerCase(), done = [];
      if (r.client && !D.client) { D.client = r.client; done.push('relácia'); }
      if (r.placeAddr && !D.placeAddr) { D.placeName = r.placeName; D.placeAddr = r.placeAddr; done.push('miesto'); }
      else if (r.placeName && !D.placeName) { D.placeName = r.placeName; done.push('miesto'); }
      if (r.placeNote && !D.placeNote) D.placeNote = r.placeNote;
      if ((r.base || r.baseName) && !D.base && !D.baseName) { D.baseName = r.baseName; D.base = r.base; done.push('odkiaľ sa vyráža'); }
      if (r.terms && !D.terms && !RDDisp.terms(doc)) { D.terms = r.terms; done.push('termín'); }
      let n = 0;
      for (const c of r.contacts) if (c.name && !D.contacts.some((x) => f(x.name) === f(c.name))) { const e = D.contacts.find((x) => !x.name && !x.phone && f(x.role) === f(c.role)); if (e) Object.assign(e, c); else D.contacts.push(c); n++; }
      if (n) done.push(`${n} kontaktov`); n = 0;
      for (const c of r.crew) if (c.name && !D.crew.some((x) => f(x.name) === f(c.name))) { const it = { id: RD.rid('c'), role: c.role, name: c.name, phone: c.phone, email: c.email }; D.crew.push(it); dirPut('crew', it); n++; }
      if (n) done.push(`${n} členov štábu`); n = 0;
      for (const c of r.cars) if ((c.name || c.plate) && !D.cars.some((x) => f(x.name) === f(c.name) && f(x.plate) === f(c.plate))) { const drv = D.crew.find((x) => c.driverName && f(x.name) === f(c.driverName)); D.cars.push({ id: RD.rid('a'), name: c.name, plate: c.plate, seats: c.seats, driver: drv ? drv.id : '' }); n++; }
      if (n) done.push(`${n} áut`); n = 0;
      for (const c of r.hotels) if (c.name && !D.hotels.some((x) => f(x.name) === f(c.name))) { D.hotels.push({ id: RD.rid('h'), name: c.name, addr: c.addr, note: c.note }); n++; }
      if (n) done.push(`${n} ubytovaní`);
      D.imported = { name: r.name, at: Date.now(), days: r.days.map((d) => ({ id: RD.rid('i'), label: d.label, date: d.date, rows: d.rows.map((x) => ({ id: RD.rid('r'), time: x.time, text: x.text, sub: x.sub, who: x.who })) })) };
      dcommit(); rememberDispo();
      const rows = r.days.reduce((a, d) => a + d.rows.length, 0);
      dispoMsg = `Importované z „${r.name}“: ${r.days.length} dní, ${rows} riadkov programu` + (done.length ? '; doplnené: ' + done.join(', ') : '') + '.';
      dispoRedraw(true);
      setTimeout(() => { const c = document.querySelector('#main .dimp'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
    }).catch((e) => { dispoMsg = 'Import zlyhal: ' + e.message; dispoRedraw(true); toast(dispoMsg); });
  }
  function importedCard(D, plan) {
    const I = D.imported;
    const card = h('div', { class: 'card dimp' }, h('div', { class: 'dbar' }, h('h3', {}, 'Importované dispozície'),
      h('div', { class: 'mbtns' },
        h('button', { title: 'Načítať iný súbor', onclick: () => importDispo() }, ico('import', 'Iný súbor')),
        h('button', { class: 'dng', title: 'Odstrániť importovanú tabuľku (doplnené údaje v hlavičke a štábe ostanú)', onclick: () => { const old = D.imported; D.imported = null; dcommit(); dispoRedraw(); toast('Importovaná tabuľka odstránená.', { label: 'Vrátiť', fn: () => { D.imported = old; dcommit(); dispoRedraw(); } }); } }, ico('trash', 'Odstrániť')))),
      h('p', { class: 'note-s' }, `Zo súboru „${I.name}“. Riadky môžete upraviť; tlačidlom „Vložiť do dňa“ sa deň prenesie do dispozícií ako vlastné riadky (ostanú tu aj naďalej). Prázdne polia hlavičky, kontakty, štáb, autá a ubytovanie sa doplnili samé.`));
    I.days.forEach((d, di) => {
      const k = 'imp' + di;
      const target = plan.find((p) => d.date && p.date === d.date);
      const sel = h('select', { 'data-k': k + 'tg' }, plan.map((p, i) => h('option', { value: String(i), selected: p === target }, `${p.label}${p.title ? ' – ' + p.title : ''}${p.date ? ' (' + RD.fmtDate(p.date) + ')' : ''}`)),
        h('option', { value: 'new', selected: !target }, 'nový deň (mimo scenára)'));
      const put = () => {
        const v = sel.value; let x;
        if (v === 'new') { x = { id: RD.rid('x'), dayId: '', label: d.label || 'DEŇ', date: d.date, start: '', end: '', departs: [], ret: false, retName: '', retTo: '', retRoute: null, rows: [], who: {}, hide: [], lodging: [], m: 0, stay: {} };
          const at = D.days.findIndex((y) => { const pd = plan.find((p) => p.x === y); return d.date && pd && pd.date && pd.date > d.date; }); D.days.splice(at < 0 ? D.days.length : at, 0, x); }
        else x = plan[Number(v)].x;
        for (const r of d.rows) x.rows.push({ id: RD.rid('r'), after: v === 'new' ? '' : 'end', time: RDDisp.toMin(r.time) != null ? r.time : '', text: [RDDisp.toMin(r.time) == null && r.time ? r.time : '', r.text, r.sub].filter(Boolean).join('\n'), who: r.who, shade: false });
        dcommit(); dispoRedraw(); toast(`Vložené: ${d.rows.length} riadkov do „${v === 'new' ? x.label : plan[Number(v)].label}“.`);
      };
      const tb = h('table', { class: 'dtab' }, h('thead', {}, h('tr', {}, h('th', {}, 'čas'), h('th', {}, 'Výkon'), h('th', {}, 'Zodpovedný'), h('th', {}))));
      const body = h('tbody', {});
      d.rows.forEach((r, ri) => body.append(h('tr', { class: 'own' },
        h('td', {}, h('input', { 'data-k': k + 'r' + ri + 't', class: 'tm', value: r.time, placeholder: 'hh:mm', oninput: (e) => { r.time = e.target.value; dcommit(); } })),
        h('td', {}, h('textarea', { 'data-k': k + 'r' + ri + 'x', rows: String(Math.min(6, 1 + (r.sub ? r.sub.split('\n').length : 0))), value: [r.text, r.sub].filter(Boolean).join('\n'), oninput: (e) => { const l = e.target.value.split('\n'); r.text = l[0]; r.sub = l.slice(1).join('\n'); dcommit(); } })),
        h('td', {}, h('textarea', { 'data-k': k + 'r' + ri + 'w', rows: '1', value: r.who, oninput: (e) => { r.who = e.target.value; dcommit(); } })),
        h('td', { class: 'act' }, h('button', { class: 'ib', title: 'Odstrániť riadok', onclick: () => { d.rows.splice(ri, 1); dcommit(); dispoRedraw(); } }, ico('x'))))));
      body.append(h('tr', { class: 'addrow' }, h('td', { colspan: '4' }, h('button', { class: 'ib', title: 'Pridať riadok', onclick: () => { d.rows.push({ id: RD.rid('r'), time: '', text: '', sub: '', who: '' }); dcommit(); dispoRedraw(); } }, ico('plus')))));
      tb.append(body);
      card.append(h('div', { class: 'dsec dimph' }, h('input', { 'data-k': k + 'l', class: 'dimpl', value: d.label, oninput: (e) => { d.label = e.target.value; dcommit(); } }), h('span', { class: 'note-s' }, d.date ? RD.fmtDate(d.date) : '')),
        tb, h('div', { class: 'two dimpput' }, h('span', { class: 'note-s' }, 'Vložiť do dňa'), sel, h('button', { onclick: put }, ico('plus', 'Vložiť'))));
    });
    if (!I.days.length) card.append(h('p', { class: 'note-s' }, 'V súbore som nenašiel tabuľku programu (čas · výkon · zodpovedný) – načítali sa iba údaje hlavičky a štábu.'));
    return card;
  }
  // e-mail štábu: všetci z dispozícií (Štáb) s e-mailom, PDF v prílohe; adresy idú do skrytej kópie (Bcc), aby sa navzájom nevideli
  async function mailCrew(o) {
    if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
    const D = doc.dispo, ok = (m) => /^[^\s@,;<>]+@[^\s@,;<>]+$/.test(String(m || '').trim());
    const crew = (D.crew || []).filter((c) => c.name && ok(c.email));
    const without = (D.crew || []).filter((c) => c.name && !ok(c.email));
    if (!crew.length) { toast('V Štábe dispozícií nie je nikto s e-mailom (doplňte ho v Dispozície › Štáb alebo v Adresári štábu).'); return; }
    const online = D.online && D.online.url;
    const boxes = crew.map((c) => h('input', { type: 'checkbox', checked: true }));
    const subj = h('input', { value: `Dispozície – ${doc.title || ''}`.trim(), style: 'width:100%' });
    const msg = h('textarea', { rows: '7', style: 'width:100%;font:inherit' });
    msg.value = `Dobrý deň,\n\nv prílohe posielam dispozície${doc.title ? ' – ' + doc.title : ''}.\n${online ? '\nAktuálna verzia online: ' + online + '\n' : ''}\nProsím o potvrdenie, že ste si ich prečítali.\n\nĎakujem`;
    const attach = h('input', { type: 'checkbox', checked: true });
    const go_ = h('button', { class: 'pri' }, 'Pripraviť e-mail');
    go_.onclick = async () => {
      const to = crew.filter((c, i) => boxes[i].checked).map((c) => c.email.trim());
      if (!to.length) { toast('Vyberte aspoň jedného príjemcu.'); return; }
      go_.disabled = true; toast('Pripravujem e-mail…');
      try {
        let base64 = '';
        if (attach.checked && Host.renderPdf) base64 = await Host.renderPdf({ html: RDDisp.html(doc, o), watermark: doc.watermark || '', footer: (doc.footer || '').trim() || RDDisp.fileBase(doc) });
        if (Host.mailCompose) {
          const r = await Host.mailCompose({ to, subject: subj.value, body: msg.value, base64, name: RDDisp.fileBase(doc) + '.pdf' });
          closeDialog(); toast(r && r.how === 'mail' ? 'E-mail je pripravený v Maile – skontrolujte ho a odošlite.' : 'Otvoril sa e-mail, PDF pripojte z otvoreného priečinka (je tam pripravené).');
        } else {
          Host.openUrl({ url: 'mailto:?bcc=' + to.map(encodeURIComponent).join(',') + '&subject=' + encodeURIComponent(subj.value) + '&body=' + encodeURIComponent(msg.value) });
          closeDialog(); toast('Otvoril sa e-mail – PDF pripojte ručne (Export › Dispozície › PDF).');
        }
      } catch (e) { go_.disabled = false; toast('E-mail sa nepodarilo pripraviť: ' + (e && e.message || e)); }
    };
    dialog('Poslať dispozície štábu', h('div', {},
      h('p', { class: 'note-s' }, `Príjemcovia (${crew.length}) – adresy sa dajú do skrytej kópie, nikto neuvidí ostatných.`),
      h('div', { style: 'display:grid;gap:4px;margin:6px 0 10px;max-height:200px;overflow:auto' }, crew.map((c, i) => h('label', { class: 'chk', style: 'display:flex;gap:8px' }, boxes[i], h('span', {}, `${c.name}${c.role ? ' – ' + c.role : ''} `, h('small', {}, c.email))))),
      without.length ? h('p', { class: 'note-s' }, `Bez e-mailu (nedostanú): ${without.map((c) => c.name).join(', ')}`) : null,
      h('div', { class: 'grid2' }, h('label', {}, 'Predmet'), subj, h('label', {}, 'Správa'), msg),
      h('label', { class: 'chk', style: 'display:flex;gap:8px;margin-top:8px' }, attach, 'Pripojiť PDF dispozícií'),
      h('div', { class: 'btns' }, go_, h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }
  async function exportDispoPdf(o) {
    if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
    const doc0 = doc, lang = expLang; expLang = '';
    toast('Pripravujem dispozície (PDF)…');
    const base = RDDisp.fileBase(doc0) + (lang ? langSuf(lang) : '') + (o && o.lists === 'only' ? '_VYPISY' : '');
    try { const doc = lang ? await translatedDoc(doc0, lang) : doc0; await xPdf('dispo', { html: RDDisp.html(doc, o), name: base + '.pdf', watermark: doc.watermark || '', footer: (doc.footer || '').trim() || base }); }
    catch (e) { toast('PDF zlyhalo: ' + e.message); }
  }
  // adresár knižnice: štáb a lokácie (úprava, „všade“, mazanie)
  // picker with search (big adresár): type a part of the name / role / phone, click to add; „všetkých“ adds everyone shown
  function searchPick(items, ph, text, onPick, allLabel) {
    const wrap = h('div', { class: 'spick' }), inp = h('input', { type: 'search', placeholder: ph }), pop = h('div', { class: 'spick-pop' });
    pop.hidden = true;
    const draw = () => {
      const q = fnorm(inp.value.trim()), L = items.filter((it) => !q || fnorm(text(it)).includes(q));
      pop.innerHTML = '';
      if (!L.length) pop.append(h('div', { class: 'note-s' }, 'Nič sa nenašlo'));
      if (L.length > 1 && allLabel) pop.append(h('button', { class: 'spick-all', onmousedown: (e) => e.preventDefault(), onclick: () => { pop.hidden = true; onPick(L); } }, `${allLabel} (${L.length})`));
      for (const it of L.slice(0, 80)) pop.append(h('button', { onmousedown: (e) => e.preventDefault(), onclick: () => { pop.hidden = true; inp.value = ''; onPick([it]); } }, text(it)));
      pop.hidden = false;
    };
    inp.addEventListener('focus', draw); inp.addEventListener('input', draw);
    inp.addEventListener('blur', () => setTimeout(() => { pop.hidden = true; }, 150));
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = pop.querySelector('button:not(.spick-all)'); if (b) b.click(); } if (e.key === 'Escape') { e.stopPropagation(); inp.blur(); } });
    wrap.append(inp, pop); return wrap;
  }
  async function openDir(only) {
    await dirLoad(true);
    const body = h('div', { class: 'dispo dirdlg' });
    // new entries typed right here (kept in this library's adresár as soon as they have a name / address) + search by name, role, phone…
    const fresh = { crew: [], people: [], places: [] };
    const listOf = (k) => { const L = dirList(k); return fresh[k].filter((x) => !L.some((y) => y.id === x.id)).concat(L); };
    let fq = '';
    const fcount = h('span', { class: 'note-s' });
    const applyFilter = () => {
      const q = fnorm(fq.trim()); let n = 0, all = 0;
      for (const row of body.querySelectorAll('.drowN')) {
        const t = fnorm([...row.querySelectorAll('input')].filter((i) => i.type !== 'checkbox').map((i) => i.value).join(' ') + ' ' + (row.dataset.src || ''));
        row.hidden = !!q && !t.includes(q); all++; if (!row.hidden) n++;
      }
      fcount.textContent = q ? `Nájdené: ${n} z ${all}` : '';
    };
    const search = h('div', { class: 'dir-search' }, ico('search'), h('input', { type: 'search', placeholder: only === 'people' ? 'Hľadať postavu – meno, rola…' : 'Hľadať v adresári – meno, pozícia, telefón, adresa…', oninput: (e) => { fq = e.target.value; applyFilter(); } }), fcount);
    const addNew = (k, item, label) => h('button', { class: 'dir-add', onclick: () => { fresh[k].unshift(item()); fq = ''; search.querySelector('input').value = ''; draw(); setTimeout(() => { const n = [...body.querySelectorAll(`.card[data-k="${k}"] .drowN`)].map((r) => r.querySelector('input:not([type=checkbox])')).find((i) => i && !i.value); if (n) n.focus(); }, 30); } }, ico('plus', label));
    // characters: photo (click = change), name, role, age, short description, „zapamätať“ = all libraries
    const drawPeople = () => {
      // rozdelenie: MODERÁTORI, VEDĽAJŠIE POSTAVY, ÚČINKUJÚCI (tí ešte podľa podniku / epizódy)
      const typ = (x) => (x.host ? 0 : x.minor ? 1 : 2), TYP = ['Moderátori', 'Vedľajšie postavy', 'Účinkujúci'];
      const gk = (x) => typ(x) + '|' + (typ(x) === 2 ? x.src || '\uffff' : '');
      const L = listOf('people').slice().sort((a, b) => gk(a).localeCompare(gk(b), 'sk', { numeric: true })), boxes = [h('div', { class: 'dlist' }), h('div', { class: 'dlist' }), h('div', { class: 'dlist' })];
      let grp = null, box = boxes[0];
      L.forEach((it) => {
        const grpT = typ(it); box = boxes[grpT];
        if (grpT === 2 && L.some((x) => x.src && typ(x) === 2) && gk(it) !== grp) { grp = gk(it); box.append(h('div', { class: 'dgrp' }, ico('home'), it.src || 'Bez podniku')); }
        const ph = h('button', { class: 'dph', title: 'Fotka – kliknite pre zmenu', onclick: () => pickPhotos((l) => { it.photo = l[0].thumb; dirPut('people', it); for (const q of doc.people) if (q.id === it.id) { q.photo = it.photo; commit(doc, { side: false }); } draw(); }, 'postava_' + it.name) }, h('img', { src: it.photo || RD.AVATAR }));
        box.append(h('div', { class: 'drowN dppl', 'data-src': it.src || '', style: 'grid-template-columns:44px 1.3fr 1fr 70px ' + (it.host ? 'auto ' : '') + 'auto' }, ph,
          h('input', { value: it.name || '', placeholder: 'meno', oninput: (e) => { it.name = e.target.value; dirPut('people', it); } }),
          h('input', { value: it.role || '', placeholder: it.minor ? 'vedľajšia postava' : 'rola', oninput: (e) => { it.role = e.target.value; dirPut('people', it); } }),
          h('input', { value: it.age || '', placeholder: 'vek', oninput: (e) => { it.age = e.target.value; dirPut('people', it); } }),
          h('input', { class: 'p-tel', type: 'tel', value: it.phone || '', placeholder: 'telefón', oninput: (e) => { it.phone = e.target.value; dirPut('people', it); } }),
          h('input', { class: 'p-mail', type: 'email', value: it.email || '', placeholder: 'e-mail', oninput: (e) => { it.email = e.target.value; dirPut('people', it); } }),
          h('input', { class: 'p-lim', value: it.limits || '', placeholder: 'obmedzenia', oninput: (e) => { it.limits = e.target.value; dirPut('people', it); } }),
          it.host ? h('label', { class: 'chk keep', title: 'Moderátor sa objaví v každom novom scenári tejto relácie' }, h('input', { type: 'checkbox', checked: it.autoNew !== false, onchange: (e) => {
            it.autoNew = e.target.checked; dirPut('people', it);
          } }), ' v každom novom scenári') : null,
          h('label', { class: 'chk keep', title: 'Ponúknuť aj v ďalších knižniciach a projektoch' }, h('input', { type: 'checkbox', checked: it.keep, onchange: (e) => { dirKeep('people', it, e.target.checked); it.keep = e.target.checked; } }), ' zapamätať'),
          h('button', { class: 'ib p-del', title: 'Odstrániť z adresára (v scenároch ostáva)', onclick: () => { dirDrop('people', it.id); draw(); } }, ico('trash'))));
      });
      const EMPTY = ['Zatiaľ žiadny moderátor – pridajte ho tlačidlom vpravo.', 'Zatiaľ žiadne vedľajšie postavy.', 'Zatiaľ žiadni účinkujúci – každá postava s menom sa sem uloží sama.'];
      const MK = [() => ({ id: RD.rid('q'), name: '', role: 'moderátor', age: '', photo: '', videos: [], host: true, autoNew: true }), () => ({ id: RD.rid('q'), name: '', role: '', age: '', photo: '', videos: [], minor: true }), () => ({ id: RD.rid('q'), name: '', role: '', age: '', photo: '', videos: [] })];
      const LB = ['Nový moderátor', 'Nová vedľajšia postava', 'Nový účinkujúci'];
      boxes.forEach((bx, t) => { if (!bx.childNodes.length) bx.append(h('p', { class: 'note-s' }, EMPTY[t])); body.append(h('div', { class: 'card', 'data-k': 'people', 'data-t': String(t) }, h('div', { class: 'dbar' }, h('h3', {}, ico(['user', 'list', 'photo'][t]), TYP[t]), addNew('people', MK[t], LB[t])), bx)); });
      const inDoc = doc.people.filter((q) => q.name && !L.some((x) => x.id === q.id));
      if (inDoc.length) body.append(h('select', { class: 'dpick', onchange: (e) => { const v = e.target.value; for (const q of v === '*' ? inDoc : [inDoc[Number(v)]].filter(Boolean)) dirPut('people', q); draw(); } },
        h('option', { value: '' }, `Pridať postavu z tohto scenára (${inDoc.length})…`), inDoc.length > 1 ? h('option', { value: '*' }, 'všetky') : null, inDoc.map((q, i) => h('option', { value: String(i) }, q.name + (q.role ? ' – ' + q.role : '')))));

    };
    const draw = () => {
      body.innerHTML = '';
      if (only === 'people') { drawPeople(); icons(body); applyFilter(); return; }
      for (const [k, title, cols, empty] of [['crew', 'Štáb', [['role', 'pozícia', '1fr'], ['name', 'meno', '1.2fr'], ['phone', 'telefón', '1fr'], ['email', 'e-mail', '1.2fr']], 'Adresár štábu je prázdny – členov pridáte v dispozíciách (Štáb).'],
        ['places', 'Lokácie (adresy)', [['name', 'názov', '1fr'], ['addr', 'adresa', '1.6fr']], 'Zatiaľ žiadne – pridajte základňu, hotely a miesta nakrúcania; zapíšu sa sem aj samé, keď ich vyplníte v dispozíciách.']]) {
        if ((only === 'crew' || only === 'places') && k !== only) continue;
        const L = listOf(k), box = h('div', { class: 'dlist' });
        L.forEach((it) => box.append(h('div', { class: 'drowN', style: `grid-template-columns:${cols.map((c) => c[2]).join(' ')} auto auto` },
          cols.map(([f, ph]) => h('input', { value: it[f] || '', placeholder: ph, oninput: (e) => { it[f] = e.target.value; dirPut(k, it); },
            onfocus: k === 'places' && f === 'addr' ? (e) => attachSuggest(e.target, (p) => {      // našepkávač adries z máp (Mapy.com / OSM)
              const row = e.target.closest('.drowN'); it.addr = p.addr; e.target.value = p.addr;
              if (p.name && !it.name) { it.name = p.name; const n = row && row.querySelector('input'); if (n) n.value = p.name; }
              dirPut(k, it);
            }) : null })),
          h('label', { class: 'chk keep', title: 'Zapamätať aj do ďalších knižníc a projektov' }, h('input', { type: 'checkbox', checked: it.keep, onchange: (e) => { dirKeep(k, it, e.target.checked); it.keep = e.target.checked; } }), ' zapamätať'),
          h('button', { class: 'ib', title: 'Odstrániť z adresára', onclick: () => { dirDrop(k, it.id); draw(); } }, ico('x')))));
        if (!L.length) box.append(h('p', { class: 'note-s' }, empty));
        body.append(h('div', { class: 'card', 'data-k': k }, h('div', { class: 'dbar' }, h('h3', {}, title),
          k === 'crew' ? addNew('crew', () => ({ id: RD.rid('c'), role: '', name: '', phone: '', email: '' }), 'Nový člen štábu') : addNew('places', () => ({ id: RD.rid('l'), name: '', addr: '' }), 'Nová lokácia')), box));
      }
      icons(body); applyFilter();
    };
    draw();
    dialog(only === 'people' ? `Adresár postáv – ${dir.show}` : only === 'crew' ? `Adresár štábu – ${dir.show}` : only === 'places' ? `Adresár lokácií – ${dir.show}` : `Adresár – ${dir.show}`, h('div', {}, h('p', { class: 'note-s' }, only === 'people'
      ? 'Postavy tejto knižnice (relácie) s fotkou, popisom a videami – uložené v iCloude (adresar.json), na Macu aj iPhone rovnaké. Do scenára ich pridáte v časti Postavy (Pridať z adresára). Zaškrtnuté „zapamätať“ sa ponúkajú aj v iných knižniciach.'
      : 'Štáb a lokácie tejto knižnice (relácie) – uložené v iCloude (adresar.json), na Macu aj iPhone rovnaké. Kto je tu, ponúkne sa v každom scenári tejto relácie. Zaškrtnuté „zapamätať“ = aj v iných reláciách.'), search, body,
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); if (view === 'dispo') dispoRedraw(); if (view === 'people') renderMain(); } }, 'Hotovo'))), only === 'people');
  }
  // ---------- online dispozície: PDF in Nextcloud under a fixed name + public link; re-uploaded after changes ----------
  const onlineName = () => RDDisp.fileBase(doc).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '.pdf';
  let onlineT = null, onlineBusy = false, onlineLast = '', onlineMsg = '';
  function onlineSoon(now) {
    const O = doc.dispo && doc.dispo.online; if (!O || !Host.renderPdf) return;
    clearTimeout(onlineT); onlineT = setTimeout(() => onlinePush(), now ? 0 : 20000);
  }
  async function onlinePush(force) {
    const O = doc.dispo && doc.dispo.online; if (!O || onlineBusy) return;
    if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
    const html = RDDisp.html(doc);
    const sig = html.length + ':' + [...html].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0);
    if (!force && sig === onlineLast) return;
    onlineBusy = true; onlineMsg = 'Aktualizujem online dispozície…'; onlineStatus();
    try {
      const b64 = await Host.renderPdf({ html, watermark: doc.watermark || '', footer: (doc.footer || '').trim() || RDDisp.fileBase(doc) });
      const r = await ncReq(O.path, 'PUT', { headers: { 'Content-Type': 'application/pdf' }, base64: b64 });
      if (!(r.status >= 200 && r.status < 300)) throw new Error('Vlastný cloud: nahrávanie zlyhalo (' + r.status + ')');
      onlineLast = sig; O.at = Date.now(); doc.dispo.m = Date.now(); commitQuiet();
      onlineMsg = 'Online verzia aktualizovaná ' + new Date(O.at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) + '.';
    } catch (e) { onlineMsg = 'Online dispozície sa nepodarilo aktualizovať: ' + e.message; }
    onlineBusy = false; onlineStatus();
  }
  // Mac/Windows: the dispozície as a PDF in the scenario folder (01 Rundown/<scenár>/<názov> – dispozície.pdf), 30 s after a save, only when they changed
  let dpdfT = null, dpdfLast = '';
  function dispoPdfSoon() {
    if (!Host.dispoPdfBeside || !Host.renderPdf || !hasDispo(doc)) return;
    clearTimeout(dpdfT); dpdfT = setTimeout(async () => {
      try {
        const html = RDDisp.html(doc), sig = html.length + ':' + [...html].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0) + ':' + doc.title;
        if (sig === dpdfLast) return;
        const b64 = await Host.renderPdf({ html, watermark: doc.watermark || '', footer: (doc.footer || '').trim() || RDDisp.fileBase(doc) });
        if (await Host.dispoPdfBeside({ base64: b64, title: doc.title || '' })) dpdfLast = sig;
      } catch (_) {}
    }, Number(localStorage.getItem('rd.test.dpdfMs')) || 30000);
  }
  function commitQuiet() { doc.m = Date.now(); clearTimeout(saveT); saveT = setTimeout(async () => { stampBy(); try { await Host.save({ text: RD.serialize(doc), title: doc.title, base: RD.fileBase(doc), show: doc.show }); $('saveState').textContent = 'Uložené'; dirty = false; } catch (_) {} }, 700); }
  function onlineStatus() { for (const n of document.querySelectorAll('.onlst')) n.textContent = onlineMsg; }
  // public link: Nextcloud account → OCS share link (read only); public folder link → the file inside that folder
  async function onlineLink(path) {
    if (!ncUserMode()) { const { base, token } = ncParts(); const dir = path.slice(0, path.lastIndexOf('/')) || '/'; return `${base}/index.php/s/${token}?path=${encodeURIComponent(dir)}&openfile=true&scrollto=${encodeURIComponent(path.split('/').pop())}`; }
    const api = `${ncServer()}/ocs/v2.php/apps/files_sharing/api/v1/shares`;
    const hdr = { Authorization: ncAuth(), 'OCS-APIRequest': 'true', Accept: 'application/json' };
    try {
      const g = await Host.http({ url: `${api}?format=json&reshares=false&path=${encodeURIComponent(path)}`, headers: hdr });
      const ex = (JSON.parse(g.text).ocs.data || []).find((x) => Number(x.share_type) === 3 && x.url);
      if (ex) return ex.url;
    } catch (_) {}
    const r = await Host.http({ url: `${api}?format=json`, method: 'POST', headers: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded' }, hdr), body: `path=${encodeURIComponent(path)}&shareType=3&permissions=1` });
    let j = {}; try { j = JSON.parse(r.text); } catch (_) {}
    const url = j.ocs && j.ocs.data && j.ocs.data.url;
    if (!url) throw new Error('Vlastný cloud nevytvoril verejný odkaz' + (j.ocs && j.ocs.meta && j.ocs.meta.message ? ' – ' + j.ocs.meta.message : ' (' + r.status + ')'));
    return url;
  }
  function openOnline() {
    if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
    const D = doc.dispo, body = h('div', {});
    const draw = () => {
      body.innerHTML = '';
      const O = D.online;
      if (!Host.renderPdf) { body.append(h('p', {}, 'Online dispozície fungujú v aplikácii pre Mac a iPhone/iPad (v prehliadači nie).')); return; }
      if (!ncReady() && !ncUserMode()) {
        body.append(h('p', {}, 'Dispozície sa zverejnia cez váš cloud – najprv sa prihláste (Nastavenia › Vlastný cloud) a vyberte priečinok projektu.'),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { closeDialog(); ncSetup(() => openOnline()); } }, ico('cloud', 'Prihlásiť do cloudu'))));
        icons(body); return;
      }
      if (!O) {
        const dir = ncUserMode() ? (doc.nextcloud.dir || '/') : '/';
        body.append(h('p', {}, 'Dispozície sa uložia do cloudu ako PDF a dostanete odkaz, ktorý môžete poslať komukoľvek. Po každej zmene (v dispozíciách aj v scenári) sa PDF samo aktualizuje – odkaz ostáva rovnaký.'),
          h('p', { class: 'note-s' }, `Súbor: ${(dir.replace(/\/$/, '') + '/' + onlineName())}`),
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async (e) => {
            e.currentTarget.disabled = true; onlineMsg = 'Zverejňujem…'; onlineStatus();
            const path = dir.replace(/\/$/, '') + '/' + onlineName();
            try {
              D.online = { path, url: '', at: 0 }; onlineLast = '';
              await onlinePush(true);
              if (!D.online.at) throw new Error(onlineMsg);
              D.online.url = await onlineLink(path); dcommit(); draw();
            } catch (err) { D.online = null; dcommit(); toast(err.message.replace(/^Online dispozície sa nepodarilo aktualizovať: /, '')); draw(); }
          } }, ico('cloud', 'Zverejniť online'))), h('div', { class: 'onlst note-s' }, onlineMsg));
      } else {
        const link = h('input', { value: O.url, readonly: true, style: 'width:100%', onfocus: (e) => e.target.select() });
        body.append(h('p', {}, 'Dispozície sú online. Po každej zmene sa PDF v cloude samo aktualizuje (asi do 20 sekúnd po uložení) – kto má odkaz, vidí vždy poslednú verziu.'),
          link,
          h('div', { class: 'btns', style: 'margin-top:8px' },
            h('button', { class: 'pri', onclick: async () => { await Host.copy({ text: O.url }); toast('Odkaz skopírovaný.'); } }, ico('copy', 'Kopírovať odkaz')),
            h('button', { onclick: () => Host.openUrl({ url: O.url }) }, ico('open', 'Otvoriť')),
            h('button', { onclick: () => onlinePush(true) }, ico('route', 'Aktualizovať teraz')),
            h('button', { onclick: () => { D.online = null; dcommit(); draw(); toast('Automatická aktualizácia vypnutá. PDF a odkaz v cloude ostali – zmažete ich v cloude.'); } }, 'Vypnúť')),
          h('div', { class: 'onlst note-s', style: 'margin-top:6px' }, onlineMsg || (O.at ? 'Naposledy aktualizované ' + new Date(O.at).toLocaleString('sk-SK') + '.' : '')));
      }
      icons(body);
    };
    draw();
    dialog('Dispozície online', body);
  }
  async function exportDispoXlsx(o) {
    if (RDDisp.ensure(doc, dispoDefaults())) dcommit();
    const doc0 = doc, lang = expLang; expLang = '';
    toast('Pripravujem dispozície (Excel)…');
    try { const doc = lang ? await translatedDoc(doc0, lang) : doc0; const u8 = await RDDisp.xlsx(doc, o); await xFile('dispo', 'xlsx', { name: RDDisp.fileBase(doc) + (o && o.lists === 'only' ? '_VYPISY' : '') + '.xlsx', base64: Host.b64(u8), mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }
    catch (e) { console.error(e); toast('Excel zlyhal: ' + e.message); }
  }

  // ---------- people ----------
  // remembered hosts (MODERÁTOR) per show – they come into every new scenario with photo and description
  const hostKey = () => 'rd.hosts.' + String(doc.show || '').toUpperCase();
  function rememberedHosts() { try { return JSON.parse(localStorage.getItem(hostKey()) || 'null'); } catch (_) { return null; } }
  function saveHosts(autoId) {
    const old = rememberedHosts() || [];      // autoNew = „automaticky v každom novom scenári“ – nastavuje sa v Archíve postáv; nový moderátor ho spočiatku nemá
    const list = doc.people.filter((q) => q.host).map((q) => { const o = old.find((x) => x.id === q.id); return { id: q.id, name: q.name, age: q.age, role: q.role, desc: q.desc, story: q.story, photo: q.photo, phone: q.phone, email: q.email, host: true, videos: q.videos || [], autoNew: q.id === autoId ? true : o ? o.autoNew : false }; });
    try { localStorage.setItem(hostKey(), JSON.stringify(list)); } catch (_) { toast('Moderátora sa nepodarilo zapamätať (veľká fotka?).'); }
  }
  let hostT = null; const saveHostsSoon = () => { clearTimeout(hostT); hostT = setTimeout(saveHosts, 600); };
  // a new scenario: remembered hosts, or one empty MODERÁTOR to fill in
  // colour of the script header / day bars / SYNCHRÓNY in PDF and Word; remembered per show for new scenarios
  const COLORS = [['#3B4D6B', 'Modrá'], ['#1F2937', 'Čierna'], ['#6B4A2E', 'Hnedá'], ['#7A1F2B', 'Bordová'], ['#B01C1C', 'Červená'], ['#2F5D3A', 'Zelená'], ['#0F6E73', 'Tyrkysová'], ['#5B3E8C', 'Fialová'], ['#C2571A', 'Oranžová']];
  const colorKey = (show) => 'rd.color.' + (show || '').toUpperCase();
  // ---------- library settings (04 System/kniznice.json, synced): colours of scenarios / dispozície / casting presentations ----------
  let libSet = { libs: {}, m: 0 };
  const libKey = (show) => String(show || '').normalize('NFC').toUpperCase().trim() || '(BEZ RELÁCIE)';
  const LIBCOL = [['color', 'Scenár'], ['dispoColor', 'Dispozície'], ['presColor', 'Prezentácie (casting)']];
  async function libLoad() { try { const v = JSON.parse((await sharedGet(SYS + 'kniznice.json')) || 'null'); if (v && v.libs) libSet = v; } catch (_) {} return libSet; }
  async function libSave() { libSet.m = Date.now(); try { if (Host.sharedWrite) await Host.sharedWrite({ name: SYS + 'kniznice.json', text: JSON.stringify(libSet, null, 1) }); } catch (_) {} }
  const libOf = (show) => libSet.libs[libKey(show)] || {};
  // logo of a library: from its folder (library.json), otherwise from the settings (the file may be missing on this device after a sync / backup clean-up)
  const libLogo = (name, meta) => (meta && meta.logo) || (libOf(name).logo || '');
  // the library decides the colours of every scenario in it
  function applyLib(p) { const L = libOf(p.show); let ch = false; for (const [k] of LIBCOL) if (L[k] && p[k] !== L[k]) { p[k] = L[k]; ch = true; } if (L.logo && p.logo !== L.logo) { p.logo = L.logo; ch = true; } return ch; }
  // logo cropping (scenario and library): a rectangle over the picture – drag it, pull its corners, or draw a new one outside it;
  // „Orezať okraje“ cuts away the plain/transparent background around the logo. Resolves with a data URL (PNG with transparency, else JPEG) or null.
  function cropLogo(src, max) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onerror = () => { toast('Obrázok sa nepodarilo načítať.'); resolve(null); };
      img.onload = () => {
        const W = img.naturalWidth, H = img.naturalHeight, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const sc = Math.min(1, Math.min(560, innerWidth - 80) / W, Math.min(380, innerHeight - 260) / H);
        let r = { x: 0, y: 0, w: W, h: H }, drag = null;
        const rect = h('div', { class: 'crop-rect' }, ...['nw', 'ne', 'sw', 'se'].map((k) => h('span', { class: 'crop-h ' + k, 'data-k': k })));
        const stage = h('div', { class: 'crop-stage', style: `width:${Math.round(W * sc)}px;height:${Math.round(H * sc)}px` }, h('img', { src, alt: '', draggable: 'false' }), rect);
        const info = h('small', { class: 'note-s' });
        const draw = () => { rect.style.cssText = `left:${r.x * sc}px;top:${r.y * sc}px;width:${r.w * sc}px;height:${r.h * sc}px`; info.textContent = `Výrez ${Math.round(r.w)} × ${Math.round(r.h)} px z ${W} × ${H} px`; };
        const pt = (e) => { const b = stage.getBoundingClientRect(); return [clamp((e.clientX - b.left) / sc, 0, W), clamp((e.clientY - b.top) / sc, 0, H)]; };
        stage.addEventListener('pointerdown', (e) => {
          e.preventDefault(); stage.setPointerCapture(e.pointerId);
          const [px, py] = pt(e), k = e.target.dataset && e.target.dataset.k;
          drag = { k: k || (e.target === rect ? 'move' : 'se'), px, py, r0: Object.assign({}, r) };
          if (!k && e.target !== rect) { r = { x: px, y: py, w: 4, h: 4 }; drag.r0 = { x: px, y: py, w: 0, h: 0 }; draw(); }      // outside = draw a new rectangle
        });
        stage.addEventListener('pointermove', (e) => {
          if (!drag) return;
          const [px, py] = pt(e), o = drag.r0;
          if (drag.k === 'move') { r.x = clamp(o.x + px - drag.px, 0, W - o.w); r.y = clamp(o.y + py - drag.py, 0, H - o.h); }
          else {
            let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
            if (drag.k.includes('w')) x1 = px; if (drag.k.includes('e')) x2 = px; if (drag.k.includes('n')) y1 = py; if (drag.k.includes('s')) y2 = py;
            r = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(4, Math.abs(x2 - x1)), h: Math.max(4, Math.abs(y2 - y1)) };
            r.w = Math.min(r.w, W - r.x); r.h = Math.min(r.h, H - r.y);
          }
          draw();
        });
        const up = () => { drag = null; }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
        const trim = () => {
          const s2 = Math.min(1, 700 / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * s2)); c.height = Math.max(1, Math.round(H * s2));
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
          let d; try { d = g.getImageData(0, 0, c.width, c.height).data; } catch (_) { toast('Okraje sa pri tomto obrázku nedajú zistiť.'); return; }
          const bg = [d[0], d[1], d[2], d[3]];      // the top-left pixel = the background
          let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
          for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4, a = d[i + 3];
            const ink = bg[3] < 32 ? a > 32 : a > 32 && Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 48;
            if (ink) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          }
          if (x1 < 0) { toast('Na obrázku sa nenašlo nič okrem pozadia.'); return; }
          const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.03);
          x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width - 1, x1 + pad); y1 = Math.min(c.height - 1, y1 + pad);
          r = { x: x0 / s2, y: y0 / s2, w: Math.min(W, (x1 - x0 + 1) / s2), h: Math.min(H, (y1 - y0 + 1) / s2) }; draw();
        };
        const square = () => {
          const s = Math.min(Math.max(r.w, r.h), W, H), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
          r = { x: clamp(cx - s / 2, 0, W - s), y: clamp(cy - s / 2, 0, H - s), w: s, h: s }; draw();
        };
        const result = () => {
          const s3 = Math.min(1, (max || 512) / Math.max(r.w, r.h)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(r.w * s3)); c.height = Math.max(1, Math.round(r.h * s3));
          const g = c.getContext('2d'); g.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
          let alpha = true; try { const d = g.getImageData(0, 0, c.width, c.height).data; alpha = false; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { alpha = true; break; } } catch (_) {}
          return alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.92);
        };
        const kd = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(result()); } };
        const ov = h('div', { class: 'crop-ov' }, h('div', { class: 'crop-box' },
          h('h3', {}, 'Orezať logo'),
          h('p', { class: 'note-s' }, 'Potiahnite výrez alebo jeho rohy; ťahom mimo neho nakreslíte nový. Enter = použiť, Esc = zrušiť.'),
          stage, info,
          h('div', { class: 'btns' },
            h('button', { type: 'button', title: 'Odreže jednofarebné alebo priehľadné pozadie okolo loga', onclick: trim }, ico('crop', 'Orezať okraje')),
            h('button', { type: 'button', onclick: square }, 'Štvorec'),
            h('button', { type: 'button', onclick: () => { r = { x: 0, y: 0, w: W, h: H }; draw(); } }, 'Celý obrázok')),
          h('div', { class: 'btns' },
            h('button', { type: 'button', onclick: () => done(null) }, 'Zrušiť'),
            h('button', { type: 'button', class: 'pri', onclick: () => done(result()) }, ico('check', 'Použiť')))));
        function done(v) { ov.remove(); document.removeEventListener('keydown', kd, true); resolve(v); }
        document.body.append(ov); document.addEventListener('keydown', kd, true); draw(); icons(ov);
      };
      img.src = src;
    });
  }
  const fileUrl = async (f) => { if (isHeic(f)) { try { f = await heicToJpeg(f); } catch (_) {} } return fileUrlRaw(f); };
  const fileUrlRaw = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Súbor sa nedá prečítať.')); r.readAsDataURL(f); });
  // library logo: crop it, remember it in the library settings and copy it into all scenarios of the library (null = cancelled)
  const logoFromFile = async (f) => cropLogo(await fileUrl(f), 512);
  async function setLibLogo(nm, data) {
    const old = libOf(nm).logo || '';
    libSet.libs[libKey(nm)] = Object.assign({}, libOf(nm), { logo: data, m: Date.now() }); await libSave();
    let n = 0; if (Host.libLogo) { try { n = (await Host.libLogo({ name: nm, logo: data, old })).count; } catch (e) { toast(e.message); } }
    if (libKey(doc.show) === libKey(nm)) { if (data) { if (applyLib(doc)) { commit(doc); render(); } } else if (doc.logo === old) { doc.logo = ''; commit(doc); render(); } }
    return n;
  }
  function logoRow(nm, after) {
    const prev = h('div', { class: 'cph', style: 'width:80px;height:80px;background:#fff;display:flex;align-items:center;justify-content:center' });
    const draw = () => { prev.innerHTML = ''; const lg = libOf(nm).logo; if (lg) prev.append(h('img', { src: lg, alt: '', style: 'max-width:100%;max-height:100%' })); else prev.append(h('small', {}, 'bez loga')); };
    const inp = h('input', { type: 'file', accept: 'image/png,image/jpeg', hidden: true, onchange: async () => {
      const f = inp.files[0]; inp.value = ''; if (!f) return;
      try { const d = await logoFromFile(f); if (!d) return; const n = await setLibLogo(nm, d); draw(); toast(`Logo knižnice ${nm} je uložené a skopírované do scenárov (${n}).`); if (after) after(); } catch (e) { toast(e.message); }
    } });
    const recrop = async () => { const lg = libOf(nm).logo; if (!lg) { toast('Knižnica zatiaľ nemá logo.'); return; } const d = await cropLogo(lg, 512); if (!d) return; const n = await setLibLogo(nm, d); draw(); toast(`Logo je orezané (${n} scenárov).`); if (after) after(); };
    draw();
    return h('div', { class: 'lib-col', style: 'align-items:center;gap:10px' }, h('b', {}, 'Logo'), prev,
      h('button', { type: 'button', onclick: () => inp.click() }, ico('photo', 'Vybrať logo')),
      h('button', { type: 'button', title: 'Orezať terajšie logo', onclick: recrop }, ico('crop', 'Orezať')),
      h('button', { type: 'button', onclick: async () => { if (!libOf(nm).logo) return; const n = await setLibLogo(nm, ''); draw(); toast(`Logo je odstránené (${n} scenárov).`); if (after) after(); } }, 'Odstrániť'),
      inp, h('small', { class: 'note-s' }, 'Skopíruje sa do všetkých scenárov knižnice.'));
  }
  function swatches(cur, set) {
    const wrap = h('div', { class: 'colors' });
    const draw = () => {
      wrap.innerHTML = ''; const c0 = String(cur || '#3B4D6B').toUpperCase();
      for (const [c, n] of COLORS) wrap.append(h('button', { type: 'button', class: 'sw' + (c0 === c ? ' on' : ''), title: n, style: `background:${c}`, onclick: () => { cur = c; set(c); draw(); } }));
      const custom = h('input', { type: 'color', value: c0.toLowerCase(), title: 'Vlastná farba', onchange: (e) => { cur = e.target.value.toUpperCase(); set(cur); draw(); } });
      wrap.append(h('label', { class: 'sw cust' + (COLORS.some(([c]) => c === c0) ? '' : ' on'), title: 'Vlastná farba', style: COLORS.some(([c]) => c === c0) ? '' : `background:${c0}` }, custom, '+'));
    };
    draw(); return wrap;
  }
  // new library or its settings: name + the three colours
  async function openLibSettings(show, onDone) {
    await libLoad();
    const isNew = !show, L = Object.assign({}, libOf(show));
    const name = h('input', { placeholder: 'napr. HOTEL SK', value: show || '', style: 'width:100%' });
    const rows = LIBCOL.map(([k, n]) => h('div', { class: 'lib-col' }, h('b', {}, n), swatches(L[k] || (k === 'color' ? RD.themeColor({}) : L.color || RD.themeColor({})), (c) => { L[k] = c; })));
    let others = [], logoData = '';
    if (isNew && Host.libTree) { try { others = (await Host.libTree()).filter((x) => !x.archive); } catch (_) {} }
    const stars = h('select', { style: 'width:100%' }, h('option', { value: '' }, 'Nenačítať (prázdny adresár stálych postáv)'), h('option', { value: '*' }, 'Zo všetkých knižníc'), others.map((x) => h('option', { value: x.name }, 'Z knižnice ' + x.name)));
    const crew = h('input', { type: 'checkbox', checked: true });
    const logoPrev = h('div', { class: 'cphotos' });
    const logoIn = h('input', { type: 'file', accept: 'image/png,image/jpeg', hidden: true, onchange: async () => {
      const f = logoIn.files[0]; logoIn.value = ''; if (!f) return;
      let d = null; try { d = await logoFromFile(f); } catch (e) { toast(e.message); return; } if (!d) return;
      logoData = d; logoPrev.innerHTML = ''; logoPrev.append(h('div', { class: 'cph', style: 'width:80px;height:80px;background:#fff;display:flex;align-items:center;justify-content:center' }, h('img', { src: logoData, alt: '', style: 'max-width:100%;max-height:100%' })));
    } });
    dialog(isNew ? 'Nová knižnica (relácia)' : 'Nastavenia knižnice – ' + show, h('div', {},
      isNew ? h('div', {}, h('label', { class: 'note-s' }, 'Názov relácie'), name) : null,
      isNew ? h('div', {}, h('label', { class: 'note-s' }, 'Stále postavy – odkiaľ ich načítať'), stars,
        h('label', { class: 'chk', style: 'margin-top:8px;display:block' }, crew, ' Načítať adresár štábu'),
        h('label', { class: 'note-s', style: 'display:block;margin-top:8px' }, 'Logo relácie (nepovinné)'), h('div', {}, logoPrev, h('button', { type: 'button', onclick: () => logoIn.click() }, ico('photo', 'Vybrať logo')), logoIn)) : null,
      h('p', { class: 'note-s' }, 'Farby platia pre všetky scenáre tejto knižnice – hlavička scenára, dispozície a castingové prezentácie (PDF aj appka).'),
      rows, isNew ? null : logoRow(show),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => {
        const nm = (isNew ? name.value : show).trim().toUpperCase(); if (!nm) { name.focus(); return; }
        try { if (isNew && Host.libCreate) await Host.libCreate({ name: nm, color: L.color || '', logo: logoData, stars: stars.value, crew: crew.checked }); } catch (e) { toast(e.message); return; }
        libSet.libs[libKey(nm)] = Object.assign({}, L, logoData ? { logo: logoData } : {}, { m: Date.now() }); await libSave();
        if (libKey(doc.show) === libKey(nm) && applyLib(doc)) { commit(doc); render(); }
        closeDialog(); toast(isNew ? `Knižnica ${nm} je založená.` : 'Nastavenia knižnice sú uložené.'); if (onDone) onDone(nm);
      } }, isNew ? 'Založiť knižnicu' : 'Uložiť'), h('button', { onclick: closeDialog }, 'Zrušiť'))));
    icons($('dlgBody')); if (isNew) name.focus();
  }
  function libCard() {
    const card = h('div', { class: 'card' });
    const draw = () => {
      card.innerHTML = '';
      const names = [...new Set([...Object.values(libMetas).map((l) => l.name), String(doc.show || '').trim()].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'sk'));
      card.append(h('h3', {}, 'Knižnice – farby'),
        h('p', { class: 'note-s' }, 'Farby scenárov, dispozícií a prezentácií pre každú knižnicu (reláciu). Platia pre všetky jej scenáre (synchronizujú sa cez iCloud / cloud).'));
      for (const nm of names) {
        const L = libOf(nm), cur = String(doc.show || '').trim().toLowerCase() === nm.toLowerCase();
        card.append(h('div', { class: 'lib-block' }, h('h4', {}, nm, cur ? h('small', {}, ' · otvorený scenár') : null),
          ...LIBCOL.map(([k, n]) => h('div', { class: 'lib-col' }, h('b', {}, n), swatches(L[k] || (cur ? doc[k] : '') || RD.themeColor(Object.assign({}, doc, { show: nm })), async (c) => {
            libSet.libs[libKey(nm)] = Object.assign({}, libOf(nm), { [k]: c, m: Date.now() }); await libSave();
            if (cur && applyLib(doc)) { commit(doc); render(); } else toast(`${nm}: farba uložená.`);
          }))),
          logoRow(nm, () => { libRefresh().then(draw); }),
          Host.libRename ? h('div', { class: 'btns' }, h('button', { onclick: async () => {
            const r = await ask('Premenovať knižnicu', [{ label: 'Nový názov relácie', value: nm }]); if (!r || !r[0].trim()) return;
            const to = r[0].trim().toUpperCase();
            try { const x = await Host.libRename({ from: nm, to }); const o = libSet.libs[libKey(nm)]; if (o) { libSet.libs[libKey(to)] = o; delete libSet.libs[libKey(nm)]; await libSave(); } toast(`Knižnica ${nm} → ${to} (${x.count} scenárov).`); libRefresh().then(draw); } catch (e) { toast(e.message); }
          } }, ico('edit', 'Premenovať'))) : null));
      }
      icons(card);
    };
    Promise.all([libLoad(), libRefresh()]).then(draw); card.append(h('p', { class: 'note-s' }, 'Načítavam…'));
    return card;
  }
  function colorPicker(p) {
    const wrap = h('div', { class: 'colors' });
    const set = (c) => { p.color = c.toUpperCase(); commit(p); try { localStorage.setItem(colorKey(p.show), p.color); } catch (_) {} libSet.libs[libKey(p.show)] = Object.assign({}, libOf(p.show), { color: p.color, m: Date.now() }); libSave(); draw(); };
    const draw = () => {
      wrap.innerHTML = '';
      const cur = RD.themeColor(p).toUpperCase();
      for (const [c, n] of COLORS) wrap.append(h('button', { class: 'sw' + (cur === c ? ' on' : ''), title: n, style: `background:${c}`, onclick: () => set(c) }));
      const custom = h('input', { type: 'color', value: cur.toLowerCase(), title: 'Vlastná farba', onchange: (e) => set(e.target.value) });
      wrap.append(h('label', { class: 'sw cust' + (COLORS.some(([c]) => c === cur) ? '' : ' on'), title: 'Vlastná farba', style: COLORS.some(([c]) => c === cur) ? '' : `background:${cur}` }, custom, '+'),
        h('span', { class: 'prev', style: `background:${cur}` }, h('b', {}, p.show || 'RELÁCIA'), h('span', { style: `color:${RD.tint(cur, 0.72)}` }, ' ukážka')));
    };
    draw();
    return wrap;
  }
  function addDefaultHosts(p) {
    if (p.people.length) return;
    const l = (rememberedHosts() || []).filter((q) => q.autoNew !== false);
    p.people = l && l.length ? l.map((q) => Object.assign(newPerson(), q, { id: RD.rid('p') })) : [newPerson({ name: 'MODERÁTOR', role: 'moderátor', host: true })];
  }
  // adresár postáv: a person ticked „do adresára“ is stored (with photo) in the library's adresar.json; edits in the scenario update it
  const inPplDir = (q) => dirList('people').some((x) => x.id === q.id);
  const pplDirT = {};
  function pplDirSoon(q) {
    const auto = !!(q.name && q.name !== 'MODERÁTOR');   // každá postava s menom sa do adresára pridá sama
    if (!auto && (!dir.show || !inPplDir(q))) return;
    clearTimeout(pplDirT[q.id]);
    pplDirT[q.id] = setTimeout(async () => { await dirLoad(); if (auto || inPplDir(q)) dirPut('people', q); }, 800);
  }
  function pplDirChk(q, small) {
    return h('label', { class: 'chk' + (small ? ' keep' : ''), title: 'Zapamätať postavu (aj s fotkou a videami) v adresári postáv – pridáte ju do ďalšieho scenára' },
      h('input', { type: 'checkbox', checked: inPplDir(q), onchange: (e) => {
        if (e.target.checked) { if (!q.name) { e.target.checked = false; toast('Najprv vyplňte meno.'); return; } dirPut('people', q); toast(`${q.name} je v adresári postáv knižnice ${dir.show}.`); }
        else dirDrop('people', q.id);
      } }), small ? ' zapamätať' : 'Zapamätať do adresára postáv');
  }
  function pplDirPick(minor, host) {
    const free = dirList('people').filter((x) => x.name && (!host || x.host) && !(minor && x.host) && !doc.people.some((q) => q.id === x.id || (q.host && x.host && q.name === x.name)));
    if (!free.length) return h('button', { title: 'Adresár postáv tejto knižnice', onclick: () => openDir('people') }, ico('ppl', 'Adresár postáv'));
    return searchPick(free, host ? `Pridať moderátora z adresára (${free.length}) – hľadať meno…` : `Pridať z adresára (${free.length}) – hľadať meno…`, (x) => x.name + (x.role ? ' – ' + x.role : '') + (x.keep ? '  ★' : ''), (pick) => {
      for (const x of pick) { const q = newPerson(JSON.parse(JSON.stringify(x))); delete q.keep; delete q.m; q.minor = minor && !x.host; if (host) { q.host = true; q.minor = false; } doc.people.push(q); }
      commit(doc); if (host) saveHosts(); renderMain(); toast(pick.length === 1 ? `Pridaná postava ${pick[0].name}.` : `Pridaných ${pick.length} postáv.`);
    }, 'Pridať všetky');
  }
  // reorder a character only among its own group (moderátor / hlavné / vedľajšie) – hidden ones of other groups are skipped
  function movePerson(q, dir) {
    const same = (x) => !!x.minor === !!q.minor && !!x.host === !!q.host;
    const i = doc.people.indexOf(q); let j = i + dir;
    while (j >= 0 && j < doc.people.length && !same(doc.people[j])) j += dir;
    if (j < 0 || j >= doc.people.length) return;
    doc.people.splice(i, 1); doc.people.splice(j, 0, q); commit(doc); renderMain();
  }
  // Vimeo: zoznam videí z účtu cez API token (prefs.vimeoKey, predvolene VIMEO_TOKEN), hľadanie, pridanie ako odkaz na video
  async function vimeoGet(url) {
    const tok = (typeof prefs !== 'undefined' && prefs.vimeoKey) || VIMEO_TOKEN;
    const r = await Host.http({ url, headers: { Authorization: 'bearer ' + tok, Accept: 'application/vnd.vimeo.*+json;version=3.4' } });
    let j = null; try { j = JSON.parse(r.text); } catch (_) {}
    if (r.status === 401 || r.status === 403) throw new Error('Vimeo odmietol token (skontrolujte práva: public, private).');
    if (r.status >= 400 || !j) throw new Error('Vimeo neodpovedá (HTTP ' + r.status + ').');
    return j;
  }
  function openVimeo(onAdd, who) {
    const list = h('div', { class: 'vm-list', style: 'max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-top:10px' }), more = h('button', { hidden: true }, 'Načítať ďalšie');
    const q = h('input', { type: 'search', placeholder: 'Hľadať vo svojich videách na Vimeo…', style: 'width:100%' }), msg = h('p', { class: 'note-s' }, 'Načítavam…');
    let next = '', picked = 0;
    const fields = 'uri,name,link,duration,pictures.sizes';
    const row = (v) => {
      const pic = ((v.pictures && v.pictures.sizes) || []).find((x) => x.width >= 100) || {};
      const d = Math.round(v.duration || 0);
      const b = h('button', { class: 'vm-row', style: 'display:flex;gap:10px;align-items:center;text-align:left;padding:6px' , onclick: () => { onAdd([{ url: v.link, title: v.name, thumbUrl: pic.link }]); picked++; b.classList.add('on'); b.disabled = true; toast(`Video „${v.name}“ je pri postave ${who || ''}.`); } },
        pic.link ? h('img', { src: pic.link, style: 'width:96px;height:54px;object-fit:cover;border-radius:6px;flex:none' }) : h('span', { style: 'width:96px;height:54px;flex:none' }),
        h('span', { style: 'flex:1;min-width:0' }, h('b', {}, v.name || '(bez názvu)'), h('br'), h('small', {}, `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`)));
      return b;
    };
    const load = async (url, append) => {
      msg.textContent = 'Načítavam…'; more.hidden = true;
      try {
        const j = await vimeoGet(url); if (!append) list.innerHTML = '';
        (j.data || []).forEach((v) => list.append(row(v)));
        next = (j.paging && j.paging.next) ? 'https://api.vimeo.com' + j.paging.next : '';
        msg.textContent = (j.data || []).length || append ? `Zobrazených ${list.children.length} z ${j.total || list.children.length}. Klikom pridáte video k postave.` : 'Nič sa nenašlo.';
        more.hidden = !next;
      } catch (e) { msg.textContent = e.message; }
    };
    let fold = '';
    const fsel = h('select', { style: 'margin-top:6px;width:100%', onchange: (e) => { fold = e.target.value; run(); } }, h('option', { value: '' }, 'Všetky videá'));
    (async () => { try { let u = 'https://api.vimeo.com/me/projects?per_page=100&fields=uri,name'; while (u) { const j = await vimeoGet(u); (j.data || []).forEach((f) => fsel.append(h('option', { value: String(f.uri).split('/').pop() }, 'Zložka: ' + f.name))); u = j.paging && j.paging.next ? 'https://api.vimeo.com' + j.paging.next : ''; } } catch (_) { fsel.hidden = true; } })();
    const run = () => load(`https://api.vimeo.com${fold ? '/me/projects/' + fold + '/videos' : '/me/videos'}?per_page=30&sort=date&direction=desc&fields=${fields}${q.value.trim() ? '&query=' + encodeURIComponent(q.value.trim()) : ''}`);
    let t = null; q.oninput = () => { clearTimeout(t); t = setTimeout(run, 450); };
    more.onclick = () => next && load(next, true);
    dialog('Videá z Vimeo', h('div', {}, q, fsel, msg, list, h('div', { class: 'btns', style: 'margin-top:10px' }, more, h('button', { onclick: closeDialog }, 'Hotovo'))));
    run();
  }
  // Upload videos (big files, streamed by the Mac/Windows app): to Vimeo (chosen folder, or a new one) or to Nextcloud (chosen folder)
  const upState = { dest: localStorage.getItem('rd.upDest') || 'vimeo', vfolder: localStorage.getItem('rd.upVF') || '', privacy: localStorage.getItem('rd.upPriv') || 'unlisted', nc: localStorage.getItem('rd.upNc') || '', files: [], folders: null, newName: '' };
  async function openVideoUpload(onAdd, who) {
    if (!Host.videoPick) { toast('Nahrávanie veľkých videí funguje v appke pre Mac a Windows. Tu vložte odkaz na video.'); return; }
    const S = upState; let busy = false;
    const tok = () => (typeof prefs !== 'undefined' && prefs.vimeoKey) || VIMEO_TOKEN;
    const loadFolders = async () => {
      if (S.folders) return; S.folders = [];
      try { let url = '/me/projects?per_page=100&fields=uri,name'; while (url) { const j = await vimeoGet('https://api.vimeo.com' + url); S.folders.push(...(j.data || []).map((f) => ({ id: String(f.uri).split('/').pop(), name: f.name }))); url = j.paging && j.paging.next || ''; } S.folders.sort((a, b) => a.name.localeCompare(b.name, 'sk')); } catch (e) { S.folderErr = e.message; }
    };
    const show = async () => {
      if (S.dest === 'vimeo') await loadFolders();
      const sz = (n) => n > 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : Math.round(n / 1048576) + ' MB';
      const files = h('div', { class: 'note-s' }, S.files.length ? S.files.map((f) => `${f.name} (${sz(f.size)})`).join(' · ') : 'Zatiaľ nie je vybrané žiadne video.');
      const pickB = h('button', { onclick: async () => { const l = await Host.videoPick(); if (l && l.length) { S.files = l; show(); } } }, ico('folder', S.files.length ? 'Iné video…' : 'Vybrať video…'));
      const dseg = h('div', { class: 'seg', style: 'margin-top:12px' }, ...[['vimeo', 'Vimeo'], ['nc', 'Vlastný cloud']].map(([k, l]) => h('button', { class: S.dest === k ? 'on' : '', onclick: () => { S.dest = k; localStorage.setItem('rd.upDest', k); show(); } }, l)));
      let opts;
      if (S.dest === 'vimeo') {
        const fs_ = h('select', { onchange: (e) => { S.vfolder = e.target.value; localStorage.setItem('rd.upVF', S.vfolder); show(); } },
          h('option', { value: '' }, '— bez zložky (Domov) —'), ...(S.folders || []).map((f) => h('option', { value: f.id, selected: S.vfolder === f.id }, f.name)), h('option', { value: '+', selected: S.vfolder === '+' }, '+ Nová zložka…'));
        const pv = h('select', { onchange: (e) => { S.privacy = e.target.value; localStorage.setItem('rd.upPriv', S.privacy); } },
          ...[['unlisted', 'Neverejné – prístup iba cez odkaz'], ['anybody', 'Verejné'], ['nobody', 'Súkromné – iba ja']].map(([v, l]) => h('option', { value: v, selected: S.privacy === v }, l)));
        opts = h('div', { style: 'display:flex;flex-direction:column;gap:6px;margin:12px 0' }, h('label', {}, 'Zložka na Vimeo'), fs_,
          S.vfolder === '+' ? h('input', { placeholder: 'Názov novej zložky', value: S.newName, oninput: (e) => { S.newName = e.target.value; } }) : null,
          h('label', {}, 'Kto ho uvidí'), pv, S.folderErr ? h('p', { class: 'err' }, S.folderErr) : null);
      } else {
        const ok = ncUserMode();
        if (!S.nc) S.nc = (doc.nextcloud && doc.nextcloud.dir ? doc.nextcloud.dir.replace(/\/PODKLADY$/, '') + '/VIDEA' : ncRoot + '/VIDEA');
        opts = ok ? h('div', { style: 'display:flex;flex-direction:column;gap:6px;margin:12px 0' }, h('label', {}, 'Priečinok v cloude'), h('div', { class: 'row' }, h('code', { style: 'flex:1;word-break:break-all' }, S.nc),
          h('button', { onclick: async () => { const v = await ncPickFolder('Priečinok na videá', S.nc); if (v) { S.nc = v; localStorage.setItem('rd.upNc', v); } show(); } }, ico('folder', 'Zmeniť…'))))
          : h('p', { class: 'err' }, 'Najprv sa prihláste do cloudu (Nastavenia › Vlastný cloud).');
      }
      const PG = progress('Pripravené.'); PG.el.hidden = true; PG.el.style.margin = '8px 0';
      const go_ = h('button', { class: 'pri', onclick: async () => {
        if (busy) return; if (!S.files.length) { toast('Najprv vyberte video.'); return; }
        if (S.dest === 'vimeo' && S.vfolder === '+' && !S.newName.trim()) { toast('Zadajte názov novej zložky.'); return; }
        if (S.dest === 'nc' && !ncUserMode()) { toast('Najprv sa prihláste do cloudu.'); return; }
        busy = true; go_.disabled = true; PG.el.hidden = false; const added = [];
        const id = RD.rid('u'); Host.on('upProg', (d) => { if (d && d.id === id) PG.set(`${cur} – ${d.msg}`, d.p); });
        let cur = '';
        try {
          for (const [k, f] of S.files.entries()) {
            cur = `Video ${k + 1}/${S.files.length}: ${f.name}`; PG.set(cur, 0);
            const title = f.name.replace(/\.[^.]+$/, '');
            if (S.dest === 'vimeo') {
              const r = await Host.vimeoUpload({ path: f.path, name: title, token: tok(), folder: S.vfolder && S.vfolder !== '+' ? S.vfolder : '', newFolder: S.vfolder === '+' ? S.newName.trim() : '', privacy: S.privacy, id });
              if (r.folder && S.vfolder === '+') { S.vfolder = r.folder; S.folders = null; S.newName = ''; }
              added.push({ url: r.url, title });
            } else {
              const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14), ext = (/\.[^.]+$/.exec(f.name) || [''])[0].toLowerCase();
              const nm = ((who ? who + '_' : '') + title).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 70) + '_' + stamp + ext;
              const path = S.nc.replace(/\/$/, '') + '/' + nm;
              await Host.ncUploadFile({ path: f.path, remote: path, id });
              const stt = await ncStat(path).catch(() => null);
              added.push({ url: await ncLink({ name: nm, path, folder: false, fileid: stt && stt.fileid }, true), title });
            }
          }
          if (added.length) onAdd(added);
          localStorage.setItem('rd.upDest', S.dest); S.files = [];
          closeDialog(); toast(S.dest === 'vimeo' ? `Na Vimeo nahrané: ${added.length}. Vimeo ešte pár minút spracúva video.` : `Do cloudu nahrané: ${added.length}.`);
        } catch (e) { busy = false; go_.disabled = false; PG.set('Chyba: ' + (e && e.message || e), 0); PG.el.classList.add('err'); }
      } }, 'Nahrať');
      dialog('Nahrať video' + (who ? ' – ' + who : ''), h('div', {}, h('div', { class: 'row' }, pickB), files, dseg, opts, PG.el, h('div', { class: 'btns' }, go_, h('button', { onclick: closeDialog }, 'Zavrieť'))));
    };
    show();
  }
  // karta Tímy (Postavy): zapnutie, názvy a farby tímov; pri postave je potom výber tímu
  function teamsCard() {
    const T = doc.teams || { on: false, list: [], m: 0 };
    const save = (re) => { T.m = Date.now(); doc.teams = T; commit(doc); if (re) renderMain(); };
    const add = () => { const k = T.list.length; T.list.push({ id: RD.rid('t'), name: 'TÍM ' + String.fromCharCode(65 + (k % 26)), color: TEAM_COL[k % TEAM_COL.length] }); };
    const card = h('div', { class: 'card' }, h('h3', {}, 'Tímy'),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', id: 'teamsOn', checked: T.on, onchange: (e) => { T.on = e.target.checked; if (T.on && !T.list.length) { add(); add(); } save(true); } }), ' Rozdeliť postavy na tímy'),
      h('p', { class: 'note-s' }, T.on ? 'V scéne potom jedným klikom vyberiete celý tím, alebo každú postavu zvlášť.' : 'Keď je vypnuté, tímy sa nikde nezobrazujú.'));
    if (T.on) card.append(h('div', { class: 'teams' }, T.list.map((t, i) => h('div', { class: 'teamed' },
      h('input', { type: 'color', value: t.color, title: 'Farba tímu', onchange: (e) => { t.color = e.target.value; save(true); } }),
      h('input', { value: t.name, placeholder: 'NÁZOV TÍMU', oninput: (e) => { t.name = e.target.value; save(false); }, onchange: () => renderMain() }),
      h('small', { class: 'note-s' }, `${doc.people.filter((q) => q.team === t.id).length} postáv`),
      h('button', { class: 'ib', title: 'Zmazať tím (postavy ostanú)', onclick: () => { T.list.splice(i, 1); save(true); toast(`Tím „${t.name}“ zmazaný.`, { label: 'Vrátiť', fn: () => { T.list.splice(i, 0, t); save(true); } }); } }, ico('x'))))),
      h('div', { class: 'mbtns' }, h('button', { onclick: () => { add(); save(true); } }, ico('plus', 'Pridať tím'))));
    return card;
  }
  const teamOf = (q) => teamsOn().find((t) => t.id === q.team);
  const teamSel = (q) => (teamsOn().length ? [h('select', { class: 'teamsel', title: 'Tím', style: `--tc:${(teamsOn().find((t) => t.id === q.team) || {}).color || 'transparent'}`, onchange: (e) => { q.team = e.target.value; commit(doc); renderMain(); } },
    h('option', { value: '', selected: !q.team }, 'bez tímu'), teamsOn().map((t) => h('option', { value: t.id, selected: q.team === t.id }, t.name || 'TÍM')))] : []);
  function viewPeople() {
    const page = h('div', { class: 'page head' }, teamsCard()), hostGrid = h('div', { class: 'ppl', style: 'grid-template-columns:minmax(0,860px)' });
    if (!dir.show || dir.show !== dirShow()) dirLoad().then((c) => { if (c && view === 'people') renderMain(); });
    const grid = h('div', { class: 'ppl' });
    doc.people.forEach((q, i) => {
      if (q.host && q.minor) q.minor = false;          // the moderátor is never a minor character
      if (q.minor) return;
      const ch = () => { commit(doc, { side: false }); if (q.host) saveHostsSoon(); pplDirSoon(q); };
      const ph = h('div', { class: 'ph', title: 'Kliknite pre fotku – alebo ju sem pretiahnite / vložte ⌘V', onclick: () => pickPhotos((l) => { q.photo = l[0].thumb; commit(doc); if (q.host) saveHosts(); pplDirSoon(q); renderMain(); }, 'postava_' + q.name) });
      if (q.photo) ph.append(h('img', { src: q.photo })); else ph.append(h('img', { src: RD.AVATAR, class: 'avatar' }), h('span', { class: 'phhint' }, 'pridať fotku'));
      ph.addEventListener('dragover', (e) => { if (hasImageFiles(e.dataTransfer)) { e.preventDefault(); ph.classList.add('dropping'); } });
      ph.addEventListener('dragleave', () => ph.classList.remove('dropping'));
      ph.addEventListener('drop', (e) => { const f = imageFiles(e.dataTransfer); if (!f.length) return; e.preventDefault(); e.stopPropagation(); addPhotoFiles(f.slice(0, 1), 'postava_' + q.name, (l) => { q.photo = l[0].thumb; commit(doc); if (q.host) saveHosts(); renderMain(); }); });
      q.videos = q.videos || [];
      const vids = h('div', { class: 'vids' });
      const drawVids = () => {
        vids.innerHTML = '';
        // every video = one row: play, its name (editable), remove; as many videos as you like
        q.videos.forEach((v, k) => vids.append(h('div', { class: 'vwrap' }, h('div', { class: 'vrow' },
          h('a', { class: 'play sm', href: v.url, onclick: openLink, title: 'Prehrať – ' + v.url }, playSvg()),
          h('input', { class: 'vt', value: v.title || '', placeholder: `Video ${k + 1}`, title: v.url, oninput: (e) => { v.title = e.target.value; ch(); } }),
          h('button', { class: 'ib', title: 'Odstrániť video', onclick: () => { const old = q.videos.splice(k, 1)[0]; ch(); drawVids(); drawBadge(); toast('Video odstránené.', { label: 'Vrátiť', fn: () => { q.videos.splice(k, 0, old); ch(); drawVids(); drawBadge(); } }); } }, ico('x'))), trBtn(q, v, () => { ch(); drawVids(); }))));
        const addV = (list) => { for (const m of list) { const nv = { id: RD.rid('m'), kind: 'video', url: m.url, title: m.title || '' }; q.videos.push(nv); autoTranscript(nv, () => { ch(); drawVids(); }); } ch(); drawVids(); drawBadge(); };
        const vf = h('input', { type: 'file', accept: 'video/*', hidden: true, onchange: async () => {
          const f = vf.files[0]; if (!f) return;
          if (!ncReady()) { toast('Video sa nahrá do cloudu – najprv sa prihláste a vyberte priečinok projektu.'); ncSetup(); return; }
          toast(`Nahrávam video ${f.name} do cloudu…`);
          try { const url = await ncUpload(f, 'video_' + q.name); addV([{ url, title: f.name.replace(/\.[^.]+$/, '') }]); toast('Video je v cloude a pri postave.'); } catch (e) { toast('Video: ' + e.message); }
        } });
        q.videos.forEach((v) => autoTranscript(v, () => { ch(); drawVids(); }, true));
        vids.append(vf, h('div', { class: 'mbtns', style: 'margin-top:4px' },
          h('button', { onclick: (e) => menu(e, [
            { label: 'Odkaz na video (YouTube, Vimeo, cloud…)', fn: async () => { const r = await ask('Video – ' + (q.name || 'postava'), [{ label: 'Adresa', ph: 'https://…' }, { label: 'Názov (voliteľné)', ph: 'napr. ukážka z kuchyne' }]); if (r && r[0]) addV([{ url: /^https?:/i.test(r[0]) ? r[0] : 'https://' + r[0], title: r[1] }]); } },
            { label: 'Z Vimeo účtu…', fn: () => openVimeo(addV, q.name) },
            { label: 'Z cloudu…', fn: () => openNextcloud({ name: 'video_' + q.name, onLinks: addV }) },
            { label: 'Nahrať video na Vimeo alebo do cloudu…', fn: () => openVideoUpload(addV, q.name) },
            ...(Host.videoPick ? [] : [{ label: 'Nahrať video do cloudu…', fn: () => vf.click() }]),
          ]) }, ico('plus', q.videos.length ? 'Ďalšie video' : 'Video'))));
        icons(vids);
      };
      // red play on the photo = the first video
      const drawBadge = () => {
        const old = ph.querySelector('.play'); if (old) old.remove();
        const v = q.videos[0]; if (!v) return;
        const a = h('a', { class: 'play onph', href: v.url, title: (v.title ? v.title + ' – ' : '') + v.url, onclick: (e) => { e.stopPropagation(); openLink(e); } }, playSvg());
        ph.append(a); icons(a);
      };
      // mapka postavy (napr. bydlisko, miesto stretnutia): zobrazí sa v prezentácii na fotke postavy
      const mapRow = h('div', { class: 'mbtns', style: 'margin-top:4px;display:flex;gap:8px;align-items:center' });
      const drawMapRow = () => {
        mapRow.innerHTML = '';
        if (q.map && q.map.img) mapRow.append(h('img', { src: q.map.img, title: q.map.addr || 'Mapa', style: 'width:72px;height:44px;object-fit:cover;border-radius:6px;cursor:pointer', onclick: () => openMap() }));
        mapRow.append(h('button', { onclick: () => openMap() }, ico('pin', q.map && q.map.img ? 'Upraviť mapu' : 'Mapa')));
        icons(mapRow);
      };
      const openMap = () => mapPicker(q.map, (m) => { if (m) q.map = m; else delete q.map; ch(); drawMapRow(); });
      drawMapRow();
      drawVids(); drawBadge();
      (q.host ? hostGrid : grid).append(h('div', { class: 'person' + (q.absent ? ' abs' : '') + (q.host ? ' host' : '') + (teamOf(q) ? ' tm' : ''), style: teamOf(q) ? `--tc:${teamOf(q).color}` : null, 'data-id': q.id }, ph,
        h('div', { class: 'nm' }, h('input', { class: 'n', value: q.name, placeholder: 'MENO', oninput: (e) => { q.name = e.target.value; commit(doc); if (q.host) saveHostsSoon(); pplDirSoon(q); } }),
          h('input', { class: 'a', value: q.age, placeholder: 'vek', oninput: (e) => { q.age = e.target.value; ch(); } })),
        h('div', { class: 'body' }, ...(q.host ? [
          h('input', { value: q.role, placeholder: 'funkcia – moderátor, hosť…', oninput: (e) => { q.role = e.target.value; ch(); } }), ...teamSel(q),
          h('div', { class: 'cnt2' }, h('input', { type: 'tel', value: q.phone || '', placeholder: 'telefón', oninput: (e) => { q.phone = e.target.value; ch(); } }), h('input', { type: 'email', value: q.email || '', placeholder: 'e-mail', oninput: (e) => { q.email = e.target.value; ch(); } })),
          h('input', { value: q.limits || '', placeholder: 'Obmedzenia', oninput: (e) => { q.limits = e.target.value; ch(); } }),
          h('input', { value: q.story, placeholder: 'Poznámka', style: 'color:#B01C1C;font-weight:bold', oninput: (e) => { q.story = e.target.value; ch(); } }),
          h('label', { class: 'chk', title: 'Vypnuté = moderátor sa v PDF/Worde neukáže v prehľade postáv (ostáva v scénach)' }, h('input', { type: 'checkbox', checked: !q.hideOv, onchange: (e) => { q.hideOv = !e.target.checked; commit(doc); } }), 'Zobraziť v prehľade postáv')
        ] : [
          h('input', { value: q.role, placeholder: 'rola – majiteľka, kuchár…', oninput: (e) => { q.role = e.target.value; ch(); } }), ...teamSel(q),
          h('div', { class: 'cnt2' }, h('input', { type: 'tel', value: q.phone || '', placeholder: 'telefón', oninput: (e) => { q.phone = e.target.value; ch(); } }), h('input', { type: 'email', value: q.email || '', placeholder: 'e-mail', oninput: (e) => { q.email = e.target.value; ch(); } })),
          rt(q.desc, (v) => { q.desc = v; ch(); }, 'Kto to je, príbeh, POZOR…'),
          h('input', { value: q.limits || '', placeholder: 'Obmedzenia', oninput: (e) => { q.limits = e.target.value; ch(); } }),
          h('input', { value: q.story, placeholder: 'Poznámka', style: 'color:#B01C1C;font-weight:bold', oninput: (e) => { q.story = e.target.value; ch(); } }),
          h('div', { class: 'hear' }, h('div', { class: 'lab' }, 'Potrebujeme počuť'),
            rt(q.hear || '<ul><li><br></li></ul>', (v) => { q.hear = v; ch(); }, 'otázky – odrážky')),
          vids, mapRow,
          h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: q.absent, onchange: (e) => { q.absent = e.target.checked; commit(doc); renderMain(); } }), 'NEÚČINKUJE')
        ]),
          h('div', { style: 'display:flex;gap:4px' },
            h('button', { title: 'Posunúť doľava', onclick: () => movePerson(q, -1) }, ico('left')), h('button', { title: 'Posunúť doprava', onclick: () => movePerson(q, 1) }, ico('right')),
            h('button', { class: 'dng', title: 'Vymazať postavu', onclick: () => { const c = doc.people.splice(i, 1)[0]; (doc.gone = doc.gone || {})[c.id] = Date.now(); commit(doc); if (c.host) saveHosts(); renderMain(); toast(`Vymazaná postava ${c.name}`, { label: 'Vrátiť', fn: () => { delete doc.gone[c.id]; doc.people.splice(i, 0, c); commit(doc); if (c.host) saveHosts(); renderMain(); } }); } }, ico('trash'))))));
    });
    // moderátor: its own section (remembered per relácia), still one of the characters – in scenes, Výpisy and the PDF
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Moderátori'), h('p', { class: 'note-s' }, 'Moderátorov zaklikávate v scénach ako ostatné postavy. Či sa objavia v každom novom scenári relácie, sa nastavuje v Archíve postáv.'), hostGrid,
      h('div', { class: 'mbtns' }, h('button', { onclick: () => { doc.people.push(newPerson({ name: 'MODERÁTOR', role: 'moderátor', host: true })); commit(doc); saveHosts(); renderMain(); } }, ico('user', 'Pridať moderátora')), pplDirPick(false, true))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Postavy'), grid,
      h('div', { class: 'mbtns' },
        h('button', { class: 'pri', onclick: () => { doc.people.push(newPerson()); commit(doc); renderMain(); setTimeout(() => { const l = document.querySelectorAll('.person .n'); l[l.length - 1].focus(); }, 20); } }, ico('plus', 'Pridať postavu')),
        pplDirPick(false))));
    // vedľajšie postavy: only name + description, no photo; in rows; they are in the scene chips like everyone else
    const minor = h('div', { class: 'minors' });
    doc.people.forEach((q, i) => {
      if (!q.minor) return;
      minor.append(h('div', { class: 'minor' + (q.absent ? ' abs' : '') },
        h('input', { class: 'n', value: q.name, placeholder: 'NÁZOV / MENO', oninput: (e) => { q.name = e.target.value; commit(doc); pplDirSoon(q); } }),
        h('div', { class: 'cnt2' }, h('input', { type: 'tel', value: q.phone || '', placeholder: 'telefón', oninput: (e) => { q.phone = e.target.value; commit(doc, { side: false }); pplDirSoon(q); } }), h('input', { type: 'email', value: q.email || '', placeholder: 'e-mail', oninput: (e) => { q.email = e.target.value; commit(doc, { side: false }); pplDirSoon(q); } })),
        rt(q.desc, (v) => { q.desc = v; commit(doc, { side: false }); pplDirSoon(q); }, 'popis – kto to je, kedy príde…'),
        h('input', { value: q.limits || '', placeholder: 'Obmedzenia', oninput: (e) => { q.limits = e.target.value; commit(doc, { side: false }); pplDirSoon(q); } }),
        ...teamSel(q), h('button', { class: 'ib', title: 'Posunúť vyššie', onclick: () => movePerson(q, -1) }, ico('up')), h('button', { class: 'ib', title: 'Posunúť nižšie', onclick: () => movePerson(q, 1) }, ico('down')),
        h('button', { title: 'Presunúť medzi hlavné postavy (s fotkou)', onclick: () => { q.minor = false; commit(doc); renderMain(); toast(`${q.name || 'Postava'} je medzi hlavnými postavami.`); } }, 'Hlavná'),
        h('button', { class: 'ib dng', title: 'Vymazať', onclick: () => { const c = doc.people.splice(i, 1)[0]; (doc.gone = doc.gone || {})[c.id] = Date.now(); commit(doc); renderMain(); toast(`Vymazaná postava ${c.name}`, { label: 'Vrátiť', fn: () => { delete doc.gone[c.id]; doc.people.splice(i, 0, c); commit(doc); renderMain(); } }); } }, ico('trash'))));
    });
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Vedľajšie postavy'), minor,
      h('div', { class: 'mbtns' }, h('button', { onclick: () => { doc.people.push(newPerson({ minor: true })); commit(doc); renderMain(); setTimeout(() => { const l = document.querySelectorAll('.minor .n'); if (l.length) l[l.length - 1].focus(); }, 20); } }, ico('plus', 'Pridať vedľajšiu postavu')), pplDirPick(true))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Ďalšie postavy (hostia, experti, novinári…)'), rt(doc.peopleNote, (v) => { doc.peopleNote = v; commit(doc, { side: false }); }, 'NAĎA KAČERA – marketingový špecialista Deň 2 …', 'box')));
    return page;
  }

  // ---------- check ----------
  // Kontrola in Dispozície checks the dispozície (times, cars, seats, people, hotels), in the scenario the scenario
  function dispoChecks(p) {
    const D = p.dispo, out = [], add = (level, msg, where) => out.push({ level, msg, where: where || 'Dispozície', dispo: true });
    if (!D || !D.days.length) { add('info', 'Dispozície zatiaľ nemajú žiadny deň.'); return out; }
    const crew = new Map(D.crew.map((c) => [c.id, c])), cars = new Map(D.cars.map((c) => [c.id, c]));
    const nm = (id) => (crew.get(id) || {}).name || '?';
    D.crew.forEach((c) => { if (!c.name) add('warn', 'Člen štábu bez mena' + (c.role ? ` (${c.role})` : '') + '.', 'Štáb'); else if (!c.phone) add('info', `${c.name} nemá telefón.`, 'Štáb'); });
    D.cars.forEach((c) => { if (!c.plate) add('info', `Auto ${c.name || '?'} nemá ŠPZ.`, 'Autá'); if (c.driver && !crew.has(c.driver)) add('warn', `Vodič auta ${c.name || '?'} už nie je v štábe.`, 'Autá'); });
    if (!D.contacts.some((c) => c.name || c.phone)) add('info', 'Chýbajú kontakty (produkcia, réžia…).', 'Kontakty');
    D.days.forEach((d, i) => {
      const where = d.label || `Deň ${i + 1}`;
      if (!d.date) add('warn', 'Deň nemá dátum.', where);
      const busy = new Map();
      d.departs.forEach((g) => {
        const w = where + (g.time ? ' › odchod ' + g.time : ' › odchod');
        if (!g.time && !g.arrive) add('warn', 'Odchod nemá čas zrazu ani príchodu.', w);
        if (!g.to && !g.toName) add('warn', 'Odchod nemá cieľ.', w);
        const car = cars.get(g.car);
        if (!g.car && !g.vehicle) add('info', 'Odchod nemá auto.', w);
        if (car && Number(car.seats) && g.crew.length > Number(car.seats)) add('error', `V aute ${car.name} je ${g.crew.length} ľudí, ale má ${car.seats} miest.`, w);
        if (car && car.driver && g.crew.length && !g.crew.includes(car.driver)) add('warn', `Vodič ${nm(car.driver)} nie je medzi ľuďmi v aute ${car.name}.`, w);
        for (const id of g.crew) { const k = id + '|' + (g.time || g.arrive); if (busy.has(k)) add('error', `${nm(id)} je naraz v dvoch odchodoch (${g.time || g.arrive}).`, w); busy.set(k, 1); }
        if (g.crew.some((id) => !crew.has(id))) add('warn', 'V odchode je človek, ktorý už nie je v štábe.', w);
      });
      if (i < D.days.length - 1 && D.hotels.length && !Object.keys(d.stay || {}).length) add('info', 'Nie je určené, kto kde spí.', where + ' › noc');
      const ts = d.rows.map((r) => r.time).filter(Boolean).map((t) => { const [a, b] = t.split(':').map(Number); return a * 60 + b; });
      if (ts.some((t, k) => k && t < ts[k - 1])) add('info', 'Časy vlastných riadkov nie sú po sebe – použite Zoradiť podľa času.', where);
    });
    return out;
  }
  // počasie k AI kontrole – keď zlyhá sieť, kontrola pokračuje bez neho
  const weatherCheck = async (dispo) => { try { return await window.RDWeather.check(doc, dispo); } catch (e) { return { issues: [{ level: 'info', msg: e.message, where: 'Počasie', src: window.RDWeather.srcName(), day: '', block: '', dispo }], ctx: '' }; } };
  // počasie pri dňoch dispozícií: načíta predpoveď a uloží ju ku dňu (x.wx)
  const WX_EVERY = 900000, wxBusy = new Set(), wxSeen = new Map();      // wxSeen: kedy sa počasie dňa naposledy overilo (nezmenená predpoveď sa do súboru nezapisuje)
  let wxFresh = false;      // dispozície sa práve otvorili → načítať znova
  const wxTime = (x) => Math.max((x.wx && x.wx.at) || 0, wxSeen.get(x.id) || 0);
  const wxWhen = (ms) => { const t = new Date(ms); return `načítané ${t.getDate()}. ${t.getMonth() + 1}. ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`; };
  async function wxLoad(xs) {
    const p = doc, W = window.RDWeather; let ch = false;
    for (const x of xs) {
      if (wxBusy.has(x.id)) continue; wxBusy.add(x.id);
      try {
        const pd = RDDisp.plan(p).find((d) => d.x === x); if (!pd) continue;
        const date = pd.date || '', r = await W.day(p, pd.sd, pd, date);
        const msg = r.state === 'none' ? 'Deň nemá dátum – doplňte ho a počasie sa načíta.' : r.state === 'past' ? 'Deň už bol.' : r.state === 'far' ? `Predpoveď ešte nie je – bude dostupná od ${W.short(W.addDays(date, 1 - W.DAYS))}.` : r.state === 'noplace' ? 'Doplňte miesto nakrúcania alebo mapu pri scéne.' : r.errors.join(' ');
        const live = x.wx && x.wx.on; if (!live) continue;
        // výpadok siete nesmie zmazať predpoveď, ktorá pre tento dátum už je
        const keep = (r.state === 'past' || (r.state === 'ok' && !r.items.length)) && x.wx.date === date ? x.wx.items : r.items;
        const items = keep.map(({ all, win, src, ...i }) => i), core = (o) => JSON.stringify([o.date, o.msg, (o.items || []).map((i) => [i.place, i.kind, i.tmin, i.tmax, i.rain, i.snow, i.prob, i.gust, i.hours, i.rise, i.set])]);
        // pri výpadku ostáva čas posledného úspešného načítania a skúsi sa o 5 min
        wxSeen.set(x.id, r.errors.length ? wxTime(x) : Date.now()); wxTry.set(x.id, r.errors.length ? Date.now() - WX_EVERY + 300000 : Date.now());
        if (!x.wx.at || core(x.wx) !== core({ date, msg, items })) { x.wx = { on: true, at: r.errors.length && x.wx.at > 1 ? x.wx.at : Date.now(), date, msg, items }; ch = true; }
      } catch (e) { toast(e.message); } finally { wxBusy.delete(x.id); }
    }
    if (doc !== p) return;
    if (ch) { dcommit(); if (view === 'dispo') dispoRedraw(); }
    else document.querySelectorAll('[data-wxat]').forEach((e) => { const x = xs.find((q) => q.id === e.dataset.wxat); if (x) e.textContent = wxWhen(wxTime(x)); });
  }
  // predpoveď v dispozíciách sa obnoví pri každom otvorení, potom každých 15 min (wxTick) a pri zmene dátumu dňa
  const wxTry = new Map();
  function wxAuto() {
    if (!doc.dispo || !window.RDWeather || doc.kind === 'log') return;
    const open = wxFresh; wxFresh = false; if (open) window.RDWeather.fresh();
    const pl = RDDisp.plan(doc), xs = pl.filter((d) => d.x.wx && d.x.wx.on && (d.x.wx.date !== (d.date || '') || d.x.wx.at <= 1 || open || Date.now() - (wxTry.get(d.x.id) || 0) > WX_EVERY) && window.RDWeather.state(d.date) !== 'past').map((d) => d.x);
    if (xs.length) wxLoad(xs);
  }
  // ---- stále sledovanie počasia otvoreného scenára / dispozícií: výkričník pri dni + pás nad stavovým riadkom ----
  const wxw = { sig: '', at: 0, busy: false, doc: '', al: [], days: [] };      // al = [{L, w, key, prev}] iba výrazné zmeny k horšiemu; days = predpoveď všetkých dní
  const wxStore = () => { try { return JSON.parse(localStorage.getItem('rd.wxw') || '{}'); } catch (_) { return {}; } };
  const wxKeep = (o) => { try { const ks = Object.keys(o); if (ks.length > 60) ks.sort((a, b) => (o[a]._at || 0) - (o[b]._at || 0)).slice(0, ks.length - 60).forEach((k) => delete o[k]); localStorage.setItem('rd.wxw', JSON.stringify(o)); } catch (_) {} };
  const wxSlim = (w) => ({ kind: w.kind, tmin: w.tmin, tmax: w.tmax, rain: w.rain, snow: w.snow, prob: w.prob, gust: w.gust, hours: w.hours });
  const wxWatch = () => !(prefs.wx && prefs.wx.watch === false), wxUnder = () => !!(prefs.wx && prefs.wx.days);
  const wxOn = () => (wxWatch() || wxUnder()) && !!window.RDWeather && !noScen && !!doc && ['', 'scen', 'dispo', 'plan'].includes(doc.kind || '') && Host.kind !== 'remote';
  const wxMark = (id) => h('span', { class: 'wxm' + (wxw.doc === doc.id && wxw.al.some((a) => a.L.id === id) ? ' on' : ''), 'data-wxd': id, title: 'Počasie sa výrazne zmenilo – kliknite pre predpoveď po hodinách', onclick: (e) => { const a = wxw.al.find((x) => x.L.id === id); if (a) { e.stopPropagation(); wxOpen(a); } } }, '!');
  // kalendár: malý trojuholník s výkričníkom pri výrobe, ktorej sa predpoveď výrazne zhoršila
  const wxTri = (id) => { const m = wxMark(id); m.classList.add('tri'); m.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3.2 22 20.4H2Z" fill="#E5322D" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.4v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.4" fill="#fff"/></svg>'; m.addEventListener('dblclick', (e) => e.stopPropagation()); return m; };
  // počasie v nadpise Bloku/Dňa v scenári, iba ikona + teplota (Nastavenia › Počasie) – aj v PDF a Worde
  const wxItemsOf = (d) => { if (!wxUnder() || !wxOn() || wxw.doc !== doc.id) return []; const L = wxw.days.find((x) => x.sd && x.sd.id === d.id && x.date === d.date); return L ? L.r.items : []; };
  function wxDayFill(el) {
    const d = doc.days.find((x) => x.id === el.dataset.wxday), W = window.RDWeather; el.innerHTML = ''; if (!d || !wxUnder()) return;
    const L = wxw.days.find((x) => x.sd && x.sd.id === d.id && x.date === d.date), its = wxItemsOf(d);
    const why = !L ? '' : L.r.state === 'none' ? 'Počasie: doplňte dátum dňa.' : L.r.state === 'noplace' ? 'Počasie: doplňte miesto nakrúcania alebo mapu pri scéne.' : L.r.state === 'far' ? `Predpoveď ešte nie je – bude dostupná od ${W.short(W.addDays(d.date, 1 - W.DAYS))}.` : L.r.state === 'past' ? '' : L.r.errors.join(' ');
    if (its.length) { const w = W.sum(its); el.append(h('button', { class: 'wxbt' + (W.risks(w).length ? ' bad' : ''), title: its.map((i) => `${i.place}: ${W.temp(i, I18N.t)} · ${W.desc(i, I18N.t)}`).join('\n'), onclick: () => wxHours(L, w.place), html: W.badge(its, I18N.t, 20) })); }
    else if (why) el.append(h('button', { class: 'wxbt off', title: why, onclick: () => toast(why), html: W.icon('partly', 20) + ' –' }));
  }
  const wxDayBox = (d) => { if (d.unassigned) return null; const el = h('div', { class: 'wxday', 'data-wxday': d.id }); wxDayFill(el); return el; };
  window.RDPrint.setWeather((p, d) => (doc && p.id === doc.id ? wxItemsOf(d) : []));
  function wxDraw() {
    const on = wxOn() && wxw.doc === doc.id, al = on && wxWatch() ? wxw.al : [], W = window.RDWeather;
    document.querySelectorAll('.wxday').forEach((e) => wxDayFill(e));
    document.querySelectorAll('.wxm').forEach((e) => e.classList.toggle('on', al.some((a) => a.L.id === e.dataset.wxd)));
    const band = $('wxBand'), show = al; if (!band) return;
    band.hidden = !show.length; document.body.classList.toggle('wxb', !!show.length); band.innerHTML = ''; if (!show.length) return;
    const a = show[0], pic = h('span', { class: 'wxi', html: W.icon(a.w.kind, 20) });
    band.append(pic, h('button', { class: 'wxb-t', title: 'Predpoveď po hodinách a scéna, ktorej sa to týka', onclick: () => wxOpen(a) },
      h('em', {}, 'Zmena počasia'), h('b', {}, `${a.L.label} · ${W.short(a.L.date)}`), h('span', {}, `${W.risks(a.w, I18N.t).join('; ')} – ${a.w.place}`)),
      show.length > 1 ? h('span', { class: 'wxb-n', title: show.slice(0, 12).map((x) => `${x.L.label} ${W.short(x.L.date)}, ${x.w.place}: ${W.risks(x.w, I18N.t).join('; ')}`).join('\n') }, `+${show.length - 1}`) : null,
      h('button', { class: 'ib', title: 'Skryť – ukáže sa znova, až keď sa predpoveď zhorší (úplne sa vypína v Nastavenia › Počasie)', onclick: () => { const st = wxStore(), m = st[doc.id] || {}; for (const x of show) if (m[x.key]) m[x.key] = { w: wxSlim(x.w) }; wxw.al = []; wxKeep(st); wxDraw(); } }, ico('x')));
  }
  // každých 20 s: zmenil sa dátum, miesto alebo čas? inak nová predpoveď každých 15 min
  async function wxTick() {
    try { if (!noScen && doc && doc.dispo) wxAuto(); } catch (_) {}
    if (!wxOn()) { if (!$('wxBand').hidden) wxDraw(); return; }
    if (wxw.busy) return;
    const W = window.RDWeather, p = doc, disp = p.kind === 'dispo'; let sig = ''; try { sig = W.sigOf(p, disp); } catch (_) { return; }
    if (wxw.doc !== p.id) { wxw.doc = p.id; wxw.al = []; wxw.days = []; wxDraw(); }
    if (sig === wxw.sig && Date.now() - wxw.at < WX_EVERY) return;
    wxw.busy = true;
    try {
      const days = await W.scan(p, disp); if (doc.id !== p.id) return;
      const st = wxStore(), old = st[p.id] || {}, now = { _at: Date.now() }, al = [];
      for (const L of days) {
        // výpadok siete nezmaže upozornenia, ktoré už sú známe
        if (L.r.errors.length) for (const k of Object.keys(old)) if (k.startsWith(L.id + '|' + L.date + '|')) now[k] = old[k];
        if (L.r.errors.length && !L.r.items.length) al.push(...wxw.al.filter((a) => a.L.id === L.id && a.L.date === L.date));
        for (const w of L.r.items) {
          const key = [L.id, L.date, w.place].join('|'), o = old[key], s = wxSlim(w), bad = W.risks(w).length > 0, r = { w: s };
          if (o) { if (W.worse(s, o.w)) r.prev = o.w; else if (o.prev && W.worse(s, o.prev)) r.prev = o.prev; }
          // porovnáva sa s najlepším stavom, ktorý používateľ videl – pomalé zhoršovanie sa nestratí
          if (o && !r.prev && bad && !W.worse(o.w, s)) r.w = o.w;
          now[key] = r;
          if (bad && r.prev) al.push({ L, w, key, prev: r.prev });
        }
      }
      st[p.id] = now; wxKeep(st); wxw.sig = sig; wxw.at = days.some((L) => L.r.errors.length) ? Date.now() - WX_EVERY + 300000 : Date.now(); wxw.days = days.map((L) => { const p0 = wxw.days.find((x) => x.id === L.id && x.date === L.date); return L.r.errors.length && !L.r.items.length && p0 ? p0 : L; }); wxw.al = al.sort((a, b) => a.L.date.localeCompare(b.L.date)); wxDraw();
    } catch (e) { wxw.sig = sig; wxw.at = Date.now() - WX_EVERY + 300000; if (Host.log) try { Host.log({ msg: 'počasie: ' + e.message }); } catch (_) {} } finally { wxw.busy = false; }
  }
  // klik na pás / výkričník: scéna, ktorej sa to týka + predpoveď po hodinách
  function wxOpen(a) {
    const hit = a.L.sd ? window.RDWeather.hitsOf(a.L.sd, a.w)[0] || a.L.sd.blocks.find((b) => b.type === 'scene') : null;
    if (doc.kind === 'dispo') { go('dispo'); setTimeout(() => { const el = $('dd-' + a.L.id); if (el) el.scrollIntoView({ block: 'start' }); }, 60); }
    else if (a.L.sd) go(a.L.sd.id, hit && hit.id);
    wxHours(a.L, a.w.place, a.prev);
  }
  async function wxHours(L, place, prev) {
    const W = window.RDWeather, body = h('div', { class: 'wxh' }, h('p', { class: 'note-s' }, 'Načítavam počasie…'));
    dialog(`Počasie – ${L.label}, ${W.short(L.date || '')}`, body, true);
    const r = await W.day(L.p0 || doc, L.sd, L.x ? L : L.pd, L.date).catch((e) => ({ items: [], errors: [e.message] }));
    let sel = Math.max(0, r.items.findIndex((w) => w.place === place)), full = false;
    const draw = () => {
      body.innerHTML = ''; const w = r.items[sel];
      if (!w) { body.append(h('p', {}, r.errors.join(' ') || 'Predpoveď počasia pre tento deň ešte nie je k dispozícii.')); return; }
      if (r.items.length > 1) body.append(h('div', { class: 'seg wxh-p' }, r.items.map((x, i) => h('button', { class: i === sel ? 'on' : '', onclick: () => { sel = i; draw(); } }, x.place))));
      body.append(h('div', { class: 'wxl' + (W.risks(w).length ? ' bad' : ''), html: W.html(w, I18N.t, { px: 34, place: w.place, bad: 'var(--wxbad)' }) }));
      if (prev && w.place === place) body.append(h('p', { class: 'wxh-c' }, h('b', {}, 'Predtým:'), ' ' + W.text(prev, I18N.t)));
      const sc = ((L.sd && L.sd.blocks) || []).filter((b) => b.type === 'scene' && RDDisp.toMin(b.time) != null);
      const at = (i) => sc.filter((b) => Math.floor(RDDisp.toMin(b.time) / 60) === i);
      body.append(h('table', { class: 'wxh-t' }, h('thead', {}, h('tr', {}, ['Čas', '', 'Teplota', 'Zrážky', 'Vietor', 'Scéna'].map((t) => h('th', {}, t)))),
        h('tbody', {}, w.all.filter((x) => full || (x.h >= w.win[0] - 1 && x.h <= w.win[1])).map((x) => { const on = x.h >= w.win[0] && x.h < w.win[1], bad = w.hours.includes(x.h) || x.g >= 60 || (x.t != null && x.t <= 0);
          return h('tr', { class: (on ? '' : 'out') + (on && bad ? ' bad' : '') }, h('td', {}, `${x.h}:00`), h('td', { class: 'wxi', title: I18N.t(W.NAME[x.k]), html: W.icon(x.k, 22) }), h('td', { class: 'tp' }, x.t == null ? '–' : `${W.deg(x.t)} ${W.U()}`),
            h('td', {}, [x.s ? `${I18N.t('sneh')} ${String(x.s).replace('.', ',')} cm` : x.r ? `${String(x.r).replace('.', ',')} mm` : '', x.p ? `${x.p} %` : ''].filter(Boolean).join(' · ') || '–'), h('td', {}, x.g ? `${Math.round(x.g)} km/h` : '–'),
            h('td', {}, at(x.h).map((b) => h('button', { class: 'wxh-s', title: 'Otvoriť scénu', onclick: () => { closeDialog(); if (doc.kind === 'dispo') go('dispo'); else go(L.sd.id, b.id); } }, `${b.time} ${b.title || 'Scéna'}`)))); }))),
        h('div', { class: 'wxh-f' }, h('small', { class: 'note-s' }, `Open-Meteo · ${I18N.t(w.src)}`), h('button', { onclick: () => { full = !full; draw(); } }, full ? 'Iba čas výroby' : 'Celý deň')));
    };
    draw();
  }
  function wxCard() {
    const W = window.RDWeather, cur = Object.assign({ src: '', unit: 'C', watch: true, days: false }, prefs.wx), card = h('div', { class: 'card' });
    const save = () => { prefs.wx = cur; Host.prefSet({ key: 'wx', value: cur }); W.setOpts(cur); wxw.sig = ''; draw(); wxDraw(); wxTick(); if (view === 'dispo') { if (doc.dispo) for (const x of doc.dispo.days) if (x.wx && x.wx.on) x.wx.at = 1; dispoRedraw(true); } };
    const draw = () => {
      card.innerHTML = '';
      card.append(h('h3', {}, 'Počasie'), h('p', { class: 'note-s' }, 'Predpoveď pre výrobné dni podľa dátumu a miesta – v kontrole cez AI, v dispozíciách a v upozorneniach.'),
        h('label', { class: 'fl' }, 'Meteorologická služba'), h('select', { 'data-wx': 'src', style: 'width:100%', onchange: (e) => { cur.src = e.target.value; save(); } }, W.SOURCES.map(([v, n, t]) => h('option', { value: v, selected: cur.src === v }, `${I18N.t(n)} – ${I18N.t(t)}`))),
        h('p', { class: 'note-s' }, 'Údaje všetkých služieb poskytuje Open-Meteo. Keď zvolená služba pre daný deň ešte nemá predpoveď, použije sa automatický výber.'),
        h('label', { class: 'fl' }, 'Teplota'), h('div', { class: 'seg' }, [['C', '°C'], ['F', '°F']].map(([v, n]) => h('button', { type: 'button', 'data-wxu': v, class: cur.unit === v ? 'on' : '', onclick: () => { cur.unit = v; save(); } }, n))),
        h('label', { class: 'chk', style: 'margin-top:14px' }, h('input', { type: 'checkbox', checked: cur.watch !== false, onchange: (e) => { cur.watch = e.target.checked; save(); } }), ' Sledovať počasie otvoreného scenára'),
        h('p', { class: 'note-s' }, 'Každých 15 minút porovná predpoveď s doterajšou. Keď sa počasie na výrobný deň výrazne zhorší (dážď, búrka, sneh, mráz, vietor), ukáže červený výkričník pri dni a pás nad dolnou lištou.'),
        h('label', { class: 'chk', style: 'margin-top:14px' }, h('input', { type: 'checkbox', 'data-wx': 'days', checked: !!cur.days, onchange: (e) => { cur.days = e.target.checked; save(); } }), ' Počasie v nadpise každého Bloku/Dňa v scenári'),
        h('p', { class: 'note-s' }, 'Ukáže sa aj v PDF a Worde scenára. V dispozíciách sa počasie pridáva tlačidlom pri dni.'));
    };
    draw(); return card;
  }
  function wxRow(d) {
    const x = d.x, w = x.wx, W = window.RDWeather;
    if (!w || !w.on) return h('div', { class: 'wxbox' }, h('button', { class: 'addsm', title: 'Predpoveď pre miesta tohto dňa – ukáže sa aj v PDF a Exceli', onclick: () => { x.wx = { on: true, at: 0, date: '', msg: '', items: [] }; dcommit(); dispoRedraw(); wxLoad([x]); } }, ico('weather', 'Pridať počasie')));
    const t = w.at ? new Date(w.at) : null;
    return h('div', { class: 'wxbox on' },
      h('div', { class: 'dsec dsec-bar' }, 'Počasie', t ? h('small', { class: 'note-s', 'data-wxat': x.id }, wxWhen(wxTime(x))) : null,
        h('span', { style: 'flex:1' }), h('button', { class: 'ib', title: 'Načítať počasie znova', onclick: () => { W.fresh(); wxLoad([x]); } }, ico('refresh')), h('button', { class: 'ib', title: 'Odstrániť počasie z tohto dňa', onclick: () => { delete x.wx; dcommit(); dispoRedraw(); } }, ico('x'))),
      w.items.map((i) => h('div', { class: 'wxl' + (W.risks(i).length ? ' bad' : ''), title: 'Predpoveď po hodinách', onclick: () => wxHours(d, i.place), html: W.html(i, I18N.t, { px: 28, place: i.place, bad: 'var(--wxbad)' }) })),
      w.msg ? h('p', { class: 'note-s' }, w.msg) : !w.at ? h('p', { class: 'note-s' }, 'Načítavam počasie…') : null);
  }
  function openCheck() {
    if (view === 'dispo') {
      const list = h('div', { class: 'issues' }), local = dispoChecks(doc);
      const drawD = (items) => { list.innerHTML = ''; if (!items.length) list.append(h('p', {}, 'Bez nálezov.'));
      for (const c of items) list.append(h('div', { class: 'issue', onclick: () => closeDialog() },
        h('span', { class: 'lv ' + c.level }, c.level === 'error' ? 'CHYBA' : c.level === 'warn' ? 'POZOR' : 'INFO'), h('div', {}, h('div', {}, c.msg), h('div', { class: 'w' }, c.where)))); };
      drawD(local);
      const gb = h('button', { class: 'pri', onclick: async () => {
        gb.disabled = true; gb.textContent = 'AI kontroluje…';
        try { const wx = await weatherCheck(true); if (wx.issues.length) drawD(wx.issues.concat(local)); const g = await window.RDAI.groqCheckDispo(doc, prefs.groqKey, prefs.groqModel, { weather: wx.ctx, local: local.map((c) => `- ${c.where}: ${c.msg}`).join('\n'), onProgress: (i, n) => { gb.textContent = n > 1 ? `AI kontroluje… deň ${i} / ${n}` : 'AI kontroluje…'; }, onWait: (sec) => { gb.textContent = `AI: čakám ${sec} s na bezplatný limit…`; } }); drawD(wx.issues.concat(g, local)); gb.textContent = `AI: ${g.length} nálezov`; }
        catch (e) { toast(e.message); gb.textContent = 'Skontrolovať cez AI'; gb.disabled = false; if (/kľúč/.test(e.message)) openSettings(); }
      } }, 'Skontrolovať cez AI');
      dialog('Kontrola dispozícií', h('div', {}, h('p', { class: 'note-s' }, 'Dátumy dní, časy odchodov a ciele, autá (počet miest, vodič), ten istý človek v dvoch autách naraz, kto kde spí, telefóny štábu a kontakty. Tlačidlo AI navyše hľadá nereálne časy, preplnené autá, dlhé dni bez prestávky a rozpory v programe.'), h('div', { class: 'btns' }, gb), list), true);
      return;
    }
    const list = h('div', { class: 'issues' });
    // Ignorované nálezy (pre tento scenár): zaškrtnutý nález sa pri ďalšej kontrole neukáže; zhoda podľa podobného znenia (AI formuluje vždy trochu inak)
    const igWords = (t) => new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
    const igSim = (a, b) => { const A = igWords(a), B = igWords(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / (A.size + B.size - n); };
    const igFind = (c) => (doc.ignored || []).findIndex((x) => igSim(x.t, c.msg) >= (x.b && x.b === c.block ? 0.4 : 0.6));
    let showIg = false, cur = [];
    const draw = (items) => {
      cur = items; list.innerHTML = '';
      const shown = items.filter((c) => showIg || igFind(c) < 0), nIg = items.length - items.filter((c) => igFind(c) < 0).length;
      if (!shown.length) list.append(h('p', {}, items.length ? 'Bez nových nálezov.' : 'Bez nálezov.'));
      for (const c of shown) {
        const ig = igFind(c) >= 0;
        const box = h('input', { type: 'checkbox', checked: ig, onchange: () => {
          if (box.checked) { if (igFind(c) < 0) (doc.ignored = doc.ignored || []).push({ t: String(c.msg).slice(0, 400), b: c.block || '', m: Date.now() }); toast('Tento nález sa pri ďalšej kontrole tohto scenára nezobrazí.'); }
          else { while (igFind(c) >= 0) doc.ignored.splice(igFind(c), 1); }
          commit(doc); row.classList.toggle('ign', box.checked);
        } });
        const row = h('div', { class: 'issue' + (ig ? ' ign' : ''), onclick: () => { closeDialog(); if (c.block) go(c.day, c.block); else if (c.day) go(c.day); } },
          h('span', { class: 'lv ' + c.level }, c.level === 'error' ? 'CHYBA' : c.level === 'warn' ? 'POZOR' : 'INFO'),
          h('div', { style: 'flex:1' }, h('div', {}, c.msg), h('div', { class: 'w' }, c.where || ''), c.src ? h('span', { class: 'src' }, c.src) : null),
          h('label', { class: 'ignchk', title: 'Pri ďalšej kontrole tohto scenára sa tento nález nezobrazí', onclick: (e) => e.stopPropagation() }, box, ' Ignorovať'));
        list.append(row);
      }
      if (nIg) list.append(h('p', { class: 'note-s', style: 'margin-top:8px' }, `Ignorované nálezy: ${nIg} · `, h('a', { href: '#', onclick: (e) => { e.preventDefault(); showIg = !showIg; draw(cur); } }, showIg ? 'skryť' : 'zobraziť')));
    };
    const local = RD.checks(doc);
    draw(local);
    autoFinal();      // všetky dni hotové + kontrola bez nálezov → FINAL
    const gbtn = h('button', { class: 'pri', onclick: async () => {
      gbtn.disabled = true; gbtn.textContent = 'AI kontroluje…';
      try { const wx = await weatherCheck(false); if (wx.issues.length) draw(wx.issues.concat(local)); const g = await window.RDAI.groqCheck(doc, prefs.groqKey, prefs.groqModel, { weather: wx.ctx, onProgress: (i, n) => { gbtn.textContent = n > 1 ? `AI kontroluje… časť ${i} / ${n}` : 'AI kontroluje…'; }, onWait: (sec) => { gbtn.textContent = `AI: čakám ${sec} s na bezplatný limit…`; } }); draw(wx.issues.concat(g, local)); gbtn.textContent = `Groq: ${g.length} nálezov`; }
      catch (e) { toast(e.message); gbtn.textContent = 'Skontrolovať cez AI'; gbtn.disabled = false; if (/kľúč/.test(e.message)) openSettings(); }
    } }, 'Skontrolovať cez AI');
    dialog('Kontrola scenára', h('div', {}, h('p', { class: 'note-s' }, 'Automatická kontrola: delenie a zlúčenie štábov, kamery a zvuk v dvoch štáboch naraz, poradie časov a dátumov, postavy, ktoré neúčinkujú, chýbajúce údaje. AI navyše hľadá nezmysly a veci, ktoré sa bijú.'),
      h('div', { class: 'btns' }, gbtn), list), true);
  }

  // ---------- Claude (no API: copy / paste) ----------
  const TASKS = [
    'Napíš celý scenár podľa podkladov, ktoré ti pošlem (prezentácia, postavy, menu). Zachovaj štruktúru dní.',
    'Vylepši scény: doplň priebeh, repliky moderátora (kurzívou) a otázky. Nemeň fakty.',
    'Doplň produkčné poznámky: lokácie, kamery, zvuk, delenie štábu a ciele scén.',
    'Navrhni dramaturgicky silnejší oblúk dňa (zlomy, tlak, cliffhanger) – vráť celý deň.',
  ];
  function openClaude(dayId) {
    const tabs = h('div', { class: 'tabs' });
    const body = h('div', {});
    const show = (k) => { [...tabs.children].forEach((b, i) => b.classList.toggle('on', i === k)); body.innerHTML = ''; body.append(k === 0 ? copyPane(dayId) : pastePane()); icons(body); };
    tabs.append(h('button', { onclick: () => show(0) }, 'Poslať Claudovi'), h('button', { onclick: () => show(1) }, 'Vložiť od Clauda'));
    dialog('Claude – píše scenár za vás', h('div', {}, tabs, body), true);
    show(0);
  }
  function copyPane(dayId) {
    const scope = h('select', {}, h('option', { value: '' }, 'Celý scenár'), doc.days.map((d) => h('option', { value: d.id, selected: d.id === dayId }, d.label + (d.title ? ' – ' + d.title : ''))));
    const task = h('textarea', { style: 'min-height:70px;font:inherit' }); task.value = TASKS[1];
    const presets = h('div', { class: 'btns' }, TASKS.map((t, i) => h('button', { onclick: () => { task.value = t; } }, ['Celý scenár z podkladov', 'Vylepšiť scény', 'Produkčné poznámky', 'Dramaturgia dňa'][i])));
    const text = () => window.RDAI.claudePrompt(doc, { day: scope.value, task: task.value, ref: refSel.p });
    const ref = refPicker();
    return h('div', {},
      h('p', {}, 'Skopírujte text a vložte ho do Clauda (claude.ai alebo appka Claude). Claude odpovie v rovnakom formáte – jeho odpoveď potom vložte v záložke „Vložiť od Clauda“. Ak máte v Claude skill „rundown-scenar“, stačí mu napísať, čo chcete, a dá vám rovno súbor .rundown.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Čo poslať'), scope, h('label', {}, 'Vzor z archívu'), ref, h('label', {}, 'Úloha pre Clauda'), task), presets,
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { try { await Host.copy({ text: text() }); toast('Skopírované – vložte do Clauda.'); } catch (e) { toast('Kopírovanie zlyhalo: ' + e.message); } } }, ico('copy', 'Kopírovať pre Clauda')),
        h('button', { onclick: () => Host.exportFile({ name: RD.fileBase(doc) + '_pre_Clauda.txt', text: text(), mime: 'text/plain' }) }, ico('export', 'Uložiť ako .txt')),
        h('button', { onclick: () => Host.openUrl({ url: 'https://claude.ai/new' }) }, ico('open', 'Otvoriť claude.ai'))));
  }
  function pastePane() {
    const ta = h('textarea', { placeholder: 'Sem vložte odpoveď od Clauda (text začínajúci „# DEŇ …“ alebo „=== RUNDOWN COMPANION ===“), prípadne obsah súboru .rundown.' });
    const info = h('p', { class: 'note-s' }, '');
    const preview = () => {
      const t = ta.value.trim(); if (!t) { info.textContent = ''; return null; }
      try {
        if (t.startsWith('{')) { const p = RD.normalize(t); info.textContent = `Súbor .rundown: ${p.days.length} dní, ${p.days.reduce((a, d) => a + d.blocks.length, 0)} blokov.`; return { json: p }; }
        const r = RD.fromText(t, doc);
        info.textContent = r.days ? `Nájdené: ${r.days} ${r.days === 1 ? 'deň' : r.days < 5 ? 'dni' : 'dní'}, ${r.blocks} blokov. Tieto dni sa nahradia (fotky a logy scén s rovnakým {id} ostanú).` : 'Nenašiel som žiadny deň („# DEŇ …“). Hlavička a postavy sa aktualizujú.';
        return r;
      } catch (e) { info.textContent = 'Chyba: ' + e.message; return null; }
    };
    ta.addEventListener('input', preview);
    return h('div', {}, ta, info, h('div', { class: 'btns' },
      h('button', { onclick: async () => { try { ta.value = await Host.paste(); preview(); } catch (e) { toast('Schránku sa nepodarilo prečítať – vložte ručne (⌘V).'); } } }, ico('copy', 'Vložiť zo schránky')),
      h('button', { class: 'pri', onclick: () => {
        const r = preview(); if (!r) return;
        snapshot(); const keepC = doc.concept, keepM = doc.muster;
        let skip0 = null;
        if (r.json) skip0 = mergeImported(r.json, 'replace').skipped;      // súbor .rundown sa DOTIAHNE do scenára – postavy, fotky, videá aj prezentácia ostanú
        else doc = r.project;
        if (keepM) doc.muster = keepM; else delete doc.muster;
        if (keepC) doc.concept = keepC; else delete doc.concept;      // Koncept ostáva váš
        commit(doc); closeDialog(); render(); toast('Vložené od Clauda. Ak niečo nesedí, ⌘Z vráti zmenu.', { label: 'Vrátiť', fn: undo }); askUnassigned(skip0);
      } }, 'Použiť')));
  }


  // ---------- import: PDF / Word / Pages / TXT → scenario (Groq in the app, or Claude via copy/paste) ----------
  const isFormat = (t) => /^\s*(===\s*RUNDOWN|#\s+\S)/m.test(t) && /^##\s+\S/m.test(t);
  function blankLike() { const p = RD.newProject(); p.days = []; p.lists = JSON.parse(JSON.stringify(doc.lists)); p.show = doc.show; return p; }
  // put an imported project into the open scenario
  function mergeImported(imp, mode) {
    const f = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    const has = (h) => !!RD.htmlToText(h || '').trim();
    const mkey = (m) => (m && (m.url || m.thumb)) || '';
    const addMedia = (to, from) => { const out = Array.isArray(to) ? to : []; for (const m of from || []) if (!out.some((x) => mkey(x) === mkey(m))) out.push(m); return out; };
    if ((!doc.title || /^(bez n|n[áa]zov$)/i.test(doc.title)) && imp.title && !/^n[áa]zov$/i.test(imp.title)) doc.title = imp.title;
    if (!doc.tagline && imp.tagline) doc.tagline = imp.tagline;
    if (imp.intro && (!has(doc.intro) || has(imp.intro))) doc.intro = imp.intro;
    if (has(imp.peopleNote)) doc.peopleNote = imp.peopleNote;
    for (const r of imp.header || []) { const o = doc.header.find((x) => f(x.label) === f(r.label)); if (o && r.value) o.value = r.value; else if (!o && r.value) doc.header.push(r); }
    // postavy: tie isté (podľa id alebo mena) sa DOPLNIA – fotky, videá a ostatné ostanú; nové sa pridajú
    const idMap = new Map();
    for (const q of imp.people || []) {
      const o = doc.people.find((x) => x.id === q.id) || doc.people.find((x) => f(x.name) && f(x.name) === f(q.name));
      if (!o) { if (doc.people.some((x) => x.id === q.id)) q.id = RD.rid('p'); doc.people.push(q); continue; }
      idMap.set(q.id, o.id);
      for (const k of ['age', 'role', 'desc', 'story', 'hear']) if (has(q[k]) || (k === 'age' && q.age)) o[k] = q[k];
      for (const k of ['absent', 'host', 'minor']) if (q[k]) o[k] = true;
      if (!o.photo && q.photo) o.photo = q.photo;
      if ((q.videos || []).length) o.videos = addMedia(o.videos, q.videos);
    }
    // miesto / interiér: text sa doplní, fotky ostanú a pridajú sa nové
    if (imp.place) {
      if (!doc.place) doc.place = { title: imp.place.title, text: '', photos: [] };
      if (has(imp.place.text)) doc.place.text = imp.place.text;
      if (imp.place.title && (!doc.place.title || /^DOPL/i.test(doc.place.title))) doc.place.title = imp.place.title;
      doc.place.photos = addMedia(doc.place.photos, imp.place.photos);
    }
    for (const k of ['cameras', 'sound', 'locations']) for (const l of (imp.lists && imp.lists[k]) || []) { doc.lists[k] = doc.lists[k] || []; if (!doc.lists[k].includes(l)) doc.lists[k].push(l); }
    const remap = (b) => {
      if (!idMap.size) return b;
      if (Array.isArray(b.people)) b.people = b.people.map((id) => idMap.get(id) || id);
      for (const c of b.crews || []) if (Array.isArray(c.people)) c.people = c.people.map((id) => idMap.get(id) || id);
      for (const it of b.items || []) if (it.person) it.person = idMap.get(it.person) || it.person;
      return b;
    };
    // scéna zo súboru nahradí starú, ale fotky/videá a zápisy z výroby ostanú
    const carry = (nb, ob) => {
      if (!ob) return nb;
      nb.media = addMedia((ob.media || []).slice(), nb.media);
      for (const k of ['log', 'prod', 'status', 'fromLogger']) if (ob[k] != null && nb[k] == null) nb[k] = ob[k];
      for (const k of ['fields']) if (!(nb[k] || []).length && (ob[k] || []).length && nb.type === ob.type) nb[k] = ob[k];
      return nb;
    };
    let first = null, nb = 0; const skipped = [];
    for (const d of imp.days) {
      if (!d.blocks.length) continue;
      d.blocks.forEach(remap);
      const ex = doc.days.find((x) => x.id === d.id) || doc.days.find((x) => f(x.label) === f(d.label));
      if (ex && ex.lock) { skipped.push({ day: ex.label, blocks: d.blocks }); continue; }      // uzamknutý (hotový) deň sa importom nemení
      nb += d.blocks.length;
      if (ex && mode === 'replace') {
        const old = ex.blocks.slice(), used = new Set();
        ex.blocks = d.blocks.map((b) => { const o = old.find((x) => !used.has(x) && x.id === b.id) || old.find((x) => !used.has(x) && x.type === b.type && b.title && f(x.title) === f(b.title)); if (o) { used.add(o); b.id = o.id; } return carry(b, o); });
        if (d.title) ex.title = d.title; if (d.date) ex.date = d.date; ex.m = Date.now(); first = first || ex;
      }
      else if (ex && !ex.blocks.some((b) => RD.htmlToText(b.text).trim() || b.title)) { ex.blocks = d.blocks; ex.title = ex.title || d.title; ex.date = ex.date || d.date; first = first || ex; }
      else if (ex) { for (const b of d.blocks) { const o = ex.blocks.findIndex((x) => x.id === b.id); if (o >= 0) ex.blocks[o] = carry(b, ex.blocks[o]); else ex.blocks.push(b); } ex.m = Date.now(); first = first || ex; }
      else { doc.days.push(d); first = first || d; }
    }
    return { first, nb, skipped };
  }
  // copy of a day from another scenario: new ids, no logs from the old shoot
  function cloneDay(d) {
    const c = JSON.parse(JSON.stringify(d)); c.id = RD.rid('d'); c.m = Date.now();
    for (const b of c.blocks) { b.id = RD.rid('b'); b.m = Date.now(); delete b.log; delete b.prod; delete b.status; delete b.fromLogger; }
    return c;
  }
  // archive: list + summaries (cached)
  const arcCache = new Map();
  function summarize(text) {
    const p = RD.normalize(text);
    return { id: p.id, show: p.show, title: p.title, season: p.season, episode: p.episode, logs: p.days.some((d) => d.blocks.some((b) => b.log && b.log.length)),
      days: p.days.map((d) => ({ id: d.id, label: d.label, title: d.title, date: d.date, scenes: d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz').length })) };
  }
  async function archiveList(withCur) {
    if (!Host.archiveList) return [];
    const list = await Host.archiveList();
    const out = [];
    for (const it of list) {
      if (!it.needsRead) { out.push(it); continue; }
      const k = it.path + '|' + it.mtime;
      if (!arcCache.has(k)) { try { arcCache.set(k, summarize(await Host.archiveRead({ path: it.path }))); } catch (_) { arcCache.set(k, null); } }
      const s = arcCache.get(k); if (s) out.push(Object.assign({}, it, s));
    }
    const newest = new Map();     // the same scenario in several files (copies, archive) → only the newest version
    for (const x of out) { const o = newest.get(x.id); if (!o || x.mtime > o.mtime) newest.set(x.id, x); }
    return [...newest.values()].filter((x) => withCur || x.id !== doc.id).map((x) => Object.assign(x, { cur: x.id === doc.id })).sort((a, b) => b.mtime - a.mtime);
  }
  // ---------- seasons (série) of NA NOŽE: archive grouped by year and season ----------
  // shared file serie.json next to the libraries (syncs like adresar.json): {seasons:[{id, num, year, eps:[názov (miesto)]}], m}
  // every library has its own list: NA NOŽE (and scenarios without a show) = `seasons` (the original serie.json), other libraries = serLists[<knižnica>] (serie.json › libs)
  let seasons = null, serLists = {};
  const serIsDef = (show) => !String(show || '').trim() || /na\s*no[zž]e/.test(fold(show));
  const serKey = (show) => Object.keys(serLists).find((k) => fold(k) === fold(show)) || String(show || '').trim();
  const seasonsOf = (show) => (serIsDef(show) ? seasons || [] : serLists[serKey(show)] || []);
  const allSeasons = () => [...(seasons || []), ...Object.values(serLists).flat()];
  const seasonLib = (x) => { for (const [k, l] of Object.entries(serLists)) if (l.includes(x)) return k; return ''; };
  async function seasonsLoad() {
    if (seasons) return seasons;
    let v = null; try { v = JSON.parse((await sharedGet(SYS + 'serie.json', 'serie.json')) || 'null'); } catch (_) {}
    try { arcOver = JSON.parse((await sharedGet(SYS + 'archiv-epizody.json')) || '{}').items || {}; } catch (_) { arcOver = {}; }
    const norm = (a) => (Array.isArray(a) ? a : []).map((x) => ({ id: x.id || RD.rid('s'), num: Number(x.num) || 0, year: String(x.year || ''), eps: Array.isArray(x.eps) ? x.eps.map(String) : [] }));
    seasons = norm(v && v.seasons); serLists = {};
    if (v && v.libs && typeof v.libs === 'object') for (const [k, a] of Object.entries(v.libs)) { const l = norm(a); if (l.length) serLists[k] = l; }
    return seasons;
  }
  async function seasonsSave() {
    seasons.sort((a, b) => a.num - b.num);
    const libs = {}; for (const [k, l] of Object.entries(serLists)) { l.sort((a, b) => a.num - b.num); if (l.length) libs[k] = l; }
    if (Host.sharedWrite) await Host.sharedWrite({ name: SYS + 'serie.json', text: JSON.stringify({ seasons, libs, m: Date.now() }, null, 1) });
  }
  const seasonName = (x) => x ? `${x.num}. séria${x.year ? ' (' + x.year + ')' : ''}` : 'Nezatriedené';
  const alnum = (x) => fold(x).replace(/[^a-z0-9]+/g, ' ').trim();
  // text with seasons → [{num, year, eps}]: lines „1. séria (2023)“, then episodes (also rows copied from a table: „1 ⇥ 1 ⇥ Názov (Miesto) ⇥ Réžia ⇥ Premiéra“)
  function parseSeasons(text) {
    const out = []; let cur = null;
    for (let ln of String(text || '').split(/\r?\n/)) {
      ln = ln.trim(); if (!ln) continue;
      const m = /^(\d+)\.?\s*s[ée]ria\b[^0-9]*(\d{4})?/i.exec(ln) || /^s[ée]ria\s*(\d+)[^0-9]*(\d{4})?/i.exec(ln);
      if (m) { cur = { num: Number(m[1]), year: m[2] || '', eps: [] }; out.push(cur); continue; }
      if (!cur || /^(№|#)\s/.test(ln) || /^n[áa]zov\b/i.test(ln)) continue;
      const cells = ln.split('\t').map((x) => x.trim()).filter(Boolean);
      let name = cells.length >= 3 ? cells.find((c) => /[a-zá-ž]/i.test(c) && !/^\d+$/.test(c)) : ln.replace(/^\d+[\s.)]*(\d+[\s.)]+)?/, '');
      name = String(name || '').trim(); if (name) cur.eps.push(name);
    }
    return out;
  }
  // which season an archived scenario belongs to: HOTEL SK and other shows = unsorted; the season field of the scenario;
  // the episode list (name of the restaurant in the title or file name); otherwise the newest season
  // season + the episode from the list: {s, i (index in s.eps or -1)}
  // manual assignment (Upraviť epizódu…) wins: 04 System/archiv-epizody.json {items:{<scenario id>:{s (číslo série), e (číslo epizódy), t (názov)}}}
  let arcOver = {};
  const STOPW = new Set('restauracia restaurace restaurant restaurantu penzion hotel hostinec motorest koliba bufet pub bistro pizza pizzeria burger grill dinner the pri pre and pod nad mestska stare casy scenar nanoze nozoch final verzia'.split(' '));
  const toks = (x) => alnum(x).split(' ').filter((w) => w.length >= 3 && !STOPW.has(w) && !/^\d+$/.test(w));
  const stem = (w) => (w.length >= 6 ? w.slice(0, w.length - 2) : w);
  function epMatch(it) {
    const L = seasonsOf(it.show), def = serIsDef(it.show);
    const o = arcOver[it.id];
    if (o && o.s) { const x = L.find((q) => q.num === Number(o.s)); if (x) return { s: x, i: o.e ? Number(o.e) - 1 : -1 }; }
    if (!L.length) return { s: null, i: -1 };
    if (def && /hotel\s*sk/.test(fold([it.title, it.name].join(' ')))) return { s: null, i: -1 };
    const T = new Set(toks([it.title, String(it.name || '').replace(/_/g, ' ')].join(' ')).map(stem));
    let best = null, bi = -1, bs = 0;
    for (const x of L) x.eps.forEach((e, i) => {
      const nm = toks(e.replace(/\(.*?\)/g, '')), pl = toks((/\(([^)]*)\)/.exec(e) || [])[1] || '');
      if (!nm.length) return;
      const hit = nm.filter((w) => T.has(stem(w))).length; if (!hit) return;
      const sc = hit / nm.length + (pl.some((w) => T.has(stem(w))) ? 0.3 : 0) + (hit >= 2 ? 0.1 : 0);
      if (sc >= 0.5 && sc > bs) { best = x; bi = i; bs = sc; }
    });
    const n = parseInt(it.season, 10), byNum = n ? L.find((q) => q.num === n) : null;
    const en = parseInt(it.episode, 10);
    if (byNum && en && byNum.eps[en - 1]) return { s: byNum, i: en - 1 };      // S and E are set → exactly that line of the list
    if (byNum) return { s: byNum, i: best === byNum ? bi : -1 };
    if (best) return { s: best, i: bi };
    return { s: L.reduce((a, b) => (b.num > a.num ? b : a)), i: -1 };
  }
  const seasonOf = (it) => epMatch(it).s;
  // S and E assigned (in the scenario or by hand) → the name exactly as written in Série a roky (archív): „Názov (Miesto)“; '' when not assigned / not in the list
  function listTitle(it) {
    const o = arcOver[it.id] || {};
    if (!(o.s && o.e) && !(parseInt(it.season, 10) && parseInt(it.episode, 10))) return '';
    const m = epMatch(it); return m.s && m.i >= 0 ? m.s.eps[m.i] || '' : '';
  }
  // a file name / imported title made readable: NANOZE_Penzion_Carlos_20261205_1548.pdf → Penzion Carlos
  const cleanName = (x) => String(x || '').replace(/\.(rundown|pdf|docx|pages|txt)$/i, '').replace(/^NANOZE[_\s-]*/i, '').replace(/[_\s-]*\d{8}([_\s-]*\d{4,6})?$/, '').replace(/_+/g, ' ').replace(/\s+(sc[eé]n[aá]r|scenario|final|fin[aá]l|v\d+|verzia\s*\d*)$/i, '').trim();
  // the real episode name (from the list of episodes, else the scenario title – never the file name) + (S01E03)
  function epInfo(it) {
    const m = epMatch(it), o = arcOver[it.id] || {};
    const e = m.s && m.i >= 0 ? m.s.eps[m.i] || '' : '';
    const name = o.t || (e ? e.replace(/\s*\(.*?\)\s*$/, '').trim() : cleanName(it.title) || cleanName(it.name));
    const place = e ? ((/\(([^)]*)\)\s*$/.exec(e) || [])[1] || '') : '';
    const se = (o.s ? String(o.s) : '') || String(it.season || '').trim() || (m.s ? String(m.s.num) : ''), ep = (o.e ? String(o.e) : '') || String(it.episode || '').trim() || (m.i >= 0 ? String(m.i + 1) : '');
    const z = (v) => (/^\d+$/.test(v) ? v.padStart(2, '0') : v);
    const dated = (it.days || []).map((d) => d.date).filter(Boolean).sort()[0];
    const year = (m.s && m.s.year) || (dated ? dated.slice(0, 4) : '') || (it.mtime ? String(new Date(it.mtime).getFullYear()) : '');
    return { s: m.s, name, place, year, code: se || ep ? `S${z(se) || 'xx'}E${z(ep) || 'xx'}` : '', epn: parseInt(ep, 10) || 999, sn: parseInt(se, 10) || 0 };
  }
  // ---------- import scenarios from files / a folder (.rundown, .rundown.bak, .bak): duplicates merge, the file name follows the list of episodes ----------
  // <relácia>_SxxExx_<názov epizódy>(<miesto>)_<rok>; the originals are not touched, existing files are not moved
  async function importScenarios(after, dropped) {
    if (!Host.scenAdd || (!dropped && !Host.scenPick)) { toast('Import scenárov funguje v aplikácii pre Mac a Windows.'); return; }
    const picked = dropped || await Host.scenPick();
    if (!picked) return;
    await seasonsLoad();
    const byId = new Map(), bad = [];
    for (const f of picked) {
      let p; try { p = RD.normalize(f.text); } catch (_) { bad.push(f.name); continue; }
      const o = byId.get(p.id);
      if (!o) byId.set(p.id, { p, names: [f.name] }); else { o.p = RD.merge(o.p, p); o.names.push(f.name); }
    }
    const items = [], rows = [], matched = new Set();
    const times = new Map(); for (const f of picked) { try { const q = RD.normalize(f.text); times.set(q.id, Math.max(times.get(q.id) || 0, f.mtime || 0)); } catch (_) {} }
    const z = (v) => String(v).padStart(2, '0');
    for (const { p, names } of byId.values()) {
      const it = { id: p.id, show: p.show, title: p.title, name: String(names[0]).replace(/\.(rundown|bak)/gi, ''), season: p.season, episode: p.episode, days: p.days || [] };
      const m = epMatch(it), info = epInfo(it);
      const show = String(p.show || '').trim() || 'Bez relácie';
      let base;
      if (m.s && m.i >= 0) {
        if (!p.season) p.season = String(m.s.num);
        if (!p.episode) p.episode = String(m.i + 1);
        matched.add(m.s.id + ':' + m.i);
        base = `${show}_S${z(m.s.num)}E${z(m.i + 1)}_${info.name}${info.place ? `(${info.place})` : ''}${info.year ? '_' + info.year : ''}`;
      } else base = RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '');
      rows.push({ base, ok: !!(m.s && m.i >= 0), src: names[0], title: p.title });
      items.push({ text: RD.serialize(p), base, folder: base, show, mtime: times.get(p.id) || 0, label: p.title || base });
    }
    if (!items.length) { toast(bad.length ? 'V súboroch nie je žiadny scenár (' + bad.length + ' nečitateľných).' : 'Nenašiel som žiadne scenáre.'); return; }
    const res = await Host.scenAdd({ items });
    const added = res.filter((x) => x.ok && x.status === 'new').length, merged = res.filter((x) => x.ok && x.status === 'merged').length;
    const identical = res.filter((x) => x.ok && x.status === 'identical').length;
    const vers = res.map((x, i) => (x.ok && x.status === 'version' ? `${items[i].label}  →  ${x.title || ''}${x.same ? '' : ' (podobný scenár)'} · ${x.versions}× uložené ako verzia` : '')).filter(Boolean);
    const failed = res.filter((x) => !x.ok).length;
    const same = res.map((x, i) => (x.ok && x.status === 'identical' && x.path ? `${items[i].label}  →  už existuje: ${String(x.path).replace(/^.*?RUNDOWN APPS[\\/]/i, '')}` : '')).filter(Boolean);
    const miss = [];
    for (const sn of allSeasons()) if ([...matched].some((k) => k.startsWith(sn.id + ':'))) sn.eps.forEach((e, i) => { if (!matched.has(sn.id + ':' + i)) miss.push(`S${z(sn.num)}E${z(i + 1)} ${e}`); });
    const unm = rows.filter((r) => !r.ok).map((r) => `${r.title || r.src}  (${r.src})`);
    if (after) after();
    dialog('Import scenárov', h('div', {},
      h('p', {}, `Prečítaných súborov: ${picked.length}${bad.length ? ` (nečitateľných: ${bad.length})` : ''} · scenárov: ${items.length} · nových: ${added} · zlúčených: ${merged} · rovnakých (preskočené): ${identical} · s verziou: ${vers.length}${failed ? ` · chýb: ${failed}` : ''}. Originály ostali na mieste.`),
      h('p', { class: 'note-s' }, 'Súbory sú pomenované <relácia>_SxxExx_<epizóda>(<miesto>)_<rok> podľa zoznamu epizód (Nastavenia › Archív › Série).'),
      same.length ? h('div', {}, h('b', {}, `Rovnaký scenár už existuje (${same.length}) – preskočené:`), h('pre', { style: 'white-space:pre-wrap;max-height:160px;overflow:auto;font-size:12px' }, same.join('\n'))) : null,
      vers.length ? h('div', {}, h('b', {}, `Rovnaký alebo podobný scenár už existoval – novší ostal aktuálny, starší je v Verziách (${vers.length}):`), h('pre', { style: 'white-space:pre-wrap;max-height:160px;overflow:auto;font-size:12px' }, vers.join('\n'))) : null,
      unm.length ? h('div', {}, h('b', {}, `Bez priradenia k epizóde (${unm.length}):`), h('pre', { style: 'white-space:pre-wrap;max-height:160px;overflow:auto;font-size:12px' }, unm.join('\n'))) : null,
      miss.length ? h('div', {}, h('b', {}, `Epizódy zo zoznamu, ku ktorým chýba scenár (${miss.length}):`), h('pre', { style: 'white-space:pre-wrap;max-height:200px;overflow:auto;font-size:12px' }, miss.join('\n'))) : null,
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: closeDialog }, 'Hotovo'))), true);
  }
  // assign season / episode / name by hand (when the name does not match the list)
  async function arcEdit(it, after) {
    await seasonsLoad();
    const e = epInfo(it), o = arcOver[it.id] || {};
    const SL = seasonsOf(it.show);
    const sSel = h('select', {}, h('option', { value: '' }, '– automaticky –'), ...[...SL].sort((a, b) => a.num - b.num).map((x) => h('option', { value: x.num, selected: Number(o.s) === x.num }, seasonName(x))));
    const eSel = h('select', {});
    const fillE = () => { const x = SL.find((q) => q.num === Number(sSel.value)); eSel.innerHTML = ''; eSel.append(h('option', { value: '' }, '–')); if (x) x.eps.forEach((ep, i) => eSel.append(h('option', { value: i + 1, selected: Number(o.e) === i + 1 }, `${i + 1}. ${ep}`))); };
    sSel.addEventListener('change', () => { o.e = ''; fillE(); }); fillE();
    const tIn = h('input', { value: o.t || '', placeholder: e.name });
    dialog('Upraviť epizódu', h('div', {},
      h('p', { class: 'note-s' }, `Súbor: ${(it.folder ? it.folder + '/' : '') + (it.name || '')}. Ak sa názov nezaradil správne, vyberte sériu a epizódu zo zoznamu – názov sa vezme odtiaľ. Vlastný názov prepíše aj ten.`),
      h('div', { class: 'grid2' }, h('label', {}, 'Séria'), sSel, h('label', {}, 'Epizóda'), eSel, h('label', {}, 'Vlastný názov'), tIn),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => {
        const v = { s: sSel.value ? Number(sSel.value) : 0, e: eSel.value ? Number(eSel.value) : 0, t: tIn.value.trim() };
        if (v.s || v.t) arcOver[it.id] = v; else delete arcOver[it.id];
        if (Host.sharedWrite) await Host.sharedWrite({ name: SYS + 'archiv-epizody.json', text: JSON.stringify({ items: arcOver, m: Date.now() }, null, 1) });
        closeDialog(); if (after) after();
      } }, 'Uložiť'), o.s || o.t ? h('button', { onclick: async () => { delete arcOver[it.id]; if (Host.sharedWrite) await Host.sharedWrite({ name: SYS + 'archiv-epizody.json', text: JSON.stringify({ items: arcOver, m: Date.now() }, null, 1) }); closeDialog(); if (after) after(); } }, 'Automaticky') : null,
        h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }
  // SxxExx typed by hand (archive cards, the cards in Knižnice a projekty): click the code, write S03E05 (also „3 5“, „s3e5“), Enter.
  // Saved into the scenario itself (season / episode – Mac/Windows) and into archiv-epizody.json (the name is taken from the list of episodes). Empty = automatic again.
  const z2 = (v) => String(v).padStart(2, '0');
  async function setEpCode(it, txt) {
    const t = String(txt || '').trim().replace(/\s+/g, ' ');
    let s = 0, e = 0;
    if (t) { const m = /^s?\s*(\d{1,3})\s*(?:e|x|×|-|\/|\.|,|\s)\s*(\d{1,3})$/i.exec(t); if (!m) { toast('Zadajte napr. S03E05.'); return false; } s = +m[1]; e = +m[2]; }
    await seasonsLoad();
    const o = Object.assign({}, arcOver[it.id] || {});
    if (s) { o.s = s; o.e = e; } else { delete o.s; delete o.e; }
    if (it.id) { if (o.s || o.t) arcOver[it.id] = o; else delete arcOver[it.id]; }
    try {
      if (it.id && Host.sharedWrite) await Host.sharedWrite({ name: SYS + 'archiv-epizody.json', text: JSON.stringify({ items: arcOver, m: Date.now() }, null, 1) });
      if (it.path && Host.scenarioSetEp) await Host.scenarioSetEp({ path: it.path, season: s ? String(s) : '', episode: e ? String(e) : '' });
    } catch (er) { toast(ipcErr(er)); return false; }
    it.season = s ? String(s) : ''; it.episode = e ? String(e) : ''; it.ep = s ? `S${z2(s)}E${z2(e)}` : '';
    if (it.id && it.id === doc.id) { doc.season = it.season; doc.episode = it.episode; }
    toast(s ? `Epizóda: S${z2(s)}E${z2(e)}` : 'Epizóda sa určí automaticky.');
    return true;
  }
  // the code as a chip; click = a small field in its place
  function epCodeChip(it, code, after, cls) {
    const chip = h('span', { class: 'ep-code' + (cls ? ' ' + cls : '') + (code ? '' : ' empty'), title: 'Kliknite a prepíšte SxxExx (prázdne = automaticky)' }, code || 'SxxExx');
    chip.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const inp = h('input', { class: 'ep-in', value: code || '', placeholder: 'S03E05', spellcheck: 'false' });
      let done = false;
      const fin = async (save) => { if (done) return; done = true; if (save && inp.value.trim() !== (code || '') && (await setEpCode(it, inp.value))) { if (after) after(); return; } inp.replaceWith(chip); };
      inp.addEventListener('click', (x) => x.stopPropagation());
      inp.addEventListener('keydown', (x) => { x.stopPropagation(); if (x.key === 'Enter') fin(true); if (x.key === 'Escape') fin(false); });
      inp.addEventListener('blur', () => fin(true));
      chip.replaceWith(inp); inp.focus(); inp.select();
    });
    return chip;
  }
  async function archiveLoad(it) { return RD.normalize(await Host.archiveRead({ path: it.path })); }
  // "Vzor z archívu" select used by the Claude and Import dialogs
  function refPicker(onPick) {
    const sel = h('select', { title: 'Postup z minulej relácie – Claude/Groq použije jej štruktúru, rytmus a skúsenosti z výroby' }, h('option', { value: '' }, '— bez vzoru —'));
    let items = [];
    archiveList().then((l) => { items = l; for (const it of l) sel.append(h('option', { value: it.path }, `${it.title || it.name}${it.logs ? ' · s logmi' : ''}`)); if (refSel.path) sel.value = refSel.path; }).catch(() => {});
    sel.addEventListener('change', async () => {
      const it = items.find((x) => x.path === sel.value);
      refSel.path = sel.value; refSel.p = null;
      if (it) { try { refSel.p = await archiveLoad(it); } catch (e) { toast('Vzor sa nedá načítať: ' + e.message); } }
      if (onPick) onPick(refSel.p);
    });
    return sel;
  }
  const refSel = { path: '', p: null };

  function progress(text) {
    const t = h('span', {}, text), bar = h('div', { class: 'pbar' }), el = h('div', { class: 'prog' }, t, h('div', { class: 'ptrack' }, bar));
    const set = (txt, f) => { if (txt != null) t.textContent = txt; if (f != null) bar.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; el.classList.toggle('ind', f == null); };
    set(text); return { el, set };
  }
  function openImport(file, target) {
    const box = h('div', {});
    const pick = h('input', { type: 'file', accept: '.pdf,.docx,.pages,.txt,.md,.rtf,.rundown,.json', hidden: true });
    pick.addEventListener('change', () => { if (pick.files[0]) read(pick.files[0]); });
    const drop = h('div', { class: 'drop', onclick: () => pick.click() }, ico('import'), h('b', {}, 'Pretiahnite sem dokument alebo kliknite'), h('small', {}, 'PDF · Word (.docx) · Pages · TXT – starý scenár, podklady, prezentácia reštaurácie'));
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]); });
    box.append(h('p', { class: 'note-s' }, 'Aplikácia z dokumentu vytiahne text a AI z neho urobí scenár – scény, technika, produkčné poznámky. Starý scenár môžete uložiť aj do archívu a pri písaní nového použiť ako vzor.'), drop, pick);
    dialog('Import dokumentu', box, true);
    async function read(f) {
      box.innerHTML = ''; const pb = progress(`Čítam ${f.name}…`); box.append(pb.el);
      let r;
      try { r = await window.RDImport.read(f, (i, n) => pb.set(`Čítam ${f.name} – strana ${i} z ${n}…`, i / n)); }
      catch (e) { box.innerHTML = ''; box.append(h('p', { class: 'err' }, e.message), drop, pick); icons(box); return; }
      step(r);
    }
    function step(r) {
      box.innerHTML = '';
      const ready = r.json || isFormat(r.text);
      const ta = h('textarea', { class: 'imp-text' }); ta.value = r.text;
      const tgt = h('select', {},
        noScen ? null : h('option', { value: 'add', selected: !r.json }, 'Do tohto scenára – pridať (rovnaké dni sa doplnia)'),
        noScen ? null : h('option', { value: 'replace', selected: !!r.json }, 'Do tohto scenára – nahradiť dni s rovnakým názvom (fotky a postavy ostanú)'),
        Host.newHere ? h('option', { value: 'new', selected: target === 'new' }, `Nový scenár v knižnici ${actLib() || '(vyberte knižnicu)'}`) : null,
        h('option', { value: 'archive', selected: target === 'archive' }, 'Do archívu – minulá relácia (vzor pre ďalšie scenáre)'));
      const ref = refPicker();
      const pb = progress(''); pb.el.hidden = true; const prog = { set textContent(v) { pb.el.hidden = !v; pb.set(v); } };
      const base = r.name.replace(/\.[a-z0-9]+$/i, '');
      const apply = (text) => {
        let imp;
        try { imp = r.json && text === r.text ? RD.normalize(text) : RD.fromText(text, blankLike()).project; } catch (e) { toast('Nedá sa prečítať: ' + e.message); return; }
        if (tgt.value === 'archive') {
          if (!imp.title || /^(bez n|n[áa]zov$)/i.test(imp.title)) imp.title = base;
          if (r.json) imp.id = RD.rid('p');
          Host.archiveSave({ name: RD.fileBase(imp).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, ''), text: RD.serialize(imp), show: imp.show || '' })
            .then(() => { closeDialog(); toast(`Uložené do archívu: ${imp.title} (${imp.days.length} dní).`); toggleArc(true); })
            .catch((e) => toast('Archív: ' + e.message));
          return;
        }
        if (tgt.value === 'new') {      // a new scenario in the chosen library (own file and folder), the imported days go into it
          if (!imp.days.some((d) => d.blocks.length) && !imp.people.length) { toast('V texte som nenašiel scény ani postavy.'); return; }
          (async () => {
            const show = actLib() || doc.show || '';
            clearTimeout(saveT); if (dirty && !pristine && !noScen) await save();
            if (Host.newHere) await Host.newHere();
            start({ text: '', isNew: true, show });
            doc.title = (imp.title && !/^(bez n|n[áa]zov$)/i.test(imp.title)) ? imp.title : base;
            const res = mergeImported(imp, 'add');
            commit(doc); closeDialog(); go(res.first ? res.first.id : 'head'); libRefresh();
            toast(`Nový scenár „${doc.title}“ v knižnici ${show}: ${res.nb} blokov${imp.people.length ? ', ' + imp.people.length + ' postáv' : ''}.`);
          })().catch((e) => toast('Import zlyhal: ' + e.message));
          return;
        }
        snapshot();
        const res = mergeImported(imp, tgt.value);
        if (!res.nb && !imp.people.length && !(res.skipped || []).length) { toast('V texte som nenašiel scény ani postavy.'); return; }
        commit(doc); closeDialog(); go(res.first ? res.first.id : 'head');
        toast(`Vložené: ${res.nb} blokov${imp.people.length ? ', ' + imp.people.length + ' postáv' : ''}. ⌘Z vráti zmenu.`, { label: 'Vrátiť', fn: undo });
        askUnassigned(res.skipped);
      };
      const review = (text, from) => {
        box.innerHTML = '';
        const out = h('textarea', { class: 'imp-text' }); out.value = text;
        const info = h('p', { class: 'note-s' });
        const sum = () => { try { const p = RD.fromText(out.value, blankLike()).project; info.textContent = `${from}: ${p.days.length} dní, ${p.days.reduce((a, d) => a + d.blocks.length, 0)} blokov, ${p.people.length} postáv. Text môžete pred vložením upraviť.`; } catch (e) { info.textContent = e.message; } };
        out.addEventListener('input', sum); sum();
        const toArc = tgt.value === 'archive', mode = toArc ? (noScen || target === 'new' ? 'new' : 'add') : tgt.value;
        const go2 = (v) => { tgt.value = v; apply(out.value); };
        box.append(info, out,
          h('div', { class: 'btns' },
            h('button', { class: 'pri', onclick: () => go2(toArc ? 'archive' : mode) }, ico('check', toArc ? 'Uložiť do archívu' : mode === 'new' ? 'Vytvoriť nový scenár' : 'Vložiť do scenára')),
            h('button', { onclick: () => go2(toArc ? mode : 'archive') }, ico(toArc ? 'plus' : 'archive', toArc ? (mode === 'new' ? 'Vytvoriť nový scenár' : 'Vložiť do scenára') : 'Uložiť do archívu')),
            h('button', { onclick: () => step(r) }, 'Späť'), h('button', { onclick: closeDialog }, 'Zrušiť')));
        icons(box);
      };
      const groq = h('button', { class: 'pri', onclick: async () => {
        if (!prefs.groqKey) { toast('Najprv zadajte Groq kľúč (zadarmo na console.groq.com).'); openSettings(); return; }
        groq.disabled = true;
        try {
          const t = await window.RDAI.groqConvert(doc, ta.value, prefs.groqKey, prefs.groqModel, { ref: refSel.p,
            onProgress: (i, n) => { pb.el.hidden = false; pb.set(`Groq spracúva časť ${i} z ${n}…`, (i - 1) / n); }, onWait: (s) => { prog.textContent = `Groq: bezplatný limit – čakám ${s} s a pokračujem…`; } });
          review(t, 'Groq pripravil');
        } catch (e) { prog.textContent = ''; toast(e.message); groq.disabled = false; }
      } }, ico('spark', 'Spracovať cez Groq'));
      const claude = h('button', { onclick: async () => {
        try { await Host.copy({ text: window.RDAI.importPrompt(doc, ta.value, r.name, { ref: refSel.p }) }); } catch (e) { toast('Kopírovanie zlyhalo.'); return; }
        toast('Skopírované – vložte do Clauda, jeho odpoveď vložte sem.');
        review('', 'Odpoveď od Clauda');
      } }, ico('copy', 'Poslať Claudovi'));
      const layout = r.buf ? h('button', { class: 'pri', onclick: async () => {
        layout.disabled = true; pb.el.hidden = false;
        try {
          const pages = await window.RDImport.pdfLayout(r.buf.slice(0), (i, n) => pb.set(`Čítam rozloženie – strana ${i} z ${n}…`, i / n));
          pb.set('Skladám scenár…', 1);
          const p = window.RDImport.layoutToProject(pages, RD, r.name);
          review(RD.toText(p), 'Prečítané z PDF bez AI');
        } catch (e) { pb.el.hidden = true; layout.disabled = false; toast('PDF sa nedá rozložiť: ' + e.message); }
      } }, ico('doc', 'Prečítať bez AI')) : null;
      const raw = h('button', { onclick: () => {
        if (ready) return review(r.text, 'Dokument je už vo formáte');
        const d = curDay() || doc.days[0];
        const b = RD.newBlock('note'); b.title = r.name; b.text = RD.mdToHtml(ta.value.slice(0, 20000));
        snapshot(); d.blocks.push(b); commit(d); closeDialog(); go(d.id, b.id); toast('Text vložený ako poznámka.', { label: 'Vrátiť', fn: undo });
      } }, ready ? 'Vložiť priamo' : 'Vložiť bez AI ako poznámku');
      box.append(h('p', {}, h('b', {}, r.name), ` · ${r.kind}${r.pages ? ' · ' + r.pages + ' strán' : ''} · ${r.text.length.toLocaleString('sk')} znakov${r.images ? ' · ' + r.images + ' obrázkov (neprenášajú sa)' : ''}`),
        h('div', { class: 'grid2' }, h('label', {}, 'Kam'), tgt, h('label', {}, 'Vzor z archívu'), ref), ta, prog,
        h('div', { class: 'btns' }, ready ? null : layout, ready ? null : groq, ready ? null : claude, raw),
        h('p', { class: 'note-s' }, ready ? 'Súbor je už scenár Rundown Companion – vloží sa bez AI.' : (r.buf ? 'Prečítať bez AI: scenár v PDF (z tejto appky alebo starý scenár) sa rozloží podľa farieb a stĺpcov – dni, scény, štáby, technika, ciele. ' : '') + 'Groq je zadarmo, dlhý dokument spracuje po častiach. Claude (bez API) dostane text s pokynmi – jeho odpoveď vložíte späť.'));
      if (layout) groq.classList.remove('pri');
      icons(box);
      if (r.json && tgt.value === 'archive') { /* json goes straight */ }
    }
    if (file) read(file);
  }

  // ---------- project browser: libraries (a show = a library) → scenarios (episodes) ----------
  let libSel = '', projQuery = '';
  const arcLibs = new Set(), safeLib = (s) => String(s || '').trim() || 'Bez relácie';
  function trashScenario(it) {
    const open = !!(it.current || it.cur || (it.id && it.id === doc.id));
    dialog(it.kind === 'plan' ? 'Vymazať kalendár?' : 'Vymazať scenár?', h('div', {},
      open ? h('p', { class: 'err' }, 'POZOR: tento scenár je práve otvorený. Ak ho vymažete, okno sa prepne na zoznam knižníc a neuložené zmeny sa stratia.') : null,
      h('p', {}, `„${it.title || it.name}“ sa presunie do Koša${WIN ? '' : ' na Macu'}. Odtiaľ ho môžete vrátiť; s cloud synchronizáciou sa zmaže aj tam (do koša cloudu).`),
      h('div', { class: 'btns' }, h('button', { class: 'pri danger', onclick: async () => {
        closeDialog();
        try {
          if (open) { clearTimeout(saveT); dirty = false; }
          await Host.trashScenario({ path: it.path, force: true });
          toast(it.kind === 'plan' ? 'Kalendár je v Koši.' : 'Scenár je v Koši.'); arcItems = null;
          if (open) { start({ text: '', isNew: true, browse: true }); return; }
          if (document.body.classList.contains('arc-on')) renderArc();
          if (view === 'projects' || view === 'planlist') renderMain();
        } catch (e) { toast(e.message); }
      } }, ico('trash', 'Vymazať')),
        h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }
  // archive a scenario: Mac/Windows move the file to Archív/<RELÁCIA> (leaves the library, stays in the archive panel);
  // iPhone / browser keep a copy in the archive folder
  async function archiveScenario(it) {
    if (!it || it.current || it.cur) { clearTimeout(saveT); if (dirty) await save(); }
    const name = (it && (it.title || it.name)) || doc.title || 'Scenár';
    // its dispozície go to the archive of dispozície (separately)
    try { const src = !it || it.current || it.cur || it.id === doc.id ? doc : RD.normalize(await Host.archiveRead({ path: it.path })); await archiveDispo(src, true); } catch (_) {}
    try {
      if (Host.archiveMove && it && it.path) {
        const r = await Host.archiveMove({ path: it.path });
        toast(`„${name}“ je v archíve.`, { label: 'Vrátiť', fn: async () => { try { await Host.archiveRestore({ path: r.path }); arcItems = null; if (view === 'projects') renderMain(); } catch (e) { toast(e.message); } } });
      } else {
        await Host.archiveSave({ name: arcName(doc), text: RD.serialize(doc), replace: true, show: doc.show || '' });
        toast(`„${name}“ je v archíve (posledná verzia).`);
      }
    } catch (e) { toast('Archív: ' + e.message); return; }
    arcItems = null;
    if (view === 'projects') renderMain();
    if (document.body.classList.contains('arc-on')) renderArc();
  }
  // automatic archive – always only the newest version: dispozície after every change (replace by scenario id);
  // iPhone / browser also keep the newest copy of the scenario in the archive folder (Mac / Windows: every scenario file is in the archive anyway)
  // one archive file per scenario: the name is fixed the first time (renaming the scenario does not create a second file)
  function arcName(p) {
    let m = {}; try { m = JSON.parse(localStorage.getItem('rd.arcNames') || '{}'); } catch (_) {}
    if (!m[p.id]) { m[p.id] = RD.fileBase(p).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') + '_' + String(p.id || '').slice(-6); try { localStorage.setItem('rd.arcNames', JSON.stringify(m)); } catch (_) {} }
    return m[p.id];
  }
  let autoArcT = null, lastDispoArc = '', lastDocArc = '';
  // Casting: prezentácia sa ukladá do <knižnica>/CASTING/<podnik>.presentation.json (Mac/Windows) – z nej sa dá založiť scenár aj bez hotového scenára
  let castingT = null, lastCasting = '';
  const castingSnap = () => JSON.stringify({ format: 'rundown-companion-presentation', version: 1, id: doc.id, title: doc.title, show: doc.show, season: doc.season, episode: doc.episode, place: doc.place, people: doc.people, venue: doc.venue || null, pres: doc.pres, presColor: doc.presColor || '' });
  function castingSoon() {
    if (!Host.castingSave || Host.kind === 'remote' || !doc.pres || !doc.title || !doc.show) return;
    clearTimeout(castingT);
    castingT = setTimeout(async () => { try { const t = castingSnap(); if (t !== lastCasting) { await Host.castingSave({ show: doc.show, name: doc.title, text: t }); lastCasting = t; } } catch (_) {} }, 4000);
  }
  // nový scenár: ponúknuť načítanie podnikov z prezentácií knižnice (názov, miesto, postavy, údaje o podniku, snímky)
  async function pickCasting(show) {
    if (!Host.castingList || !show) return false;
    let list = []; try { list = await Host.castingList({ show }); } catch (_) {}
    if (!list.length) return false;
    return new Promise((done) => {
      const rows = list.map((c) => h('button', { class: 'sv', onclick: async () => {
        try {
          const j = JSON.parse(await Host.castingRead({ path: c.path }));
          doc.title = j.title || doc.title; if (j.place) doc.place = j.place; if (j.venue) doc.venue = j.venue; if (j.season) doc.season = j.season; if (j.episode) doc.episode = j.episode;
          if (Array.isArray(j.people)) doc.people = j.people; if (j.pres) doc.pres = j.pres; if (j.presColor) doc.presColor = j.presColor;
          commit(doc); render(); closeDialog(); toast(`Načítané z prezentácie „${c.title || c.name}“.`); done(true);
        } catch (e) { toast('Prezentáciu sa nepodarilo načítať: ' + e.message); }
      } }, ico('photo', `${c.title || c.name}`), h('small', { style: 'margin-left:auto;opacity:.7' }, `${c.slides} snímok · ${c.people} postáv`)));
      dialog('Načítať z prezentácie', h('div', {}, h('p', { class: 'note-s' }, 'V Casting › Prezentácia tejto knižnice sú uložené podniky. Vyberte, z ktorého sa majú do nového scenára natiahnuť názov, miesto, postavy, údaje o podniku a snímky.'),
        h('div', { class: 'mv-libs', style: 'display:grid;gap:6px' }, rows), h('div', { class: 'btns' }, h('button', { onclick: () => { closeDialog(); done(false); } }, 'Bez prezentácie'))));
      icons($('dlgBody'));
    });
  }
  // ---------- browser of presentations (separate from the scenario browser): libraries on the left, presentations of the library on the right ----------
  // a presentation = <knižnica>/CASTING/<podnik>.presentation.json (saved automatically with the scenario, by the PDF import, by the import of a scenario)
  let presSel = '', presQuery = '';
  // drag & drop of cards (presentations, archived scenarios, archived dispozície) onto libraries: payload lives here, the strip of library chips is the drop target
  let dragAny = null;
  const dragCard = (el, payload) => { el.draggable = true; el.addEventListener('dragstart', (e) => { dragAny = payload; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', payload.label || ''); } catch (_) {} el.classList.add('dragging'); document.body.classList.add('dragcard'); }); el.addEventListener('dragend', () => { dragAny = null; el.classList.remove('dragging'); document.body.classList.remove('dragcard'); }); };
  async function libDropStrip(kind, onDrop, hint) {
    let tree = []; try { tree = (await Host.libTree()).filter((x) => !x.archive); } catch (_) {}
    const strip = h('div', { class: 'ldrop' }, h('small', {}, hint));
    for (const l of tree) strip.append(h('span', { class: 'ldchip',
      ondragover: (e) => { if (dragAny && dragAny.kind === kind) { e.preventDefault(); e.currentTarget.classList.add('drop-on'); } },
      ondragleave: (e) => e.currentTarget.classList.remove('drop-on'),
      ondrop: (e) => { e.preventDefault(); e.currentTarget.classList.remove('drop-on'); const d = dragAny; dragAny = null; if (d && d.kind === kind) onDrop(d, l.name); } }, l.name));
    return strip;
  }
  const openPresBrowser = () => go('presbrowser');
  // ---------- Logger: prepojenie s aplikáciou Timecode Logger ----------
  async function openLoggerApp() {
    try { const r = Host.openApp ? await Host.openApp({ names: ['Timecode Logger', 'TC Logger'] }) : false; if (!r) toast('Timecode Logger sa nepodarilo otvoriť – je nainštalovaný?'); } catch (e) { toast(e.message); }
  }
  async function exportToLogger() {
    if (noScen || !doc || (doc.kind && doc.kind !== 'scen')) { toast('Najprv otvorte scenár (modul Scenár) – do TC Loggera sa posiela scenár.'); return; }
    try { await save(); const c = JSON.parse(RD.serialize(doc)); delete c.concept; delete c.dispo; delete c.pres; delete c.venue; delete c.menu; const ok = await Host.exportFile({ name: RD.fileBase(doc) + '.rundown', text: RD.serialize(RD.normalize(JSON.stringify(c))), mime: 'application/json' }); if (ok !== false) toast('Scenár je uložený pre Timecode Logger – otvorte ho tam.'); } catch (e) { toast('Export zlyhal: ' + e.message); }
  }
  function importFromLogger() {
    const inp = h('input', { type: 'file', accept: '.rundownlog,.rundown,.json,.bak', hidden: true });
    inp.addEventListener('change', async () => {
      const f = inp.files[0]; inp.remove(); if (!f) return;
      if (!/\.rundownlog$/i.test(f.name) && !confirm('Súbor „' + f.name + '“ nemá príponu .rundownlog (logy z TC Loggera). Naozaj ho načítať ako scenár s logmi?')) return;
      try {
        const imp = RD.normalize(await f.text());
        const origId = imp.id; imp.id = RD.newProject().id; imp.kind = 'log'; imp.link = { id: origId, title: imp.title || '' }; imp.m = Date.now(); delete imp.work; imp.show = imp.show || actLib();
        const path = await Host.saveBeside({ name: (imp.title || 'Scenár') + ' – log', text: RD.serialize(imp) });
        toast(`Scenár s logmi „${imp.title}“ je v knižnici ${imp.show}.`);
        await libRefresh(); if (path) openScenario({ path, title: imp.title });
      } catch (e) { toast('Import zlyhal: ' + e.message); }
    });
    document.body.append(inp); inp.click();
  }
  // ---------- Preprodukcia: harmonogram výroby (kind 'plan', RDPlan v plan.js) ----------
  let planHovDate = '', planSelT = 0, planScroll = null, planScrollDoc = '', planMonths = new Set(), planSel = new Set(), planOffered = '', planTab = 'cal', planOthers = [], planBox = null, planSelProd = '';
  const PL = () => { const P = doc.plan || (doc.plan = RDPlan.blank(doc.title)); RDPlan.useHolidays(P.pubHol); return P; };
  const planSave = () => { const P = PL(); P.m = Date.now(); try { RDPlan.bake(P); } catch (_) {} commit(doc, { side: false }); };
  const planOverKeys = () => { try { return JSON.parse(localStorage.getItem('rd.planOver') || '[]'); } catch (_) { return []; } };
  async function planLoadOthers() {       // prekryté harmonogramy z iných knižníc (čítajú sa zo súborov, nič sa v nich nemení)
    const keys = planOverKeys(); planOthers = [];
    for (const k of keys) {
      try { const p = RD.normalize(await Host.archiveRead({ path: k.path })); if (p.plan && p.id !== doc.id) planOthers.push({ name: k.lib + ' › ' + (p.title || k.title || ''), plan: p.plan }); } catch (_) {}
    }
  }
  async function newPlan(show) {
    if (!show) { toast('Najprv vyberte knižnicu hore.'); return; }
    clearTimeout(saveT); if (dirty) await save();
    if (Host.newHere) await Host.newHere();
    start({ text: '', isNew: true, show });
    doc.kind = 'plan'; doc.title = 'Kalendár výrob'; doc.plan = RDPlan.blank(doc.title); mod = 'pre'; keepMod(); rememberShow(show);
    planTab = 'cal'; planSave(); go('plan'); toast(`Nový kalendár v knižnici ${show}.`);
  }
  async function planImportFile() {
    const inp = h('input', { type: 'file', accept: '.pdf,application/pdf,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', hidden: true });
    document.body.append(inp);
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      const isXls = /\.xls[xm]?$/i.test(f.name);
      if (/\.xls$/i.test(f.name)) { toast('Starý formát .xls nepoznám – uložte súbor ako .xlsx.'); return; }
      toast(isXls ? 'Čítam harmonogram z Excelu…' : 'Čítam harmonogram z PDF…');
      try {
        const pages = [];
        if (isXls) {      // bunky Excelu → rovnaké položky ako z PDF (stĺpec = x, riadok = y), dátumy na dd.mm.rrrr
          const dd = (v) => { const m = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/.exec(String(v).trim()) || /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v).trim()); if (m) return `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}.${m[3]}`; const i = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v).trim()); return i ? `${i[3]}.${i[2]}.${i[1]}` : String(v); };
          for (const sh of await window.RDDispImport.xlsxSheets(await f.arrayBuffer())) {
            const items = []; sh.rows.forEach((r, ri) => (r || []).forEach((c, ci) => { if (String(c || '').trim()) items.push({ str: dd(c), x: ci * 100, y: -ri * 10 }); }));
            if (items.length) pages.push(items);
          }
        } else {
          const lib = await window.RDImport.loadPdfjs(), pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
          for (let i = 1; i <= pdf.numPages; i++) { const tc = await (await pdf.getPage(i)).getTextContent(); pages.push(tc.items.map((t) => ({ str: t.str, x: t.transform[4], y: t.transform[5] }))); }
        }
        const pl = RDPlan.fromItems(pages, f.name.replace(/\.(pdf|xlsx?|xlsm)$/i, '').replace(/_/g, ' '));
        if (!pl.prods.length) { toast(`V ${isXls ? 'Exceli' : 'PDF'} som nenašiel riadky harmonogramu (dátum, tím, výroba, kód).`); return; }
        if (noScen || doc.kind !== 'plan') { await newPlan(actLib()); }
        const old = PL(), name = f.name.replace(/\.(pdf|xlsx?|xlsm)$/i, '').replace(/_/g, ' ');
        if (old.prods.length) {       // už tu je harmonogram – ukázať rozdiely a opýtať sa
          const cmp = RDPlan.compare(old, pl);
          const body = h('div', {});
          if (!cmp.changes.length) body.append(h('p', {}, 'Nový súbor sa zhoduje s terajším harmonogramom, nič sa nezmenilo.'));
          else {
            body.append(h('p', {}, `Zmien: ${cmp.changes.length}. Poznámky, to-do, farby, zámky a obmedzenia ostanú zachované.`));
            const ul = h('div', { style: 'max-height:50vh;overflow:auto;margin:8px 0' });
            const tag = { add: 'PRIBUDLA', chg: 'ZMENA', del: 'ZMIZLA' };
            cmp.changes.forEach((c) => ul.append(h('div', { class: 'pl-w' + (c.type === 'del' ? ' k-obmedzenie' : ''), style: 'display:block' }, c.text)));
            body.append(ul);
          }
          const keepDel = h('input', { type: 'checkbox' });
          if (cmp.removed.length) body.append(h('label', { class: 'chk', style: 'display:flex;gap:6px;margin:6px 0' }, keepDel, `Ponechať ${cmp.removed.length} zmiznutých výrob`));
          const doIt = () => { closeDialog(); const m = cmp.merged; if (keepDel.checked) cmp.removed.forEach((q) => m.prods.push(q)); doc.plan = m; planSave(); renderMain(); toast(cmp.changes.length ? `Harmonogram aktualizovaný (${cmp.changes.length} zmien).` : 'Bez zmien.'); };
          const asNew = async () => { closeDialog(); await newPlan(actLib()); pl.title = old.title || ''; doc.plan = pl; doc.title = name; planSave(); renderMain(); toast('Načítané ako nový harmonogram.'); };
          body.append(h('div', { class: 'row', style: 'display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap' },
            h('button', { onclick: closeDialog }, ico('x', 'Zrušiť')),
            h('button', { onclick: asNew }, ico('plus', 'Uložiť ako nový')),
            h('button', { class: 'pri', onclick: doIt }, ico('refresh', cmp.changes.length ? 'Aktualizovať' : 'Zavrieť'))));
          dialog('Nový harmonogram – porovnanie', body, true); return;
        }
        pl.title = old.title || ''; pl.marks = old.marks;
        doc.plan = pl; doc.title = name; planSave(); renderMain();
        toast(`Načítané: ${pl.prods.length} výrob, ${pl.teams.length} tímov. Farby a dni si skontrolujte.`);
      } catch (e) { toast('Import zlyhal: ' + e.message); }
    };
    inp.click();
  }
  // ---------- oznámenia (pripomienky pred výrobou) ----------
  const NOTIF_DEF = { on: true, auto: true, todo: true, warn: true, days: 14, system: true };
  const notifCfg = () => Object.assign({}, NOTIF_DEF, prefs.notif || {});
  async function notifCollect(cfg) {
    const out = []; if (!Host.libTree) return out;
    let tree = []; try { tree = (await Host.libTree()).filter((l) => !l.archive); } catch (_) { return out; }
    const today = RDPlan.iso(new Date());
    for (const l of tree) {
      const files = (l.files || []).map((f) => ({ kind: f.kind || 'scen', title: f.title || f.name }));
      for (const f of (l.files || []).filter((x) => x.kind === 'plan')) {
        let pl = null; try { pl = RD.normalize(await Host.archiveRead({ path: f.path })).plan; } catch (_) {}
        if (!pl) continue;
        for (const r of RDPlan.reminders(pl, today, cfg.days, files, { auto: cfg.auto, todo: cfg.todo })) out.push({ ...r, lib: l.name, plan: f, kind: 'todo' });
        if (cfg.warn) { const near = RDPlan.warnings(pl, []).filter((w) => !w.off && w.date >= today && w.date <= RDPlan.addDays(today, cfg.days)); if (near.length) out.push({ lib: l.name, plan: f, kind: 'warn', name: f.title || f.name, date: near[0].date, warns: near }); }
      }
    }
    return out.sort((x, y) => (x.date < y.date ? -1 : 1));
  }
  async function notifRun(force) {
    const cfg = notifCfg(); if (!cfg.on && !force) return;
    const list = await notifCollect(cfg); if (!list.length) { if (force) toast('Žiadne pripomienky – všetko pre najbližších ' + cfg.days + ' dní je v poriadku.'); return; }
    let seen = {}; try { seen = JSON.parse(localStorage.getItem('rd.notifSeen') || '{}'); } catch (_) {}
    const day = RDPlan.iso(new Date()), key = (r) => (r.kind === 'warn' ? 'w|' : 't|') + r.plan.path + '|' + (r.prod || '') + '|' + (r.miss ? r.miss.map((m) => m.text).join(',') : r.warns.length);
    const fresh = force ? list : list.filter((r) => seen[key(r)] !== day);
    if (!fresh.length) return;
    for (const r of list) seen[key(r)] = day; try { localStorage.setItem('rd.notifSeen', JSON.stringify(seen)); } catch (_) {}
    const line = (r) => r.kind === 'warn' ? `${r.name}: ${r.warns.length} upozornení v najbližších ${cfg.days} dňoch` : `${r.name} – začína ${RDPlan.fmt(r.date)} (${r.inDays === 0 ? 'dnes' : r.inDays === 1 ? 'zajtra' : 'o ' + r.inDays + ' dní'}): chýba ${r.miss.map((m) => m.text.toLowerCase()).join(', ')}`;
    if (cfg.system && window.Notification) { try { const go = () => new Notification('Rundown Companion – pripomienky', { body: fresh.slice(0, 4).map(line).join('\n') }); if (Notification.permission === 'granted') go(); else if (Notification.permission !== 'denied') Notification.requestPermission().then((p) => p === 'granted' && go()); } catch (_) {} }
    const box = h('div', { class: 'card' }, h('p', { class: 'note-s' }, 'Blíži sa výroba a niečo ešte nie je hotové:'));
    for (const r of fresh) box.append(h('div', { class: 'pl-w k-' + (r.kind === 'warn' ? 'obmedzenie' : 'tim') }, h('div', { style: 'flex:1' }, h('b', {}, r.lib + ' › '), line(r)), h('button', { onclick: () => { closeDialog(); openScenario(r.plan); } }, ico('open', 'Otvoriť'))));
    dialog('Pripomienky', box, true);
  }
  function notifCard() {
    const c = notifCfg(), save = async (k, v) => { prefs.notif = Object.assign({}, notifCfg(), { [k]: v }); await Host.prefSet({ key: 'notif', value: prefs.notif }); };
    const chk = (k, label, sub) => { const i = h('input', { type: 'checkbox', onchange: (e) => save(k, e.target.checked) }); i.checked = !!c[k]; return h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:8px 0;align-items:flex-start' }, i, h('span', {}, h('b', {}, label), sub ? h('small', { class: 'note-s', style: 'display:block' }, sub) : '')); };
    const days = h('input', { type: 'number', min: 1, max: 120, value: c.days, style: 'width:80px', onchange: (e) => save('days', Math.max(1, Math.min(120, Number(e.target.value) || 14))) });
    return h('div', { class: 'card' }, h('h3', {}, 'Oznámenia'), h('p', { class: 'note-s' }, 'Pripomienky sa ukážu po spustení appky a potom raz za deň (pre každú položku), kým ju nevyriešite.'),
      chk('on', 'Zapnúť oznámenia'), chk('auto', 'Chýba scenár, dispozícia alebo prezentácia', 'Blíži sa výroba z harmonogramu a v knižnici nie je dokument s jej názvom.'), chk('todo', 'Nehotové úlohy (to-do list výroby)', 'Úlohy, ktoré ste pri výrobe v harmonograme neodškrtli.'),
      chk('warn', 'Upozornenia harmonogramu', 'Víkend, sviatok, obmedzenie alebo prekrytie tímu v najbližších dňoch.'), chk('system', 'Aj systémové oznámenie', 'Oznámenie macOS / Windows, nielen okno v appke.'),
      h('div', { class: 'pl-line' }, 'Upozorniť vopred:', days, 'dní'), h('div', { class: 'row-r' }, h('button', { onclick: () => notifRun(true) }, ico('refresh', 'Skontrolovať teraz'))));
  }
  // ak výroba z harmonogramu nájde v knižnici scenár alebo dispozície s rovnakým názvom a tie majú dátumy, ponúkne ich prevziať
  async function planDateOffers() {
    const P = PL(), L = libMetas[actLib().toLowerCase()], files = ((L && L.files) || []).filter((f) => f.id !== doc.id), offers = [];
    for (const q of P.prods) {
      for (const kind of ['scen', 'dispo']) {
        let found = null;
        for (const f of RDPlan.docsFor(q, kind, files)) {
          try {
            const p = RD.normalize(await Host.archiveRead({ path: f.path })), dates = kind === 'scen' ? p.days.map((d) => d.date) : ((p.dispo && p.dispo.days) || []).map((d) => d.date);
            const r = RDPlan.fromDates(q, dates.filter(Boolean)); if (!r) continue;
            const sig = kind + '|' + f.id + '|' + r.first + '|' + r.last; if ((P.dateDismiss || []).includes(sig)) continue;
            if (r.start === q.start && r.days === q.days) continue;
            found = { q, f, kind, r, sig }; break;
          } catch (_) {}
        }
        if (found) { offers.push(found); break; }
      }
    }
    if (!offers.length) return;
    const checks = offers.map(() => h('input', { type: 'checkbox', checked: true })), box = h('div', { class: 'card' }, h('p', { class: 'note-s' }, 'V knižnici som našiel scenár alebo dispozície s rovnakým názvom ako výroba v harmonograme a majú iné dátumy. Chcete ich prevziať?'));
    offers.forEach((o, i) => box.append(h('label', { class: 'pl-w', style: 'display:flex;gap:10px;cursor:pointer' }, checks[i], h('span', {}, h('b', {}, (o.q.code ? o.q.code + ' · ' : '') + (o.q.name || 'výroba')), h('br'), `teraz ${o.q.start ? RDPlan.fmt(o.q.start) : 'bez dátumu'}, ${o.q.days} dní → ${o.kind === 'scen' ? 'scenár' : 'dispozície'} „${o.f.title || o.f.name}“: ${RDPlan.fmt(o.r.first)} – ${RDPlan.fmt(o.r.last)} (${o.r.days} dní)`))));
    box.append(h('div', { class: 'row-r' },
      h('button', { onclick: () => { P.dateDismiss = [...(P.dateDismiss || []), ...offers.map((o) => o.sig)].slice(-200); planSave(); closeDialog(); } }, 'Nabudúce nepýtať'),
      h('button', { class: 'pri', onclick: () => { offers.forEach((o, i) => { if (checks[i].checked) { o.q.start = o.r.start; RDPlan.setDayCount(o.q, o.r.days); o.q.manual = {}; } else P.dateDismiss = [...(P.dateDismiss || []), o.sig]; }); planSave(); closeDialog(); planRedraw(); toast('Dátumy z dokumentov sú v harmonograme.'); } }, 'Prevziať vybrané')));
    dialog('Dátumy zo scenára / dispozícií', box, true);
  }
  // knižnica (relácia) výroby: určená ručne (q.lib), inak podľa zhody názvu so scenármi / prezentáciami / dispozíciami v knižniciach, inak knižnica harmonogramu
  const planLibNames = () => Object.values(libMetas).filter((l) => l && l.name && !l.archive).map((l) => l.name);
  const planAutoLib = (q) => {
    const own = (doc.show || actLib() || '').toLowerCase(), hits = [];
    for (const l of Object.values(libMetas)) { if (!l || l.archive) continue; const files = (l.files || []).filter((f) => f.kind !== 'plan'); if (['', 'scen', 'pres', 'dispo'].some((k) => RDPlan.docsFor(q, k, files.filter((f) => (f.kind || '') === k)).length)) hits.push(l.name); }
    return hits.find((n) => n.toLowerCase() === own) || hits[0] || '';
  };
  const planLibsOf = (q) => (q.libs && q.libs.length ? q.libs : [q.lib || planAutoLib(q) || doc.show || actLib()]).filter(Boolean);      // výroba môže patriť do viacerých knižníc
  const planLibOf = (q) => planLibsOf(q)[0] || '';
  const planLogosRaw = (id) => { try { const q = PL().prods.find((x) => x.id === id); if (!q) return []; return [...new Set(planLibsOf(q).map((n) => { const L = libMetas[n.toLowerCase()]; return libLogo(n, L && L.meta) || ''; }).filter(Boolean))]; } catch (_) { return []; } };      // loga všetkých knižníc výroby
  const planLogosOf = (id) => { const l = planLogosRaw(id); return l.length > 3 ? [MULTI_LOGO] : l; };      // viac ako 3 loga = iba neutrálna červená značka
  const MULTI_LOGO = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#E53935"/></svg>');
  const planLogoOf = (id) => planLogosOf(id)[0] || '';
  // zmazanie dní alebo celých výrob (kľúč 'výroba|*' = celá výroba); s tlačidlom Vrátiť
  function planDelete(keys) {
    const P = PL(), before = JSON.parse(JSON.stringify(P)), all = RDPlan.expand(P).entries, ks = [];
    for (const k of keys) { const i = k.indexOf('|'), pid = k.slice(0, i), l = k.slice(i + 1); if (l === '*') { for (const e of all) if (e.prod === pid) ks.push(e.prod + '|' + e.lbl); } else ks.push(k); }
    const nextP = RDPlan.removeDays(P, ks); doc.plan = nextP; planSel = new Set(); planSave(); planRedraw();
    toast(`Zmazané: ${new Set(ks.map((k) => k.split('|')[0])).size} výrob, ${ks.length} dní.`, { label: 'Vrátiť', fn: () => { doc.plan = RDPlan.norm(before); planSave(); planRedraw(); } });
  }
  // hover menu pri výrobe v kalendári: označiť, spojiť, rozpojiť, celá výroba, upraviť, zmazať
  // skopírovanie / vystrihnutie dní do vnútornej schránky kalendára (⌘C / ⌘X alebo tlačidlá v menu dňa)
  function planCopy(keys, cut) {
    const P = PL(), ent = RDPlan.expand(P).entries, items = keys.map((kk) => ent.find((x) => x.prod + '|' + x.lbl === kk)).filter(Boolean).map((x) => ({ prod: x.prod, lbl: x.lbl, date: x.date }));
    if (!items.length) return false;
    planClip = { items, prods: Object.fromEntries([...new Set(items.map((x) => x.prod))].map((id) => [id, JSON.parse(JSON.stringify(P.prods.find((y) => y.id === id) || null))])) };
    try { navigator.clipboard.writeText(items.map((x) => { const q = P.prods.find((y) => y.id === x.prod) || {}; return `${RDPlan.fmt(x.date)}\t${q.code ? q.code + '/' + x.lbl : x.lbl}\t${q.name || ''}`; }).join('\n')); } catch (_) {}
    if (cut) { planHoverHide(); planHovKey = ''; planDelete(keys); toast(`Vystrihnuté dni: ${items.length}. Vložíte ich cez ⌘V alebo menu prázdneho dňa.`); }
    else toast(`Skopírované dni: ${items.length}. Vložíte ich cez ⌘V alebo menu prázdneho dňa.`);
    return true;
  }
  // vloženie skopírovaných / vystrihnutých dní (⌘V alebo tlačidlo v menu prázdneho dňa) ako novej výroby od dňa `at`
  function planPaste(at) {
    const P = PL();
    if (!planClip || !planClip.items.length) { toast('Najprv skopírujte dni (⌘C) alebo ich vystrihnite (⌘X).'); return; }
    if (!at) { toast('Najprv prejdite myšou na deň, kam chcete vložiť.'); return; }
    const src = planClip.items.slice().sort((a, b) => (a.date < b.date ? -1 : 1)), base = Date.parse(src[0].date + 'T12:00:00'), target = Date.parse(at + 'T12:00:00'), delta = Math.round((target - base) / 86400000);
    const groups = new Map(); for (const x of src) { if (!groups.has(x.prod)) groups.set(x.prod, []); groups.get(x.prod).push(x); }
    let n = 0;
    for (const [pid, list] of groups) {
      const o = planClip.prods[pid]; if (!o) continue;
      const man = {}, slots = []; for (const x of list) { const l = slots.includes(x.lbl) ? x.lbl + '*' : x.lbl; slots.push(l); man[l] = RDPlan.addDays(x.date, delta); }
      const c = JSON.parse(JSON.stringify(o)); c.id = RDPlan.rid('v'); c.glue = ''; c.slots = slots; c.days = slots.length; c.prep = 0; c.ret = 0; c.manual = man; c.lock = false; c.start = man[slots[0]];
      c.todo = (c.todo || []).map((t) => Object.assign({}, t, { done: false }));
      P.prods.push(RDPlan.norm({ prods: [c] }).prods[0]); n += list.length;
    }
    if (!n) { toast('Skopírované dni už v kalendári nie sú.'); return; }
    planSel = new Set(); planSave(); planRedraw(); toast(`Vložené dni: ${n} (od ${RDPlan.fmt(RDPlan.addDays(src[0].date, delta))}).`);
  }
  // menu prázdneho dňa (klik): nová výroba, vložiť skopírované dni
  function planEmptyHover(row, date) {
    planHoverHide(); planHovDate = date;
    const btn = (ic, title, fn) => h('button', { title, onclick: (e) => { e.stopPropagation(); planHoverHide(); fn(); } }, ico(ic));
    const bar = h('div', { class: 'pl-hov' }, btn('plus', 'Pridať novú výrobu od tohto dňa', () => planNewAt(date)),
      btn('paste', planClip && planClip.items.length ? `Vložiť skopírované dni (${planClip.items.length}) od tohto dňa – ⌘V` : 'Vložiť – najprv skopírujte dni (⌘C)', () => planPaste(date)),
      ...(planSel.size ? [btn('clear', 'Zrušiť označenie dní', () => { planSel = new Set(); planRedraw(); })] : []));
    bar.addEventListener('mouseenter', () => clearTimeout(planHovT)); bar.addEventListener('mouseleave', () => planHoverHide(true));
    document.body.append(bar); planHovEl = bar; icons(bar);
    const r = row.getBoundingClientRect(), bw = bar.offsetWidth;
    bar.style.left = Math.max(6, Math.min(innerWidth - bw - 6, r.left + 60)) + 'px'; bar.style.top = Math.max(6, r.top - bar.offsetHeight - 2) + 'px';
    clearTimeout(planHovT); planHovT = setTimeout(() => planHoverHide(), 6000);
  }
  let planHovEl = null, planHovT = 0;
  function planHoverHide(soft) { clearTimeout(planHovT); const go2 = () => { if (planHovEl) { planHovEl.remove(); planHovEl = null; } }; if (soft) planHovT = setTimeout(go2, 260); else go2(); }
  let planHovKey = '';
  function planHover(chip, key, pid) {
    planHoverHide(); if (!chip.isConnected) return; planHovKey = key; chip.addEventListener('mouseleave', () => { if (planHovKey === key) planHovKey = ''; }, { once: true });
    const P = PL(), pk = (e) => e.prod + '|' + e.lbl, mineAll = () => RDPlan.expand(P).entries.filter((e) => e.prod === pid).map(pk);
    const redo = () => { planHoverHide(); planRedraw(); };
    const btn = (ic, title, fn, cls) => h('button', { class: cls || '', title, onclick: (e) => { e.stopPropagation(); fn(e); } }, ico(ic));
    const bar = h('div', { class: 'pl-hov' },
      btn('check', planSel.has(key) ? 'Zrušiť označenie dňa' : 'Označiť deň (môžete označiť viac dní)', () => { planSel.has(key) ? planSel.delete(key) : planSel.add(key); redo(); }),
      ...(planSel.size ? [btn('clear', 'Zrušiť výber – zruší označenie všetkých označených dní', () => { planSel = new Set(); redo(); })] : []),
      btn('copy', 'Kopírovať deň (alebo označené dni) – ⌘C', () => { planHoverHide(); planCopy(planSel.size ? [...planSel] : [key], false); }),
      btn('cut', 'Vystrihnúť deň (alebo označené dni) – ⌘X', () => { planCopy(planSel.size ? [...planSel] : [key], true); }),
      btn('plus', 'Pridať…', (e) => menu(e, [
        { label: 'Pridať ďalší deň k tejto výrobe', fn: () => { planHoverHide(); const q = P.prods.find((y) => y.id === pid); if (!q) return; RDPlan.setDayCount(q, (q.slots && q.slots.length ? q.slots.length : q.days) + 1); planSave(); planRedraw(); toast('Deň pridaný na koniec výroby.'); } },
        { label: 'Pridať novú výrobu na tento deň', fn: () => { planHoverHide(); const me = RDPlan.expand(P).entries.find((x) => x.prod + '|' + x.lbl === key); planNewAt(me ? me.date : RDPlan.iso(new Date())); } },
        ...(planClip && planClip.items.length ? [{ label: `Vložiť skopírované dni (${planClip.items.length}) na tento deň`, fn: () => { planHoverHide(); const me = RDPlan.expand(P).entries.find((x) => x.prod + '|' + x.lbl === key); planPaste(me ? me.date : ''); } }] : [])])),
      btn('link', 'Spojiť označené dni (aj tento) – ťahajú sa spolu', () => {
        const sel = new Set([...planSel, key]); if (sel.size < 2) { toast('Najprv označte aspoň jeden ďalší deň.'); return; }
        const hit = (P.links || []).filter((g) => g.some((k) => sel.has(k))); P.links = (P.links || []).filter((g) => !hit.includes(g)); P.links.push([...new Set([...sel, ...hit.flat()])]);
        planSel = new Set(); planSave(); toast(`Spojené: ${sel.size} dní – ťahajú sa spolu.`); redo(); }),
      btn('x', 'Rozpojiť tento deň (a označené) od ostatných', () => {
        const sel = new Set([...planSel, key]); P.links = (P.links || []).map((g) => g.filter((k) => !sel.has(k))).filter((g) => g.length > 1);
        for (const k of sel) { const q = P.prods.find((y) => y.id === k.split('|')[0]); if (q) { q.lock = false; if (q.glue) q.glue = ''; for (const y of P.prods) if (y.glue === q.id) y.glue = ''; } }
        planSel = new Set(); planSave(); toast('Dni sú rozpojené.'); redo(); }),
      btn('box', 'Označiť všetky dni tejto výroby', () => { for (const k of mineAll()) planSel.add(k); redo(); }),
      btn('edit', 'Upraviť výrobu', () => { planHoverHide(); planEditItem(pid); }),
      btn('trash', 'Zmazať…', (e) => menu(e, [{ label: 'Zmazať tento deň', fn: () => { planHoverHide(); planDelete([key]); } }, { label: 'Zmazať označené dni', fn: () => { planHoverHide(); planDelete([...new Set([...planSel, key])]); } }, { label: 'Zmazať celú výrobu', fn: () => { planHoverHide(); planDelete([pid + '|*']); } }]), 'dng'));
    bar.addEventListener('mouseenter', () => clearTimeout(planHovT)); bar.addEventListener('mouseleave', () => planHoverHide(true));
    document.body.append(bar); planHovEl = bar; icons(bar);
    const r = chip.getBoundingClientRect(), bw = bar.offsetWidth;
    bar.style.left = Math.max(6, Math.min(innerWidth - bw - 6, r.left)) + 'px'; bar.style.top = Math.max(6, r.top - bar.offsetHeight - 2) + 'px';
  }
  // výrobné dni výroby: zoznam, ktorý si viete pomenovať (D0, D1, Návrat, Inštalácia…), pridávať, mazať a presúvať; spolu tvoria zviazanú výrobu
  // výber knižníc výroby (jedna alebo viac); nič nezvolené = automaticky podľa názvu
  function libPicker(q, set) {
    const cur = new Set(q.libs && q.libs.length ? q.libs : []), box = h('div', { class: 'pl-libs' });
    const auto = h('small', { class: 'note-s' });
    const upd = () => { auto.textContent = cur.size ? '' : 'Automaticky – ' + (planAutoLib(q) || doc.show || actLib() || '—'); set([...cur]); };
    for (const n of planLibNames()) { const k = h('input', { type: 'checkbox', onchange: (e) => { if (e.target.checked) cur.add(n); else cur.delete(n); upd(); } }); k.checked = cur.has(n); box.append(h('label', { class: 'chk', style: 'display:inline-flex;gap:6px;margin:2px 12px 2px 0' }, k, n)); }
    box.append(h('div', {}, auto)); upd(); return box;
  }
  // položky editora dní: {l: názov, d: dátum, o: pôvodný dátum (podľa neho sa pozná, že ste dátum zmenili)}
  const slotItems = (q) => { const ent = RDPlan.expand(PL()).entries.filter((e) => e.prod === q.id); return RDPlan.slotsOf(q).map((l) => { const e = ent.find((x) => x.lbl === l); return { l, ol: l, d: e ? e.date : '', o: e ? e.date : '' }; }); };
  // uloží dni do výroby: zmenené dátumy → dni sa pripnú na presné dátumy (výroba prestane byť „držia k sebe“), inak sa menia iba názvy / počet dní
  function applySlots(q, items) {
    const keep = {}; for (const x of items) { const m = (q.manual || {})[x.ol || x.l]; if (m) keep[x.l] = m; }      // pripnutý dátum dňa sa pri premenovaní prenesie pod nový názov
    q.slots = items.map((x) => x.l); q.days = q.slots.length; q.prep = 0; q.ret = 0;
    if (!items.some((x) => x.d && x.d !== x.o)) { q.manual = keep; if (items[0] && items[0].d && !q.start) q.start = items[0].d; return; }
    let prev = '', man = {};
    for (const x of items) {
      let d = x.d; if (!d) { d = prev ? RDPlan.addDays(prev, 1) : (q.start || RDPlan.iso(new Date())); for (let g = 0; g < 8 && q.wk && [0, 6].includes(RDPlan.dow(d)); g++) d = RDPlan.addDays(d, 1); }
      man[x.l] = d; prev = d;
    }
    q.manual = man; q.lock = false; q.start = man[items[0].l];
  }
  function slotsEditor(get, set) {
    const box = h('div', { class: 'pl-slots' });
    const nextName = (list) => { let n = 1; while (list.some((x) => x.l === 'D' + n)) n++; return 'D' + n; };
    const draw = () => {
      box.innerHTML = ''; const list = get();
      list.forEach((it, i) => {
        const inp = h('input', { value: it.l, maxlength: 24, style: 'width:150px', onchange: (e) => { const v = e.target.value.trim(); const l = get().slice(); if (!v || l.some((x, k) => k !== i && x.l === v)) { e.target.value = it.l; toast(!v ? 'Názov dňa nesmie byť prázdny.' : 'Taký deň už výroba má.'); return; } l[i] = Object.assign({}, l[i], { l: v }); set(l); draw(); } });
        const dt = h('input', { type: 'date', value: it.d || '', title: 'Dátum dňa (prázdne = nadväzuje na predošlý deň)', style: 'width:150px', onchange: (e) => { const l = get().slice(); l[i] = Object.assign({}, l[i], { d: e.target.value }); set(l); draw(); } });
        const mv = (d) => { const l = get().slice(), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; set(l); draw(); };
        box.append(h('div', { class: 'pl-line' }, h('small', { class: 'note-s', style: 'width:22px' }, String(i + 1) + '.'), inp, dt,
          h('button', { class: 'ib', type: 'button', title: 'Posunúť vyššie', disabled: i === 0, onclick: () => mv(-1) }, ico('up')), h('button', { class: 'ib', type: 'button', title: 'Posunúť nižšie', disabled: i === list.length - 1, onclick: () => mv(1) }, ico('down')),
          h('button', { class: 'ib', type: 'button', title: 'Zmazať deň', disabled: list.length <= 1, onclick: () => { const l = get().slice(); l.splice(i, 1); set(l); draw(); } }, ico('trash'))));
      });
      box.append(h('div', { class: 'pl-line' }, h('button', { type: 'button', onclick: () => { const l = get().slice(); l.push({ l: nextName(l), d: '', o: '' }); set(l); draw(); } }, ico('plus', 'Pridať výrobný deň'))));
      icons(box);
    };
    draw(); return box;
  }
  // pole „miesto“ v kalendári: našepkávač z máp (po výbere sa vyvolá `input`, aby sa hodnota uložila)
  const placeSuggest = (inp) => { inp.addEventListener('focus', () => attachSuggest(inp, (it) => { inp.value = it.name && it.addr && !it.addr.startsWith(it.name) ? `${it.name}, ${it.addr}` : (it.addr || it.name || ''); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); })); return inp; };
  function planEditItem(id) {       // rýchla úprava výroby z kalendára (dvojklik na položku)
    const P = PL(), q = P.prods.find((x) => x.id === id); if (!q) return;
    const f = (k, ph) => h('input', { value: q[k] || '', placeholder: ph || '', style: 'width:100%' });
    const name = f('name'), place = placeSuggest(f('place', 'miesto nakrúcania')), code = f('code'), note = f('note');
    const team = h('select', {}, h('option', { value: '' }, '— bez tímu —'), ...P.teams.map((t) => h('option', { value: t.id }, t.name))); team.value = q.team || '';
    const col = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : '#999999' });
    let libsSel = q.libs ? q.libs.slice() : []; const libSel = libPicker(q, (l) => { libsSel = l; });
    let sl = slotItems(q); const slotsEd = slotsEditor(() => sl, (l) => { sl = l; });
    const box = h('div', { class: 'card' }, h('div', { class: 'pl-grid' }, h('label', {}, 'Názov'), name, h('label', {}, 'Miesto'), place, h('label', {}, 'Kód'), code, h('label', {}, 'Tím'), team, h('label', {}, 'Farba'), col, h('label', {}, 'Knižnice'), libSel, h('label', {}, 'Výrobné dni'), slotsEd, h('label', {}, 'Poznámka'), note),
      h('div', { class: 'row-r' }, h('button', { class: 'danger', title: 'Zmaže celú výrobu so všetkými dňami (dá sa vrátiť)', onclick: () => { closeDialog(); planDelete([q.id + '|*']); } }, ico('trash', 'Zmazať výrobu')), h('button', { class: 'pri', onclick: () => { Object.assign(q, { name: name.value, place: place.value, code: code.value, note: note.value, team: team.value, color: col.value, libs: libsSel, lib: libsSel[0] || '' }); if (JSON.stringify(sl) !== JSON.stringify(slotItems(q))) applySlots(q, sl); planSave(); closeDialog(); planRedraw(); } }, 'Uložiť')));
    dialog('Úprava výroby', box);
  }
  function planNewAt(date) {        // klik na prázdny deň v kalendári = nová výroba od tohto dňa
    const P = PL(), n = P.prods.length + 1;
    const name = h('input', { placeholder: 'názov výroby (podnik)', style: 'width:100%' }), code = h('input', { value: 'R' + String(n).padStart(2, '0') }), place = placeSuggest(h('input', { placeholder: 'miesto nakrúcania', style: 'width:100%' }));
    const team = h('select', {}, h('option', { value: '' }, '— bez tímu —'), ...P.teams.map((t) => h('option', { value: t.id }, t.name)));
    let sl = ['D1', 'D2', 'D3'].map((l, i) => ({ l, d: i ? '' : date, o: i ? '' : date })); const slotsEd = slotsEditor(() => sl, (l) => { sl = l; });
    const go2 = () => {
      const q = RDPlan.norm({ prods: [{ id: RDPlan.rid('v'), name: name.value, place: place.value, code: code.value, team: team.value, lib: actLib(), start: sl[0].d || date, slots: sl.map((x) => x.l), color: RDPlan.PALETTE[P.prods.length % RDPlan.PALETTE.length] }] }).prods[0];
      P.prods.push(q); applySlots(q, sl); planSave(); closeDialog(); planRedraw(); toast('Výroba pridaná – dvojklikom na ňu ju upravíte.');
    };
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') go2(); });
    const box = h('div', { class: 'card' }, h('div', { class: 'pl-grid' }, h('label', {}, 'Názov'), name, h('label', {}, 'Kód'), code, h('label', {}, 'Miesto'), place, h('label', {}, 'Tím'), team, h('label', {}, 'Výrobné dni'), slotsEd),
      h('div', { class: 'row-r' }, h('button', { class: 'pri', onclick: go2 }, ico('plus', 'Vytvoriť výrobu'))));
    dialog('Nová výroba od ' + RDPlan.fmt(date), box); setTimeout(() => name.focus(), 50);
  }
  // export: najprv sa opýta, z ktorých knižníc; názov súboru = HARMONOGRAM <2 písmená knižníc> <poradové číslo> <RRRRMMDD>
  const planCode = (n) => { const w = String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean); return (w.length > 1 ? w.map((x) => x[0]).join('') : (w[0] || '').slice(0, 2)).toUpperCase(); };      // začiatočné písmená slov: NA NOŽE → NN, HOTEL SK → HS
  function planExportAsk(kinds) {      // jeden formát alebo pole (predvolené formáty naraz)
    kinds = [].concat(kinds); const kind = kinds.length > 1 ? 'multi' : kinds[0];
    const P = PL(), libs = [...new Set(P.prods.flatMap((q) => planLibsOf(q)).filter(Boolean))];
    if (!libs.length) libs.push(actLib());
    const d = new Date(), z = (n) => String(n).padStart(2, '0'), day = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`;
    const nameFor = (sel, bump) => {
      const codes = sel.map(planCode).filter(Boolean).join(' '), key = day + '|' + codes;
      let st = {}; try { st = JSON.parse(localStorage.getItem('rd.planExpN') || '{}'); } catch (_) {}
      const n = (st[key] || 0) + 1; if (bump) { st = { [key]: n }; try { localStorage.setItem('rd.planExpN', JSON.stringify({ ...JSON.parse(localStorage.getItem('rd.planExpN') || '{}'), ...st })); } catch (_) {} }
      return `HARMONOGRAM${codes ? ' ' + codes : ''} ${n} ${day}`;
    };
    const chks = libs.map((l) => { const c = h('input', { type: 'checkbox' }); c.checked = true; return c; });
    const incs = kinds.includes('ics') ? [['marks', 'obmedzenia', true], ['hol', 'štátne sviatky', false], ['school', 'školské prázdniny', false]].map(([k, n, on]) => { const c = h('input', { type: 'checkbox' }); c.checked = on; return [k, n, c]; }) : [];
    const pv = h('p', { class: 'note-s' }), sel = () => libs.filter((_, i) => chks[i].checked);
    const upd = () => { pv.textContent = 'Názov súboru: ' + nameFor(sel(), false) + kinds.map((k) => '.' + k).join(', '); };
    chks.forEach((c) => c.addEventListener('change', upd)); upd();
    const box = h('div', { class: 'card' }, h('p', { class: 'note-s' }, 'Vyberte knižnice, z ktorých sa majú výroby exportovať:'),
      ...libs.map((l, i) => h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:6px 0' }, chks[i], `${l} (${P.prods.filter((q) => planLibsOf(q).includes(l)).length})`)),
      ...(incs.length ? [h('p', { class: 'note-s' }, 'Pridať do kalendára aj:'), ...incs.map(([, n, c]) => h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:6px 0' }, c, n))] : []), pv,
      h('div', { class: 'row-r' }, h('button', { class: 'pri', onclick: async () => {
        const ls = sel(); if (!ls.length) { toast('Vyberte aspoň jednu knižnicu.'); return; }
        closeDialog();
        const F = JSON.parse(JSON.stringify(P)), keep = new Set(F.prods.filter((q) => planLibsOf(q).some((x) => ls.includes(x))).map((q) => q.id));
        F.prods = F.prods.filter((q) => keep.has(q.id)); F.rules = (F.rules || []).filter((r) => keep.has(r.prod)); F.links = (F.links || []).filter((g) => g.every((k) => keep.has(k.split('|')[0])));
        const name = nameFor(ls, true);
        const one = async (kind) => {
        if (kind === 'pdf') { toast('Pripravujem harmonogram (PDF)…'); try { await xPdf('plan', { html: RDPlan.html(F, { title: doc.title, others: planOthers, logoOf: planLogoOf, logosOf: planLogosOf }), name: name + '.pdf', plan: true, maxMB: 0 }); } catch (e) { toast('PDF zlyhalo: ' + e.message); } }
        else if (kind === 'ics') { try { const o = { title: doc.title || 'Harmonogram' }; for (const [k, , c] of incs) o[k] = c.checked; await xFile('plan', 'ics', { name: name + '.ics', text: RDPlan.ics(F, o), mime: 'text/calendar' }); toast('Kalendár (.ics) uložený – otvorte ho v Apple Kalendári alebo ho importujte do Google Kalendára.'); } catch (e) { toast('Export zlyhal: ' + e.message); } }
        else if (kind === 'numbers') { toast('Pripravujem súbor pre Numbers…'); try { const r = await expSave('toNumbers', 'plan', 'numbers', { name: name + '.numbers', base64: Host.b64(RDPlan.xlsx(F, { title: doc.title })) }); if (r && /\.xlsx$/i.test(r)) toast('Numbers súbor nevytvoril – uložil sa Excel (.xlsx), ktorý Numbers otvorí.'); } catch (e) { toast('Export zlyhal: ' + e.message); } }
        else { try { await xFile('plan', 'xlsx', { name: name + '.xlsx', base64: Host.b64(RDPlan.xlsx(F, { title: doc.title })), mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); } catch (e) { toast('Excel zlyhal: ' + e.message); } }
        };
        if (kinds.length > 1) await expAll('plan', { pdf: () => one('pdf'), xlsx: () => one('xlsx'), numbers: () => one('numbers'), ics: () => one('ics') }); else await one(kind);
      } }, ico('export', 'Exportovať'))));
    dialog(kind === 'multi' ? 'Export kalendára' : kind === 'pdf' ? 'Export kalendára – PDF' : kind === 'numbers' ? 'Export kalendára – Numbers' : kind === 'ics' ? 'Export kalendára – kalendár (.ics)' : 'Export kalendára – Excel', box);
  }
  const planExportPdf = () => planExportAsk('pdf'), planExportXlsx = () => planExportAsk('xlsx'), planExportIcs = () => planExportAsk('ics');
  async function planOverDialog() {
    let tree = []; try { tree = (await Host.libTree()).filter((l) => !l.archive); } catch (_) {}
    const cur = new Set(planOverKeys().map((k) => k.path)), box = h('div', { class: 'card' });
    const items = tree.flatMap((l) => (l.files || []).filter((f) => f.kind === 'plan' && f.id !== doc.id).map((f) => ({ lib: l.name, path: f.path, title: f.title || f.name })));
    box.append(h('p', { class: 'note-s' }, 'Vyberte harmonogramy z iných knižníc – zobrazia sa v kalendári prerušovaným rámikom a kontrolujú sa tímy (rovnaké meno tímu v rovnaký deň = upozornenie).'));
    if (!items.length) box.append(h('p', {}, 'V iných knižniciach zatiaľ nie je žiadny harmonogram.'));
    const chk = items.map((it) => { const c = h('input', { type: 'checkbox' }); c.checked = cur.has(it.path); box.append(h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:6px 0' }, c, `${it.lib} › ${it.title}`)); return c; });
    box.append(h('div', { class: 'row-r' }, h('button', { class: 'pri', onclick: async () => { const sel = items.filter((_, i) => chk[i].checked); try { localStorage.setItem('rd.planOver', JSON.stringify(sel)); } catch (_) {} closeDialog(); await planLoadOthers(); planRedraw(); } }, 'Použiť')));
    dialog('Prekryť harmonogramy z iných knižníc', box);
  }
  function planRedraw() { if (!planBox) return; const sc = planBox.querySelector('.pl-cal'), x = sc ? sc.scrollLeft : 0, y = window.scrollY; const n = planDraw(); planBox.replaceWith(n); planBox = n; const c2 = n.querySelector('.pl-cal'); if (c2) c2.scrollLeft = x; icons(n); }
  function planDraw() {
    const P = PL(), W = RDPlan.warnings(P, planOthers), live = W.filter((w) => !w.off), box = h('div', { class: 'pl' });
    const TABS = [['cal', 'Kalendár'], ['prods', 'Výroby'], ['marks', 'Obmedzenia'], ['hol', 'Prázdniny'], ['warn', 'Upozornenia' + (live.length ? ` (${live.length})` : '')]];
    box.append(h('div', { class: 'seg pl-tabs' }, ...TABS.map(([k, n]) => h('button', { class: planTab === k ? 'on' : '', onclick: () => { planTab = k; planRedraw(); } }, n))));
    const tools = h('div', { class: 'pl-tools' },
      h('button', { onclick: planOverDialog, title: 'Zobraziť harmonogramy z iných knižníc v tomto kalendári' }, ico('copy', 'Prekryť' + (planOthers.length ? ` (${planOthers.length})` : ''))),
      h('button', { onclick: planImportFile, title: 'Načítať harmonogram z PDF alebo Excelu (.xlsx)' }, ico('import', 'Importovať')),
      h('button', { title: 'A4 na šírku, celý rok na jednej strane', onclick: planExportPdf }, ico('export', 'PDF')),
      h('button', { onclick: planExportXlsx }, ico('doc', 'Excel (.xlsx)')),
      Host.toNumbers ? h('button', { title: 'Súbor pre Apple Numbers', onclick: () => planExportAsk('numbers') }, ico('list', 'Numbers')) : null,
      h('button', { title: 'Súbor .ics na import do Apple Kalendára alebo Google Kalendára', onclick: planExportIcs }, ico('calendar', 'Kalendár (.ics)')),
      expOn('plan').length > 1 ? h('button', { title: 'Predvolené formáty z Nastavenia › Export', onclick: () => planExportAsk(expOn('plan')) }, ico('down', `Exportovať: ${expNames('plan')}`)) : null);
    box.append(tools);
    if (live.length && planTab === 'cal') box.append(h('div', { class: 'pl-warn', onclick: () => { planTab = 'warn'; planRedraw(); } }, ico('eye', `${live.length} upozornení – ${[...new Set(live.map((w) => w.kind))].join(', ')}. Kliknite pre zoznam.`)));
    box.append(planTab === 'cal' ? planCal(P) : planTab === 'prods' ? planProds(P) : planTab === 'marks' ? planMarks(P) : planTab === 'hol' ? planHol(P) : planWarn(P, W));
    return box;
  }
  function planCal(P) {
    const { entries } = RDPlan.expand(P), by = RDPlan.index(entries), oth = new Map(), cache = {};
    for (const x of planOthers) for (const e of RDPlan.expand(x.plan).entries) { if (!oth.has(e.date)) oth.set(e.date, []); oth.get(e.date).push({ ...e, lib: x.name, tname: (x.plan.teams.find((t) => t.id === e.team) || {}).name || '' }); }
    const tname = (e) => (P.teams.find((t) => t.id === e.team) || {}).name || '';
    const wrap = h('div', { class: 'pl-cal' });
    let drag = null;
    const doMove = async (date, single) => {
      if (!drag) return; const d = drag; drag = null;
      const r = RDPlan.moveDays(P, d.keys, d.key, date, planOthers, single);
      if (r.ok) { doc.plan = r.plan; planSave(); planRedraw(); if (r.soft && r.soft.length) toast('Pozor: ' + r.soft[0] + (r.soft.length > 1 ? ` (+${r.soft.length - 1})` : '')); return; }
      const a = await ask('Presun porušuje podmienky', [{ label: r.problems.join('\n'), seg: [['no', 'Zrušiť'], ['yes', 'Presunúť aj tak']], value: 'no' }]);
      if (a && a[0] === 'yes' && r.plan) { doc.plan = r.plan; planSave(); planRedraw(); }
    };
    if (planScrollDoc !== doc.id) { planScrollDoc = doc.id; planScroll = null; planMonths = new Set(); planSel = new Set(); }
    const bound = new Set();
    { const en = RDPlan.expand(P).entries; for (const e of en) { const q = P.prods.find((y) => y.id === e.prod); if (q && (q.lock || q.glue || P.prods.some((y) => y.glue === q.id))) bound.add(e.prod + '|' + e.lbl); } for (const g of P.links || []) for (const k of g) bound.add(k); }
    const allMo = RDPlan.monthsOf(P, [...oth.keys()]);
    for (const mo of allMo.filter((x) => !planMonths.size || planMonths.has(x.y * 12 + x.m))) {
      const t = h('div', { class: 'pl-mo', 'data-ym': mo.y * 12 + mo.m }, h('h4', {}, `${RDPlan.MN[mo.m]} ${mo.y}`));
      for (const d of RDPlan.monthDays(P, mo.y, mo.m, by, oth)) {
        const e = d.entries[0], mk = d.marks[0];
        const row = h('div', { class: 'pl-d' + (d.wd === 6 ? ' sat' : d.wd === 0 ? ' sun' : '') + (d.holiday ? ' hol' : '') + (d.school.length ? ' sch' : ''), 'data-date': d.date, style: mk ? `background:${RDPlan.tint(mk.color, 0.45)} !important;box-shadow:inset 5px 0 0 ${mk.color}` : '', title: [d.holiday, ...d.school.map((x) => x.name), mk && mk.text].filter(Boolean).join(' · ') },
          h('span', { class: 'wd' }, RDPlan.WD[d.wd].slice(0, 2)), h('span', { class: 'dt' }, d.date.slice(8) + '.' + d.date.slice(5, 7) + '.'));
        if (!d.entries.length && (mk || d.holiday || d.school.length)) { const ht = d.holiday || (d.school[0] && d.school[0].name); row.append(h('em', { class: 'tag' }, ...(mk && mk.text ? [h('span', { class: ht ? 'tg-mk' : '' }, mk.text)] : []), ...(mk && mk.text && ht ? [' · '] : []), ...(ht ? [h('span', { class: 'tg-hol' }, ht)] : []))); }
        for (const x of d.entries) {
          const chip = h('b', { class: 'ent', draggable: 'true', style: `background:${x.color};color:${RDPlan.textOn(x.color)}`, title: `${x.name}${x.place ? ' – ' + x.place : ''}\nKnižnica: ${planLibsOf(P.prods.find((y) => y.id === x.prod) || {}).join(', ')}\nPresun ťahaním; klik = označiť deň (viac dní naraz); dvojklik = úprava${bound.has(x.prod + '|' + x.lbl) ? '\nSpojený deň – ťahá sa spolu s ostatnými spojenými' : ''}` }, ...(P.disp.team ? [h('u', {}, tname(x))] : []), ...planLogosOf(x.prod).map((s) => h('img', { class: 'lg', src: s })), h('span', { class: 'n' }, RDPlan.labelOf(x, P.disp)), ...(P.disp.code ? [h('s', {}, x.code)] : []));
          const dk = x.prod + '|' + x.lbl;
          chip.addEventListener('click', () => { planSel.has(dk) ? planSel.delete(dk) : planSel.add(dk); chip.classList.toggle('sel', planSel.has(dk)); clearTimeout(planSelT); planSelT = setTimeout(planRedraw, 280); });
          if (planSel.has(dk)) chip.classList.add('sel');
          if (bound.has(dk)) chip.classList.add('gl');
          chip.addEventListener('dblclick', () => { clearTimeout(planSelT); planEditItem(x.prod); });
          { let hT = 0; const key = x.prod + '|' + x.lbl;
            chip.addEventListener('mouseenter', () => { clearTimeout(hT); hT = setTimeout(() => planHover(chip, key, x.prod), 220); });
            chip.addEventListener('mouseleave', () => { clearTimeout(hT); planHoverHide(true); }); }
          chip.addEventListener('dragstart', (ev) => { drag = { key: x.prod + '|' + x.lbl, keys: planSel.has(x.prod + '|' + x.lbl) ? [...planSel] : [] }; try { ev.dataTransfer.setData('text/plain', x.prod); ev.dataTransfer.effectAllowed = 'move'; } catch (_) {} });
          chip.addEventListener('dragend', () => { drag = null; wrap.querySelectorAll('.ok,.bad').forEach((n) => n.classList.remove('ok', 'bad')); });
          chip.append(wxTri(dk)); row.append(chip);
        }
        for (const x of d.other) row.append(h('b', { class: 'ent oth', title: x.lib + ' – ' + (x.name || '') }, h('u', {}, x.tname), ' ' + (x.lib.split(' › ')[0]) + ': ' + (x.name || x.code)));
        row.addEventListener('dragover', (ev) => {
          if (!drag) return; ev.preventDefault();
          const k = d.date + (ev.altKey ? 'a' : ''); if (!(k in cache)) cache[k] = RDPlan.moveDays(P, drag.keys, drag.key, d.date, planOthers, ev.altKey).ok;
          row.classList.toggle('ok', !!cache[k]); row.classList.toggle('bad', !cache[k]);
        });
        row.addEventListener('dragleave', () => row.classList.remove('ok', 'bad'));
        row.addEventListener('drop', (ev) => { ev.preventDefault(); row.classList.remove('ok', 'bad'); doMove(d.date, ev.altKey); });
        row.addEventListener('click', (ev) => { if (ev.target.closest('.ent')) return; planEmptyHover(row, d.date); });      // klik na prázdny deň = menu (nová výroba, vložiť)
        t.append(row);
      }
      wrap.append(t);
    }
    wrap.append(h('button', { class: 'pl-add-mo', type: 'button', title: 'Pridať ďalší mesiac', onclick: () => {      // predĺži kalendár o jeden mesiac
      const last = allMo[allMo.length - 1] || { y: new Date().getFullYear(), m: new Date().getMonth() }, ny = last.y + Math.floor((last.m + 1) / 12), nm = (last.m + 1) % 12;
      P.to = RDPlan.iso(new Date(ny, nm + 1, 0)); if (planMonths.size) planMonths.add(ny * 12 + nm); planScroll = 1e7; planSave(); planRedraw();
    } }, ico('plus'), h('span', {}, 'Mesiac')));
    wrap.addEventListener('scroll', () => { planScroll = wrap.scrollLeft; });
    setTimeout(() => {      // kalendár sa otvorí na aktuálnom mesiaci (alebo najbližšom, ak je mimo rozsahu); po prekreslení ostane posun
      if (planScroll != null) { wrap.scrollLeft = planScroll; return; }
      const now = new Date(), cur = now.getFullYear() * 12 + now.getMonth(), mos = [...wrap.querySelectorAll('.pl-mo')];
      if (!mos.length) return;
      const ym = mos.map((x) => +x.dataset.ym), tgt = cur < ym[0] ? mos[0] : cur > ym[ym.length - 1] ? mos[mos.length - 1] : mos[ym.indexOf(cur)];
      if (tgt) { wrap.scrollLeft = tgt.offsetLeft - wrap.offsetLeft; planScroll = wrap.scrollLeft; }
    }, 0);
    const dsp = h('div', { class: 'pl-disp' }, h('b', {}, 'V položke zobraziť:'), ...[['team', 'Tím'], ['name', 'Názov'], ['place', 'Miesto'], ['code', 'Kód'], ['note', 'Poznámka']].map(([k, n]) => { const c = h('input', { type: 'checkbox', onchange: (e) => { P.disp[k] = e.target.checked; planSave(); planRedraw(); } }); c.checked = !!P.disp[k]; return h('label', { class: 'chk' }, c, n); }));
    const nowD = new Date(), curYM = nowD.getFullYear() * 12 + nowD.getMonth();
    { const ok = new Set(RDPlan.expand(P).entries.map((e) => e.prod + '|' + e.lbl)); for (const k of [...planSel]) if (!ok.has(k)) planSel.delete(k); }
    const selBar = planSel.size ? h('div', { class: 'pl-selbar' }, h('b', {}, `Označené dni: ${planSel.size}`), h('span', { class: 'note-s' }, 'ťahaním ktoréhokoľvek sa presunú spolu'),
      h('button', { disabled: planSel.size < 2, title: 'Označené dni sa budú vždy ťahať spolu', onclick: () => {
        const sel = [...planSel], hit = (P.links || []).filter((g) => g.some((k) => planSel.has(k)));
        P.links = (P.links || []).filter((g) => !hit.includes(g)); P.links.push([...new Set([...sel, ...hit.flat()])]);
        planSel = new Set(); planSave(); planRedraw(); toast(`Spojené: ${sel.length} dní – ťahajú sa spolu.`);
      } }, ico('link', 'Spojiť dni')),
      h('button', { title: 'Označené dni sa budú ťahať samostatne', onclick: () => {
        P.links = (P.links || []).map((g) => g.filter((k) => !planSel.has(k))).filter((g) => g.length > 1);
        for (const k of planSel) { const q = P.prods.find((y) => y.id === k.split('|')[0]); if (q) { q.lock = false; if (q.glue) q.glue = ''; for (const y of P.prods) if (y.glue === q.id) y.glue = ''; } }
        planSel = new Set(); planSave(); planRedraw(); toast('Označené dni sú rozpojené.');
      } }, ico('x', 'Rozpojiť')),
      h('button', { onclick: () => { for (const k of [...planSel]) { const pid = k.split('|')[0]; for (const e of RDPlan.expand(P).entries) if (e.prod === pid) planSel.add(e.prod + '|' + e.lbl); } planRedraw(); } }, ico('plus', 'Celá výroba')),
      h('button', { class: 'danger', title: 'Zmaže označené dni (ak označíte všetky dni výroby, zmizne celá výroba) – dá sa vrátiť', onclick: () => planDelete([...planSel]) }, ico('trash', 'Zmazať dni')),
      h('button', { onclick: () => { planSel = new Set(); planRedraw(); } }, ico('clear', 'Zrušiť výber'))) : null;
    const mbar = h('div', { class: 'pl-mbar' }, h('b', {}, 'Mesiace:'),
      h('button', { class: 'pl-mc' + (planMonths.size ? '' : ' on'), onclick: () => { planMonths = new Set(); planScroll = null; planRedraw(); } }, 'Všetky'),
      ...allMo.map((mo) => { const k = mo.y * 12 + mo.m; return h('button', { class: 'pl-mc' + (planMonths.has(k) ? ' on' : '') + (k === curYM ? ' cur' : ''), title: planMonths.has(k) ? 'Skryť mesiac' : 'Zobraziť mesiac (klikom pridáte ďalšie)', onclick: () => { planMonths.has(k) ? planMonths.delete(k) : planMonths.add(k); planScroll = null; planRedraw(); } }, `${RDPlan.MN[mo.m].slice(0, 3)} ${String(mo.y).slice(2)}`); }));
    return h('div', {}, dsp, mbar, ...(selBar ? [selBar] : []), h('p', { class: 'note-s' }, 'Ťahaním ľubovoľného dňa výroby ju presuniete na iný dátum. Ak má výroba zapnuté „dni držia k sebe“ (záložka Výroby › Zámok), ide celá výroba spolu, inak sa presunie iba ten deň. Dni môžu byť aj cez víkend alebo sviatok (upozornenie ostane). Klik na deň ho zvýrazní zelenou (môžete označiť viac dní), „Spojiť dni“ ich zviaže, aby sa ťahali vždy spolu, a Delete zmaže označené dni. Klik na prázdny deň otvorí menu (nová výroba, vložiť skopírované dni). Zelený riadok = presun je v poriadku, červený = porušuje obmedzenie alebo tím. Alt + ťahanie presunie iba jeden deň.'), wrap);
  }
  function planProds(P) {
    const wrap = h('div', {});
    const save = () => planSave(), redraw = () => planRedraw();
    const text = (o, k, ph, w) => h('input', { value: o[k] || '', placeholder: ph || '', style: w ? `width:${w}` : '', oninput: (e) => { o[k] = e.target.value; save(); } });
    const num = (o, k, min, max) => h('input', { type: 'number', min, max, value: o[k], style: 'width:80px', oninput: (e) => { o[k] = Number(e.target.value) || 0; save(); }, onchange: redraw });
    const date = (o, k) => h('input', { type: 'date', value: o[k] || '', oninput: (e) => { o[k] = e.target.value; save(); }, onchange: redraw });
    const color = (o, k) => h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(o[k]) ? o[k] : '#999999', oninput: (e) => { o[k] = e.target.value; save(); }, onchange: redraw });
    const chk = (o, k, label, inv) => { const c = h('input', { type: 'checkbox', onchange: (e) => { o[k] = inv ? !e.target.checked : e.target.checked; save(); redraw(); } }); c.checked = inv ? !o[k] : !!o[k]; return h('label', { class: 'chk', style: 'display:flex;gap:6px;align-items:center' }, c, label); };
    const sel = (o, k, opts) => { const s = h('select', { onchange: (e) => { o[k] = e.target.value; save(); redraw(); } }, ...opts.map(([v, n]) => h('option', { value: v }, n))); s.value = o[k] || ''; return s; };
    const grid = (...kids) => h('div', { class: 'pl-grid' }, ...kids);
    // tímy
    const tc = h('div', { class: 'card' }, h('h3', {}, 'Štáby / tímy nakrúcania'), h('p', { class: 'note-s' }, 'Tím nemôže nakrúcať dve výroby naraz (ani vo vyššie prekrytých harmonogramoch) – inak sa ukáže upozornenie.'));
    for (const t of P.teams) tc.append(h('div', { class: 'pl-line' }, text(t, 'name', 'Meno tímu', '180px'), color(t, 'color'), h('button', { class: 'ib', title: 'Zmazať tím', onclick: () => { P.teams = P.teams.filter((x) => x !== t); for (const q of P.prods) if (q.team === t.id) q.team = ''; save(); redraw(); } }, ico('trash'))));
    tc.append(h('button', { onclick: () => { P.teams.push({ id: RDPlan.rid('t'), name: 'Tím ' + (P.teams.length + 1), color: RDPlan.TEAM_COLORS[P.teams.length % RDPlan.TEAM_COLORS.length] }); save(); redraw(); } }, ico('plus', 'Pridať tím')));
    wrap.append(tc);
    for (const q of P.prods) {
      const { entries } = RDPlan.expand(P), mine = entries.filter((e) => e.prod === q.id), last = mine.length ? mine[mine.length - 1].date : '';
      const c = h('div', { class: 'card pl-prod', style: `border-left:6px solid ${q.color}` }, h('h3', {}, (q.code ? q.code + ' · ' : '') + (q.name || 'Nová výroba'), h('small', { style: 'margin-left:10px;font-weight:400' }, mine.length ? `${RDPlan.fmt(mine[0].date)} – ${RDPlan.fmt(last)}` : 'bez dátumu')));
      c.append(grid(
        h('label', {}, 'Názov'), text(q, 'name', 'napr. HOTEL SEVERKA – Zákopčie'), h('label', {}, 'Miesto / poznámka'), placeSuggest(text(q, 'place', 'miesto nakrúcania')), h('label', {}, 'Kód'), text(q, 'code', 'R03', '110px'),
        h('label', {}, 'Tím'), sel(q, 'team', [['', '— bez tímu —'], ...P.teams.map((t) => [t.id, t.name])]), h('label', {}, 'Farba'), color(q, 'color'),
        h('label', {}, 'Knižnice (relácie)'), libPicker(q, (l) => { q.libs = l; q.lib = l[0] || ''; save(); }),
        h('label', {}, 'Začiatok'), date(q, 'start'), h('label', {}, 'Výrobné dni'), slotsEditor(() => slotItems(q), (l) => { applySlots(q, l); save(); redraw(); }),
        h('label', {}, 'Preskakovať'), h('div', {}, chk(q, 'wk', 'víkendy'), chk(q, 'hol', 'štátne sviatky')),
        h('label', {}, 'Zámok'), h('div', {}, chk(q, 'lock', 'dni držia k sebe (výroba sa presúva ako celok)'),
          h('div', { style: 'margin-top:6px' }, 'Uzamknúť k výrobe: ', sel(q, 'glue', [['', '— žiadnej —'], ...P.prods.filter((x) => x !== q).map((x) => [x.id, (x.code ? x.code + ' · ' : '') + (x.name || 'výroba')])]))),
        h('label', {}, 'Poznámka'), text(q, 'note', '')));
      // pravidlá: ak výroba skončí k dátumu → pridaj dni neskôr
      const rules = P.rules.filter((r) => r.prod === q.id);
      c.append(h('div', { class: 'pl-rules' }, h('b', {}, 'Podmienky (pravidlá)'), ...rules.map((r) => h('div', { class: 'pl-line' }, 'Ak výroba skončí', sel(r, 'op', [['after', 'po'], ['before', 'pred'], ['on', 'presne v']]), date(r, 'date'), ' pridaj', num(r, 'add', 1, 60), 'dní', ' o', num(r, 'gap', 0, 24), 'mes. neskôr',
        (() => { const k = h('input', { type: 'checkbox', onchange: (e) => { r.on = e.target.checked; save(); redraw(); } }); k.checked = r.on !== false; return h('label', { class: 'chk' }, k, 'platí'); })(),
        h('button', { class: 'ib', onclick: () => { P.rules = P.rules.filter((x) => x !== r); save(); redraw(); } }, ico('trash')))),
        h('button', { onclick: () => { P.rules.push({ id: RDPlan.rid('r'), prod: q.id, op: 'after', date: last || q.start || '', add: 3, gap: 1, on: true }); save(); redraw(); } }, ico('plus', 'Pridať podmienku'))));
      c.append(h('div', { class: 'pl-rules' }, h('b', {}, 'Čo treba urobiť (pripomienky)'), h('p', { class: 'note-s' }, 'Pred začiatkom výroby vás appka upozorní na nehotové úlohy. Scenár, dispozície a prezentáciu nájde sama v knižnici podľa názvu výroby; ostatné odškrtnite ručne.'),
        ...q.todo.map((t) => h('div', { class: 'pl-line' }, (() => { const k = h('input', { type: 'checkbox', onchange: (e) => { t.done = e.target.checked; save(); } }); k.checked = !!t.done; return k; })(), h('input', { value: t.text, style: 'flex:1;min-width:160px', oninput: (e) => { t.text = e.target.value; save(); } }), t.auto ? h('small', { class: 'note-s' }, 'automaticky: ' + ({ scen: 'scenár', dispo: 'dispozície', pres: 'prezentácia' })[t.auto]) : '', h('button', { class: 'ib', onclick: () => { q.todo = q.todo.filter((x) => x !== t); save(); redraw(); } }, ico('trash')))),
        h('button', { onclick: () => { q.todo.push({ id: RDPlan.rid('o'), text: '', done: false, auto: '' }); save(); redraw(); } }, ico('plus', 'Pridať úlohu'))));
      c.append(h('div', { class: 'row-r' }, h('button', { onclick: () => { P.prods = P.prods.filter((x) => x !== q); P.rules = P.rules.filter((r) => r.prod !== q.id); for (const x of P.prods) if (x.glue === q.id) x.glue = ''; save(); redraw(); } }, ico('trash', 'Zmazať výrobu'))));
      wrap.append(c);
    }
    wrap.append(h('button', { class: 'pri', onclick: () => { const last = RDPlan.expand(P).entries.slice(-1)[0]; P.prods.push(RDPlan.norm({ prods: [{ id: RDPlan.rid('v'), name: '', lib: actLib(), code: 'R' + String(P.prods.length + 1).padStart(2, '0'), start: last ? RDPlan.addDays(last.date, 7) : P.from, prep: 1, days: 3, ret: 1, color: RDPlan.PALETTE[P.prods.length % RDPlan.PALETTE.length] }] }).prods[0]); save(); redraw(); } }, ico('plus', 'Nová výroba')));
    return wrap;
  }
  // prevzatie obmedzení z iného kalendára (zo všetkých knižníc); duplicity (rovnaké obdobie a dôvod) sa preskočia
  async function planMarksImport() {
    let tree = []; try { tree = (await Host.libTree()).filter((l) => !l.archive); } catch (_) {}
    const cals = [];
    for (const l of tree) for (const f of (l.files || []).filter((x) => x.kind === 'plan')) {
      try { const p = RD.normalize(await Host.archiveRead({ path: f.path })); if (p.plan && p.id !== doc.id && p.plan.marks.length) cals.push({ lib: l.name, title: p.title || f.title || f.name, marks: p.plan.marks }); } catch (_) {}
    }
    if (!cals.length) { toast('V iných kalendároch nie sú žiadne obmedzenia.'); return; }
    const box = h('div', { class: 'card' }), picks = [];
    for (const c of cals) {
      box.append(h('h3', {}, c.lib + ' › ' + c.title));
      for (const m of c.marks.slice().sort((a, b) => (a.from < b.from ? -1 : 1))) {
        const k = h('input', { type: 'checkbox', checked: true }); picks.push({ k, m });
        box.append(h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:3px 0;align-items:center' }, k, h('span', { class: 'pl-sw' }, h('i', { style: `display:inline-block;width:12px;height:12px;border-radius:50%;background:${m.color || '#999'}` })), h('b', {}, RDPlan.fmt(m.from) + (m.to !== m.from ? ' – ' + RDPlan.fmt(m.to) : '')), h('span', {}, m.text || '(bez dôvodu)')));
      }
    }
    box.append(h('div', { class: 'row-r' }, h('button', { onclick: closeDialog }, ico('x', 'Zrušiť')), h('button', { class: 'pri', onclick: () => {
      const P = PL(); let n = 0;
      for (const { k, m } of picks) { if (!k.checked || P.marks.some((x) => x.from === m.from && x.to === m.to && (x.text || '') === (m.text || ''))) continue; P.marks.push({ id: RDPlan.rid('m'), from: m.from, to: m.to, text: m.text || '', color: m.color || '#00A2E8' }); n++; }
      closeDialog(); planSave(); planRedraw(); toast(n ? `Prevzatých obmedzení: ${n}.` : 'Všetko vybrané už v kalendári je.');
    } }, ico('import', 'Prevziať vybrané'))));
    dialog('Prevziať obmedzenia z kalendára', box, true);
  }
  function planMarks(P) {
    const wrap = h('div', { class: 'card' }, h('h3', {}, 'Obmedzenia'), h('p', { class: 'note-s' }, 'Obdobia, keď sa nedá nakrúcať (dovolenka, iný projekt, nedostupná lokácia…). Každé má vlastnú farbu a výroba, ktorá do nich spadne, dostane upozornenie.'));
    for (const m of P.marks) wrap.append(h('div', { class: 'pl-line' }, h('input', { type: 'date', value: m.from, onchange: (e) => { m.from = e.target.value; if (m.to < m.from) m.to = m.from; planSave(); planRedraw(); } }), '–', h('input', { type: 'date', value: m.to, onchange: (e) => { m.to = e.target.value; planSave(); planRedraw(); } }),
      h('input', { value: m.text, placeholder: 'dôvod', style: 'flex:1;min-width:160px', oninput: (e) => { m.text = e.target.value; planSave(); } }), h('span', { class: 'pl-sw' }, ...['#00A2E8', '#E8423D', '#F5C400', '#12A9A0', '#B146C2', '#FF7A00', '#7A8794', '#2DB84B'].map((c) => h('button', { type: 'button', class: m.color.toLowerCase() === c.toLowerCase() ? 'on' : '', style: `background:${c}`, title: c, onclick: () => { m.color = c; planSave(); planRedraw(); } })), h('input', { type: 'color', value: m.color, title: 'Vlastná farba', onchange: (e) => { m.color = e.target.value; planSave(); planRedraw(); } })), h('button', { class: 'ib', onclick: () => { P.marks = P.marks.filter((x) => x !== m); planSave(); planRedraw(); } }, ico('trash'))));
    wrap.append(h('button', { class: 'pri', onclick: () => { const d = RDPlan.iso(new Date()); P.marks.push({ id: RDPlan.rid('m'), from: d, to: d, text: '', color: ['#00A2E8', '#E8423D', '#F5C400', '#12A9A0', '#B146C2'][P.marks.length % 5] }); planSave(); planRedraw(); } }, ico('plus', 'Pridať obmedzenie')), h('button', { title: 'Skopírovať obmedzenia z iného kalendára', style: 'margin-left:8px', onclick: planMarksImport }, ico('copy', 'Prevziať z kalendára…')));
    return wrap;
  }
  // štátne sviatky a školské prázdniny ľubovoľnej krajiny: OpenHolidays (Európa, aj školské prázdniny), inak Nager.Date (štátne sviatky ~100 krajín)
  async function planHolFetch() {
    const P = PL(), jget = async (u) => { const r = await Host.http({ url: u, headers: { Accept: 'application/json' } }); if (!(r.status >= 200 && r.status < 300) || !r.text) throw new Error('HTTP ' + r.status); return JSON.parse(r.text); };
    const pick = (arr) => { arr = arr || []; const x = arr.find((n) => /^SK$/i.test(n.language)) || arr.find((n) => /^EN$/i.test(n.language)) || arr[0]; return x ? x.text : ''; };
    const FALL = [['SK', 'Slovensko'], ['CZ', 'Česko'], ['DE', 'Nemecko'], ['AT', 'Rakúsko'], ['HU', 'Maďarsko'], ['PL', 'Poľsko'], ['IT', 'Taliansko'], ['ES', 'Španielsko'], ['FR', 'Francúzsko'], ['GB', 'Spojené kráľovstvo'], ['US', 'USA'], ['HR', 'Chorvátsko']];
    const sel = h('select', {}, ...FALL.map(([c, n]) => h('option', { value: c }, n + ' (' + c + ')'))); sel.value = (P.pubHol && P.pubHol.cc) || 'SK';
    const y0 = Math.min(new Date().getFullYear(), Number((P.from || '').slice(0, 4)) || 9999), y1 = Math.max(y0 + 1, Number((P.to || '').slice(0, 4)) || 0), msg = h('p', { class: 'note-s' }, 'Načítavam zoznam krajín…');
    const cs = h('input', { type: 'checkbox', checked: true }), cp = h('input', { type: 'checkbox', checked: true });
    const years = [...Array(Math.min(4, y1 - y0 + 1)).keys()].map((i) => y0 + i);
    (async () => { try { const L = await jget('https://openholidaysapi.org/Countries?languageIsoCode=SK'); const cur = sel.value; sel.innerHTML = ''; for (const c of L.sort((a, b) => pick(a.name).localeCompare(pick(b.name), 'sk'))) sel.append(h('option', { value: c.isoCode }, pick(c.name) + ' (' + c.isoCode + ')')); sel.value = cur; msg.textContent = ''; } catch (_) { try { const L = await jget('https://date.nager.at/api/v3/AvailableCountries'); const cur = sel.value; sel.innerHTML = ''; for (const c of L) sel.append(h('option', { value: c.countryCode }, c.name + ' (' + c.countryCode + ')')); sel.value = cur; msg.textContent = ''; } catch (_) { msg.textContent = 'Zoznam krajín sa nepodarilo načítať – použite kód krajiny z ponuky.'; } } })();
    const run = h('button', { class: 'pri', onclick: async () => {
      const cc = sel.value, name = (sel.selectedOptions[0] || {}).textContent || cc; run.disabled = true; let got = [];
      try {
        if (cp.checked) {
          const items = {}; let src = '';
          try { for (const y of years) for (const x of await jget(`https://openholidaysapi.org/PublicHolidays?countryIsoCode=${cc}&validFrom=${y}-01-01&validTo=${y}-12-31&languageIsoCode=SK`)) if (x.nationwide !== false) for (let d = x.startDate; d <= (x.endDate || x.startDate); d = RDPlan.addDays(d, 1)) items[d] = pick(x.name); if (Object.keys(items).length) src = 'OpenHolidays'; } catch (_) {}
          if (!src) { try { for (const y of years) for (const x of await jget(`https://date.nager.at/api/v3/PublicHolidays/${y}/${cc}`)) if (x.global !== false) items[x.date] = x.localName || x.name; if (Object.keys(items).length) src = 'Nager.Date'; } catch (_) {} }
          if (Object.keys(items).length) { P.pubHol = { cc, name: name.replace(/\s*\(.*\)$/, ''), at: Date.now(), items }; got.push(`štátne sviatky: ${Object.keys(items).length} dní (${src})`); } else got.push('štátne sviatky: zdroj pre túto krajinu nemá údaje');
        }
        if (cs.checked) {
          const sch = [];
          try { for (const y of years) for (const x of await jget(`https://openholidaysapi.org/SchoolHolidays?countryIsoCode=${cc}&validFrom=${y}-01-01&validTo=${y}-12-31&languageIsoCode=SK`)) sch.push({ id: RDPlan.rid('h'), from: x.startDate, to: x.endDate || x.startDate, name: pick(x.name), kraj: x.nationwide === false ? (x.subdivisions || []).map((s) => pick(s.name) || s.shortName || s.code).join(', ') : '' }); } catch (_) {}
          const seen = new Set(), uniq = sch.filter((x) => { const k = x.from + x.to + x.name + x.kraj; if (seen.has(k)) return false; seen.add(k); return true; });
          if (uniq.length) { P.school = uniq; got.push(`školské prázdniny: ${uniq.length} období`); } else got.push('školské prázdniny: zdroj pre túto krajinu nemá údaje (ostávajú pôvodné)');
        }
        planSave(); closeDialog(); planRedraw(); toast('Hotovo – ' + got.join('; ') + '.');
      } catch (e) { run.disabled = false; msg.textContent = 'Zlyhalo: ' + e.message; }
    } }, ico('globe', 'Natiahnuť'));
    dialog('Sviatky a prázdniny z internetu', h('div', { class: 'card' }, h('p', { class: 'note-s' }, `Údaje pre roky ${years[0]}–${years[years.length - 1]} (podľa obdobia kalendára). Natiahnuté školské prázdniny nahradia súčasný zoznam prázdnin; štátne sviatky nahradia vstavané sviatky SR. Údaje si overte – zdrojom je OpenHolidays a Nager.Date.`),
      h('div', { class: 'pl-grid' }, h('label', {}, 'Krajina'), sel, h('label', {}, 'Čo natiahnuť'), h('div', {}, h('label', { class: 'chk' }, cp, 'štátne sviatky'), h('label', { class: 'chk' }, cs, 'školské prázdniny'))), msg, h('div', { class: 'row-r' }, run)));
  }
  function planHol(P) {
    const wrap = h('div', { class: 'card' }, h('h3', {}, 'Školské prázdniny'), h('p', { class: 'note-s' }, 'Predvyplnené iba hlavné prázdniny pre celé Slovensko – údaje si overte na stránke ministerstva školstva (minedu.sk), hlavne jarné prázdniny podľa krajov, a upravte. Štátne sviatky sa počítajú samy (vrátane Veľkej noci).'));
    for (const s of P.school) wrap.append(h('div', { class: 'pl-line' }, h('input', { type: 'date', value: s.from, onchange: (e) => { s.from = e.target.value; if (s.to < s.from) s.to = s.from; planSave(); } }), '–', h('input', { type: 'date', value: s.to, onchange: (e) => { s.to = e.target.value; planSave(); } }),
      h('input', { value: s.name, placeholder: 'názov', style: 'flex:1;min-width:140px', oninput: (e) => { s.name = e.target.value; planSave(); } }), h('input', { value: s.kraj, placeholder: 'kraj (prázdne = celé SR)', style: 'width:200px', oninput: (e) => { s.kraj = e.target.value; planSave(); } }), (() => { const k = h('input', { type: 'checkbox', onchange: (e) => { s.off = e.target.checked; planSave(); planRedraw(); } }); k.checked = !!s.off; return h('label', { class: 'chk', title: 'Ignorované prázdniny sa nefarbia v kalendári a nehlásia upozornenia' }, k, 'ignorovať'); })(), h('button', { class: 'ib', onclick: () => { P.school = P.school.filter((x) => x !== s); planSave(); planRedraw(); } }, ico('trash'))));
    wrap.append(h('div', { class: 'pl-line' }, h('button', { class: 'pri', onclick: () => { const d = RDPlan.iso(new Date()); P.school.push({ id: RDPlan.rid('h'), from: d, to: d, name: 'Prázdniny', kraj: '' }); planSave(); planRedraw(); } }, ico('plus', 'Pridať prázdniny')),
      h('button', { onclick: () => { P.school = RDPlan.defaultSchool(); P.pubHol = null; planSave(); planRedraw(); } }, ico('refresh', 'Obnoviť predvolené')),
      h('button', { title: 'Štátne sviatky a školské prázdniny z internetu (OpenHolidays, Nager.Date) pre ľubovoľnú krajinu', onclick: () => planHolFetch() }, ico('globe', 'Natiahnuť z krajiny…'))));
    const ys = new Set(); for (const q of RDPlan.expand(P).entries) ys.add(q.date.slice(0, 4)); if (!ys.size) ys.add(String(new Date().getFullYear()));
    const hs = RDPlan.holidayList([...ys]);
    wrap.append(h('h3', { style: 'margin-top:16px' }, 'Štátne sviatky v období' + (P.pubHol ? ` – ${P.pubHol.name || P.pubHol.cc}` : '')), h('div', { class: 'note-s' }, hs.map(([d, n]) => `${RDPlan.fmt(d)} – ${n}`).join(' · ')));
    return wrap;
  }
  function planWarn(P, W) {
    const wrap = h('div', { class: 'card' }, h('h3', {}, 'Upozornenia'));
    if (!W.length) { wrap.append(h('p', {}, 'Žiadne upozornenia – výroby nevychádzajú na víkend, sviatok, prázdniny ani do obmedzení a tímy sa neprekrývajú.')); return wrap; }
    for (const w of W) { const c = h('input', { type: 'checkbox', title: 'Ignorovať toto upozornenie', onchange: (e) => { const s = new Set(P.warnOff); if (e.target.checked) s.add(w.key); else s.delete(w.key); P.warnOff = [...s]; planSave(); planRedraw(); } }); c.checked = w.off;
      wrap.append(h('div', { class: 'pl-w k-' + w.kind.replace(/[^a-z]/gi, '') + (w.off ? ' off' : '') }, h('b', {}, w.kind), ' ' + w.text, h('label', { class: 'chk', style: 'margin-left:auto;display:flex;gap:4px' }, c, 'ignorovať'))); }
    return wrap;
  }
  // Výpis kalendára: v ktorých dňoch mesiaca sú výroby – používateľ vyberá mesiace, výroby a údaje
  let planRepO = (() => { try { return JSON.parse(localStorage.getItem('rd.planRep') || 'null') || {}; } catch (_) { return {}; } })();
  function planRepData(P) {
    const O = planRepO, FIELDS = planRepFields();
    const on = (k) => O.f ? O.f.includes(k) : FIELDS.find((x) => x[0] === k)[2];
    const ent = RDPlan.expand(P).entries, ms = new Set(O.m && O.m.length ? O.m : []);
    const cur = new Date(), curK = cur.getFullYear() * 12 + cur.getMonth();
    const inMonth = (e) => { const d = RDPlan.parse(e.date), k = d.getFullYear() * 12 + d.getMonth(); return ms.size ? ms.has(k) : k === curK; };
    const noProd = new Set(O.noProd || []);
    const pick = ent.filter((e) => inMonth(e) && !noProd.has(e.prod));
    const wd = (s) => ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'][RDPlan.dow(s)], dm = (s) => `${+s.slice(8)}. ${+s.slice(5, 7)}.`;
    const info = (e) => { const q = P.prods.find((x) => x.id === e.prod) || {}; return [on('name') ? (e.name || e.code) : '', on('lbl') ? e.lbl : '', on('code') && e.code ? '[' + (q.code || '') + ']' : '', on('place') ? e.place : '', on('team') ? ((P.teams.find((t) => t.id === e.team) || {}).name || '') : '', on('lib') ? planLibsOf(q).join(', ') : '', on('note') ? e.note : ''].filter(Boolean).join(' · '); };
    const months = new Map();
    for (const e of pick) { const k = e.date.slice(0, 7); (months.get(k) || months.set(k, []).get(k)).push(e); }
    const out = [];
    for (const [k, list] of [...months].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
      const lines = [];
      if (O.group) {      // po sebe idúce dni jednej výroby = jeden riadok
        const byP = new Map(); for (const e of list) (byP.get(e.prod) || byP.set(e.prod, []).get(e.prod)).push(e);
        for (const es of byP.values()) { es.sort((a, b) => (a.date < b.date ? -1 : 1)); let run = [es[0]]; const flush = () => { const f = run[0], l = run[run.length - 1]; lines.push({ date: f.date, text: (f.date === l.date ? `${wd(f.date)} ${dm(f.date)}` : `${wd(f.date)} ${dm(f.date)} – ${wd(l.date)} ${dm(l.date)}`) + (on('date') ? '' : '') + ' – ' + [on('name') ? (f.name || f.code) : '', on('lbl') ? (f.lbl === l.lbl ? f.lbl : f.lbl + '–' + l.lbl) : '', on('place') ? f.place : '', on('team') ? ((P.teams.find((t) => t.id === f.team) || {}).name || '') : '', on('lib') ? planLibOf(P.prods.find((x) => x.id === f.prod) || {}) : '', on('note') ? f.note : ''].filter(Boolean).join(' · ') }); };
          for (let i = 1; i < es.length; i++) { if (RDPlan.addDays(run[run.length - 1].date, 1) === es[i].date) run.push(es[i]); else { flush(); run = [es[i]]; } } flush(); }
        lines.sort((a, b) => (a.date < b.date ? -1 : 1));
      } else for (const e of list) lines.push({ date: e.date, text: `${wd(e.date)} ${dm(e.date)} – ${info(e)}` });
      const [y, m] = k.split('-').map(Number);
      const extra = [];
      if (on('hol')) { const days = new Set(list.map((e) => e.date)); for (const d of days) { const hn = RDPlan.holidayName(d); if (hn) extra.push(`${dm(d)} je sviatok: ${hn}`); } }
      out.push({ title: `${RDPlan.MN[m - 1]} ${y}`, lines: lines.map((l) => l.text), extra });
    }
    return out;
  }
  const planRepFields = () => [['name', 'Názov výroby', true], ['lbl', 'Označenie dňa (D0, D1, Návrat)', true], ['code', 'Kód výroby', false], ['place', 'Miesto nakrúcania', true], ['team', 'Tím', false], ['lib', 'Knižnica', false], ['note', 'Poznámka', false], ['hol', 'Upozorniť na sviatky', false]];
  function planRepText(P) { return planRepData(P).map((m) => [m.title.toUpperCase(), ...m.lines, ...m.extra.map((x) => '(' + x + ')')].join('\n')).join('\n\n'); }
  function viewPlanRep() {
    const page = h('div', { class: 'page pl-page' }), P = PL(), FIELDS = planRepFields(), O = planRepO;
    const save = () => { try { localStorage.setItem('rd.planRep', JSON.stringify(O)); } catch (_) {} };
    const redo = () => { save(); renderMain(); };
    const allMo = RDPlan.monthsOf(P, []), cur = new Date(), curK = cur.getFullYear() * 12 + cur.getMonth();
    const sel = new Set(O.m && O.m.length ? O.m : [curK]);
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, ico('list'), ' Výpis – ' + (doc.title || 'Kalendár')), h('p', { class: 'note-s' }, 'V ktoré dni mesiaca sú výroby. Vyberte mesiace, výroby a údaje – výpis sa hneď prekreslí.'))));
    page.append(h('div', { class: 'pl-mbar' }, h('b', {}, 'Mesiace:'), ...allMo.map((mo) => { const k = mo.y * 12 + mo.m; return h('button', { class: 'pl-mc' + (sel.has(k) ? ' on' : '') + (k === curK ? ' cur' : ''), onclick: () => { const n = new Set(sel); n.has(k) ? n.delete(k) : n.add(k); O.m = [...n]; redo(); } }, `${RDPlan.MN[mo.m]} ${String(mo.y).slice(2)}`); })));
    const fchk = (k, label) => { const c = h('input', { type: 'checkbox' }); c.checked = O.f ? O.f.includes(k) : FIELDS.find((x) => x[0] === k)[2]; c.addEventListener('change', () => { const f = new Set(O.f || FIELDS.filter((x) => x[2]).map((x) => x[0])); c.checked ? f.add(k) : f.delete(k); O.f = [...f]; redo(); }); return h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:5px 0' }, c, label); };
    const pchk = (q) => { const c = h('input', { type: 'checkbox' }); c.checked = !(O.noProd || []).includes(q.id); c.addEventListener('change', () => { const s = new Set(O.noProd || []); c.checked ? s.delete(q.id) : s.add(q.id); O.noProd = [...s]; redo(); }); return h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:5px 0' }, c, h('i', { style: `width:10px;height:10px;border-radius:3px;background:${q.color};flex:none;align-self:center` }), `${q.name || q.code || 'výroba'}${q.code ? ' (' + q.code + ')' : ''}`); };
    const gc = h('input', { type: 'checkbox' }); gc.checked = !!O.group; gc.addEventListener('change', () => { O.group = gc.checked; redo(); });
    page.append(h('div', { class: 'pl-rep-opts' },
      h('div', { class: 'card' }, h('h3', {}, 'Čo bude vo výpise'), ...FIELDS.map(([k, l]) => fchk(k, l)), h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:5px 0' }, gc, 'Spojiť po sebe idúce dni jednej výroby do jedného riadku')),
      h('div', { class: 'card' }, h('h3', {}, 'Ktoré výroby'), ...P.prods.map(pchk), P.prods.length ? '' : h('p', { class: 'note-s' }, 'Kalendár zatiaľ nemá výroby.'))));
    const data = planRepData(P), box = h('div', { class: 'card pl-rep' });
    if (!data.length) box.append(h('p', {}, 'Vo vybraných mesiacoch nie sú žiadne výroby.'));
    for (const m of data) box.append(h('h3', {}, m.title), h('ul', {}, ...m.lines.map((x) => h('li', {}, x)), ...m.extra.map((x) => h('li', { class: 'note-s' }, x))));
    page.append(box);
    const esc = RD.esc, html = () => `<!doctype html><meta charset="utf-8"><style>body{font:13px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:#111;margin:0}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px;border-bottom:1px solid #ccc;padding-bottom:3px}li{margin:2px 0}.n{color:#666;font-size:11px}</style><h1>${esc(doc.title || 'Kalendár')} – výpis</h1>` + data.map((m) => `<h2>${esc(m.title)}</h2><ul>${m.lines.map((x) => `<li>${esc(x)}</li>`).join('')}${m.extra.map((x) => `<li class="n">${esc(x)}</li>`).join('')}</ul>`).join('');
    page.append(h('div', { class: 'row-r' },
      h('button', { onclick: async () => { try { await navigator.clipboard.writeText(planRepText(P)); toast('Výpis je skopírovaný.'); } catch (_) { toast('Kopírovanie zlyhalo.'); } } }, ico('copy', 'Kopírovať')),
      h('button', { class: 'pri', onclick: async () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); try { await xPdf('plan', { html: html(), name: `VYPIS ${doc.title || 'kalendar'} ${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}.pdf`.replace(/[\\/:*?"<>|]/g, ' ') }); } catch (e) { toast('PDF zlyhalo: ' + e.message); } } }, ico('export', 'PDF'))));
    return page;
  }
  function viewPlan() {
    const page = h('div', { class: 'page pl-page' }), P = PL();
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, kindIc('plan'), ' ' + (doc.title || 'Harmonogram výroby')), h('p', { class: 'note-s' }, 'Harmonogram – kalendár výrob, tímy, obmedzenia, sviatky a prázdniny.'))));
    page.append(h('div', { class: 'pl-name' }, h('input', { value: doc.title || '', placeholder: 'Názov kalendára', oninput: (e) => { doc.title = e.target.value; commit(doc, { side: false }); } })));
    planBox = planDraw(); page.append(planBox);
    planLoadOthers().then(() => { if (planOthers.length && planBox && planBox.isConnected) planRedraw(); }).catch(() => {});
    if (planOffered !== doc.id) { planOffered = doc.id; setTimeout(() => planDateOffers().catch(() => {}), 700); }
    icons(page); return page;
  }
  function viewPlanList() {
    const page = h('div', { class: 'page' }), lib = actLib(), L = libMetas[lib.toLowerCase()], plans = ((L && L.files) || []).filter((x) => x.kind === 'plan');
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, 'Kalendáre – ' + (lib || 'vyberte knižnicu')), h('p', { class: 'note-s' }, 'Harmonogramy výroby tejto knižnice. Z iných knižníc ich viete prekryť v kalendári (tlačidlo Prekryť).')),
      h('div', { class: 'arc-tools' }, h('button', { class: 'pri', onclick: () => newPlan(lib) }, ico('plus', 'Nový kalendár')), h('button', { onclick: async () => { await newPlan(lib); planImportFile(); } }, ico('import', 'Importovať')))));
    const card = h('div', { class: 'card' });
    if (!plans.length) card.append(h('p', {}, 'Zatiaľ žiadny kalendár. Vytvorte nový, alebo načítajte PDF/Excel s harmonogramom.'));
    for (const it of plans) card.append(h('div', { class: 'proj-card kc-plan', onclick: () => openScenario(it) }, h('div', { class: 'pc-t' }, h('b', {}, kindIc('plan'), it.title || it.name), h('small', {}, new Date(it.mtime).toLocaleDateString('sk-SK')), ...(Host.trashScenario && it.path ? [h('button', { class: 'ib pc-del', title: 'Vymazať kalendár (presunie sa do Koša)', onclick: (e) => { e.stopPropagation(); trashScenario(it); } }, ico('trash'))] : []))));
    page.append(card); icons(page); return page;
  }
  function viewLogger() {
    const page = h('div', { class: 'page' });
    const lib = actLib(), L = libMetas[lib.toLowerCase()], logs = ((L && L.files) || []).filter((x) => x.kind === 'log');
    const big = (ic, t, sub, fn, pri) => h('button', { class: 'dchoice' + (pri ? ' pri' : ''), onclick: fn }, h('b', {}, ico(ic, t)), h('span', { class: 'note-s' }, sub));
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, 'Timecode Logger'), h('p', { class: 'note-s' }, 'Rundown Companion a Timecode Logger spolu pracujú so scenárom: scenár pošlete do TC Loggera, po nakrúcaní z neho prinesiete scenár s logmi a úpravami z výroby. Ten sa uloží ako samostatný dokument (stĺpec LOG v knižnici), prepojený s pôvodným scenárom.'))),
      h('div', { class: 'card' }, h('div', { class: 'dchoices' },
        big('open', 'Otvoriť Timecode Logger', 'Spustí aplikáciu Timecode Logger v tomto počítači', openLoggerApp, true),
        big('up', 'Exportovať scenár do TC Loggera', noScen || (doc.kind && doc.kind !== 'scen') ? 'Najprv otvorte scenár v module Scenár' : `Kópia scenára „${doc.title || ''}“ pre TC Logger (.rundown)`, exportToLogger),
        big('import', 'Importovať scenár z TC Loggera', 'Vyberte súbor .rundownlog z TC Loggera – vznikne scenár s logmi v knižnici ' + (lib || ''), importFromLogger))),
      h('div', { class: 'card' }, h('h3', {}, 'Scenáre s logmi v knižnici ' + (lib || '')),
        logs.length ? logs.map((it) => h('div', { class: 'proj-card', onclick: () => openScenario(it) }, h('div', { class: 'pc-t' }, h('b', {}, kindIc('log'), it.title || it.name), h('small', {}, new Date(it.mtime).toLocaleDateString('sk-SK')))))
          : h('p', { class: 'note-s' }, 'Zatiaľ žiadne – po importe z TC Loggera sa objavia tu aj v stĺpci LOG v prehliadači knižníc.')));
    icons(page); return page;
  }
  function viewPresBrowser() {
    const page = h('div', { class: 'page proj' });
    let tree = [], all = [];
    const libs = h('div', { class: 'proj-libs' }), files = h('div', { class: 'proj-files' });
    const q = h('input', { type: 'search', placeholder: 'Hľadať prezentáciu…', value: presQuery, oninput: (e) => { presQuery = e.target.value; drawFiles(); } });
    const epLabel = (c) => (c.season || c.episode ? `S${String(c.season || '').padStart(2, '0')}E${String(c.episode || '').padStart(2, '0')}` : '');
    const drawLibs = () => {
      libs.innerHTML = '';
      for (const l of tree) libs.append(h('button', { class: 'sv' + (l.name === presSel ? ' on' : ''), title: 'Zobraziť prezentácie knižnice – prepne aj hlavnú knižnicu; prezentáciu sem môžete pretiahnuť myšou',
        ondragover: (e) => { if (dragAny && dragAny.kind === 'pres') { e.preventDefault(); e.currentTarget.classList.add('drop-on'); } },
        ondragleave: (e) => e.currentTarget.classList.remove('drop-on'),
        ondrop: (e) => { e.preventDefault(); e.currentTarget.classList.remove('drop-on'); const d = dragAny; dragAny = null; if (d && d.kind === 'pres') moveTo(d.c, l.name); },
        onclick: async () => { presSel = l.name; drawLibs(); drawFiles(); await switchLib(l.name); } },
        libLogo(l.name, l.meta) ? h('img', { src: libLogo(l.name, l.meta), alt: '' }) : h('i', { class: 'lsd', style: `background:${(l.meta && l.meta.color) || '#888'}` }), h('span', { class: 'lib-n' }, l.name), h('small', {}, String(all.filter((c) => c.show === l.name).length))));
      icons(libs);
    };
    const moveTo = async (c, show) => {
      if (!show || !Host.castingMove || String(show).toLowerCase() === String(c.show || '').toLowerCase()) return;
      try { await Host.castingMove({ path: c.path, show }); toast(`Prezentácia „${c.title || c.name}“ je v knižnici ${show}.`); await load(); } catch (e) { toast(e.message); }
    };
    async function openOne(c) {
      try {
        const j = JSON.parse(await Host.castingRead({ path: c.path }));
        const own = tree.flatMap((l) => l.files || []).find((x) => j.id && x.id === j.id);
        if (own) { await openScenario(own); go('pres'); return; }       // the scenario of this presentation exists – open it, but show the PRESENTATION
        clearTimeout(saveT); if (dirty) await save();
        if (Host.newHere) await Host.newHere();
        start({ text: '', isNew: true, show: c.show });
        doc.title = j.title || c.name; if (j.place) doc.place = j.place; if (j.venue) doc.venue = j.venue; if (j.season) doc.season = j.season; if (j.episode) doc.episode = j.episode;
        if (Array.isArray(j.people)) doc.people = j.people; if (j.pres) doc.pres = j.pres; if (j.presColor) doc.presColor = j.presColor;
        commit(doc); setMod('cast'); go('pres'); toast(`Prezentácia „${doc.title}“ je otvorená (založil sa scenár).`);
      } catch (e) { toast('Prezentáciu sa nepodarilo otvoriť: ' + e.message); }
    }
    async function classify(c) {       // library + season + episode of the presentation
      await seasonsLoad();
      const lib = h('select', {}, tree.map((l) => h('option', { value: l.name, selected: l.name === c.show }, l.name)));
      const sSel = h('select', {}); const fillS = () => { sSel.innerHTML = ''; sSel.append(h('option', { value: '' }, '– bez série –'), ...[...seasonsOf(lib.value)].sort((a, b) => a.num - b.num).map((x) => h('option', { value: x.num, selected: Number(c.season) === x.num }, `${x.num}. séria${x.year ? ' (' + x.year + ')' : ''}`))); };
      const eSel = h('select', {}); const fillE = () => { const x = seasonsOf(lib.value).find((z) => z.num === Number(sSel.value)); eSel.innerHTML = ''; eSel.append(h('option', { value: '' }, '–')); if (x) x.eps.forEach((ep, i) => eSel.append(h('option', { value: i + 1, selected: Number(c.episode) === i + 1 }, `${i + 1}. ${ep}`))); };
      sSel.onchange = fillE; lib.onchange = () => { fillS(); fillE(); }; fillS(); fillE();
      dialog('Zaradiť prezentáciu', h('div', {}, h('p', {}, h('b', {}, c.title || c.name)),
        h('div', { class: 'grid2' }, h('label', {}, 'Knižnica'), lib, h('label', {}, 'Séria'), sSel, h('label', {}, 'Epizóda'), eSel),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => {
          try {
            await Host.castingMeta({ path: c.path, season: sSel.value, episode: eSel.value });
            if (lib.value !== c.show && Host.castingMove) await Host.castingMove({ path: c.path, show: lib.value });
            closeDialog(); presSel = lib.value; toast('Prezentácia je zaradená.'); await load();
          } catch (e) { toast(e.message); }
        } }, 'Uložiť'), h('button', { onclick: closeDialog }, 'Zrušiť'))));
    }
    const drawFiles = () => {
      files.innerHTML = '';
      const rows = all.filter((c) => c.show === presSel && (!presQuery || (c.title + ' ' + c.name).toLowerCase().includes(presQuery.toLowerCase())));
      if (!rows.length) files.append(h('div', { class: 'empty' }, all.some((c) => c.show === presSel) ? 'Nič sa nenašlo.' : 'Táto knižnica nemá prezentácie – vytvorte novú alebo importujte PDF.'));
      for (const c of rows) files.append(((el) => { if (Host.castingMove) dragCard(el, { kind: 'pres', c, label: c.title || c.name }); return el; })(h('div', { class: 'proj-card', title: Host.castingMove ? 'Potiahnite na knižnicu vľavo – presunie sa do nej' : '', onclick: () => openOne(c) },
        h('div', { class: 'pc-ep' }, epLabel(c)),
        h('div', { class: 'pc-t' }, h('b', {}, kindIc('pres'), c.title || c.name), h('small', {}, `${c.slides} snímok · ${c.people} postáv · ${new Date(c.mtime).toLocaleDateString('sk-SK')}`)),
        h('button', { onclick: (e) => { e.stopPropagation(); openOne(c); } }, 'Otvoriť'),
        Host.castingMeta ? h('button', { class: 'ib pc-arc', title: 'Zaradiť – knižnica, séria, epizóda', onclick: (e) => { e.stopPropagation(); classify(c); } }, ico('move')) : null,
        Host.castingDelete ? h('button', { class: 'ib pc-del', title: 'Vymazať prezentáciu (Kôš) – scenár ostane', onclick: async (e) => { e.stopPropagation(); if (!confirm(`Vymazať prezentáciu „${c.title || c.name}“? Scenár ostane.`)) return; try { await Host.castingDelete({ path: c.path }); await load(); } catch (er) { toast(er.message); } } }, ico('trash')) : null)));
      icons(files);
    };
    async function load() {
      try {
        tree = (await Host.libTree()).filter((x) => !x.archive); all = [];
        for (const l of tree) { const li = await Host.castingList({ show: l.name }); all.push(...li.map((c) => Object.assign({ show: l.name }, c))); }
      } catch (e) { files.append(h('p', { class: 'err' }, e.message)); return; }
      if (!presSel || !tree.some((x) => x.name === presSel)) presSel = (tree.find((x) => x.name.toLowerCase() === String(doc.show || '').toLowerCase()) || tree[0] || {}).name || '';
      drawLibs(); drawFiles();
    }
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, 'Prezentácie'), h('p', { class: 'note-s' }, 'Castingové prezentácie podľa knižníc – oddelené od scenárov. Prezentácia sa ukladá sama pri písaní, importe PDF aj importe scenára. Tlačidlom so šípkou ju zaradíte do inej knižnice, série a epizódy.')),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: newPresentation }, ico('plus', 'Nová prezentácia')),
        h('button', { onclick: () => presImportPdf() }, ico('import', 'Importovať prezentáciu (PDF)')),
        h('button', { class: 'ib', title: 'Obnoviť', onclick: () => { load(); toast('Prezentácie sú obnovené.'); } }, ico('refresh')))),
      h('div', { class: 'proj-wrap' }, libs, h('div', { class: 'proj-right' }, h('div', { class: 'proj-tools' }, h('div', { class: 'proj-search' }, q)), files)));
    if (Host.castingList && Host.libTree) load(); else files.append(h('p', { class: 'note-s' }, 'Zoznam prezentácií funguje v aplikácii pre Mac a Windows.'));
    return page;
  }
  // Casting › Nová prezentácia: založí nový scenár (začiatok: názov podniku, miesto, prezentácia) – scenár sa dá potom rozpísať
  async function newPresentation() {
    const show = String((view === 'presbrowser' && presSel) || actLib() || doc.show || '').trim(); if (!show) { toast('Najprv vyberte knižnicu (vľavo hore).'); return; }
    if (libKey(show) !== libKey(actLib())) await switchLib(show);
    const r = await ask('Nová prezentácia', [{ label: 'Názov podniku (reštaurácie)', ph: 'napr. Reštaurácia Pri piecke' }]); if (!r || !r[0].trim()) return;
    clearTimeout(saveT); if (dirty) await save();
    if (Host.newHere) await Host.newHere();
    start({ text: '', isNew: true, show });
    doc.kind = 'pres'; mod = 'cast'; keepMod(); doc.title = r[0].trim(); doc.pres = { m: Date.now(), sub: doc.title, slides: RDPres.defaults(doc) };      // nová prezentácia = hneď všetky šablóny snímok (úvodná, o podniku, základné údaje, postavy, recenzie, fotogaléria)
    presOf();
    commit(doc); go('pres'); toast(`Nová prezentácia „${doc.title}“ – scenár sa založil automaticky.`);
    presReviewsAuto();
    setTimeout(ncEpisodeSplash, 600);
  }
  function autoArcSoon() {
    if (Host.kind === 'remote' || !Host.sharedWrite) return;
    clearTimeout(autoArcT);
    autoArcT = setTimeout(async () => {
      try {
        if (hasDispo(doc)) { const k = JSON.stringify(dispoOnly(doc)); if (k !== lastDispoArc) { await archiveDispo(doc, true); lastDispoArc = k; } }
        if (!Host.libTree && Host.archiveSave && doc.title) { const t = RD.serialize(doc); if (t !== lastDocArc) { await Host.archiveSave({ name: arcName(doc), text: t, replace: true, show: doc.show || '' }); lastDocArc = t; arcItems = null; } }
      } catch (_) {}
    }, 15000);
  }
  // ---------- archive of dispozície: shared file dispozicie-archiv.json {items:[{id (scenario), show, title, season, episode, at, p}], m}
  const DARC = SYS + 'dispozicie-archiv.json';
  async function darcLoad() { try { const v = JSON.parse((await sharedGet(DARC, 'dispozicie-archiv.json')) || 'null'); return v && Array.isArray(v.items) ? v.items : []; } catch (_) { return []; } }
  async function darcSave(items) { if (Host.sharedWrite) await Host.sharedWrite({ name: DARC, text: JSON.stringify({ items, m: Date.now() }) }); }
  const hasDispo = (p) => !!(p && p.dispo && (p.dispo.days.length || p.dispo.crew.length || p.dispo.contacts.length || p.dispo.cars.length));
  // only what the dispozície need (no scene texts, photos) – like a dispozície share link
  function dispoOnly(p) {
    const keep = (b) => ({ id: b.id, type: b.type, m: b.m, time: b.time, title: b.title, location: b.location, crew: b.crew, color: b.color, props: b.props, pp: b.pp, people: b.people, cams: b.cams, sound: b.sound, camCount: b.camCount,
      crews: (b.crews || []).map((c) => ({ id: c.id, name: c.name, who: c.who, people: c.people, cams: c.cams, sound: c.sound })), items: (b.items || []).map((x) => ({ id: x.id, name: x.name, person: x.person })) });
    const out = Object.assign({}, p, { intro: '', logo: '', themes: [], header: [], place: { text: '', photos: [] }, days: p.days.map((d) => Object.assign({}, d, { blocks: d.blocks.map(keep) })),
      people: p.people.map((q) => ({ id: q.id, name: q.name, role: q.role, minor: q.minor, host: q.host })) });
    out.dispo = Object.assign({}, p.dispo, { online: null, imported: null });
    return JSON.parse(RD.serialize(out));
  }
  async function archiveDispo(p, quiet) {
    if (!hasDispo(p)) { if (!quiet) toast('Tento scenár zatiaľ nemá dispozície.'); return false; }
    const items = await darcLoad();
    const it = { id: p.id, show: p.show, title: p.title, season: p.season, episode: p.episode, at: Date.now(), p: dispoOnly(p) };
    const i = items.findIndex((x) => x.id === p.id); if (i >= 0) items[i] = it; else items.push(it);      // one per scenario – the newest replaces
    await darcSave(items);
    if (!quiet) toast(`Dispozície „${p.title || 'scenár'}“ sú v archíve dispozícií.`);
    return true;
  }
  async function openDispoArc() {
    await seasonsLoad();
    let q = '';
    const body = h('div', { class: 'darc' }), list = h('div', { class: 'arc-list' });
    const draw = async () => {
      const items = (await darcLoad()).filter((x) => !q || fold([x.show, x.title, epInfo(x).name].join(' ')).includes(fold(q))).sort((a, b) => b.at - a.at);
      list.innerHTML = '';
      if (!items.length) list.append(h('div', { class: 'empty' }, q ? 'Nič sa nenašlo.' : 'Archív dispozícií je prázdny. Dispozície sa sem uložia pri archivovaní scenára alebo tlačidlom hore.'));
      const groups = new Map();
      for (const x of items) { const sn = seasonOf(x); const k = sn ? sn.id : '-'; if (!groups.has(k)) groups.set(k, { s: sn, items: [] }); groups.get(k).items.push(x); }
      for (const g of [...groups.values()].sort((a, b) => (b.s ? b.s.num : -1) - (a.s ? a.s.num : -1))) {
        if (allSeasons().length) list.append(h('div', { class: 'arc-grp' }, h('b', {}, g.s ? (g.s.year ? g.s.year + ' · ' : '') + g.s.num + '. séria' : 'Nezatriedené'), h('small', {}, String(g.items.length))));
        for (const x of g.items) {
          const p = () => RD.normalize(JSON.stringify(x.p));
          list.append(((el) => { dragCard(el, { kind: 'dispo', x, label: x.title || '' }); return el; })(h('div', { class: 'arc-card darc-card' },
            h('div', { class: 'arc-top' }, (() => { const e = epInfo(x); return h('div', { class: 'arc-t' }, h('small', {}, [x.show, e.place].filter(Boolean).join(' · ')), h('b', {}, kindIc('dispo'), (e.name || 'Bez názvu') + (e.code ? ` (${e.code})` : ''))); })(),
              h('div', { class: 'arc-m' }, `${(x.p.dispo && x.p.dispo.days || []).length} dní · ${(x.p.dispo && x.p.dispo.crew || []).length} ľudí v štábe`, h('small', {}, 'archivované ' + new Date(x.at).toLocaleDateString('sk-SK')))),
            h('div', { class: 'btns arc-acts' },
              h('button', { onclick: () => { const fr = h('iframe', { class: 'darc-view' }); fr.srcdoc = RDDisp.html(p()); dialog('Dispozície – ' + (x.title || ''), h('div', {}, h('button', { onclick: openDispoArc }, ico('up', 'Späť')), fr), true); icons($('dlgBody')); } }, ico('eye', 'Zobraziť')),
              h('button', { onclick: async () => { const pp = p(), base = RDDisp.fileBase(pp); toast('Pripravujem PDF…'); try { await xPdf('dispo', { html: RDDisp.html(pp), name: base + '.pdf', watermark: pp.watermark || '', footer: base }); } catch (e) { toast('PDF zlyhalo: ' + e.message); } } }, ico('export', 'PDF')),
              h('button', { title: 'Doplní do dispozícií otvoreného scenára štáb, autá, ubytovanie a kontakty z týchto dispozícií (čo tam ešte nie je)', onclick: () => {
                const src = p().dispo, D = doc.dispo || (doc.dispo = RD.normDispo({})); let n = 0;
                const add = (k, same) => { for (const c of src[k] || []) if (!D[k].some((o) => same(o, c))) { D[k].push(Object.assign({}, c)); n++; } };
                add('crew', (o, c) => o.id === c.id || (o.name && o.name === c.name)); add('cars', (o, c) => o.id === c.id || (o.name && o.name === c.name && o.plate === c.plate));
                add('hotels', (o, c) => o.id === c.id || (o.name && o.name === c.name)); add('contacts', (o, c) => o.name === c.name && o.role === c.role);
                for (const k of ['client', 'placeName', 'placeAddr']) if (!D[k] && src[k]) { D[k] = src[k]; n++; }
                snapshot(); dcommit(); closeDialog(); if (view === 'dispo') renderMain(); toast(n ? `Prevzaté: ${n} položiek.` : 'Všetko už v dispozíciách je.', n ? { label: 'Vrátiť', fn: undo } : null);
              } }, ico('copy', 'Prevziať štáb a autá')),
              h('button', { class: 'ib', title: 'Odstrániť z archívu dispozícií', onclick: async () => { const all = await darcLoad(); await darcSave(all.filter((y) => y.id !== x.id)); draw(); } }, ico('trash'))))));
        }
      }
      icons(list);
    };
    if (Host.libTree) body.append(await libDropStrip('dispo', async (d, lib) => {
      const all = await darcLoad(), i = all.findIndex((y) => y.id === d.x.id); if (i < 0) return;
      all[i].show = lib; all[i].p = Object.assign({}, all[i].p, { show: lib }); await darcSave(all); toast(`Dispozície „${d.x.title || ''}“ sú v knižnici ${lib}.`); draw();
    }, 'Dispozície pretiahnite na knižnicu, do ktorej patria:'));
    body.append(h('div', { class: 'arc-tools' },
      h('button', { class: 'pri', title: 'Uloží dispozície otvoreného scenára do archívu (nahradí jeho staršiu verziu v archíve)', onclick: async () => { if (await archiveDispo(doc)) draw(); } }, ico('archive', 'Archivovať tieto dispozície')),
      h('input', { type: 'search', placeholder: 'Hľadať reláciu alebo názov…', oninput: (e) => { q = e.target.value; draw(); } })), list);
    dialog('Archív dispozícií', body, true);
    draw();
  }
  // versions (Mac / Windows): hidden until clicked, so they never mix into the search
  async function openVersions(it) {
    const body = h('div', { class: 'vers' }, h('p', { class: 'note-s' }, 'Načítavam…'));
    dialog('Verzie – ' + (it.title || it.name), body, true);
    let list = []; try { list = await Host.versions({ id: it.id }); } catch (e) { body.innerHTML = ''; body.append(h('p', { class: 'err' }, ipcErr(e))); return; }
    const when = (t) => new Date(t).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    body.innerHTML = '';
    body.append(h('p', { class: 'note-s' }, 'Uchováva sa posledných 100 uložení (pri úprave najviac jedno za 20 sekúnd). Kliknutím na zmenu uvidíte aktuálnu a staršiu verziu vedľa seba a môžete si z nej skopírovať, čo treba, alebo vymeniť všetko.'),
      h('div', { class: 'ver-row cur' }, h('span', { class: 'arc-log', style: 'background:var(--acc)' }, 'AKTUÁLNA'), h('b', {}, it.title || it.name), h('small', {}, 'uložené ' + when(it.mtime)), ...(it.id === doc.id && doc.by && doc.by.n ? [h('small', {}, 'Autor: ' + doc.by.n)] : []),
        it.current || it.cur ? h('small', {}, '– otvorená') : h('button', { onclick: () => { closeDialog(); openScenario(it); } }, 'Otvoriť')),
      h('div', { class: 'dsec' }, `Staršie verzie (${list.length})`));
    if (!list.length) body.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadne – prvá sa uloží pri ďalšej úprave.'));
    for (const v of list) body.append(h('div', { class: 'ver-row' }, h('span', { class: 'arc-log ver-old' }, 'STARŠIA'), h('b', {}, when(v.at)), ...(v.by ? [h('small', {}, 'Autor: ' + v.by)] : []), h('small', {}, Math.max(1, Math.round(v.size / 1024)) + ' kB'),
      ...(it.current || it.id === doc.id ? [h('button', { class: 'pri', title: 'Porovnať s aktuálnou verziou a skopírovať si, čo treba', onclick: () => openVerCompare(it, v) }, ico('copy', 'Porovnať'))] : []),
      h('button', { title: 'Pozrieť verziu v paneli Archív (iba na čítanie, dá sa z nej vložiť deň)', onclick: () => { closeDialog(); toggleArc(true); arcShow = { path: v.path, title: it.title, ver: v.at }; renderArc(); } }, ico('eye', 'Zobraziť')),
      h('button', { title: 'Uloží túto verziu ako nový scenár vedľa aktuálneho (s „verzia …“ v názve)', onclick: async () => { try { const r = await Host.versionCopy({ path: v.path }); closeDialog(); toast(`Obnovené ako „${r.title}“.`); if (view === 'projects') renderMain(); } catch (e) { toast(ipcErr(e)); } } }, ico('copy', 'Obnoviť ako kópiu'))));
    icons(body);
  }
  // side by side: the current document and an older version; copy single days / blocks or replace everything
  async function openVerCompare(it, v) {
    const body = h('div', { class: 'vcmp' }, h('p', { class: 'note-s' }, 'Načítavam…'));
    dialog('Zmeny – ' + (doc.title || it.title || ''), body, true);
    let old; try { old = RD.normalize(await Host.archiveRead({ path: v.path })); } catch (e) { body.innerHTML = ''; body.append(h('p', { class: 'err' }, ipcErr(e))); return; }
    const when = (t) => new Date(t).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const same = (x, y) => { const f = (o) => JSON.stringify(o, (k, val) => (k === 'm' ? undefined : val)); return f(x) === f(y); };
    const bsum = (b) => { const t = (RD.BLOCK_TYPES[b.type] || {}).short || b.type || ''; const x = [b.time, b.title, b.text || b.note || (b.tmz && b.tmz.source) || ''].filter(Boolean).join(' · '); return (t ? t + ' – ' : '') + (x.length > 140 ? x.slice(0, 140) + '…' : x); };
    const dname = (d, n) => (d.label || 'DEŇ ' + (n + 1)) + (d.title ? ' – ' + d.title : '');
    const done = (msg) => { commit(null); renderMain(); toast(msg); draw(); };
    const cell = (txt, cls) => h('div', { class: 'vc-c ' + (cls || '') }, txt || '');
    const draw = () => {
      body.innerHTML = '';
      const rows = []; let diffs = 0;
      old.days.forEach((od, oi) => {
        const cd = doc.days.find((x) => x.id === od.id), cn = cd ? doc.days.indexOf(cd) : -1;
        if (!cd) { diffs++; rows.push(h('div', { class: 'vc-day' }, h('b', {}, dname(od, oi)), h('span', { class: 'note-s' }, 'v aktuálnej verzii chýba'),
          h('button', { onclick: () => { doc.days.splice(Math.min(oi, doc.days.length), 0, clone(od)); done('Deň obnovený.'); } }, ico('copy', 'Obnoviť deň')))); return; }
        const dr = [];
        const cur = new Map(cd.blocks.map((b) => [b.id, b]));
        od.blocks.forEach((ob, k) => {
          const cb = cur.get(ob.id);
          if (cb && same(cb, ob)) return;
          diffs++;
          const put = () => {
            if (cb) { cd.blocks[cd.blocks.indexOf(cb)] = clone(ob); }
            else { let at = 0; for (let j = k - 1; j >= 0; j--) { const p = cd.blocks.findIndex((x) => x.id === od.blocks[j].id); if (p >= 0) { at = p + 1; break; } } cd.blocks.splice(at, 0, clone(ob)); if (doc.gone) delete doc.gone[ob.id]; }
            done('Skopírované do aktuálnej verzie.');
          };
          dr.push(h('div', { class: 'vc-row' }, cell(cb ? bsum(cb) : '— chýba —', cb ? 'cur' : 'none'), h('button', { class: 'vc-go', title: cb ? 'Nahradiť blok starou verziou' : 'Vložiť blok z starej verzie', onclick: put }, ico('left', cb ? 'Nahradiť' : 'Vložiť')), cell(bsum(ob), 'old')));
        });
        const oids = new Set(od.blocks.map((b) => b.id));
        for (const cb of cd.blocks) if (!oids.has(cb.id)) { diffs++; dr.push(h('div', { class: 'vc-row' }, cell(bsum(cb), 'cur new'), h('span', { class: 'note-s vc-go' }, 'nový'), cell('— v starej nebolo —', 'none'))); }
        if (dr.length) rows.push(h('div', { class: 'vc-day' }, h('b', {}, dname(cd, cn)), h('span', { class: 'note-s' }, dr.length + ' zmien')), ...dr);
      });
      for (const cd of doc.days) if (!old.days.some((x) => x.id === cd.id)) { diffs++; rows.push(h('div', { class: 'vc-day' }, h('b', {}, dname(cd, doc.days.indexOf(cd))), h('span', { class: 'note-s' }, 'nový deň – v starej verzii nebol'))); }
      const rest = !same({ ...clone(doc), days: 0, gone: 0 }, { ...clone(old), days: 0, gone: 0 });
      body.append(
        h('div', { class: 'vc-head' }, h('div', {}, h('span', { class: 'arc-log', style: 'background:var(--acc)' }, 'AKTUÁLNA'), h('small', {}, ' ' + when(doc.m || it.mtime))),
          h('div', {}), h('div', {}, h('span', { class: 'arc-log ver-old' }, 'STARŠIA'), h('small', {}, ' ' + when(v.at)))),
        ...(rows.length ? rows : [h('p', { class: 'note-s' }, 'V dňoch a blokoch sa verzie nelíšia.' + (rest ? ' Líšia sa iné časti dokumentu (hlavička, postavy, prezentácia…) – tie sa dajú vymeniť tlačidlom „Nahradiť všetko“.' : ''))]),
        h('div', { class: 'btns' },
          h('button', { class: 'pri danger', title: 'Celý dokument sa vymení za starú verziu (dá sa vrátiť)', onclick: () => {
            const before = clone(doc), keep = { id: doc.id, kind: doc.kind, show: doc.show, link: doc.link };
            for (const k of Object.keys(doc)) delete doc[k];
            Object.assign(doc, clone(old), keep, { m: Date.now() }); if (!keep.link) delete doc.link;
            commit(null); renderMain(); closeDialog();
            toast('Dokument je vymenený za verziu z ' + when(v.at) + '.', { label: 'Vrátiť', fn: () => { for (const k of Object.keys(doc)) delete doc[k]; Object.assign(doc, before, { m: Date.now() }); commit(null); renderMain(); } });
          } }, ico('refresh', 'Nahradiť všetko')),
          h('button', { onclick: () => openVersions(it) }, ico('left', 'Späť na zoznam')),
          h('button', { onclick: closeDialog }, 'Zavrieť')));
      icons(body);
    };
    draw();
  }
  function delLib(l) {
    const n = l.files.length;
    dialog('Zmazať knižnicu?', h('div', {}, h('p', {}, n ? `Knižnica „${l.name}“ má ${n} scenárov. Celý jej priečinok vrátane scenárov, archívu a prezentácií sa presunie do Koša${WIN ? '' : ' na Macu'}, odkiaľ ho viete vrátiť. S cloud synchronizáciou sa zmaže aj tam (do koša cloudu).` : `Knižnica „${l.name}“ je prázdna. Jej priečinok sa presunie do Koša a zo zoznamu zmizne.`),
      h('div', { class: 'btns' }, h('button', { class: 'pri danger', onclick: async () => { closeDialog(); try { await Host.libDelete({ name: l.name }); toast('Knižnica je v Koši.'); libSel = ''; load(); libRefresh(); } catch (e) { toast(e.message); } } }, ico('trash', n ? `Zmazať aj ${n} scenárov` : 'Zmazať')),
        h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }
  async function restoreScenario(it) {
    try { await Host.archiveRestore({ path: it.path }); toast(`„${it.title || it.name}“ je späť v knižnici ${it.show || ''}.`); arcItems = null; renderMain(); } catch (e) { toast(e.message); }
  }
  let projSort = (() => { try { return JSON.parse(localStorage.getItem('rd.projSort')) || { k: 'date', desc: true }; } catch (_) { return { k: 'date', desc: true }; } })();
  function viewProjects() {
    const page = h('div', { class: 'page proj' });
    // drag any number of .rundown / .bak files (or a folder of them) onto the page → import
    const isScen = (n) => /\.(rundown|bak)$/i.test(n);
    const dropFiles = async (dt) => {
      const out = [];
      const walk = async (en) => {
        if (en.isFile) await new Promise((res) => en.file(async (f) => { if (isScen(f.name)) { try { out.push({ name: f.name, text: await f.text(), mtime: f.lastModified }); } catch (_) {} } res(); }, res));
        else if (en.isDirectory) { const r = en.createReader(); for (;;) { const ents = await new Promise((res) => r.readEntries(res, () => res([]))); if (!ents.length) break; for (const x of ents) await walk(x); } }
      };
      const ents = [...(dt.items || [])].map((i) => (i.webkitGetAsEntry ? i.webkitGetAsEntry() : null)).filter(Boolean);
      if (ents.length) for (const en of ents) await walk(en);
      else for (const f of dt.files || []) if (isScen(f.name)) out.push({ name: f.name, text: await f.text(), mtime: f.lastModified });
      return out;
    };
    const hasScen = (dt) => !!dt && [...(dt.items || [])].some((i) => i.kind === 'file') && !hasImageFiles(dt);
    page.addEventListener('dragover', (e) => { if (hasScen(e.dataTransfer) && !dragIt) { e.preventDefault(); page.classList.add('drop-on'); } });
    page.addEventListener('dragleave', (e) => { if (e.target === page) page.classList.remove('drop-on'); });
    page.addEventListener('drop', async (e) => {
      page.classList.remove('drop-on');
      if (dragIt || !hasScen(e.dataTransfer)) return;
      e.preventDefault();
      const got = await dropFiles(e.dataTransfer);
      if (!got.length) { toast('Pustite súbory .rundown alebo .bak (alebo priečinok s nimi).'); return; }
      importScenarios(() => { load(); }, got);
    });
    const libs = h('div', { class: 'proj-libs' }), files = h('div', { class: 'proj-files' }), dupBox = h('div', {});
    const q = h('input', { type: 'search', placeholder: 'Hľadať…', value: projQuery, oninput: (e) => { projQuery = e.target.value; drawFiles(); } });
    // sort: by date (last change), name, episode – ascending / descending (remembered)
    const sortBox = h('div', { class: 'seg proj-sort' });
    const drawSort = () => {
      sortBox.innerHTML = '';
      for (const [k, n] of [['date', 'Dátum'], ['name', 'Názov'], ['ep', 'Epizóda']]) sortBox.append(h('button', { type: 'button', class: projSort.k === k ? 'on' : '', title: 'Zoradiť podľa: ' + n.toLowerCase(), onclick: () => { if (projSort.k === k) projSort.desc = !projSort.desc; else { projSort.k = k; projSort.desc = k === 'date'; } try { localStorage.setItem('rd.projSort', JSON.stringify(projSort)); } catch (_) {} drawSort(); drawFiles(); } },
        n, projSort.k === k ? h('span', { class: 'sort-dir' }, projSort.desc ? '↓' : '↑') : null));
    };
    drawSort();
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, 'Projekty'), h('p', { class: 'note-s' }, 'Knižnica = relácia (NA NOŽE, HOTEL SK…), v nej scenáre jednotlivých epizód. Všetko je v priečinku projektov (Nastavenia › Priečinok projektov). Viac súborov .rundown alebo .bak (aj celý priečinok) naraz pustite sem myšou, alebo použite „Importovať scenáre / .bak“.')),
      h('div', { class: 'btns' },
        h('button', { onclick: () => openLibSettings('', (nm) => { libSel = nm; load(); }) }, ico('plus', 'Nová knižnica')),
        Host.scenPick ? h('button', { title: 'Vybrať scenáre alebo priečinok (.rundown aj záloha .bak) – skopírujú sa do knižníc a pomenujú podľa zoznamu epizód', onclick: () => importScenarios(() => { load(); }) }, ico('import', 'Importovať scenáre / .bak')) : null,
        Host.libImport ? h('button', { title: 'Otvoriť knižnicu, ktorú vám niekto poslal (.rundownlib)', onclick: () => { const p = h('input', { type: 'file', accept: '.rundownlib', hidden: true }); p.addEventListener('change', () => { if (p.files[0]) receiveLibrary(p.files[0]); p.remove(); }); document.body.append(p); p.click(); } }, ico('library', 'Pridať prijatú knižnicu')) : null,
        Host.kind === 'ios' ? h('button', { class: ncAcc.server ? '' : 'pri', title: 'Prihlásenie do cloudu (Nextcloud), kde máte priečinok RUNDOWN APPS', onclick: () => ncSetup(() => { if (Host._cloudReset) Host._cloudReset(); load(); }) }, ico('cloud', ncAcc.server ? 'Vlastný cloud' : 'Prihlásiť do cloudu'))
          : h('button', { onclick: () => Host.libReveal({}) }, ico('folder', 'Vo Finderi')),
        Host.tidyProjects ? h('button', { title: 'Zlúči duplicitné scenáre a každý scenár uloží do priečinka jeho knižnice (najprv ukáže zoznam, čo sa stane)', onclick: () => openTidy() }, ico('tidy', 'Upratať knižnice')) : null,
        h('button', { class: 'ib', title: 'Obnoviť – načítať knižnice a scenáre znova (napr. po zmene v inom zariadení)', onclick: () => { load(); toast('Knižnice sú obnovené.'); } }, ico('refresh')))),
      dupBox,
      h('div', { class: 'proj-wrap' }, libs, h('div', { class: 'proj-right' }, h('div', { class: 'proj-tools' }, h('div', { class: 'proj-search' }, q, sortBox)), files)));
    let tree = [];
    const f = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const drawLibs = () => {
      libs.innerHTML = '';
      for (const l of tree) libs.append(h('button', { class: 'sv' + (l.name === libSel ? ' on' : '') + (l.archive ? ' lib-arc' : ''),
        ondragover: (e) => { if (!l.archive && dragIt && Host.scenarioSetShow) { e.preventDefault(); e.currentTarget.classList.add('drop-on'); } },
        ondragleave: (e) => e.currentTarget.classList.remove('drop-on'),
        ondrop: (e) => { e.preventDefault(); e.currentTarget.classList.remove('drop-on'); if (dragIt) moveTo(dragIt, l.name); }, title: l.archive ? 'Archivované scenáre – sú aj v paneli Archív relácií (podľa sérií a rokov)' : l.name, onclick: () => { libSel = l.name; drawLibs(); drawFiles(); if (l.archive) toggleArc(true); } }, ico(l.archive ? 'arcscen' : 'film'), h('span', { class: 'lib-n' }, l.name), h('small', {}, String(l.files.length))));
      if (!tree.length) libs.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadne knižnice.'));
      icons(libs);
    };
    // archivovanie / vrátenie: predvolene celý riadok (scenár + prepojená prezentácia, dispozícia, log), alebo iba samostatná položka
    const groupOf = (it, files) => {
      const sc = (!it.kind || it.kind === 'scen') ? it : files.find((x) => (!x.kind || x.kind === 'scen') && x.id && x.id === it.link);
      return sc && sc.id ? [sc, ...files.filter((x) => x !== sc && x.link === sc.id)] : [it];
    };
    const rowAct = (it, l, restore) => {
      const grp = groupOf(it, (l && l.files) || []), name = (x) => x.title || x.name;
      const one = (items) => { sel.clear(); for (const x of items) if (x.path) sel.set(x.path, x); bulk(restore ? 'restore' : 'arc'); };
      if (grp.length < 2) { if (restore) restoreScenario(it); else archiveScenario(it); return; }
      dialog(restore ? 'Vrátiť z archívu' : 'Archivovať', h('div', {},
        h('p', {}, `„${name(it)}“ je prepojené s ďalšími dokumentmi v riadku:`),
        h('ul', { class: 'note-s' }, grp.map((x) => h('li', {}, (x.kind === 'pres' ? 'Prezentácia' : x.kind === 'dispo' ? 'Dispozícia' : x.kind === 'log' ? 'Log' : 'Scenár') + ': ' + name(x)))),
        h('div', { class: 'btns' },
          h('button', { class: 'pri', onclick: () => { closeDialog(); one(grp); } }, ico(restore ? 'up' : 'archive', `${restore ? 'Vrátiť' : 'Archivovať'} celý riadok (${grp.length})`)),
          h('button', { onclick: () => { closeDialog(); if (restore) restoreScenario(it); else archiveScenario(it); } }, 'Iba tento'),
          h('button', { onclick: closeDialog }, 'Zrušiť'))));
      icons($('dlgBody'));
    };
    const openLogs = (logs) => {
      if (logs.length === 1) { openScenario(logs[0]); return; }
      dialog('Logy z výroby', h('div', {}, h('div', { class: 'mv-libs' }, logs.map((x) => h('button', { onclick: () => { closeDialog(); openScenario(x); } }, ico('list', x.title || x.name)))), h('div', { class: 'btns' }, h('button', { onclick: closeDialog }, 'Zrušiť'))));
      icons($('dlgBody'));
    };
    const toggleCardWork = async (it) => { try { if (it.current) toggleWork(); else await Host.setWork({ path: it.path, work: !it.work }); } catch (e) { toast(e.message); } setTimeout(load, it.current ? 300 : 0); };
    const conf = { dup: new Set(), mig: new Set() };      // karty, ktorých sa týka oznámenie hore (duplicity, oddelenie) = oranžové
    const cardOf = (it, l, arc, logs) => (h('div', { class: 'proj-card kc-' + (it.kind || 'scen') + (it.path && (conf.dup.has(it.path) || conf.mig.has(it.path)) ? ' conf' : '') + (it.current ? ' cur' : '') + (it.work ? ' work' : '') + (sel.has(it.path) ? ' picked' : ''), onclick: () => openScenario(it),
        draggable: !arc && (Host.scenarioSetShow || Host.setLink) ? 'true' : null, ondragstart: (e) => { dragIt = it; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', it.title || it.name); } catch (_) {} }, ondragend: () => { dragIt = null; } },
        it.path && !arc ? h('input', { type: 'checkbox', class: 'pc-chk', title: 'Označiť – potom naraz vymazať, presunúť alebo archivovať', checked: sel.has(it.path), onclick: (e) => e.stopPropagation(), onchange: (e) => { if (e.target.checked) sel.set(it.path, it); else sel.delete(it.path); drawFiles(); } }) : '',
        h('div', { class: 'pc-ep' }, it.id ? epCodeChip(it, it.ep || '', () => drawFiles(), 'pc') : (it.ep || '')),
        h('div', { class: 'pc-t' }, h('b', {}, kindIc(it.kind || 'scen'), listTitle(it) || it.title || it.name, it.work ? h('span', { class: 'wtag' }, ' ' + workTag(it)) : null), h('div', { class: 'pc-meta' }, h('small', {}, `${it.days} dní · ${it.scenes} scén · ${new Date(it.mtime).toLocaleDateString('sk-SK')}${it.logs ? ' · logy z výroby' : ''}`), logs && logs.length ? h('button', { class: 'workchip pc-logchip', title: logs.length > 1 ? 'Logy z výroby – ' + logs.length + ' dokumentov' : 'Otvoriť scenár s logmi z výroby', onclick: (e) => { e.stopPropagation(); openLogs(logs); } }, 'LOG') : null), it.path && Host.libReveal ? h('span', { class: 'pc-path', title: it.path }, it.path) : null),
        h('div', { class: 'pc-acts' },
        it.path && Host.libReveal ? h('button', { class: 'ib pc-arc', title: 'Ukázať súbor na disku – tam ho môžete upraviť alebo zmazať', onclick: (e) => { e.stopPropagation(); Host.libReveal({ path: it.path }); } }, ico('folder')) : '',
        it.current ? h('span', { class: 'arc-log', style: 'background:var(--acc)' }, 'otvorený') : h('button', { class: 'pc-open', onclick: (e) => { e.stopPropagation(); openScenario(it); } }, 'Otvoriť'),
        !arc && Host.scenarioSetShow ? h('button', { class: 'ib pc-arc', title: 'Presunúť do inej knižnice (relácie) – dá sa aj potiahnuť kartu na knižnicu vľavo', onclick: (e) => { e.stopPropagation(); moveDlg(it, l); } }, ico('move')) : '',
        !arc && it.kind !== 'plan' ? h('button', { class: 'workchip pc-work' + (it.work ? ' on' : '') + (it.final ? ' final' : ''), title: it.work ? 'Zrušiť značku WORK (rozpracované)' : 'Označiť ako rozpracované (WORK) – bude hore a v zozname Rozpracované', onclick: (e) => { e.stopPropagation(); toggleCardWork(it); } }, it.final ? 'FINAL' : 'WORK') : '',
        Host.versions ? h('button', { class: 'ib pc-arc', title: 'Verzie – aktuálna a staršie', onclick: (e) => { e.stopPropagation(); openVersions(it); } }, ico('clock')) : '',
        Host.archiveMove ? (arc ? h('button', { class: 'ib pc-arc', title: 'Vrátiť z archívu do knižnice relácie', onclick: (e) => { e.stopPropagation(); rowAct(it, l, true); } }, ico('up'))
          : h('button', { class: 'ib pc-arc', title: 'Archivovať – scenár sa presunie do archívu (zmizne z knižnice, ostane v Archíve relácií; dá sa vrátiť)', onclick: (e) => { e.stopPropagation(); rowAct(it, l, false); } }, ico('archive'))) : '',
        Host.trashScenario ? h('button', { class: 'ib pc-del', title: it.current ? 'Vymazať scenár – je otvorený, appka sa najprv opýta' : 'Vymazať scenár (presunie sa do Koša, odkiaľ sa dá vrátiť)', onclick: (e) => { e.stopPropagation(); trashScenario(it); } }, ico('trash')) : '')));
    const drawFiles = () => {
      files.innerHTML = '';
      const l = tree.find((x) => x.name === libSel);
      if (!l) { files.append(h('div', { class: 'empty' }, 'Vyberte knižnicu vľavo.')); return; }
      files.append(h('div', { class: 'proj-libh' }, h('h3', {}, l.name),
        l.archive ? h('button', { onclick: () => toggleArc(true) }, ico('archive', 'Archív podľa sérií')) : null,
        l.path && !l.archive && Host.libExport ? h('button', { title: 'Celá knižnica v jednom súbore (.rundownlib) – pošlite ho mailom, AirDropom, cez USB; otvorí sa na Macu aj vo Windows', onclick: () => sendLibrary(l) }, ico('share', 'Poslať knižnicu')) : null,
        !l.archive && Host.libRename ? h('button', { title: 'Premenovať knižnicu – zmení sa názov relácie vo všetkých jej scenároch', onclick: () => renameLib(l) }, ico('edit', 'Premenovať')) : null,
        l.path ? h('button', { title: 'Ukázať priečinok knižnice na disku', onclick: () => Host.libReveal({ path: l.path }) }, ico('folder', 'Na disku')) : null,
        !l.archive && Host.libDelete ? h('button', { class: 'pc-del', title: 'Zmazať knižnicu (priečinok aj scenáre idú do Koša, dajú sa vrátiť)', onclick: () => delLib(l) }, ico('trash', 'Zmazať')) : null));
      if (l.path) files.append(h('p', { class: 'pc-path lib-where' }, l.archive ? 'Archív má každá knižnica vo svojom priečinku: 01 LIBRARY/<knižnica>/ARCHIVE/<scenár>/' : 'Na disku: ' + l.path + '  ·  Vlastný cloud: /RUNDOWN APPS/01 LIBRARY/' + l.name));
      if (l.archive) {      // archív: hľadať vo všetkých knižniciach alebo iba vo vybraných
        const names = [...new Set(l.files.map((x) => safeLib(x.show)))].sort((a, b) => a.localeCompare(b, 'sk'));
        files.append(h('div', { class: 'arc-chips' }, h('button', { type: 'button', class: arcLibs.size ? '' : 'on', onclick: () => { arcLibs.clear(); drawFiles(); } }, 'Všetky knižnice'),
          names.map((n) => h('button', { type: 'button', class: arcLibs.has(n) ? 'on' : '', onclick: () => { if (arcLibs.has(n)) arcLibs.delete(n); else arcLibs.add(n); drawFiles(); } }, n))));
      }
      const shown = l.files.filter((it) => (!l.archive || !arcLibs.size || arcLibs.has(safeLib(it.show))) && (!projQuery || f([it.title, it.name, it.ep, listTitle(it)].join(' ')).includes(f(projQuery))));
      const sk = projSort.k, dir = projSort.desc ? -1 : 1;
      const epN = (it) => (Number(it.season) || 0) * 1000 + (Number(it.episode) || 0);
      shown.sort((a, b) => dir * (sk === 'name' ? String(a.title || a.name).localeCompare(String(b.title || b.name), 'sk', { numeric: true })
        : sk === 'ep' ? (epN(a) - epN(b)) || String(a.title || a.name).localeCompare(String(b.title || b.name), 'sk') : (a.mtime - b.mtime)));
      if (!shown.length) files.append(h('div', { class: 'empty' }, l.files.length ? 'Nič sa nenašlo.' : 'Knižnica je prázdna – založte nový scenár.'));
      shown.sort((a, b) => (b.work ? 1 : 0) - (a.work ? 1 : 0));      // WORK = rozpracované je vždy prvé
      for (const k of [...sel.keys()]) if (!l.files.some((x) => x.path === k)) sel.delete(k);
      if (shown.length > 1 || sel.size) {
        const bar = h('div', { class: 'proj-sel' + (sel.size ? ' on' : '') },
          h('label', {}, h('input', { type: 'checkbox', checked: sel.size > 0 && shown.every((x) => sel.has(x.path)), onchange: (e) => { if (e.target.checked) for (const x of shown) { if (x.path) sel.set(x.path, x); } else sel.clear(); drawFiles(); } }), sel.size ? `Vybrané: ${sel.size}` : 'Vybrať viac'),
          sel.size ? h('span', { class: 'psb' },
            l.archive ? (Host.archiveRestore ? h('button', { onclick: () => bulk('restore') }, ico('up', 'Vrátiť z archívu')) : null)
              : [Host.scenarioSetShow ? h('button', { onclick: () => bulk('move') }, ico('move', 'Presunúť')) : null, Host.archiveMove ? h('button', { onclick: () => bulk('arc') }, ico('archive', 'Archivovať')) : null],
            Host.trashScenario ? h('button', { class: 'pc-del', onclick: () => bulk('trash') }, ico('trash', 'Vymazať')) : null,
            h('button', { onclick: () => { sel.clear(); drawFiles(); } }, 'Zrušiť výber')) : null);
        files.append(bar);
      }
      const sections = [['pres', 'PREZENTÁCIE', (x) => x.kind === 'pres', () => newPresentation()], ['scen', 'SCENÁRE', (x) => !x.kind || x.kind === 'scen', () => newScenario(l.name)], ['dispo', 'DISPOZÍCIE', (x) => x.kind === 'dispo', () => newDispoMenu()], ['log', 'LOG', (x) => x.kind === 'log', () => go('logger')]];
      const al = tree.find((x) => x.archive), aitems = al ? al.files.filter((x) => safeLib(x.show).toLowerCase() === l.name.toLowerCase() && (!projQuery || f([x.title, x.name, x.ep].join(' ')).includes(f(projQuery)))) : [];
      const col = (ic, title, list, mk, arcL) => h('div', { class: 'proj-col' }, h('div', { class: 'proj-sec' }, h('h4', {}, ic, title, h('small', {}, String(list.length))), mk ? h('button', { class: 'ib', title: 'Nový', onclick: mk }, ico('plus')) : null),
        list.length ? list.map((it) => cardOf(it, arcL || l, !!arcL)) : h('div', { class: 'empty sm' }, '—'));
      // riadky: prezentácia | scenár (v strede) | dispozícia | log; prepojené dokumenty (link.id) sú v riadku scenára, samostatné majú riadok bez scenára
      const linkedRows = (items, lib, arc) => {
        const P = items.filter(sections[0][2]), S = items.filter(sections[1][2]), D = items.filter(sections[2][2]), G = items.filter((x) => x.kind === 'log');
        const sP = modOn('cast'), sD = modOn('prod'), sG = modOn('log');
        const cell = (list, k, jl, jr, logs) => h('div', { class: 'pr-cell k-' + k + (jl ? ' jl' : '') + (jr ? ' jr' : '') }, list.length ? list.map((it) => cardOf(it, lib, arc, logs)) : h('div', { class: 'pr-none' }, '—'));
        const hd = (k, t, n, mk) => h('div', { class: 'proj-sec' }, h('h4', {}, kindIc(k), t, h('small', {}, String(n))),
          h('span', { class: 'proj-sec-b' }, h('button', { class: 'ib prio' + (rowPrio.includes(k) ? ' on' : ''), title: rowPrio.includes(k) ? 'Riadky s týmto druhom sú hore (zapnuté) – kliknutím vypnete' : 'Zoradiť riadky: najprv tie, ktoré majú tento druh dokumentu', onclick: () => { rowPrio = rowPrio.includes(k) ? rowPrio.filter((x) => x !== k) : [...rowPrio, k]; try { localStorage.setItem('rd.rowPrio', JSON.stringify(rowPrio)); } catch (_) {} drawFiles(); } }, ico('up')),
            ...(!arc && mk ? [h('button', { class: 'ib', title: 'Nový', onclick: mk }, ico('plus'))] : [])));
        const colsN = 1 + (sP ? 1 : 0) + (sD ? 1 : 0), rst = `--cols:repeat(${colsN},minmax(0,1fr));width:${colsN > 3 ? colsN * 100 / 3 + '%' : '100%'};min-width:${colsN * 300}px`;
        const head = h('div', { class: 'pr-row pr-head', style: rst }, sP ? hd('pres', 'PREZENTÁCIE', P.length, sections[0][3]) : null, hd('scen', 'SCENÁRE', S.length, sections[1][3]), sD ? hd('dispo', 'DISPOZÍCIE', D.length, sections[2][3]) : null);
        const relink = async (it, sc) => { try { await Host.setLink({ path: it.path, link: sc ? { id: sc.id, title: sc.title || sc.name } : null }); toast(sc ? `„${it.title || it.name}“ je prepojené so scenárom „${sc.title || sc.name}“.` : 'Prepojenie zrušené.'); } catch (e) { toast(e.message); } load(); };
        const draggable = (x) => x && (x.kind === 'pres' || x.kind === 'dispo' || x.kind === 'log');
        const dropRow = (row, sc) => {      // potiahnutie prezentácie / dispozície / logu na riadok scenára = prepojiť; na samostatný riadok = zrušiť prepojenie
          if (arc) return row;
          row.addEventListener('dragover', (e) => { if (draggable(dragIt) && Host.setLink) { e.preventDefault(); row.classList.add('drop-on'); } });
          row.addEventListener('dragleave', (e) => { if (!row.contains(e.relatedTarget)) row.classList.remove('drop-on'); });
          row.addEventListener('drop', (e) => { row.classList.remove('drop-on'); if (!draggable(dragIt) || !Host.setLink) return; e.preventDefault(); e.stopPropagation(); const it = dragIt; dragIt = null; if ((it.link || '') === (sc ? sc.id : '')) return; relink(it, sc); });
          return row;
        };
        const rows = h('div', { class: 'pr-rows' }, head), used = new Set(), defs = [];
        for (const sc of S) {
          const lp = P.filter((x) => x.link === sc.id), ld = D.filter((x) => x.link === sc.id), lg = G.filter((x) => x.link === sc.id);
          [...lp, ...ld, ...lg].forEach((x) => used.add(x));
          defs.push({ has: { pres: lp.length > 0, scen: true, dispo: ld.length > 0 }, work: !![sc, ...lp, ...ld, ...lg].some((x) => x.work),
            mk: () => dropRow(h('div', { class: 'pr-row' + (lp.length || ld.length || lg.length ? ' linked' : ''), style: rst }, sP ? cell(lp, 'pres', false, lp.length > 0) : null, cell([sc], 'scen', sP && lp.length > 0, sD && ld.length > 0, sG ? lg : null), sD ? cell(ld, 'dispo', ld.length > 0, false) : null), sc) });
        }
        for (const x of items.filter((y) => !used.has(y) && ((y.kind === 'pres' && sP) || (y.kind === 'dispo' && sD) || (y.kind === 'log' && sG))))
          defs.push({ has: { pres: x.kind === 'pres', scen: x.kind === 'log', dispo: x.kind === 'dispo' }, work: !!x.work,
            mk: () => dropRow(h('div', { class: 'pr-row solo', style: rst }, sP ? cell(x.kind === 'pres' ? [x] : [], 'pres') : null, cell(x.kind === 'log' ? [x] : [], 'scen'), sD ? cell(x.kind === 'dispo' ? [x] : [], 'dispo') : null), null) });
        // priorita zobrazenia: riadky, ktoré majú dokument vo vybranom stĺpci, idú hore (v poradí zapnutia); inak najprv WORK
        const cmp = (x, y) => { for (const k of rowPrio) { const d = (y[0].has[k] ? 1 : 0) - (x[0].has[k] ? 1 : 0); if (d) return d; } return ((y[0].work ? 1 : 0) - (x[0].work ? 1 : 0)) || (x[1] - y[1]); };
        const order = defs.map((d, i) => [d, i]).sort(cmp).map((x) => x[0]);
        for (const d of order) rows.append(d.mk());
        if (!arc && Host.setLink) rows.append(dropRow(h('div', { class: 'pr-unlink' }, 'Potiahnite sem prezentáciu, dispozíciu alebo log, aby ste zrušili prepojenie so scenárom'), null));
        return rows;
      };
      const pv = projView;
      if (pv === 'arc') files.append(linkedRows(aitems, al || l, true));
      else if (pv === 'all') files.append(linkedRows(shown, l, false));
      else { const [k, t, test, mk] = sections.find((x) => x[0] === pv) || sections[1]; files.append(h('div', { class: 'proj-cols one' }, col(kindIc(k), t, shown.filter(test), mk))); }
      icons(files);
    };
    let dragIt = null;
    const sel = new Map();      // multi-select: path → scenario of the library on the screen
    const bulk = async (act) => {
      const items = [...sel.values()].filter((x) => x.path); if (!items.length) return;
      const l = tree.find((x) => x.name === libSel) || {};
      const run = async (fn, doneTxt) => {
        let ok = 0; const bad = [];
        for (const it of items) { try { if (it.current) { bad.push((it.title || it.name) + ' (je otvorený)'); continue; } await fn(it); ok++; } catch (e) { bad.push((it.title || it.name) + ': ' + e.message); } }
        sel.clear(); arcItems = null; toast(`${doneTxt}: ${ok} z ${items.length}.` + (bad.length ? ' Nepodarilo sa: ' + bad.slice(0, 3).join('; ') : '')); await load();
      };
      if (act === 'trash') dialog('Vymazať vybrané scenáre?', h('div', {}, h('p', {}, `${items.length} scenárov sa presunie do Koša${WIN ? '' : ' na Macu'} (s cloudom sa zmažú aj tam). Otvorený scenár sa preskočí.`),
        h('ul', { class: 'note-s' }, items.slice(0, 12).map((it) => h('li', {}, it.title || it.name)), items.length > 12 ? h('li', {}, `… a ďalších ${items.length - 12}`) : null),
        h('div', { class: 'btns' }, h('button', { class: 'pri danger', onclick: () => { closeDialog(); run((it) => Host.trashScenario({ path: it.path }), 'Vymazané'); } }, ico('trash', 'Vymazať')), h('button', { onclick: closeDialog }, 'Zrušiť'))));
      else if (act === 'arc') run(async (it) => { try { await archiveDispo(RD.normalize(await Host.archiveRead({ path: it.path })), true); } catch (_) {} await Host.archiveMove({ path: it.path }); }, 'Archivované');
      else if (act === 'move') {
        const others = tree.filter((x) => !x.archive && x.name !== l.name), inp = h('input', { placeholder: 'alebo nová knižnica – názov relácie' });
        const go2 = (show) => { closeDialog(); run((it) => Host.scenarioSetShow({ path: it.path, show }), 'Presunuté do ' + show); };
        dialog('Presunúť do knižnice', h('div', {}, h('p', { class: 'note-s' }, `${items.length} scenárov – kam?`),
          h('div', { class: 'mv-libs' }, others.map((x) => h('button', { onclick: () => go2(x.name) }, ico('archive', x.name)))),
          h('div', { class: 'row' }, inp, h('button', { class: 'pri', onclick: () => { const v = inp.value.trim().toUpperCase(); if (v) go2(v); } }, 'Presunúť'))));
        icons($('dlgBody'));
      } else if (act === 'restore') run((it) => Host.archiveRestore({ path: it.path }), 'Vrátené z archívu');
    };
    const moveTo = async (it, show) => {
      if (!show || show.toLowerCase() === String(it.show || '').toLowerCase()) return;
      try { await Host.scenarioSetShow({ path: it.path, show }); toast(`„${it.title || it.name}“ je v knižnici ${show}.`); setTimeout(load, it.current ? 900 : 100); } catch (e) { toast(e.message); }   /* the view stays in the library where the user is */
    };
    const moveDlg = (it, l) => {
      const others = tree.filter((x) => !x.archive && x.name !== l.name);
      const inp = h('input', { placeholder: 'alebo nová knižnica – názov relácie' });
      dialog('Presunúť do knižnice', h('div', {}, h('p', { class: 'note-s' }, `Scenár „${it.title || it.name}“ – kam?`),
        h('div', { class: 'mv-libs' }, others.map((x) => h('button', { onclick: () => { closeDialog(); moveTo(it, x.name); } }, ico('archive', x.name)))),
        h('div', { class: 'row' }, inp, h('button', { class: 'pri', onclick: () => { const v = inp.value.trim().toUpperCase(); if (v) { closeDialog(); moveTo(it, v); } } }, 'Presunúť'))));
      icons($('dlgBody'));
    };
    const renameLib = async (l) => {
      const r = await ask('Premenovať knižnicu', [{ label: 'Nový názov relácie', value: l.name }]); if (!r || !r[0].trim() || r[0].trim() === l.name) return;
      const to = r[0].trim().toUpperCase();
      try { const x = await Host.libRename({ from: l.name, to }); libSel = to; toast(`Knižnica ${l.name} → ${to} (${x.count} scenárov).`); setTimeout(load, 900); } catch (e) { toast(e.message); }
    };
    const load = async () => {
      try { await seasonsLoad(); tree = await Host.libTree(); } catch (e) { files.append(h('p', { class: 'err' }, e.message)); return; }
            // prezentácie a dispozície majú vlastné zoznamy (Casting, Produkcia)
      libSel = actLib() || libSel;
      const same = tree.find((x) => x.name.toLowerCase() === String(libSel || '').toLowerCase());
      if (same) libSel = same.name;        // the same library (also when written with other letters) – the view does not jump
      else libSel = (tree.find((x) => x.name.toLowerCase() === String(doc.show || '').toLowerCase()) || tree[0] || {}).name || '';
      // the same scenario (same id) in several files = duplicates (old copies from a backup / sync) → offer to merge them
      const ids = new Map(); for (const l of tree) for (const it of l.files || []) if (it.id) ids.set(it.id, (ids.get(it.id) || 0) + 1);
      const dupN = [...ids.values()].filter((n) => n > 1), extra = dupN.reduce((a, n) => a + n - 1, 0);
      dupBox.innerHTML = '';
      let dOff = {}; try { dOff = JSON.parse(localStorage.getItem('rd.dupOff') || '{}'); } catch (_) {}
      const closeX = (key, sig) => h('button', { class: 'ib dup-x', title: 'Ignorovať toto oznámenie (ukáže sa znova, až keď pribudnú ďalšie)', onclick: (e) => { dOff[key] = sig; try { localStorage.setItem('rd.dupOff', JSON.stringify(dOff)); } catch (_) {} const bar = e.target.closest('.dup-bar'), ex = bar.nextElementSibling; if (ex && ex.classList.contains('dup-list')) ex.remove(); bar.remove(); conf[key].clear(); drawFiles(); } }, ico('x'));
      const dupList = () => { const by = new Map(); for (const l of tree) for (const it of l.files || []) if (it.id) { if (!by.has(it.id)) by.set(it.id, []); by.get(it.id).push({ lib: l.name, it }); } return [...by.values()].filter((a) => a.length > 1); };
      const dupDetail = () => h('div', { class: 'dup-list' }, ...dupList().map((a) => { const best = a.reduce((x, y) => (((y.it.m || 0) - (x.it.m || 0)) || (y.it.mtime - x.it.mtime) > 0 ? y : x)); return h('div', { class: 'dup-g' }, h('b', {}, a[0].it.title || a[0].it.name), ...a.map((x) => h('div', { class: 'dup-f' }, (x === best ? 'ostane (najnovšia): ' : 'zlúčiť do nej, potom do Koša: ') + x.lib + ' › ' + x.it.name + '.rundown – ' + new Date(x.it.mtime).toLocaleString('sk-SK') + (x.it.days ? `, dni: ${x.it.days}, scény: ${x.it.scenes}` : '')))); }));
      conf.dup.clear(); conf.mig.clear();
      if (extra && Host.tidyProjects && dOff.dup !== extra) dupList().forEach((a) => a.forEach((x) => conf.dup.add(x.it.path)));
      if (extra && Host.tidyProjects && dOff.dup !== extra) dupBox.append(h('div', { class: 'dup-bar' }, ico('copy'), h('span', {}, `${dupN.length} ${dupN.length === 1 ? 'scenár je' : dupN.length < 5 ? 'scenáre sú' : 'scenárov je'} v knižniciach viackrát (${extra} ${extra === 1 ? 'kópia navyše' : extra < 5 ? 'kópie navyše' : 'kópií navyše'}). Zlúčia sa do najnovšej, ostatné pôjdu do Koša.`),
        h('button', { onclick: (e) => { const bar = e.target.closest('.dup-bar'); const ex = bar.nextElementSibling; if (ex && ex.classList.contains('dup-list')) ex.remove(); else bar.after(dupDetail()); } }, ico('eye', 'Ktoré')), h('button', { class: 'pri', onclick: () => openTidy() }, ico('tidy', 'Zlúčiť duplicity')), closeX('dup', extra)));
      if (Host.migrateKinds) { try { const m = await Host.migrateKinds({ dry: true });
        if (m && m.scenarios && dOff.mig !== m.scenarios) (m.list || []).forEach((x) => conf.mig.add(x.path));
        if (m && m.scenarios && dOff.mig !== m.scenarios) dupBox.append(h('div', { class: 'dup-bar' }, ico('doc'), h('span', {}, `${m.scenarios} starých scenárov obsahuje aj prezentáciu (${m.pres}) alebo dispozície (${m.dispo}). Oddelia sa na samostatné dokumenty prepojené so scenárom; pôvodný súbor sa zálohuje.`),
          h('button', { onclick: (e) => { const bar = e.target.closest('.dup-bar'); const ex = bar.nextElementSibling; if (ex && ex.classList.contains('dup-list')) ex.remove(); else bar.after(h('div', { class: 'dup-list' }, ...(m.list || []).map((x) => h('div', { class: 'dup-g' }, h('b', {}, x.title), h('div', { class: 'dup-f' }, `${x.show ? x.show + ' › ' : ''}${x.file} – obsahuje ${[x.pres ? 'prezentáciu' : '', x.dispo ? 'dispozície' : ''].filter(Boolean).join(' aj ')}`))))); } }, ico('eye', 'Ktoré')),
          h('button', { class: 'pri', onclick: async () => { try { const r = await Host.migrateKinds({ dry: false }); toast(r.errors && r.errors.length ? 'Chyba: ' + r.errors[0] : `Oddelené: ${r.pres} prezentácií, ${r.dispo} dispozícií.`); } catch (e) { toast(e.message); } load(); } }, ico('tidy', 'Oddeliť')), closeX('mig', m.scenarios))); } catch (_) {} }
      icons(dupBox);
      drawLibs(); drawFiles();
      libRefresh().then(() => { if (view === 'projects') renderSide(); });
    };
    load();
    return page;
  }
  async function openScenario(it) {
    if (it.current) { go(doc.days.some((d) => d.blocks.length) ? doc.days[0].id : 'head'); return; }
    clearTimeout(saveT); if (dirty) await save();
    try {
      const r = await Host.openHere({ path: it.path });
      if (r && r.text) { start(r); const lb = String(doc.show || '').normalize('NFC').trim(); if (lb) { try { localStorage.setItem('rd.lib', lb); localStorage.setItem('rd.show', lb); } catch (_) {} drawLibSw(); } toast('Otvorené: ' + (it.title || it.name)); }
    } catch (e) { toast(e.message); }
  }
  // „+ Nová dispozícia“: tri cesty – z otvoreného scenára, vlastná (prázdny scenár iba na dispozície), alebo skopírovaná z iného scenára
  function newDispoMenu() {
    const lib = actLib(), open = !noScen;
    const choice = (icon, title, sub, fn, dis) => h('button', { class: 'dchoice', disabled: !!dis, onclick: () => { closeDialog(); fn(); } }, h('b', {}, ico(icon, title)), h('span', { class: 'note-s' }, sub));
    dialog('Nová dispozícia', h('div', { class: 'dchoices' },
      open && doc.kind !== 'pres' ? choice('film', 'Z otvoreného scenára', doc.kind === 'scen' ? `Nová samostatná dispozícia s dňami, scénami a časmi zo scenára „${doc.title || 'bez názvu'}“ – nadviaže sa naň.` : `Dispozície scenára „${doc.title || 'bez názvu'}“ – dni, scény a časy sa preberú zo scenára.`, () => (doc.kind === 'scen' ? newDispoLinked() : go('dispo'))) : null,
      choice('plus', 'Vlastná dispozícia', lib ? `Nový prázdny scenár v knižnici ${lib} iba na dispozície – dni a program si pridáte sami.` : 'Najprv vyberte knižnicu hore.', () => newDispo(lib), !lib),
      choice('copy', 'Z iného scenára', 'Skopíruje dispozície (dni, štáb, autá, ubytovanie) existujúceho scenára do nového.', () => newDispoFrom(lib), !lib)));
  }
  async function newDispoLinked() {      // samostatná dispozícia z otvoreného scenára (kópia dní a scén, odkaz na scenár)
    clearTimeout(saveT); if (dirty) await save();
    const src = doc, n = dispoOnly(src), lib = src.show;
    n.id = RD.newProject().id; n.title = src.title || 'Scenár'; n.m = Date.now(); n.kind = 'dispo'; n.link = { id: src.id, title: src.title || '' };
    if (n.dispo) { n.dispo.online = null; n.dispo.imported = null; }
    if (Host.newHere) await Host.newHere();
    start({ text: RD.serialize(n), isNew: true, show: lib });
    mod = 'prod'; keepMod(); rememberShow(lib); commit(doc); go('dispo'); toast(`Nová dispozícia z „${src.title || 'scenára'}“ (samostatný dokument).`);
  }
  async function newDispoFrom(lib) {
    await libRefresh();
    const all = Object.values(libMetas).flatMap((l) => (l.files || []).map((f) => Object.assign({ lib: l.name }, f))).filter((f) => f.path);
    let q = '';
    const list = h('div', { class: 'arc-list', style: 'max-height:52vh;overflow:auto' });
    const draw = () => {
      list.innerHTML = '';
      const items = all.filter((f) => !q || fold([f.lib, f.title, f.name].join(' ')).includes(fold(q))).slice(0, 80);
      if (!items.length) list.append(h('p', { class: 'note-s' }, 'Nič sa nenašlo.'));
      for (const f of items) list.append(h('button', { class: 'sv', style: 'display:block;width:100%;text-align:left', onclick: async () => {
        try {
          const src = RD.normalize(await Host.archiveRead({ path: f.path }));
          if (!hasDispo(src) && src.kind !== 'scen') { toast('Tento scenár nemá dispozície.'); return; }
          closeDialog();
          clearTimeout(saveT); if (dirty) await save();
          if (Host.newHere) await Host.newHere();
          const n = dispoOnly(src); n.id = RD.newProject().id; n.show = lib; n.title = src.title || 'Scenár'; n.m = Date.now(); n.episode = ''; n.kind = 'dispo'; n.link = { id: src.id, title: src.title || '' }; if (n.dispo) { n.dispo.online = null; n.dispo.imported = null; }
          start({ text: RD.serialize(n), isNew: true, show: lib });
          rememberShow(lib); commit(doc); go('dispo'); toast(`Dispozície z „${src.title || f.name}“ sú v novom scenári v knižnici ${lib}.`);
        } catch (e) { toast(e.message); }
      } }, h('b', {}, f.title || f.name || 'scenár'), h('span', { class: 'note-s' }, '  ' + f.lib)));
    };
    const inp = h('input', { type: 'search', placeholder: 'Hľadať…', style: 'width:100%;margin-bottom:8px', oninput: (e) => { q = e.target.value; draw(); } });
    dialog('Dispozícia z iného scenára', h('div', {}, inp, list)); draw(); setTimeout(() => inp.focus(), 50);
  }
  async function newDispo(show) {       // dispozície patria k scenáru epizódy → založí sa nový scenár a rovno sa otvoria jeho dispozície
    if (!show) { toast('Najprv vyberte knižnicu hore.'); return; }
    clearTimeout(saveT); if (dirty) await save();
    if (Host.newHere) await Host.newHere();
    start({ text: '', isNew: true, show });
    doc.kind = 'dispo'; mod = 'prod'; keepMod(); rememberShow(show);
    go('dispo'); toast(`Nová dispozícia v knižnici ${show}.`);
    pickCasting(show).catch(() => {});
  }
  async function newScenario(show) {
    clearTimeout(saveT); if (dirty) await save();
    if (Host.newHere) await Host.newHere();
    start({ text: '', isNew: true, show });
    doc.kind = 'scen'; mod = 'scen'; keepMod(); rememberShow(show);
    go('head'); toast(`Nový scenár v knižnici ${show}.`);
    pickCasting(show).finally(() => setTimeout(ncEpisodeSplash, 400));
  }

  // ---------- archive of past episodes: a panel on the right, always at hand ----------
  let arcQuery = '', arcItems = null, arcShow = null, arcAiHits = null, arcBusy = '', arcYear = '', arcSeason = '';
  let arcSort = localStorage.getItem('rd.arcSort') || 'season', arcFiles = localStorage.getItem('rd.arcFiles') === '1', arcDesc = localStorage.getItem('rd.arcAsc') !== '1';
  // full text of an archived scenario for the keyword search (cached by path + mtime): titles, texts, notes, props, PP, people, places
  const arcFull = new Map();
  const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  async function arcText(it) {
    const k = it.path + '|' + it.mtime;
    if (!arcFull.has(k)) {
      let v = null;
      try {
        const p = await archiveLoad(it), T = (x) => RD.htmlToText(x || '');
        const parts = [], scenes = [];
        parts.push(p.title, p.show, p.intro && T(p.intro), (p.themes || []).map((t) => [t.title, T(t.text)].join(' ')).join(' '), p.place && T(p.place.text));
        for (const q of p.people || []) parts.push([q.name, q.role, q.desc, q.story].join(' '));
        for (const d of p.days) for (const b of d.blocks) {
          const t = [b.title, T(b.text), T(b.note), T(b.notes), b.props, b.pp, T(b.cliff), b.location, b.goal, (b.fields || []).map((x) => x.label + ' ' + T(x.text)).join(' '), (b.items || []).map((x) => x.name + ' ' + T(x.text)).join(' '), (b.log || []).map((x) => x.note).join(' ')].filter(Boolean).join(' ');
          scenes.push({ where: d.label + ' › ' + (b.title || RD.BLOCK_TYPES[b.type].short), txt: fold(t), raw: t });
        }
        v = { txt: fold(parts.filter(Boolean).join(' ') + ' ' + scenes.map((x) => x.txt).join(' ')), scenes };
      } catch (_) {}
      arcFull.set(k, v);
    }
    return arcFull.get(k);
  }
  // Groq annotations (problém / riešenie / položky), kept on this device by path + mtime
  const arcAnn = (() => { try { return JSON.parse(localStorage.getItem('rd.arcAI') || '{}'); } catch (_) { return {}; } })();
  const annOf = (it) => arcAnn[it.path + '|' + it.mtime] || null;
  async function arcAiSearch(redraw) {
    if (!prefs.groqKey) { toast('AI vyhľadávanie potrebuje Groq API kľúč – zadajte ho v Nastaveniach.'); return; }
    if (!arcItems) arcItems = await archiveList(true);
    const todo = arcItems.filter((it) => !annOf(it));
    try {
      for (let i = 0; i < todo.length; i++) {
        arcBusy = `Groq číta scenáre a píše anotácie… ${i + 1} / ${todo.length}`; redraw();
        const p = await archiveLoad(todo[i]);
        arcAnn[todo[i].path + '|' + todo[i].mtime] = await window.RDAI.groqAnnotate(p, prefs.groqKey, prefs.groqModel, { onWait: (s) => { arcBusy = `AI: čakám ${s} s na bezplatný limit… (${i + 1} / ${todo.length})`; redraw(); } });
        try { localStorage.setItem('rd.arcAI', JSON.stringify(arcAnn)); } catch (_) {}
      }
      if (arcQuery.trim()) {
        arcBusy = 'Groq hľadá súvisiace epizódy…'; redraw();
        const items = arcItems.filter(annOf).map((it) => ({ it, title: it.title || it.name, show: it.show, a: annOf(it) }));
        arcAiHits = (await window.RDAI.groqArcSearch(arcQuery.trim(), items, prefs.groqKey, prefs.groqModel)).map((x) => ({ it: x.item.it, why: x.why }));
      } else arcAiHits = null;
      arcBusy = '';
      if (!todo.length && !arcQuery.trim()) toast('Anotácie sú hotové – napíšte, čo hľadáte, a kliknite znova na AI vyhľadávanie.');
    } catch (e) { arcBusy = ''; toast('Groq: ' + e.message); }
    redraw();
  }
  function toggleArc(force) {
    const on = force == null ? !document.body.classList.contains('arc-on') : force;
    document.body.classList.toggle('arc-on', on);
    try { localStorage.setItem('rd.arcOn', on ? '1' : ''); } catch (_) {}
    if (on) { arcItems = null; arcShow = null; renderArc(); }
    renderSide();
  }
  async function renderArc() {
    const pn = $('arcPanel'); pn.innerHTML = '';
    const head = h('div', { class: 'arc-ph' }, h('b', {}, 'Archív relácií'),
      h('button', { title: 'Postavy s fotkou zapamätané pre ďalšie scenáre', onclick: () => openDir('people') }, ico('arcppl', 'Archív postáv')),
      h('button', { title: 'Dispozície archivovaných scenárov – zobraziť, PDF, prevziať štáb a autá', onclick: () => openDispoArc() }, ico('arcdisp', 'Archív dispozícií')),
      h('button', { class: 'ib', title: 'Zavrieť archív', onclick: () => toggleArc(false) }, ico('x')));
    pn.append(head);
    if (arcShow) { pn.append(await arcPreview(arcShow)); icons(pn); return; }
    if (Host.scenarioSetShow && Host.libTree) pn.append(await libDropStrip('arc', async (d, lib) => {
      try { await Host.scenarioSetShow({ path: d.it.path, show: lib }); toast(`„${d.it.title || d.it.name}“ je v knižnici ${lib} (mimo archívu).`); arcItems = null; libRefresh(); renderArc(); } catch (e) { toast(e.message); }
    }, 'Scenár z archívu pretiahnite na knižnicu – vráti sa do nej:'));
    let qT = null;
    const q = h('input', { type: 'search', placeholder: 'Hľadať – napr. futbal, kotlík, Rajo, reštaurácia…', value: arcQuery, oninput: (e) => { arcQuery = e.target.value; arcAiHits = null; clearTimeout(qT); qT = setTimeout(draw, 200); }, onkeydown: (e) => { if (e.key === 'Enter' && e.metaKey) arcAiSearch(draw); } });
    pn.append(h('div', { class: 'arc-tools' },
      h('button', { class: 'pri', onclick: () => openImport(null, 'archive') }, ico('import', 'Pridať starý scenár')),
      !Host.libTree ? h('button', { title: 'Uloží kópiu otvoreného scenára do archívu', onclick: () => archiveScenario(null) }, ico('archive', 'Archivovať tento')) : null,
      h('button', { title: 'Groq prečíta všetky scenáre v archíve, ku každému napíše, aký bol problém a ako sme ho riešili, a nájde epizódy podľa významu toho, čo hľadáte', onclick: () => arcAiSearch(draw) }, ico('spark', 'AI vyhľadávanie')),
      Host.archivePick ? h('button', { onclick: async () => { const n = await Host.archivePick(); if (n) { toast('Priečinok archívu: ' + n); arcItems = null; draw(); } } }, ico('cloud', 'Priečinok…')) : null), q);
    const list = h('div', { class: 'arc-list' }, h('p', { class: 'note-s' }, 'Načítavam…'));
    const fY = h('select', { title: 'Rok', onchange: (e) => { arcYear = e.target.value; draw(); } }), fS = h('select', { title: 'Séria', onchange: (e) => { arcSeason = e.target.value; draw(); } });
    const fO = h('select', { title: 'Zoradiť', onchange: (e) => { arcSort = e.target.value; try { localStorage.setItem('rd.arcSort', arcSort); } catch (_) {} draw(); } },
      [['season', 'Podľa sérií'], ['year', 'Podľa rokov'], ['name', 'Podľa názvu']].map(([v, n]) => h('option', { value: v, selected: v === arcSort }, n)));
    const fD = h('button', { class: 'ib arc-dir', title: 'Zostupne / vzostupne', onclick: () => { arcDesc = !arcDesc; try { localStorage.setItem('rd.arcAsc', arcDesc ? '' : '1'); } catch (_) {} fD.textContent = arcDesc ? '↓ Zostupne' : '↑ Vzostupne'; draw(); } }, arcDesc ? '↓ Zostupne' : '↑ Vzostupne');
    const filt = h('div', { class: 'arc-filt' }, fY, fS, h('div', { class: 'arc-sortrow' }, fO, fD));
    pn.append(filt, list);
    const fillFilters = () => {
      // the selects were empty when the seasons had been loaded before (fillFilters ran only on the first load) → filled on every first draw
      const L = allSeasons();
      fS.hidden = !L.length;
      const years = [...new Set(L.map((x) => x.year).concat((arcItems || []).map((it) => epInfo(it).year)).filter(Boolean).map(String))].sort().reverse();
      fY.innerHTML = ''; fY.append(h('option', { value: '' }, 'Všetky roky'), ...years.map((y) => h('option', { value: y, selected: y === arcYear }, y)));
      fS.innerHTML = ''; fS.append(h('option', { value: '' }, 'Všetky série'), ...[...L].sort((a, b) => b.num - a.num).map((x) => h('option', { value: x.id, selected: x.id === arcSeason }, (seasonLib(x) ? seasonLib(x) + ': ' : '') + seasonName(x))), h('option', { value: '-', selected: arcSeason === '-' }, 'Nezatriedené'));
    };
    const draw = async () => {
      if (!seasons) await seasonsLoad();
      if (!arcItems) { try { arcItems = await archiveList(true); } catch (e) { list.innerHTML = ''; list.append(h('p', { class: 'err' }, e.message)); return; } }
      if (!fY.options.length) fillFilters();
      const words = fold(arcQuery).split(/[\s,]+/).filter(Boolean);
      if (words.length && !arcAiHits) await Promise.all(arcItems.map(arcText));   // full text of every scenario (once)
      list.innerHTML = '';
      if (arcBusy) list.append(h('p', { class: 'note-s arc-busy' }, arcBusy));
      let shown;
      if (arcAiHits) {
        list.append(h('p', { class: 'note-s' }, `AI vyhľadávanie „${arcQuery}“ – ${arcAiHits.length} epizód. `, h('button', { class: 'lnk', onclick: () => { arcAiHits = null; draw(); } }, 'Späť na hľadanie slov')));
        shown = arcAiHits.map((x) => ({ it: x.it, hits: [], why: x.why }));
      } else {
        shown = [];
        for (const it of arcItems) {
          if (!words.length) { shown.push({ it, hits: [] }); continue; }
          const F = arcFull.get(it.path + '|' + it.mtime), a = annOf(it);
          const all = fold([it.title, it.show, it.name, a && [a.sum, a.problem, a.solution, a.keys.join(' ')].join(' ')].join(' ')) + ' ' + (F ? F.txt : '');
          if (!words.every((w) => all.includes(w))) continue;
          const hits = F ? F.scenes.filter((x) => words.some((w) => x.txt.includes(w))).slice(0, 4).map((x) => { const i = fold(x.raw).indexOf(words.find((w) => x.txt.includes(w))); return { where: x.where, snip: i < 0 ? '' : (i > 40 ? '…' : '') + x.raw.slice(Math.max(0, i - 40), i + 70).trim() + '…' }; }) : [];
          shown.push({ it, hits });
        }
      }
      // filter by year / season, then group: newest season first, unsorted at the end
      for (const x of shown) x.s = seasonOf(x.it);
      for (const x of shown) x.e = epInfo(x.it);
      shown = shown.filter((x) => (!arcYear || String(x.e.year) === arcYear) && (!arcSeason || (arcSeason === '-' ? !x.s : x.s && x.s.id === arcSeason)));
      if (!shown.length) list.append(h('div', { class: 'empty' }, arcItems.length ? (words.length ? 'Nič sa nenašlo. Skúste AI vyhľadávanie – hľadá podľa významu.' : 'Nič sa nenašlo.') : 'Archív je prázdny. Pridajte starý scenár (PDF, Word, Pages).'));
      const dir = arcDesc ? -1 : 1;
      const byName = (a, b) => a.e.name.localeCompare(b.e.name, 'sk');
      if (arcAiHits) { for (const x of shown) list.append(arcCard(x.it, x)); }
      else if (arcSort === 'name') { shown.sort((a, b) => dir * byName(a, b)); for (const x of shown) list.append(arcCard(x.it, x)); }
      else {
        // by season: year lines, under them the seasons; by year: year lines only. Unsorted (HOTEL SK…) at the end.
        const sNum = (x) => (x.s ? x.s.num : x.e.sn);
        const yr = (x) => (x.s || x.e.sn || arcSort === 'year' ? x.e.year : '') || '';
        const rest = shown.filter((x) => (arcSort === 'season' ? !sNum(x) : !x.e.year)), main = shown.filter((x) => !rest.includes(x));
        const lk = (x) => (serIsDef(x.it.show) ? '' : serKey(x.it.show));      // each library with its own list has its own block
        main.sort((a, b) => lk(a).localeCompare(lk(b)) || dir * (yr(a).localeCompare(yr(b)) || sNum(a) - sNum(b) || a.e.epn - b.e.epn) || byName(a, b));
        let lastY = null, lastS = null, lastL = '';
        for (const x of main) {
          const y = yr(x);
          if (lk(x) !== lastL) { lastL = lk(x); lastY = null; lastS = null; if (lastL) list.append(h('div', { class: 'arc-year' }, h('b', {}, lastL))); }
          if (y !== lastY) { list.append(h('div', { class: 'arc-year' }, h('b', {}, y || 'Bez roku'))); lastY = y; lastS = null; }
          if (arcSort === 'season' && sNum(x) !== lastS) { const n = sNum(x); list.append(h('div', { class: 'arc-grp' }, h('b', {}, n + '. séria'), h('small', {}, String(main.filter((q) => sNum(q) === n && yr(q) === y).length)))); lastS = n; }
          list.append(arcCard(x.it, x));
        }
        if (rest.length) { list.append(h('div', { class: 'arc-year' }, h('b', {}, 'Nezatriedené'), h('small', {}, String(rest.length)))); rest.sort(byName); for (const x of rest) list.append(arcCard(x.it, x)); }
      }
      icons(list);
    };
    draw(); icons(pn);
  }
  // read-only listing of an archived scenario – to look at it any time
  async function arcPreview(it) {
    const box = h('div', { class: 'arc-prev' }, h('button', { onclick: () => { arcShow = null; renderArc(); } }, ico('up', 'Späť na zoznam')));
    let p; try { p = await archiveLoad(it); } catch (e) { box.append(h('p', { class: 'err' }, e.message)); return box; }
    box.append(h('div', { class: 'arc-t', style: 'margin:10px 0' }, h('small', {}, (p.show || '') + ' · ' + RD.epCode(p)), h('b', {}, p.title),
      it.ver ? h('div', { class: 'ver-note' }, 'STARŠIA VERZIA z ' + new Date(it.ver).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' – aktuálna je otvorený scenár') : null));
    for (const d of p.days) {
      if (!d.blocks.length) continue;
      const dd = h('div', { class: 'ap-day' }, h('div', { class: 'ap-dh' }, h('b', {}, d.label + (d.title ? ' – ' + d.title : '')),
        h('button', { title: 'Vložiť deň do otvoreného scenára', onclick: () => insertDay(it, d.id, false) }, ico('plus', 'Vložiť'))));
      const map = RD.crewMap(d);
      for (const b of d.blocks) {
        const info = map.get(b.id);
        if (b.type === 'split' || b.type === 'merge' || b.type === 'band') { dd.append(h('div', { class: 'ap-bar ' + b.type }, b.type === 'band' ? b.title : RD.BLOCK_TYPES[b.type].short)); continue; }
        const el = h('div', { class: 'ap-b' + (info && info.inside && b.crew ? ' crew-' + b.crew : '') },
          h('div', { class: 'ap-t' }, (b.time ? b.time + ' ' : '') + (b.type === 'tmz' ? 'PLAYOUT: ' : b.type === 'sync' ? '' : '') + (b.title || '').toUpperCase()),
          b.type === 'sync' ? h('div', { class: 'ap-x' }, b.items.map((x) => x.name).join(', ')) : h('div', { class: 'ap-x', html: b.text || '' }),
          b.notes ? h('div', { class: 'ap-n', html: b.notes }) : null,
          (b.log && b.log.length) ? h('div', { class: 'ap-n' }, `${b.log.length} zápisov z výroby`) : null);
        el.addEventListener('click', () => el.classList.toggle('open'));
        dd.append(el);
      }
      box.append(dd);
    }
    return box;
  }
  // Archív: move a scenario (also an archived one) into another library – it leaves the ARCHIVE folder and lands in the main folder of that library
  async function arcMoveDlg(it) {
    let libs = []; try { libs = (await Host.libTree()).filter((x) => !x.archive); } catch (_) {}
    const go2 = async (show) => {
      show = String(show || '').trim(); if (!show) return;
      const wasArc = !!it.archived; closeDialog();
      try { await Host.scenarioSetShow({ path: it.path, show }); toast(`„${it.title || it.name}“ je ${wasArc ? 'vrátený z archívu' : 'presunutý'} do knižnice ${show}.`); arcItems = null; renderArc(); if (view === 'projects') renderMain(); } catch (e) { toast(e.message); }
    };
    const inp = h('input', { placeholder: 'alebo nová knižnica – názov relácie' });
    dialog(it.archived ? 'Vrátiť z archívu do knižnice' : 'Presunúť do knižnice', h('div', {},
      h('p', { class: 'note-s' }, `Scenár „${it.title || it.name}“ – kam? ${it.archived ? 'Presunie sa z archívu do hlavného priečinka vybranej knižnice.' : ''}`),
      h('div', { class: 'mv-libs' }, libs.map((x) => h('button', { class: x.name === it.show && !it.archived ? 'on' : '', onclick: () => go2(x.name) }, ico('film', x.name)))),
      h('div', { class: 'row' }, inp, h('button', { class: 'pri', onclick: () => go2(inp.value.trim().toUpperCase()) }, 'Presunúť'))));
    setTimeout(() => inp.focus(), 50);
  }
  function arcCard(it, m) {
    const scenes = it.days.reduce((a, d) => a + d.scenes, 0);
    const card = h('div', { class: 'arc-card' });
    if (Host.scenarioSetShow && Host.libTree && it.path) dragCard(card, { kind: 'arc', it, label: it.title || it.name || '' });
    const a = annOf(it);
    const body = h('div', { class: 'arc-days' });
    const fill = () => {
      body.innerHTML = '';
      for (const d of it.days) body.append(h('div', { class: 'arc-day' }, h('div', {}, h('b', {}, d.label), d.title ? ' – ' + d.title : '', h('small', {}, ` · ${d.scenes} scén`)),
        h('div', { class: 'btns' },
          h('button', { title: 'Skopíruje deň do tohto scenára (bez logov z výroby)', onclick: () => insertDay(it, d.id, false) }, ico('plus', 'Vložiť deň')),
          h('button', { title: 'Groq napíše tento deň pre aktuálnu reláciu – zachová postup, zmení mená a fakty', onclick: (e) => insertDay(it, d.id, true, e.currentTarget) }, ico('spark', 'Prispôsobiť cez AI')))));
      icons(body);
    };
    card.append(h('div', { class: 'arc-top', onclick: () => { card.classList.toggle('open'); if (card.classList.contains('open')) fill(); } },
      (() => { const e = (m && m.e) || epInfo(it); return h('div', { class: 'arc-t' }, h('small', {}, [it.show, e.place].filter(Boolean).join(' · ')), h('b', {}, kindIc('scen'), e.name, ' ', epCodeChip(it, e.code, () => { arcItems = null; renderArc(); })),
        arcFiles ? h('small', { class: 'arc-file' }, (it.folder ? it.folder + '/' : '') + it.name + '.rundown') : null); })(),
      h('div', { class: 'arc-m' }, `${it.days.length} dní · ${scenes} scén`, it.cur ? h('span', { class: 'arc-log', style: 'background:var(--acc)' }, 'otvorený') : null, it.logs ? h('span', { class: 'arc-log' }, 'logy z výroby') : null, h('small', {}, new Date(it.mtime).toLocaleDateString('sk-SK') + (it.folder ? ' · ' + it.folder : '')))),
      m && m.why ? h('div', { class: 'arc-why' }, m.why) : '',
      m && m.hits && m.hits.length ? h('div', { class: 'arc-hits' }, m.hits.map((x) => h('div', {}, h('b', {}, x.where), x.snip ? ' – ' + x.snip : ''))) : '',
      a && (a.problem || a.solution) ? h('details', { class: 'arc-ann' }, h('summary', {}, 'Problém a riešenie (AI)'),
        a.sum ? h('p', {}, a.sum) : null, a.problem ? h('p', {}, h('b', {}, 'Problém: '), a.problem) : null, a.solution ? h('p', {}, h('b', {}, 'Riešenie: '), a.solution) : null,
        a.keys.length ? h('p', { class: 'note-s' }, a.keys.join(' · ')) : null) : '',
      body,
      h('div', { class: 'btns arc-acts' },
        h('button', { class: 'pri', onclick: () => { arcShow = it; renderArc(); } }, ico('list', 'Zobraziť')),
        Host.scenarioSetShow && Host.libTree && it.path && !it.cur ? h('button', { title: it.archived ? 'Vrátiť z archívu do hlavného priečinka vybranej knižnice' : 'Presunúť do inej knižnice', onclick: () => arcMoveDlg(it) }, ico('move', it.archived ? 'Vrátiť do inej…' : 'Do knižnice…')) : null,
        Host.archiveRestore && it.archived ? h('button', { title: 'Vrátiť scenár z archívu späť do knižnice relácie', onclick: async () => { await restoreScenario(it); arcItems = null; renderArc(); } }, ico('up', 'Vrátiť do knižnice')) : null,
        Host.archiveMove && !it.archived && it.path && !it.cur ? h('button', { title: 'Presunúť do archívu', onclick: async () => { await archiveScenario(it); renderArc(); } }, ico('archive', 'Do archívu')) : null,
        Host.trashScenario && it.path ? h('button', { class: 'dng', title: 'Vymazať scenár (presunie sa do Koša)', onclick: () => trashScenario(it) }, ico('trash', 'Vymazať')) : null,
        it.id ? h('button', { title: 'Upraviť sériu, epizódu alebo názov (keď sa nezaradil správne)', onclick: () => arcEdit(it, () => renderArc()) }, ico('edit', 'Epizóda')) : null,
        Host.versions && it.id ? h('button', { title: 'Verzie – aktuálna a staršie (v hľadaní sa neukazujú)', onclick: () => openVersions(it) }, ico('clock', 'Verzie')) : null,
        h('button', { onclick: async () => { try { refSel.p = await archiveLoad(it); refSel.path = it.path; openClaude(curDay() ? curDay().id : ''); } catch (e) { toast(e.message); } } }, ico('spark', 'Vzor pre Clauda')),
        Host.archiveOpen ? h('button', { onclick: () => Host.archiveOpen({ path: it.path }) }, ico('open', 'Otvoriť')) : null));
    return card;
  }
  async function insertDay(it, dayId, ai, btn) {
    let src; try { src = await archiveLoad(it); } catch (e) { toast(e.message); return; }
    const d = src.days.find((x) => x.id === dayId); if (!d) return;
    let nd;
    if (ai) {
      if (!prefs.groqKey) { toast('Najprv zadajte Groq kľúč v Nastaveniach.'); openSettings(); return; }
      if (btn) { btn.disabled = true; btn.lastChild.textContent = 'Groq píše…'; }
      try {
        const t = await window.RDAI.groqAdapt(doc, RD.toText(src, { day: d.id, logs: true }).replace(/^[\s\S]*?(?=^# )/m, ''), prefs.groqKey, prefs.groqModel);
        nd = RD.fromText(t, blankLike()).project.days.find((x) => x.blocks.length);
        if (!nd) throw new Error('Groq nevrátil deň vo formáte.');
      } catch (e) { toast(e.message); if (btn) { btn.disabled = false; btn.lastChild.textContent = 'Prispôsobiť cez AI'; } return; }
    } else nd = cloneDay(d);
    snapshot();
    const same = doc.days.find((x) => x.label === nd.label);
    if (same && !same.blocks.some((b) => b.title || RD.htmlToText(b.text).trim())) { same.blocks = nd.blocks; same.title = same.title || nd.title; nd = same; }
    else { if (same) nd.label = nd.label + ' (vzor)'; doc.days.push(nd); }
    commit(nd); go(nd.id);
    toast(`Deň „${nd.label}“ vložený${ai ? ' – Groq ho prispôsobil, skontrolujte DOPLNIŤ' : ' zo vzoru'}.`, { label: 'Vrátiť', fn: undo });
  }

  // ---------- export ----------
  // ---------- export in another language (AI translates a copy of the scenario; the original stays untouched) ----------
  let expLang = '';
  // ---- Nastavenia › Export: predvolené formáty a priečinky; [modul, názov, ikona, formáty] ----
  const EXP_MOD = [
    ['pres', 'Prezentácia', 'photo', [['pdf', 'PDF'], ['pptx', 'PowerPoint (.pptx)']]],
    ['scen', 'Scenár', 'film', [['pdf', 'PDF'], ['docx', 'Word (.docx)'], ['rundown', 'Súbor .rundown'], ['txt', 'Text (.txt)']]],
    ['dispo', 'Dispozície', 'route', [['pdf', 'PDF'], ['xlsx', 'Excel (.xlsx)']]],
    ['plan', 'Kalendár', 'calendar', [['pdf', 'PDF'], ['xlsx', 'Excel (.xlsx)'], ...(Host.toNumbers ? [['numbers', 'Numbers (.numbers)']] : []), ['ics', 'Kalendár (.ics)']]],
    ['log', 'Log z výroby', 'link', [['pdf', 'PDF'], ['avid', 'Avid (.txt)'], ['premiere', 'Premiere Pro (.xml)'], ['resolve', 'DaVinci Resolve (.edl)'], ['txt', 'Text (.txt)']]],
    ['muster', 'Mustra', 'list', [['pdf', 'PDF'], ['xlsx', 'Excel (.xlsx)'], ['docx', 'Word (.docx)']]],
  ];
  const expCfg = () => { const c = prefs.exp || {}; return { on: c.on || {}, dir: c.dir || {} }; };
  const expOn = (m) => { const all = EXP_MOD.find((x) => x[0] === m)[3].map((f) => f[0]), on = expCfg().on[m]; return Array.isArray(on) ? all.filter((f) => on.includes(f)) : ['pdf']; };
  const expNames = (m) => EXP_MOD.find((x) => x[0] === m)[3].filter((f) => expOn(m).includes(f[0])).map((f) => f[1].replace(/ \(.*/, '')).join(' + ');
  let expRun = null;      // beží hromadný export → [uložené súbory]
  const expSave = async (fn, m, f, a) => { const dir = expCfg().dir[m + '.' + f] || '', r = await Host[fn](Object.assign({}, a, { to: { dir, auto: !!expRun } })); if (expRun && r) expRun.push({ r, lost: dir && typeof r === 'string' && !r.startsWith(dir) }); return r; };
  const xPdf = (m, a) => expSave('exportPdf', m, 'pdf', a), xFile = (m, f, a) => expSave('exportFile', m, f, a);
  // všetky predvolené formáty modulu naraz, bez otázok; fns = {formát: funkcia}
  async function expAll(m, fns) {
    const fs = expOn(m).filter((f) => fns[f]), lang = expLang; if (!fs.length) { toast('V Nastavenia › Export nie je pre tento modul zakliknutý žiadny formát.'); return; }
    if (expRun) { toast('Export ešte prebieha…'); return; }
    if (fs.length === 1) return fns[fs[0]]();
    const done = expRun = [];
    try { for (const f of fs) { expLang = lang; await fns[f](); } } finally { expRun = null; expLang = ''; }
    const last = done.find((x) => typeof x.r === 'string');
    toast(done.length < fs.length ? `Uložené súbory: ${done.length} z ${fs.length} – ostatné sa nepodarilo vytvoriť.` : done.some((x) => x.lost) ? 'Uložené, ale predvolený priečinok sa nenašiel – súbory sú v priečinku dokumentu.' : `Export hotový – uložené súbory: ${done.length}.`);
    if (last && Host.exportShow) Host.exportShow({ file: last.r });
  }
  const expBig = (m, run) => { const n = expNames(m); return n ? h('button', { class: 'pri exp-def', onclick: run }, h('b', {}, `Exportovať: ${n}`), h('small', {}, 'Predvolené formáty – zmeníte ich v Nastavenia › Export')) : null; };
  const setPaper = (v) => { prefs.paper = v; RDPrint.setPaper(v); RDDisp.setPaper(v); };
  // [názov pre AI, názov v appke, jazyk slovníka appky]
  const EXP_LANG = [['English', 'Angličtina', 'en'], ['Czech', 'Čeština', 'cs'], ['German', 'Nemčina', 'de'], ['Hungarian', 'Maďarčina', 'hu'], ['Polish', 'Poľština', 'pl'], ['French', 'Francúzština'], ['Spanish', 'Španielčina'], ['Italian', 'Taliančina'], ['Portuguese', 'Portugalčina'], ['Dutch', 'Holandčina'],
    ['Ukrainian', 'Ukrajinčina'], ['Russian', 'Ruština'], ['Romanian', 'Rumunčina'], ['Bulgarian', 'Bulharčina'], ['Croatian', 'Chorvátčina'], ['Serbian', 'Srbčina'], ['Slovenian', 'Slovinčina'], ['Greek', 'Gréčtina'], ['Turkish', 'Turečtina'], ['Swedish', 'Švédčina'], ['Danish', 'Dánčina'], ['Norwegian', 'Nórčina'], ['Finnish', 'Fínčina'], ['Slovak', 'Slovenčina']];
  const EXP_LANGS = EXP_LANG.map((x) => x[0]);
  const LANG_SUF = { Slovak: 'SK', Slovenian: 'SL', Czech: 'CZ', German: 'DE', Spanish: 'ES', Croatian: 'HR', Ukrainian: 'UA', Swedish: 'SE', Greek: 'GR', Serbian: 'RS', Danish: 'DK' };
  const langSuf = (l) => '_' + (LANG_SUF[l] || String(l).slice(0, 2).toUpperCase());
  function langField(get, set) {
    return h('select', { style: 'width:100%', onchange: (e) => set(e.target.value) }, h('option', { value: '', selected: !get() }, 'Pôvodný jazyk (bez prekladu)'), EXP_LANG.map(([v, n]) => h('option', { value: v, selected: get() === v }, n)));
  }
  const TKEYS = new Set(['text', 'notes', 'note', 'title', 'label', 'desc', 'story', 'hear', 'role', 'prod', 'props', 'pp', 'cliff', 'location', 'watermark', 'sub', 'value', 'notice', 'terms', 'placeNote', 'vehicle', 'retName', 'fromName', 'toName', 'cap', 'when', 'html', 'intro', 'tagline', 'peopleNote']);
  const TSKIP = new Set(['log', 'library', 'lists', 'by', 'link', 'ignored', 'work', 'gone', 'nextcloud', 'online', 'imported', 'route', 'retRoute', 'm', 'map', 'map2', 'mc', 'tl']);
  const trMemo = new Map();
  // názvy, ktoré scenár používa ako predvolené (preložia sa zo slovníka, nie ako text)
  const TDEF = new Set(['DELENIE ŠTÁBU', 'ZLÚČENIE ŠTÁBU', 'SYNCHRÓNY', 'KLAPKA', 'NA NOŽE', 'HOTEL SK']);
  async function translatedDoc(src, lang, opt) {
    const presOnly = !!(opt && opt.pres); opt = opt && opt.via ? opt : transOpt();
    const copy = JSON.parse(JSON.stringify(src)), slots = [];
    if (presOnly) { copy.days = []; delete copy.dispo; delete copy.plan; delete copy.intro; copy.header = []; if (copy.menu && copy.menu.sections) for (const c of copy.menu.sections) for (const it of c.items || []) if (it.name) slots.push([it, 'name']); }
    if (!copy.qr) copy.qr = ((copy.header.find((r) => /PREZENT/i.test(r.label)) || {}).value || '').trim();      // QR sa hľadá podľa slovenského názvu riadku
    if (!/^https?:/.test(copy.qr)) copy.qr = '';
    delete copy.concept;      // Koncept sú iba poznámky autora – do prekladu ani do exportu nepatrí
    (function walk(o, depth) {
      if (!o || typeof o !== 'object' || depth > 12) return;
      if (Array.isArray(o)) { for (const x of o) walk(x, depth + 1); return; }
      if (o.on === false) return;      // recenzie, ktoré sa neukazujú
      for (const [k, v] of Object.entries(o)) {
        if (TSKIP.has(k) && !(k === 'm' && v && typeof v === 'object')) continue;      // m = čas zmeny, ale v políčku galérie fotka
        if (typeof v === 'string') { if (TKEYS.has(k) && !TDEF.has(v) && /\p{L}{2}/u.test(v) && !/^(https?:|data:|www\.)/i.test(v.trim()) && v.length < 20000) slots.push([o, k]); }
        else walk(v, depth + 1);
      }
    })(copy, 0);
    if (!presOnly) for (const n of Object.values(copy.lnotes || {})) if (n && n.t && n.t.trim()) slots.push([n, 't']);      // poznámky vo výpisoch
    // pevné texty exportov: anglicky, česky, nemecky, maďarsky a poľsky zo slovníka appky, iné jazyky preloží AI
    const code = (EXP_LANG.find((x) => x[0] === lang) || [])[2], tl = {}, dict = code && window.I18N_DICT.dictOf ? window.I18N_DICT.dictOf(code) : {};
    for (const k of presOnly ? RDPres.LABELS : [...RDPres.LABELS, ...RDPrint.LABELS, ...((window.RDDisp && RDDisp.LABELS) || [])]) { if (Object.prototype.hasOwnProperty.call(dict, k)) tl[k] = dict[k]; else if (lang === 'Slovak') tl[k] = k; else { tl[k] = k; slots.push([tl, k]); } }
    copy.tl = tl; const tl0 = Object.keys(tl);
    const name = lang, uniq = [...new Set(slots.map(([o, k]) => o[k]))].filter((t) => !trMemo.has(lang + '|' + t));
    const SYS = `You translate texts of a TV production script (reality show) into ${name}. You get a JSON array of strings; return ONLY a JSON array of the same length with the same order, each item translated. Keep HTML tags, line breaks, numbers, times, URLs, e-mails, phone numbers and proper names (people, places, companies, show titles) unchanged. Keep abbreviations common in TV production (TMZ, PP, MODERÁTOR → translate role names naturally). Keep placeholders such as {0} unchanged. Texts are Slovak or Czech; translate every item completely, also short headings, labels and button texts in CAPITALS (keep the capitals). Do not add explanations.`;
    const batches = []; let bad = 0; let cur = [], len = 0;
    for (const t of uniq) { if (cur.length && (len + t.length > 3000 || cur.length >= 40)) { batches.push(cur); cur = []; len = 0; } cur.push(t); len += t.length; }
    if (cur.length) batches.push(cur);
    const parseArr = (r) => { const m = /\[[\s\S]*\]/.exec(String(r).replace(/^```[a-z]*\s*|```\s*$/gim, '')); if (!m) return null; try { const a = JSON.parse(m[0]); return Array.isArray(a) ? a : null; } catch (_) { return null; } };
    for (let i = 0; i < batches.length; i++) {
      toast(`Prekladám: ${I18N.t((EXP_LANG.find((x) => x[0] === lang) || [0, lang])[1])}… ${i + 1} / ${batches.length}`);
      const b = batches[i];
      let out = parseArr(await aiCall(SYS, JSON.stringify(b), opt));
      if (!out || out.length !== b.length) {            // answer does not fit → one by one
        out = [];
        for (const t of b) { const one = parseArr(await aiCall(SYS, JSON.stringify([t]), opt)); out.push(one && typeof one[0] === 'string' ? one[0] : null); }
      }
      b.forEach((t, j) => { if (typeof out[j] === 'string' && out[j].trim()) trMemo.set(lang + '|' + t, out[j]); else bad++; });
    }
    for (const [o, k] of slots) { const t = trMemo.get(lang + '|' + o[k]); if (t != null) o[k] = t; }
    for (const k of tl0) if (k === k.toUpperCase()) tl[k] = String(tl[k]).toUpperCase();
    if (bad) toast(`Texty, ktoré sa nepodarilo preložiť: ${bad}`);
    return copy;
  }
  const hasLogs = () => doc.days.some((d) => d.blocks.some((b) => (b.log && b.log.length) || b.prod));
  // export: first what (scenár / jeden deň / dispozície / kópia), then the format
  let dispoListsMode = 'with', logFilter = 'all';
  function openExport(start) {
    const logs = h('input', { type: 'checkbox', checked: hasLogs() });
    const opt = (o) => Object.assign({ logs: logs.checked }, o || {});
    const big = (title, sub, fn) => h('button', { onclick: fn }, h('b', {}, title), h('small', {}, sub));
    const back = () => h('button', { class: 'lnk', style: 'margin-top:12px', onclick: step1 }, '‹ Späť – vybrať, čo exportujem');
    const done = (fn) => () => { closeDialog(); fn(); };
    function step1() {
      const cur = curDay();
      dialog('Export – čo exportujete?', h('div', {}, h('div', { class: 'exp' },
        big('Scenár', 'Celý scenár – hlavička, postavy, všetky dni', () => step2('scenar')),
        big('Jeden blok/deň scenára', cur ? `Napr. ${cur.label}${cur.title ? ' – ' + cur.title : ''}` : 'Vyberiete blok/deň', () => step2('den')),
        big('Dispozície', 'Zraz, presuny, program dňa, štáb, ubytovanie, výpisy', () => step2('dispo')),
        ...(hasLogs() ? [big('Log z výroby', 'Markery pre Avid, Premiere a Resolve, PDF scenára s logmi alebo čistý text', () => step2('log'))] : []),
        big('Kópia súboru (.rundown / .txt)', 'Pre TC Logger, na import inde, alebo text pre Clauda – aj preložené do iného jazyka', () => step2('subor'))),
        h('p', { class: 'note-s', style: 'margin-top:8px' }, `Názov súboru: ${RD.fileBase(doc)}.…`)));
    }
    function langPick() {
      const sel = langField(() => expLang, (v) => { expLang = v; });
      return h('div', { class: 'share-mode', style: 'margin:12px 0 0' }, h('div', { class: 'note-s', style: 'margin-bottom:6px' }, 'Jazyk exportu – preložia sa všetky texty v kópii, scenár v appke sa nezmení'), sel);
    }
    function step2(what) {
      expLang = '';
      const body = h('div', {});
      if (what === 'scenar' || what === 'den') {
        let daySel = null;
        if (what === 'den') { const cur = curDay(); daySel = h('select', {}, doc.days.map((d) => h('option', { value: d.id, selected: cur ? cur.id === d.id : false }, `${d.label}${d.title ? ' – ' + d.title : ''}${d.date ? ' (' + RD.fmtDate(d.date) + ')' : ''}`))); body.append(h('div', { class: 'two', style: 'margin-bottom:10px' }, h('span', { class: 'note-s' }, 'Blok/Deň'), daySel)); }
        const nDone = workDays().filter((d) => d.done).length, nOpen = workDays().length - nDone, nUn = (unasDay() || { blocks: [] }).blocks.length;
        const scopeSel = what === 'scenar' && nDone ? h('select', {}, h('option', { value: 'all' }, `Všetky dni (${nDone + nOpen})`), h('option', { value: 'done' }, `Iba hotové dni (${nDone})`), nOpen ? h('option', { value: 'open' }, `Iba nehotové dni (${nOpen})`) : null) : null;
        if (scopeSel) body.append(h('div', { class: 'two', style: 'margin-bottom:10px' }, h('label', {}, 'Čo exportovať'), scopeSel));
        if (nUn) body.append(h('p', { class: 'note-s err', style: 'margin:0 0 10px' }, `Pozor: scenár obsahuje ${nUn} nezaradených scén (sivé, na konci scenára) – exportujú sa spolu s ostatnými dňami.`));
        const o = () => opt(daySel ? { day: daySel.value } : (scopeSel && scopeSel.value !== 'all' ? { days: doc.days.filter((d) => !d.unassigned && (scopeSel.value === 'done' ? d.done : !d.done)).map((d) => d.id) } : {}));
        body.append(h('div', { class: 'exp' },
          expBig('scen', done(() => { const q = o(); return expAll('scen', { pdf: () => exportPdf(q), docx: () => exportDocx(q), rundown: () => exportCopy('rundown'), txt: () => exportCopy('txt', q) }); })),
          big('PDF', 'Na čítanie a zdieľanie – odkazy ostanú klikateľné', done(() => exportPdf(o()))),
          big('Word (.docx) / Pages', 'Otvoríte v Pages alebo Worde a upravíte', done(() => exportDocx(o())))),
          h('label', { class: 'chk', style: 'display:flex;gap:8px;margin-top:12px' }, logs, 'Pridať logy a poznámky z výroby (z TC Loggera)'), langPick());
      } else if (what === 'log') {
        const fl = h('div', { class: 'seg' });
        const drawFl = () => { fl.innerHTML = ''; for (const [v, n] of [['all', 'Všetko'], ['slates', 'Iba klapky'], ['logs', 'Bez klapiek']]) fl.append(h('button', { class: logFilter === v ? 'on' : '', onclick: () => { logFilter = v; drawFl(); } }, n)); };
        drawFl();
        const mk = (kind, label) => done(run(kind, label)), run = (kind, label) => async () => {
          try { const r = RDLogExport.build(kind, doc, { filter: logFilter, base: RD.fileBase(doc).replace(/(_W_\d{8}_\d{4})?_\d{8}_\d{4}$/, '') });
            if (!r.count) { toast('Žiadne záznamy na export.'); return; }
            const suf = kind === 'txt' ? '_LOG' : '_' + kind.toUpperCase() + '-MARKERY';
            const ok = await xFile('log', kind, { name: RD.fileBase(doc) + suf + (logFilter === 'slates' ? '_KLAPKY' : logFilter === 'logs' ? '_BEZ-KLAPIEK' : '') + '.' + r.ext, text: r.text, mime: 'text/plain' });
            if (ok !== false) toast(`${label}: ${r.count} záznamov.`);
          } catch (e) { toast('Export zlyhal: ' + e.message); }
        };
        body.append(h('div', { class: 'share-mode', style: 'margin:0 0 12px' }, h('div', { class: 'note-s', style: 'margin-bottom:6px' }, 'Čo exportovať z logu'), fl),
          h('div', { class: 'exp' },
            expBig('log', done(() => expAll('log', { pdf: () => exportPdf({ logs: true, mod: 'log' }), avid: run('avid', 'Markery pre Avid'), premiere: run('premiere', 'Markery pre Premiere Pro'), resolve: run('resolve', 'Markery pre DaVinci Resolve'), txt: run('txt', 'Text logu') }))),
            big('PDF – scenár s logmi', 'Scenár s tretím stĺpcom LOG Z VÝROBY', done(() => exportPdf({ logs: true, mod: 'log' }))),
            big('Markery: Avid Media Composer (.txt)', 'Tools › Markers › Import Markers', mk('avid', 'Markery pre Avid')),
            big('Markery: Adobe Premiere Pro (.xml)', 'Sekvencia so značkami (Final Cut XML)', mk('premiere', 'Markery pre Premiere Pro')),
            big('Markery: DaVinci Resolve (.edl)', 'Importovať ako markery časovej osi', mk('resolve', 'Markery pre DaVinci Resolve')),
            big('Poznámky – text (.txt)', 'Čitateľný zoznam zápisov s timecodmi', mk('txt', 'Text logu'))));
      } else if (what === 'dispo') {
        const lm = h('div', { class: 'seg' });
        const drawLm = () => { lm.innerHTML = ''; for (const [v, n] of [['with', 'S výpismi'], ['without', 'Bez výpisov'], ['only', 'Iba výpisy']]) lm.append(h('button', { class: dispoListsMode === v ? 'on' : '', onclick: () => { dispoListsMode = v; drawLm(); } }, n)); };
        drawLm();
        const lo = () => ({ lists: dispoListsMode });
        body.append(h('div', { class: 'share-mode', style: 'margin:0 0 12px' }, h('div', { class: 'note-s', style: 'margin-bottom:6px' }, 'Výpisy postáv, PP a rekvizít'), lm),
          h('div', { class: 'exp' },
          expBig('dispo', done(() => { const q = lo(); return expAll('dispo', { pdf: () => exportDispoPdf(q), xlsx: () => exportDispoXlsx(q) }); })),
          big('PDF', 'Dispozície na rozoslanie štábu', done(() => exportDispoPdf(lo()))),
          big('Excel (.xlsx)', 'Tabuľka na ďalšie úpravy', done(() => exportDispoXlsx(lo()))),
          big('Poslať štábu e-mailom', 'Všetkým v štábe, ktorí majú v dispozíciách e-mail – PDF v prílohe (skrytá kópia)', done(() => mailCrew(lo()))),
          big('Online odkaz', 'Stále aktuálne PDF cez cloud', done(() => { go('dispo'); setTimeout(openOnline, 50); }))), langPick());
      } else {
        // kópia súboru: .rundown / .txt – bez Konceptu (sú to iba poznámky autora); voliteľne preložená AI
        body.append(h('div', { class: 'exp' },
          big('Súbor .rundown', 'Kópia scenára bez Konceptu – TC Logger z nej načíta scény; dá sa importovať do Rundown Companion', done(() => exportCopy('rundown'))),
          big('Text (.txt)', 'Čitateľný text – aj pre Clauda', done(() => exportCopy('txt', opt())))),
          h('label', { class: 'chk', style: 'display:flex;gap:8px;margin-top:12px' }, logs, 'Pridať logy a poznámky z výroby (z TC Loggera)'), langPick());
      }
      body.append(back());
      dialog({ scenar: 'Export – scenár', den: 'Export – jeden blok/deň', dispo: 'Export – dispozície', subor: 'Export – kópia súboru', log: 'Export – log z výroby' }[what], body);
    }
    if (typeof start === 'string') step2(start); else step1();
  }
  // import: first what and where (scenár do tohto scenára / do archívu, alebo dispozície do tejto relácie)
  // ---------- a whole library in one file (.rundownlib): send / receive ----------
  async function sendLibrary(l) {
    if (dirty) await save();
    try {
      const r = await Host.libExport({ path: l.path, show: l.name }); if (!r) return;
      dialog('Knižnica pripravená na poslanie', h('div', {},
        h('p', {}, h('b', {}, `${r.name}`), ` – ${r.scenarios} ${r.scenarios === 1 ? 'scenár' : r.scenarios < 5 ? 'scenáre' : 'scenárov'}, ${(r.size / 1e6).toFixed(1).replace('.', ',')} MB`),
        h('p', { class: 'note-s' }, 'Súbor je označený v priečinku. Pošlite ho mailom, AirDropom, cez WeTransfer alebo USB. Príjemca ho otvorí dvojklikom (Mac aj Windows, Rundown Companion 1.4.12+) alebo cez Import – knižnica sa mu pridá do projektov. Ak ju už má, scenáre sa zlúčia (novšie zmeny vyhrajú), nič sa nezmaže.'),
        h('code', { class: 'note-s', style: 'word-break:break-all' }, r.path),
        h('div', { class: 'btns', style: 'margin-top:12px' }, h('button', { onclick: () => Host.copy({ text: r.path }).then(() => toast('Cesta skopírovaná.')) }, ico('copy', 'Kopírovať cestu')), h('button', { class: 'pri', onclick: closeDialog }, 'Hotovo'))));
    } catch (e) { toast(e.message); }
  }
  async function receiveLibrary(file) {
    if (!Host.libImport) { toast('Knižnicu otvoríte v aplikácii pre Mac alebo Windows.'); return; }
    try {
      const r = await Host.libImport({ base64: Host.b64(new Uint8Array(await file.arrayBuffer())) });
      if (r) libReceived(r);
    } catch (e) { toast('Knižnicu sa nepodarilo pridať: ' + e.message); }
  }
  function libReceived(r) {
    libSel = r.name; go('projects');
    toast(`Knižnica „${r.name}“ pridaná: ${r.added} nových scenárov` + (r.merged ? `, ${r.merged} zlúčených` : '') + '.');
  }
  // more scenario PDFs at once → every one becomes a new scenario in the chosen library (read without AI by colours and columns, like „Prečítať bez AI“)
  async function importScenarioPdfs(files) {
    files = [...(files || [])].filter((f) => f);
    if (!files.length) { const pick = h('input', { type: 'file', accept: '.pdf,application/pdf,.rundown', multiple: true, hidden: true });
      pick.addEventListener('change', () => { const l = [...pick.files]; pick.remove(); importScenarioPdfs(l); }); document.body.append(pick); pick.click(); return; }
    if (!Host.scenAdd) { toast('Import viacerých scenárov funguje v aplikácii pre Mac a Windows.'); return; }
    const show = actLib() || doc.show || ''; if (!show) { toast('Najprv vyberte knižnicu (vľavo hore).'); return; }
    const PG = progress('Čítam scenáre…'); dialog('Import scenárov z PDF', h('div', {}, PG.el));
    const out = [], bad = [];
    for (const [k, f] of files.entries()) {
      PG.set(`Scenár ${k + 1} z ${files.length}: ${f.name}`, k / files.length);
      try {
        if (/\.rundown$/i.test(f.name)) { out.push({ name: f.name, text: await f.text(), mtime: f.lastModified }); continue; }
        if (!/\.pdf$/i.test(f.name)) { bad.push(`${f.name} (iba PDF a .rundown)`); continue; }
        const buf = await f.arrayBuffer();
        const pages = await window.RDImport.pdfLayout(buf.slice(0), (i, n) => PG.set(`Scenár ${k + 1} z ${files.length}: ${f.name} – strana ${i} z ${n}`, (k + i / n) / files.length));
        const p = window.RDImport.layoutToProject(pages, RD, f.name);
        const q = RD.fromText(RD.toText(p), blankLike()).project;
        if (!q.days.some((d) => d.blocks.length)) { bad.push(`${f.name} (nenašiel som scény)`); continue; }
        q.id = RD.rid('p'); q.show = q.show || show; if (!q.title || /^(bez n|n[áa]zov$)/i.test(q.title)) q.title = f.name.replace(/\.pdf$/i, '').replace(/_/g, ' ');
        out.push({ name: f.name.replace(/\.pdf$/i, '') + '.rundown', text: RD.serialize(q), mtime: f.lastModified });
      } catch (e) { bad.push(`${f.name} (${e.message})`); }
    }
    closeDialog();
    if (bad.length) toast(`Nepodarilo sa prečítať: ${bad.join('; ')}`);
    if (!out.length) return;
    await importScenarios(() => { libRefresh(); if (view === 'projects') renderMain(); renderSide(); }, out);
  }
  function askImport(file) {
    if (Array.isArray(file)) {      // more files dropped at once
      const pdfs = file.filter((f) => /\.pdf$/i.test(f.name));
      if (pdfs.length > 1) { dialog('Import – čo s týmito súbormi?', h('div', {}, h('p', { class: 'note-s' }, `${pdfs.length} súborov PDF`), h('div', { class: 'exp' },
        h('button', { onclick: () => { closeDialog(); importScenarioPdfs(pdfs); } }, h('b', {}, 'Scenáre → nové scenáre v knižnici'), h('small', {}, 'Každé PDF sa prečíta bez AI a uloží ako samostatný scenár')),
        h('button', { onclick: () => { closeDialog(); presImportPdf(pdfs); } }, h('b', {}, 'Prezentácie → nové prezentácie'), h('small', {}, 'Každé PDF sa rozseká na snímky, postavy a údaje a uloží ako samostatný scenár s prezentáciou')))));
        return; }
      file = file[0];
    }
    if (file && /\.rundownlib$/i.test(file.name)) { receiveLibrary(file); return; }
    if (file && /\.(rundown|bak)$/i.test(file.name) && Host.scenAdd) { file.text().then((text) => importScenarios(() => { if (view === 'projects') renderMain(); }, [{ name: file.name, text, mtime: file.lastModified }])); return; }
    const xl = file && /\.(xlsx|xlsm|xls)$/i.test(file.name);
    const big = (title, sub, fn, off) => h('button', { onclick: fn, disabled: !!off }, h('b', {}, title), h('small', {}, sub));
    dialog('Import – čo a kam importujete?', h('div', {}, file ? h('p', { class: 'note-s' }, `Súbor: ${file.name}`) : null, h('div', { class: 'exp' },
      Host.scenAdd ? big('Viac scenárov z PDF naraz → nové scenáre v knižnici', `Vyberiete viac PDF (alebo .rundown) a každé sa prečíta bez AI a uloží ako samostatný scenár v knižnici ${actLib() || '(vyberte knižnicu vľavo hore)'}`, () => { closeDialog(); importScenarioPdfs(); }) : null,
      Host.newHere ? big('Scenár z PDF, Wordu, textu → nový scenár v knižnici', `Vyberiete súbor a vznikne nový scenár v knižnici ${actLib() || '(vyberte knižnicu vľavo hore)'} – PDF sa prečíta bez AI podľa farieb a stĺpcov`, () => openImport(file || null, 'new'), xl) : null,
      big('Súbor .rundown → do tohto scenára', noScen ? 'Najprv otvorte scenár' : 'Scény, postavy a hlavička zo súboru .rundown sa pridajú sem (Koncept zostane váš)', () => { const pk = h('input', { type: 'file', accept: '.rundown,.json', hidden: true }); pk.addEventListener('change', () => { const f = pk.files[0]; pk.remove(); if (f) { closeDialog(); openImport(f); } }); document.body.append(pk); pk.click(); }, noScen),
      big(noScen ? 'Scenár → do otvoreného scenára (žiadny nie je otvorený)' : 'Scenár → do tohto scenára', 'Scény a postavy z PDF, Wordu, Pages, textu – pridajú sa sem (dni s rovnakým názvom sa doplnia)', () => openImport(file || null), xl || noScen),
      big('Starý scenár → do archívu', 'Minulá relácia ako vzor pre ďalšie scenáre', () => openImport(file || null, 'archive'), xl),
      Host.scenAdd ? big('Scenáre (.rundown, .bak) → do knižníc', 'Viac súborov alebo celý priečinok naraz – zaradia sa do knižníc, pomenujú podľa zoznamu epizód, podobné sa uložia ako verzie', () => { closeDialog(); importScenarios(() => { if (view === 'projects') renderMain(); }); }) : null,
      big('Hotové prezentácie (PDF, aj viac naraz) → do prezentácií', 'Každé PDF sa rozseká na snímky, fotky, postavy a text; uloží sa do domovského priečinka v cloude a pridá do zoznamu prezentácií', () => { closeDialog(); presImportPdf(file && /\.pdf$/i.test(file.name) ? file : null); }, xl),
      big('Dispozície → do Dispozícií', 'Existujúce dispozície z Excelu (.xlsx) alebo PDF – vypíšu sa do tabuľky, doplní sa hlavička a štáb', () => { closeDialog(); go('dispo'); setTimeout(() => importDispo(file || null), 60); }))));
  }
  // Náhľad: the PDF of the module that is selected (Casting = presentation, Produkcia = dispozície, Scenár = scenario) – without saving anything
  async function openPreview() {
    if (mod === 'cast' || view === 'pres') { presOf(); return presPreview(); }      // modul Casting = prezentácia, Produkcia = dispozície, Scenár = scenár
    const dispo = (mod === 'prod' || view === 'dispo') && window.RDDisp;
    const html = dispo ? RDDisp.html(doc) : window.RDPrint.html(doc, {});
    const base = dispo ? RDDisp.fileBase(doc) : RD.fileBase(doc);
    const wrap = h('div', { class: 'pv-wrap' }, h('p', { class: 'hint' }, 'Pripravujem náhľad…'));
    const dk = dispo ? 'dispDesign' : 'pdfDesign', seg = h('div', { class: 'seg', title: dispo ? 'Dizajn PDF dispozícií' : 'Dizajn PDF scenára' });      // rovnaká voľba ako v Nastaveniach
    for (const [k, n] of dispo ? [['standard', 'Štandard'], ['modern', 'Moderný']] : [['classic', 'Klasický'], ['standard', 'Štandard'], ['modern', 'Moderný']]) seg.append(h('button', { class: (prefs[dk] || 'modern') === k ? 'on' : '', onclick: () => { if ((prefs[dk] || 'modern') === k) return; setPdfDesign(dk, k); openPreview(); } }, n));
    const bar = h('div', { class: 'pv-bar' }, seg, h('button', { onclick: () => { closeDialog(); openExport(dispo ? 'dispo' : undefined); } }, ico('export', 'Exportovať…')));
    dialog(dispo ? 'Náhľad dispozícií' : 'Náhľad scenára', h('div', {}, bar, wrap), true); icons($('dlgBody'));
    const asHtml = () => { wrap.innerHTML = ''; const fr = h('iframe', { class: 'pv-frame' }); fr.srcdoc = html; wrap.append(fr); };
    if (Host.renderPdf && Host.kind === 'mac') {
      try {
        const b64 = await Host.renderPdf({ html, watermark: doc.watermark || '', footer: dispo ? ((doc.footer || '').trim() || base) : RD.footerText(doc, base) });
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u], { type: 'application/pdf' }));
        wrap.innerHTML = ''; wrap.append(h('iframe', { class: 'pv-frame', src: url }), h('small', { class: 'hint' }, `${(u.length / 1048576).toFixed(1).replace('.', ',')} MB`));
        return;
      } catch (_) {}
    }
    asHtml();
  }
  async function exportPdf(opts) {
    const doc0 = doc, lang = expLang; expLang = '';
    toast('Pripravujem PDF…');
    const base = RD.fileBase(doc0) + (lang ? langSuf(lang) : '');
    try { const doc = lang ? await translatedDoc(doc0, lang) : doc0; await xPdf((opts && opts.mod) || 'scen', { html: window.RDPrint.html(doc, opts || {}), name: base + '.pdf', watermark: doc.watermark || '', footer: RD.footerText(doc, base) }); }
    catch (e) { toast('PDF zlyhalo: ' + e.message); }
  }
  // kópia scenára (.rundown / .txt) bez Konceptu (sú to iba poznámky autora); voliteľne preložená
  async function exportCopy(fmt, o) {
    const lang = expLang; expLang = '';
    try {
      let src; if (lang) src = await translatedDoc(doc, lang); else { src = JSON.parse(JSON.stringify(doc)); delete src.concept; }
      const name = RD.fileBase(doc) + (lang ? langSuf(lang) : '');
      await xFile('scen', fmt, fmt === 'txt' ? { name: name + '.txt', text: RD.toText(src, o || {}), mime: 'text/plain' } : { name: name + '.rundown', text: RD.serialize(src), mime: 'application/json' });
    } catch (e) { toast('Export zlyhal: ' + e.message); }
  }
  async function exportDocx(opts) {
    const doc0 = doc, lang = expLang; expLang = '';
    toast('Pripravujem Word…');
    const base = RD.fileBase(doc0) + (lang ? langSuf(lang) : '');
    try { const doc = lang ? await translatedDoc(doc0, lang) : doc0; const u8 = await window.RDDocx.build(doc, Object.assign({ footer: RD.footerText(doc, base) }, opts || {})); await xFile('scen', 'docx', { name: base + '.docx', base64: Host.b64(u8), mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); }
    catch (e) { console.error(e); toast('Word zlyhal: ' + e.message); }
  }

  // ---------- settings ----------
  // ---------- sharing: Wi‑Fi link / internet link (Cloudflare), whole scenario (editable or not), one day, one scene ----------
  let shareOpen = false;
  async function openShare(pre) {
    pre = pre || {};
    let st;
    try { st = await Host.shareStatus(); } catch (e) { toast(e.message); return; }
    const box = h('div', { class: 'share' });
    const cd = curDay();
    let scope = pre.scope || (view === 'dispo' ? 'dispo' : active && cd ? 'scene' : cd ? 'day' : 'all');
    const seg = h('div', { class: 'seg' });
    const daySel = h('select', {}, doc.days.map((d) => h('option', { value: d.id, selected: cd && cd.id === d.id }, d.label + (d.title ? ' – ' + d.title : ''))));
    const sceneSel = h('select', {}, doc.days.map((d) => h('optgroup', { label: d.label }, d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz' || b.type === 'sync').map((b) => h('option', { value: b.id, selected: b.id === active }, (b.time ? b.time + ' ' : '') + (b.title || '(bez názvu)'))))));
    let canEdit = pre.edit === true;
    const editRow = h('div', { class: 'share-mode' });
    const drawMode = () => {
      editRow.innerHTML = '';
      const sg = h('div', { class: 'seg' });
      for (const [v, n] of [[false, 'Iba zobrazenie'], [true, 'Aj úpravy']]) sg.append(h('button', { class: canEdit === v ? 'on' : '', onclick: () => { canEdit = v; drawMode(); } }, n));
      editRow.append(sg, h('p', { class: 'note-s' }, canEdit
        ? (scope === 'all' ? 'Odkaz otvorí celý editor v Safari / na iPhone – zmeny sa hneď uložia na Macu.' : 'Odkaz otvorí editor iba pre ' + (scope === 'day' ? 'tento blok/deň' : scope === 'scene' ? 'túto scénu' : 'dispozície') + ' – zmeny sa hneď uložia na Macu, zvyšok scenára ostane nedotknutý.')
        : 'Iba na čítanie – mení sa naživo podľa scenára na Macu.'));
    };
    const pickRow = h('div', {});
    const drawPick = () => {
      [...seg.children].forEach((x) => x.classList.toggle('on', x.dataset.v === scope));
      pickRow.innerHTML = '';
      if (scope === 'day') pickRow.append(daySel);
      if (scope === 'scene') pickRow.append(sceneSel);
      if (scope === 'dispo') pickRow.append(h('p', { class: 'note-s' }, 'Dispozície pre štáb – program dní, štáb, autá, ubytovanie a kontakty. Iba na čítanie, bez textov scén; menia sa naživo.'));
      drawMode();
    };
    for (const [v, n] of [['all', 'Celý scenár'], ['day', 'Blok/Deň'], ['scene', 'Scéna'], ['dispo', 'Dispozície']]) seg.append(h('button', { 'data-v': v, onclick: () => { scope = v; drawPick(); } }, n));
    const titleOf = (sc, id) => {
      if (sc === 'day') { const d = doc.days.find((x) => x.id === id); return d ? d.label + (d.title ? ' – ' + d.title : '') : ''; }
      if (sc === 'dispo') return 'Dispozície – ' + (doc.title || '');
      if (sc === 'scene') { for (const d of doc.days) { const b = d.blocks.find((x) => x.id === id); if (b) return d.label + ' · ' + (b.title || 'scéna'); } return ''; }
      return doc.title;
    };
    const list = h('div', { class: 'share-list' });
    const net = h('div', { class: 'share-net' });
    const best = (sh) => (st.tunnel.state === 'online' && st.tunnel.url ? st.tunnel.url : (st.lan[0] || '')) + '/s/' + sh.token;
    const drawNet = () => {
      net.innerHTML = '';
      const tn = st.tunnel, on = tn.state === 'online' || tn.state === 'connecting' || tn.state === 'starting';
      net.append(h('div', {},
        h('b', {}, 'Cez internet'),
        h('p', { class: 'note-s' }, tn.state === 'online' ? 'Zapnuté – odkazy fungujú odkiaľkoľvek, kým je Mac zapnutý a appka otvorená.' : tn.state === 'starting' || tn.state === 'connecting' ? 'Pripájam…' : tn.state === 'error' ? tn.error : 'Vypnuté – odkazy fungujú iba na rovnakej Wi‑Fi ako Mac.')),
        h('button', { class: on ? '' : 'pri', disabled: tn.available === false && !on, onclick: async () => { try { st.tunnel = (await Host.shareTunnel({ on: !on })).tunnel; drawNet(); drawList(); } catch (e) { toast(e.message); } } }, on ? 'Vypnúť' : 'Zapnúť'));
    };
    const drawList = () => {
      list.innerHTML = '';
      if (!st.shares.length) { list.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadne odkazy pre tento scenár.')); return; }
      for (const sh of st.shares.slice().reverse()) {
        const qr = h('div', { class: 'share-qr', hidden: true });
        const lan = st.lan[0] ? st.lan[0] + '/s/' + sh.token : '';
        const www = st.tunnel.state === 'online' && st.tunnel.url ? st.tunnel.url + '/s/' + sh.token : '';
        const copy = (u, what) => Host.copy({ text: u }).then(() => toast(`Odkaz (${what}) skopírovaný.`));
        list.append(h('div', { class: 'share-it' },
          h('div', { class: 'share-h' },
            h('div', {}, h('div', { class: 'share-k' }, ({ all: 'CELÝ SCENÁR', day: 'DEŇ', scene: 'SCÉNA', dispo: 'DISPOZÍCIE' }[sh.scope] || '') + (sh.edit ? ' · ÚPRAVY' : ' · IBA ČÍTANIE')), h('b', {}, titleOf(sh.scope, sh.id) || sh.title || '—')),
            h('div', { class: 'btns' },
              www ? h('button', { class: 'pri', onclick: () => copy(www, 'internet') }, ico('copy', 'Internet')) : null,
              lan ? h('button', { class: www ? '' : 'pri', onclick: () => copy(lan, 'Wi‑Fi') }, ico('copy', 'Wi‑Fi')) : null,
              h('button', { title: 'QR kód – naskenujte iPhonom', onclick: () => {
                qr.hidden = !qr.hidden; if (qr.hidden) return;
                const u = best(sh); qr.innerHTML = '';
                try { const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(u))); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (_) {}
                qr.append(h('div', { class: 'note-s' }, u));
              } }, 'QR'),
              h('button', { class: 'dng', title: 'Zrušiť odkaz – prestane fungovať', onclick: async () => { await Host.shareRevoke({ token: sh.token }); st.shares = st.shares.filter((x) => x.token !== sh.token); drawList(); toast('Odkaz zrušený.'); } }, ico('x')))),
          qr));
      }
      icons(list);
    };
    const create = h('button', { class: 'pri', onclick: async () => {
      const id = scope === 'day' ? daySel.value : scope === 'scene' ? sceneSel.value : '';
      if ((scope === 'day' || scope === 'scene') && !id) { toast('Vyberte, čo zdieľať.'); return; }
      try {
        if (scope === 'dispo' && !doc.dispo) { RDDisp.ensure(doc); dirty = true; }
        if (dirty) await save();
        const sh = await Host.shareCreate({ scope, id, edit: canEdit, title: titleOf(scope, id) });
        st = await Host.shareStatus(); drawList(); drawNet();
        const u = best(sh); await Host.copy({ text: u }).catch(() => {});
        toast('Odkaz vytvorený a skopírovaný.');
        const first = list.querySelector('.share-it button[title^="QR"]'); if (first) first.click();
      } catch (e) { toast(e.message); }
    } }, ico('share', 'Vytvoriť odkaz'));
    if (!st.saved) box.append(h('p', { class: 'err' }, 'Scenár ešte nie je uložený v knižnici – urobte v ňom zmenu a otvorte Zdieľať znova.'));
    box.append(
      h('p', { class: 'note-s' }, 'Odkaz otvoríte v Safari na iPhone/iPade alebo v ľubovoľnom prehliadači – bez inštalácie. Pri každom odkaze zvolíte, či ho možno iba prezerať, alebo aj upravovať.'),
      h('div', { class: 'share-new' }, seg, pickRow, editRow, h('div', { class: 'btns' }, create)),
      net, h('h3', {}, 'Odkazy tohto scenára'), list);
    drawPick(); drawNet(); drawList();
    shareOpen = true;
    dialog('Zdieľať scenár', box, true);
    const off = setInterval(() => { if ($('dlg').hidden || !document.body.contains(box)) { shareOpen = false; clearInterval(off); } }, 1000);
    Host.on('share', (s) => { if (!document.body.contains(box)) return; Object.assign(st, s); drawNet(); drawList(); });
  }

  // iPhone/iPad update: version.json of the PUBLISHED release (its .ipa exists), not of main (changes minutes earlier)
  // the repository is private: read-only token (Contents: Read) – same as main.js
  const GH_REPO = 'https://api.github.com/repos/s6f8ws6nmf-wq/Rundown-Companion', GH_TOKEN = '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';
  const ghHead = (accept) => ({ Authorization: 'Bearer ' + GH_TOKEN, Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
  async function iosCheckUpdate(manual) {
    const cur = window.RD_APP || { version: '?', build: 0 };
    try {
      const rr = await Host.http({ url: GH_REPO + '/releases/latest', headers: ghHead() });
      if (rr.status !== 200) throw new Error('GitHub neodpovedá (' + rr.status + ')');
      const rel = JSON.parse(rr.text);
      const ipa = (rel.assets || []).find((a) => /\.ipa$/i.test(a.name));
      const vr = await Host.http({ url: `${GH_REPO}/contents/version.json?ref=${encodeURIComponent(rel.tag_name)}`, headers: ghHead('application/vnd.github.raw+json') });
      const v = JSON.parse(vr.text).ios || {};
      const newer = ipa && Number(v.build) > Number(cur.build);
      if (!newer) { if (manual) toast(`Máte najnovšiu verziu ${cur.version} (build ${cur.build}).`); return; }
      if (!manual && localStorage.getItem('rd.iosSkip') === String(v.build)) return;
      // signed download URL (valid a few minutes, no token needed): the asset API redirects to it
      const sr = await Host.http({ url: ipa.url, method: 'HEAD', headers: ghHead('application/octet-stream'), redirect: 'manual' });
      const url = sr.location || (sr.url && sr.url !== ipa.url ? sr.url : '') || ipa.browser_download_url;
      dialog('Nová verzia pre iPhone a iPad', h('div', {},
        h('p', {}, h('b', {}, `Verzia ${v.version} (build ${v.build})`), ` · máte ${cur.version} (build ${cur.build})`),
        v.notes ? h('p', { class: 'note-s' }, v.notes) : null,
        h('p', { class: 'note-s' }, 'Stiahnite súbor .ipa (uloží sa do Súborov) a nainštalujte ho cez Sideloadly na Macu alebo PC – rovnako ako prvýkrát. Scenáre ostanú, sú v iCloud Drive.'),
        h('div', { class: 'btns' },
          h('button', { class: 'pri', onclick: () => { Host.openUrl({ url }); closeDialog(); } }, ico('import', 'Stiahnuť .ipa')),
          h('button', { onclick: () => { Host.copy({ text: url }).then(() => toast('Odkaz skopírovaný – pošlite si ho na Mac.')); } }, ico('copy', 'Kopírovať odkaz')),
          h('button', { onclick: () => { localStorage.setItem('rd.iosSkip', String(v.build)); closeDialog(); } }, 'Neskôr'))));
    } catch (e) { if (manual) toast('Aktualizácie sa nepodarilo skontrolovať: ' + e.message); }
  }

  // Nastavenia › Farby blokov: PLAYOUT / PÁS / POZNÁMKA (app + PDF + Word)
  function applyBlockColors(o) {
    RD.setBlockColors(o);
    const st = document.documentElement.style, rgba = (c, a) => `rgba(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(',')},${a})`;
    for (const k of ['tmz', 'band', 'note', 'slate', 'dot', 'pred']) {
      const c = RD.blockColor(k), def = c === RD.BLOCK_COLORS[k];
      if (def && k === 'tmz') { st.removeProperty('--tmz'); st.removeProperty('--tmz-s'); continue; }
      st.setProperty('--' + k, c); st.setProperty('--' + k + '-s', rgba(c, k === 'band' || k === 'dot' || k === 'pred' ? 0.08 : k === 'slate' ? 0.16 : 0.1));
    }
  }
  // dizajn PDF scenára: klasický (filmový scenár), štandard (čistý rozvrh s časom vľavo), moderný (farebná tabuľka)
  // dispozície: štandard = medzinárodný call sheet, moderný = doterajší
  const setPdfDesign = (key, k) => { prefs[key] = k; (key === 'dispDesign' ? RDDisp : RDPrint).setDesign(k); Host.prefSet({ key, value: k }); };
  function dispDesignCard() {
    const card = h('div', { class: 'card' });
    const mini = { standard: '<path d="M8 8h74v18H8zM33 8v18M57 8v18M8 32h74v8H8zM8 46h74v16H8zM8 54h74M18 46v16M58 46v16M8 68h74v16H8zM8 76h74M20 68v16M50 68v16"/><path d="M39 14h12M41 20h8" stroke-width="2.6"/><path d="M8 47h74M8 69h74" stroke-width="3"/>',
      modern: '<rect x="8" y="8" width="74" height="13" fill="var(--acc)" stroke="none"/><path d="M12 28h20M38 28h40M12 34h20M38 34h32" stroke-width="1.6"/><rect x="8" y="42" width="74" height="6" fill="var(--acc)" stroke="none"/><path d="M12 55h10M28 55h34M12 63h10M28 63h28M12 71h10M28 71h36M12 79h10M28 79h22" stroke-width="1.6"/><path d="M8 48v36h74V48M8 59h74M8 67h74M8 75h74M25 48v36M66 48v36" stroke-width=".6"/>' };
    const draw = () => {
      card.innerHTML = '';
      card.append(h('h3', {}, 'Dizajn PDF dispozícií'), h('p', { class: 'note-s' }, 'Ako budú vyzerať dispozície v náhľade, v exporte PDF, v e-maile štábu a v online verzii. Platí na tomto zariadení; Excel ostáva v doterajšom vzhľade.'),
        h('div', { class: 'pdfd two' }, [['standard', 'Štandard', 'medzinárodný call sheet – každý deň jedna strana, nástupy, čísla scén a účinkujúcich'], ['modern', 'Moderný', 'váš doterajší vzhľad']].map(([k, n, t]) => h('button', { type: 'button', 'data-dd': k, class: (prefs.dispDesign || 'modern') === k ? 'on' : '', onclick: () => { setPdfDesign('dispDesign', k); draw(); toast(`Dizajn PDF: ${n}.`); } },
          (() => { const x = h('span', { class: 'pdfd-i' }); x.innerHTML = `<svg viewBox="0 0 90 92" fill="none" stroke="currentColor" stroke-width="1.2">${mini[k]}</svg>`; return x; })(), h('b', {}, n), h('small', {}, t)))));
    };
    draw(); return card;
  }
  function designCard() {
    const card = h('div', { class: 'card' });
    const mini = { classic: '<path d="M30 9h30M36 15h18" stroke-width="2"/><path d="M12 25h28M16 30h58M16 34h50M22 40h20M12 50h22M16 55h58M16 59h44M22 65h24M12 75h30M16 80h56M16 84h38"/>',
      standard: '<path d="M8 12h34" stroke-width="3"/><path d="M8 18h74" stroke="var(--acc)" stroke-width="1.6"/><path d="M8 27h9M8 49h9M8 71h9" stroke-width="2.4"/><path d="M23 27h24M23 49h30M23 71h20" stroke-width="2.4"/><path d="M23 33h36M23 38h30M23 55h36M23 60h36M23 77h32M65 27h16M65 33h11M65 49h16M65 71h12"/><path d="M8 43h74M8 65h74M8 86h74M62 22v62" stroke-width=".6"/>',
      modern: '<rect x="8" y="8" width="74" height="10" fill="var(--acc)" stroke="none"/><rect x="60" y="18" width="22" height="66" fill="currentColor" opacity=".14" stroke="none"/><path d="M12 24h26M12 46h30M12 68h22" stroke-width="2.4"/><path d="M12 30h42M12 35h34M12 52h42M12 57h38M12 74h40M64 24h14M64 46h14M64 68h10"/><path d="M8 18v66h74V18M8 41h74M8 63h74M60 18v66" stroke-width=".7"/>' };
    const draw = () => {
      card.innerHTML = '';
      card.append(h('h3', {}, 'Dizajn PDF scenára'), h('p', { class: 'note-s' }, 'Ako bude vyzerať scenár v náhľade a v exporte PDF. Obsah je vždy rovnaký. Platí na tomto zariadení; Word ostáva v modernom dizajne.'),
        h('div', { class: 'pdfd' }, [['classic', 'Klasický', 'štandardný filmový scenár – písací stroj, čísla scén, bez farieb'], ['standard', 'Štandard', 'čistý biely rozvrh – čas vľavo, scéna, technika vpravo'], ['modern', 'Moderný', 'farebná tabuľka – doterajší vzhľad']].map(([k, n, t]) => h('button', { type: 'button', 'data-d': k, class: (prefs.pdfDesign || 'modern') === k ? 'on' : '', onclick: () => { setPdfDesign('pdfDesign', k); draw(); toast(`Dizajn PDF: ${n}.`); } },
          (() => { const x = h('span', { class: 'pdfd-i' }); x.innerHTML = `<svg viewBox="0 0 90 92" fill="none" stroke="currentColor" stroke-width="1.2">${mini[k]}</svg>`; return x; })(), h('b', {}, n), h('small', {}, t)))));
    };
    draw(); return card;
  }
  function blockColorsCard() {
    const card = h('div', { class: 'card' });
    const draw = () => {
      card.innerHTML = '';
      const cur = prefs.blockColors || {};
      const save = (k, v) => { prefs.blockColors = Object.assign({}, prefs.blockColors, { [k]: v }); if (!v) delete prefs.blockColors[k]; Host.prefSet({ key: 'blockColors', value: prefs.blockColors }); applyBlockColors(prefs.blockColors); draw(); if (view !== 'dispo') renderMain(); };
      card.append(h('h3', {}, 'Farby blokov'), h('p', { class: 'note-s' }, 'Farba PLAYOUTU, PÁSU, POZNÁMKY, KLAPKY, DOTÁČANIA a PREDTÁČANIA v scenári – v aplikácii aj v exporte PDF a Word. Platí na tomto zariadení.'),
        h('div', { class: 'bcols' }, [['tmz', 'Playout'], ['band', 'Pás'], ['note', 'Poznámka'], ['slate', 'Klapka'], ['dot', 'Dotáčanie'], ['pred', 'Predtáčanie']].map(([k, n]) => h('label', { class: 'bcol' },
          h('input', { type: 'color', value: RD.blockColor(k).toLowerCase(), onchange: (e) => save(k, e.target.value) }),
          h('span', { class: 'tmzb', style: `background:${RD.blockColor(k)}` + (k === 'slate' ? ';color:#1a1a1a' : '') }, n.toUpperCase()),
          cur[k] ? h('button', { class: 'lnk', title: 'Pôvodná farba', onclick: (e) => { e.preventDefault(); save(k, ''); } }, 'pôvodná') : null))));
    };
    draw();
    return card;
  }
  // Mac / Windows: where the projects (libraries, archive, adresáre) live – iCloud, Documents or any folder a cloud app syncs
  const ipcErr = (e) => String((e && e.message) || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
  // preferred storage of the libraries: iCloud or Nextcloud – only that one is used
  let storageNow = '';
  // Spárovanie iPhonu: QR s prihlásením do cloudu (server, meno, kľúč, knižnica) – iPhone ho naskenuje v appke a ostane prihlásený.
  function iphoneCard() {
    const box = h('div', { class: 'share-qr', hidden: true });
    const msg = h('p', { class: 'note-s' });
    let timer = null;
    const hide = () => { box.hidden = true; box.innerHTML = ''; if (timer) { clearTimeout(timer); timer = null; } };
    const btn = h('button', { class: 'pri', onclick: () => {
      if (!box.hidden) { hide(); return; }
      if (!ncAcc.server || !ncAcc.user || !ncAcc.key) { msg.className = 'err note-s'; msg.textContent = 'Najprv sa prihláste do cloudu (karta Nextcloud nižšie).'; return; }
      const u = 'rundownapp://pair?s=' + encodeURIComponent(ncAcc.server) + '&u=' + encodeURIComponent(ncAcc.user) + '&k=' + encodeURIComponent(ncAcc.key) + '&l=' + encodeURIComponent(actLib());
      box.innerHTML = '';
      try { const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(u))); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }); } catch (_) { msg.className = 'err note-s'; msg.textContent = 'QR kód sa nepodarilo vytvoriť.'; return; }
      box.style.maxWidth = '320px'; box.hidden = false; msg.className = 'note-s'; msg.textContent = 'Naskenujte ho v appke Rundown na iPhone. QR sa po minúte skryje (obsahuje prihlásenie).';
      timer = setTimeout(hide, 60000);
    } }, ico('link', 'Zobraziť QR kód'));
    return h('div', { class: 'card' }, h('h3', {}, 'Spárovať iPhone'),
      h('p', { class: 'note-s' }, 'Na iPhone otvorte Rundown a naskenujte QR kód. Appka sa prihlási do cloudu a zostane prihlásená, nič nemusíte písať.'),
      msg, box, h('div', { class: 'btns' }, btn));
  }
  function tvCard() {
    const addr = h('input', { placeholder: 'adresa z Apple TV, napr. 192.168.1.20:51234', style: 'width:100%', autocapitalize: 'off', spellcheck: 'false' });
    const code = h('input', { placeholder: 'kód z Apple TV (6 číslic)', inputmode: 'numeric', style: 'width:100%' });
    const msg = h('p', { class: 'note-s' });
    return h('div', { class: 'card' }, h('h3', {}, 'Apple TV'),
      h('p', { class: 'note-s' }, 'Apple TV prihlásite do cloudu QR kódom (naskenujte ho fotoaparátom iPhonu). Ak to nejde, prepíšte sem adresu a kód, ktoré Apple TV ukazuje pod QR kódom. iPhone a Apple TV musia byť v rovnakej Wi‑Fi.'),
      addr, h('div', { style: 'height:6px' }), code, msg,
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async (e) => {
        const a = addr.value.trim().replace(/^https?:\/\//, ''), c = code.value.trim();
        if (!ncAcc.server || !ncAcc.user || !ncAcc.key) { msg.className = 'err note-s'; msg.textContent = 'Najprv sa prihláste do cloudu (Súbory a cloud).'; return; }
        if (!/^[\d.]+:\d+$/.test(a) || !c) { msg.className = 'err note-s'; msg.textContent = 'Zadajte adresu (číslo:port) a kód.'; return; }
        e.currentTarget.disabled = true; msg.className = 'note-s'; msg.textContent = 'Posielam…';
        try {
          const r = await Host.http({ url: `http://${a}/pair`, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c, server: ncAcc.server, user: ncAcc.user, key: ncAcc.key }) });
          if (r.status === 200) { msg.textContent = 'Hotovo – Apple TV je prepojená.'; toast('Apple TV je prepojená.'); } else { msg.className = 'err note-s'; msg.textContent = r.status === 400 ? 'Nesprávny kód – skontrolujte ho na Apple TV.' : 'Apple TV odpovedala chybou ' + r.status + '.'; }
        } catch (err) { msg.className = 'err note-s'; msg.textContent = 'Nepodarilo sa spojiť: ' + err.message + ' (rovnaká Wi‑Fi? povolená lokálna sieť?)'; }
        e.currentTarget.disabled = false;
      } }, ico('link', 'Prepojiť Apple TV'))));
  }
  function storageCard() {
    if (!Host.storageSet) return null;
    const card = h('div', { class: 'card' });
    let bk = {}, nca = {};
    const draw = (i) => {
      storageNow = i.storage || '';
      card.innerHTML = '';
      const seg = h('div', { class: 'seg' });
      // 'ncapp' = the Nextcloud desktop app syncs the folder, this app does not (two syncs of one folder fight each other)
      const opts = [['icloud', 'iCloud'], ['nextcloud', 'Vlastný cloud (appka sama)']].concat(nca.local || i.storage === 'ncapp' ? [['ncapp', 'Aplikácia cloud']] : []);
      for (const [v, n] of opts) seg.append(h('button', { class: i.storage === v ? 'on' : '', onclick: async () => {
        if (i.storage === v) return;
        if (v === 'nextcloud' && !ncUserMode()) { toast('Najprv sa prihláste do cloudu – karta cloud nižšie (server, meno, heslo aplikácie).'); return; }
        if (v === 'nextcloud' && nca.local && !confirm('Aplikácia cloud v tomto počítači už synchronizuje priečinok RUNDOWN APPS. Keď ho bude synchronizovať aj Rundown Companion, budú si prekážať (staré kópie, duplicity). Naozaj?')) return;
        try { const r = await Host.storageSet({ value: v }); toast((v === 'icloud' ? 'Úložisko: iCloud.' : v === 'ncapp' ? 'Úložisko: priečinok aplikácie cloud – synchronizuje iba ona.' : 'Úložisko: Vlastný cloud.') + (r.copied ? ` Skopírovaných ${r.copied} súborov.` : '')); openSettings(); } catch (e) { toast(ipcErr(e)); }
      } }, n));
      const bst = h('p', { class: 'note-s ncstat' });
      const showSt = (b) => {
        if (!b) { bst.textContent = ''; return; }
        const t = (x) => (x && x.at ? new Date(x.at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) : '');
        const parts = [];
        if (b.sync) parts.push('Vlastný cloud: ' + syncText(b.sync));
        if (b.mirror) parts.push(b.mirror.state === 'error' ? `Záloha: chyba (${t(b.mirror)}): ${b.mirror.msg}` : b.mirror.state === 'ok' ? `Záloha: zhodné ${t(b.mirror)}` + (b.mirror.copied || b.mirror.merged || b.mirror.del ? ` – skopírované ${b.mirror.copied}, zlúčené ${b.mirror.merged}, odstránené ${b.mirror.del}` : '') + '.' : 'iCloud: čaká.');
        if (i.storage === 'icloud' && !b.nc) parts.push('Záloha do cloudu čaká na prihlásenie (karta cloud nižšie).');
        if ((i.storage === 'nextcloud' || i.storage === 'ncapp') && b.backup && b.backup.kind === 'icloud' && !b.icloud) parts.push('iCloud Drive v tomto počítači nie je – záloha do iCloudu sa nerobí.');
        if ((i.storage === 'nextcloud' || i.storage === 'ncapp') && b.backup && b.backup.kind === 'off') parts.push('Záloha je vypnutá.');
        bst.textContent = parts.join(' ');
      };
      card.append(h('h3', {}, 'Úložisko knižníc'),
        h('p', { class: 'note-s' }, 'Kde sú knižnice, scenáre, archív a adresáre. Vyberte hlavné úložisko – druhý cloud je záloha. O tom, ktoré scenáre a knižnice existujú, rozhoduje iba hlavné úložisko; záloha sa mu prispôsobí a nič z nej sa doň nevracia (úpravy a nové scenáre z iPhonu sa prenesú).'), seg,
        nca.local && nca.appSync && !nca.using ? h('p', { class: 'err', style: 'margin-top:8px' }, `Pozor: priečinok RUNDOWN APPS synchronizuje aj aplikácia cloud (${nca.local}). Dve synchronizácie naraz si prekážajú – vyberte „Aplikácia cloud“.`) : '',
        i.storage === 'ncapp' && nca.vfs ? h('p', { class: 'err', style: 'margin-top:8px' }, 'Aplikácia cloud má zapnuté virtuálne súbory – scenáre, ktoré nie sú stiahnuté, appka nevidí. V aplikácii cloud nastavte pre priečinok RUNDOWN APPS „Vždy dostupné v tomto zariadení“.') : '',
        nca.bad && !nca.local ? h('p', { class: 'note-s', style: 'margin-top:8px' }, `Aplikácia cloud má priečinok RUNDOWN APPS v inom používateľskom účte (${nca.bad}) – z tohto účtu doň nejde zapisovať, preto sa možnosť „Aplikácia cloud“ neponúka. Synchronizácia appky (Vlastný cloud appka sama) funguje bez nej.`) : '',
        i.storage === 'ncapp' && nca.found && !nca.local ? h('p', { class: 'err', style: 'margin-top:8px' }, 'Aplikácia cloud teraz priečinok RUNDOWN APPS nesynchronizuje (je pozastavená alebo odhlásená).') : '',
        h('p', { class: 'note-s', style: 'margin-top:8px' }, i.storage === 'ncapp' ? 'Hlavné: priečinok aplikácie cloud – synchronizuje ho iba aplikácia cloud (rýchlo, presuny posiela ako presuny), Rundown Companion sám nesynchronizuje. Odkazy, podklady a online dispozície cez prihlásenie v karte cloud fungujú ďalej.'
          : i.storage === 'icloud' ? 'Hlavné: iCloud Drive (priečinok Rundown Companion). Záloha: Vlastný cloud – appka sama synchronizuje každú minútu a po uložení.'
          : i.storage === 'nextcloud' ? 'Hlavné: Vlastný cloud – knižnice sú v počítači mimo iCloudu a appka ich drží zhodné s cloudom. Záloha: iCloud Drive › Rundown Companion (vidí ho aj iPhone) – rovnaké súbory, zmeny z iPhonu sa zlúčia späť.'
          : 'Zatiaľ nevybrané – používa sa priečinok projektov nižšie. Pri zmene sa appka spýta, či má doterajšie scenáre skopírovať; nič sa nemaže.'),
        h('div', { class: 'projdir' }, h('b', {}, 'Priečinok'), h('code', {}, i.path)),
        (i.storage === 'nextcloud' || i.storage === 'ncapp') && Host.backupSet ? h('div', { class: 'bk' }, h('b', {}, 'Záloha (mimo cloudu)'), (() => {
          const bseg = h('div', { class: 'seg' }), cur = bk.kind || 'icloud';
          for (const [v, n] of [['icloud', 'iCloud'], ['local', 'Lokálny priečinok'], ['off', 'Vypnutá']]) bseg.append(h('button', { class: cur === v ? 'on' : '', onclick: async () => { try { await Host.backupSet({ kind: v }); toast('Záloha: ' + n + '.'); openSettings(); } catch (e) { toast(ipcErr(e)); } } }, n));
          return bseg; })(), bk.kind === 'local' && bk.path ? h('code', {}, bk.path) : null, h('p', { class: 'note-s' }, 'Záloha je kópia hlavného úložiska: čo v hlavnom zmažete, premenujete alebo presuniete, zmizne aj zo zálohy (do koša zálohy v počítači). Staré súbory zo zálohy sa do hlavného úložiska nikdy nevracajú. V prehliadačoch knižníc a archívu sa nezobrazuje.')) : null,
        i.storage && Host.backupNow ? h('div', { class: 'btns', style: 'margin-top:8px' }, h('button', { onclick: async (e) => { const btn = e.currentTarget; btn.disabled = true; bst.textContent = 'Zálohujem…'; try { showSt(Object.assign(await Host.backupNow(), await Host.backupStatus().then((x) => ({ icloud: x.icloud, nc: x.nc })))); } catch (er) { bst.textContent = ipcErr(er); } btn.disabled = false; } }, ico('import', 'Zálohovať teraz')),
          h('button', { title: 'Záloha sa prispôsobí hlavnému úložisku: čo tam nie je, sa zo zálohy zmaže (do Koša zálohy), čo v zálohe chýba, sa doplní. V hlavnom úložisku sa nič nemaže.', onclick: async (e) => { if (!confirm('Zosúladiť zálohu s hlavným úložiskom?\n\nSúbory, ktoré v hlavnom úložisku (Vlastný cloud) nie sú, sa zmažú zo zálohy. V hlavnom úložisku sa nič nezmaže.')) return; const btn = e.currentTarget; btn.disabled = true; bst.textContent = 'Zosúlaďujem…'; try { showSt(Object.assign(await Host.backupNow({ force: true }), await Host.backupStatus().then((x) => ({ icloud: x.icloud, nc: x.nc })))); toast('Záloha je zosúladená.'); } catch (er) { bst.textContent = ipcErr(er); } btn.disabled = false; } }, ico('refresh', 'Zosúladiť zálohu'))) : null,
        bst);
      if (i.storage && Host.backupStatus) Host.backupStatus().then(showSt).catch(() => {});
      icons(card);
    };
    card.append(h('p', { class: 'note-s' }, 'Načítavam…'));
    Promise.all([Host.projDir(), Host.backupStatus ? Host.backupStatus().then((b) => { bk = b.backup || {}; }).catch(() => {}) : null, Host.ncClient ? Host.ncClient().then((c) => { nca = c || {}; }).catch(() => {}) : null]).then(([i]) => draw(i)).catch(() => {});
    return card;
  }
  // seasons (série) – the archive is grouped by year and season
  let serSel = '';      // library whose list is edited in Nastavenia ('' = NA NOŽE)
  function seasonsCard() {
    const card = h('div', { class: 'card' });
    let libNames = [];
    const cur = () => (serSel ? serLists[serKey(serSel)] || (serLists[serSel] = []) : seasons);
    const draw = () => {
      card.innerHTML = '';
      const seasonsX = cur();
      const L = [...seasonsX].sort((a, b) => b.num - a.num);
      const rows = h('div', { class: 'dlist' });
      for (const x of L) rows.append(h('div', { class: 'season-row' },
        h('b', {}, `${x.num}. séria`),
        h('input', { value: x.year, placeholder: 'rok', inputmode: 'numeric', style: 'width:70px', onchange: async (e) => { x.year = e.target.value.trim(); await seasonsSave(); } }),
        h('small', {}, `${x.eps.length} epizód`),
        h('button', { title: 'Zoznam epizód (názvy reštaurácií) – podľa neho appka zaradí scenáre z archívu', onclick: async () => {
          const ta = h('textarea', { class: 'imp-text', style: 'min-height:260px' }); ta.value = x.eps.join('\n');
          dialog(`${x.num}. séria – epizódy`, h('div', {}, h('p', { class: 'note-s' }, 'Jedna epizóda na riadok, napr. „Reštaurácia u Lipy (Mesto)“. Scenár sa zaradí, keď jeho názov obsahuje názov podniku.'), ta,
            h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { x.eps = ta.value.split('\n').map((t) => t.trim()).filter(Boolean); await seasonsSave(); closeDialog(); openSettings(); } }, 'Uložiť'), h('button', { onclick: () => { closeDialog(); openSettings(); } }, 'Zrušiť'))));
        } }, 'Epizódy…'),
        h('button', { class: 'ib', title: 'Odstrániť sériu', onclick: async () => { seasonsX.splice(seasonsX.indexOf(x), 1); await seasonsSave(); draw(); } }, ico('x'))));
      if (!L.length) rows.append(h('p', { class: 'note-s' }, 'Zatiaľ žiadne série – archív sa zobrazuje bez delenia.'));
      const names = [...new Set(['NA NOŽE', ...libNames, ...Object.keys(serLists)])];
      const libSel = h('select', { title: 'Knižnica, ktorej zoznam sérií a epizód upravujete', onchange: (e) => { serSel = serIsDef(e.target.value) ? '' : e.target.value; draw(); } },
        names.map((n) => h('option', { value: n, selected: serSel ? n === serKey(serSel) : n === 'NA NOŽE' }, n)));
      card.append(h('h3', {}, 'Série a roky (archív)'),
        h('p', { class: 'note-s' }, 'Každá knižnica má vlastný zoznam sérií a epizód – vyberte ju nižšie. Archív sa delí podľa rokov a sérií. Scenár sa zaradí podľa poľa Séria a Epizóda (názov sa potom berie presne zo zoznamu), inak podľa názvu podniku v zozname; ostatné scenáre knižnice so zoznamom patria do najnovšej série. Knižnica bez zoznamu je Nezatriedené.'),
        h('div', { class: 'grid2', style: 'margin-bottom:8px' }, h('label', {}, 'Knižnica'), libSel),
        rows,
        h('div', { class: 'btns', style: 'margin-top:8px' },
          h('button', { onclick: async () => {
            const n = L.length ? L[0].num + 1 : 1, y = String(new Date().getFullYear());
            const r = await ask('Nová séria', [{ label: 'Číslo série', value: String(n) }, { label: 'Rok', value: y }]); if (!r) { openSettings(); return; }
            const num = parseInt(r[0], 10); if (!num) { openSettings(); return; }
            if (!cur().some((x) => x.num === num)) cur().push({ id: RD.rid('s'), num, year: r[1].trim(), eps: [] });
            await seasonsSave(); openSettings();
          } }, ico('plus', 'Pridať sériu')),
          h('button', { title: 'Vložte zoznam sérií a epizód (napr. skopírovaný z tabuľky)', onclick: () => {
            const ta = h('textarea', { class: 'imp-text', style: 'min-height:300px', placeholder: '1. séria (2023)\nReštaurácia u Lipy (Mesto)\n…\n\n2. séria (2023)\n…' });
            dialog('Vložiť zoznam sérií', h('div', {}, h('p', { class: 'note-s' }, 'Riadok „1. séria (2023)“ začína sériu, pod ním epizódy (jedna na riadok). Dajú sa vložiť aj riadky skopírované z tabuľky (číslo, číslo, názov, réžia, premiéra) – vezme sa názov. Rovnaká séria sa nahradí.'), ta,
              h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => {
                const got = parseSeasons(ta.value); if (!got.length) { toast('Nenašiel som žiadny riadok „N. séria (rok)“.'); return; }
                for (const g of got) { const o = cur().find((x) => x.num === g.num); if (o) { o.year = g.year || o.year; o.eps = g.eps; } else cur().push(Object.assign({ id: RD.rid('s') }, g)); }
                await seasonsSave(); closeDialog(); toast(`Uložené: ${got.length} sérií, ${got.reduce((a, g) => a + g.eps.length, 0)} epizód.`); arcItems = null; openSettings();
              } }, 'Uložiť'), h('button', { onclick: () => { closeDialog(); openSettings(); } }, 'Zrušiť'))));
          } }, ico('import', 'Vložiť zoznam…'))));
      icons(card);
    };
    card.append(h('p', { class: 'note-s' }, 'Načítavam…'));
    seasonsLoad().then(async () => { try { if (Host.libTree) libNames = (await Host.libTree()).filter((x) => !x.archive).map((x) => x.name); } catch (_) {} draw(); });
    return card;
  }
  // Upratať: first the list of what will happen, then one click
  async function openTidy() {
    const body = h('div', {}, h('p', { class: 'note-s' }, 'Hľadám duplicity a súbory mimo priečinkov…')); dialog('Upratať priečinky projektov', body, true);
    let r; try { r = await Host.tidyProjects({ dry: true }); } catch (e) { body.innerHTML = ''; body.append(h('p', { class: 'err' }, e.message)); return; }
    body.innerHTML = '';
    if (!r.items.length) { body.append(h('p', {}, 'Všetko je v poriadku – žiadne duplicity, všetky scenáre sú v priečinkoch svojich knižníc.')); return; }
    const n = (k) => r.items.filter((x) => x.kind === k).length;
    body.append(h('p', {}, `Duplicity: ${n('dup')} · scenáre do vlastného priečinka v knižnici: ${n('move')} · do archívu knižnice: ${n('arc')}` + (n('bak') ? ' · zálohy .bak' : '')),
      h('p', { class: 'note-s' }, 'Jediné usporiadanie: 01 LIBRARY/<knižnica>/<scenár>/ a archív 01 LIBRARY/<knižnica>/ARCHIVE/<scenár>/. Scenár ostane v knižnici, v ktorej ho vidíte; archivovaný ostane archivovaný. Duplicity sa zlúčia do najnovšej kópie (nič sa nestratí), staré kópie idú do Koša. Zálohy .bak sa presunú do skrytého priečinka 00 SYSTEM/.zalohy, prázdne priečinky sa odstránia. Vlastný cloud a iCloud sa zosynchronizujú samé. Zdieľané knižnice od kolegov sa nemenia.'),
      h('div', { class: 'tidy-list' }, r.items.slice(0, 300).map((x) => h('div', { class: 'tidy-' + x.kind }, x.text))),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async (e) => {
        e.target.disabled = true; e.target.textContent = 'Upratujem…';
        try { const x = await Host.tidyProjects({ dry: false }); closeDialog(); toast(`Upratané (${x.done})` + (x.errors.length ? ` – ${x.errors.length} chýb: ${x.errors[0]}` : '.')); if (view === 'projects') render(); } catch (err) { toast(err.message); }
      } }, 'Upratať'), h('button', { onclick: closeDialog }, 'Zrušiť')));
  }
  function projDirCard() {
    if (!Host.projDir) return null;
    const card = h('div', { class: 'card' });
    const draw = (i) => {
      card.innerHTML = '';
      const kind = i.kind === 'ncapp' ? 'Priečinok aplikácie cloud' : i.kind === 'nextcloud' ? 'Vlastný cloud (v počítači)' : i.kind === 'custom' ? 'Vlastný priečinok' : i.kind === 'icloud' ? 'iCloud Drive' : 'Dokumenty (bez cloudu)';
      card.append(h('h3', {}, 'Priečinok projektov'),
        h('p', { class: 'note-s' }, 'Tu sú knižnice (relácie), scenáre, archív a adresáre štábu a postáv. Namiesto iCloudu môžete vybrať priečinok, ktorý synchronizuje iný cloud – Vlastný cloud, OneDrive, Dropbox, Google Drive… (ich aplikácia musí bežať v počítači). Na iPhone otvoríte ten istý priečinok v Súboroch cez aplikáciu toho cloudu.'),
        h('div', { class: 'projdir' }, h('b', {}, kind), h('code', {}, i.path)),
        h('div', { class: 'btns' },
          i.storage === 'icloud' ? null : h('button', { class: 'pri', onclick: async () => { try { const r = await Host.projDirPick(); if (r) { draw(r); toast(r.copied ? `Priečinok zmenený, skopírovaných ${r.copied} súborov.` : 'Priečinok projektov zmenený.'); } } catch (e) { toast(e.message); } } }, ico('folder', 'Vybrať priečinok…')),
          i.custom && !i.storage ? h('button', { onclick: async () => { try { const r = await Host.projDirReset(); if (r) { draw(r); toast(r.icloud ? 'Späť na iCloud Drive.' : 'Späť na Dokumenty.'); } } catch (e) { toast(e.message); } } }, i.icloudAvail ? 'Späť na iCloud' : 'Späť na Dokumenty') : null,
          h('button', { onclick: () => Host.libReveal({}) }, ico('folder', 'Otvoriť')),
          Host.tidyProjects ? h('button', { title: 'Zlúči duplicitné scenáre a každý scenár uloží do priečinka jeho knižnice (01 LIBRARY)', onclick: () => openTidy() }, ico('refresh', 'Upratať priečinky…')) : null),
        h('p', { class: 'note-s' }, 'Pri zmene sa appka spýta, či má doterajšie scenáre skopírovať. Nič sa nemaže. Ak vyberiete koreň cloudu (napr. „Vlastný cloud“), vytvorí sa v ňom priečinok „Rundown Companion“.'));
      icons(card);
    };
    card.append(h('p', { class: 'note-s' }, 'Načítavam…'));
    Host.projDir().then(draw).catch(() => {});
    return card;
  }
  // Mac / Windows: the app itself keeps the projects folder in sync with a Nextcloud folder (sync.js) – no Nextcloud app needed
  let syncSt = null;
  function syncText(s) {
    if (!s || s.state === 'off') return 'Vypnuté.';
    if (s.state === 'syncing') return 'Synchronizujem…';
    const t = s.at ? new Date(s.at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) : '';
    if (s.state === 'error') return `Chyba (${t}): ${s.msg}`;
    const parts = []; if (s.up) parts.push(`nahraté ${s.up}`); if (s.down) parts.push(`stiahnuté ${s.down}`); if (s.merged) parts.push(`zlúčené ${s.merged}`); if (s.del) parts.push(`odstránené ${s.del}`);
    return `Synchronizované ${t}` + (parts.length ? ' – ' + parts.join(', ') : ' – bez zmien') + '.';
  }
  // pick a folder in Nextcloud (simple browser)
  function ncPickFolder(title, start) {
    return new Promise((resolve) => {
      let cur = start || '/'; const body = h('div', {}); let done = false;
      const fin = (v) => { if (done) return; done = true; closeDialog(); resolve(v); };
      const draw = async () => {
        body.innerHTML = ''; body.append(h('p', { class: 'note-s' }, 'Načítavam…'));
        let list = []; try { list = await Host.ncFolders({ path: cur }); } catch (e) { body.innerHTML = ''; body.append(h('p', { class: 'err' }, e.message)); return; }
        body.innerHTML = '';
        const up = cur !== '/' ? cur.split('/').slice(0, -1).join('/') || '/' : null;
        body.append(h('div', { class: 'projdir' }, h('b', {}, 'Vlastný cloud'), h('code', {}, cur)));
        const ul = h('div', { class: 'ncfold' });
        if (up) ul.append(h('button', { class: 'sv', onclick: () => { cur = up; draw(); } }, ico('folder', '.. (o úroveň vyššie)')));
        for (const p of list) ul.append(h('button', { class: 'sv', onclick: () => { cur = p; draw(); } }, ico('folder', p.split('/').pop())));
        if (!list.length) ul.append(h('p', { class: 'note-s' }, 'Žiadne podpriečinky.'));
        body.append(ul, h('div', { class: 'btns', style: 'margin-top:10px' },
          h('button', { onclick: async () => { const r = await ask('Nový priečinok v cloude', [{ label: 'Názov', ph: 'RUNDOWN APPS' }]); if (r && r[0]) { resolve((cur === '/' ? '' : cur) + '/' + r[0].replace(/[\/]/g, '-')); done = true; closeDialog(); } } }, ico('plus', 'Nový priečinok…')),
          h('button', { onclick: () => fin(null) }, 'Zrušiť'), h('button', { class: 'pri', onclick: () => fin(cur) }, 'Vybrať tento priečinok')));
        icons(body);
      };
      dialog(title, body); draw();
    });
  }
  function ncSyncCard() {
    if (!Host.syncNow) return null;
    const card = h('div', { class: 'card' });
    let conf = { on: false, root: '/RUNDOWN APPS', libs: [] };
    const saveConf = async () => { await Host.prefSet({ key: 'ncSync', value: conf }); if (conf.root) ncRoot = '/' + String(conf.root).split('/').filter(Boolean).join('/'); };
    const draw = () => {
      card.innerHTML = '';
      card.append(h('h3', {}, 'Synchronizácia s cloudom'),
        h('p', { class: 'note-s' }, 'Appka sama drží priečinok projektov (knižnice, scenáre, adresáre) zhodný s priečinkom v cloude – bez aplikácie cloud, na Macu aj vo Windows. Synchronizuje sa po uložení, každú minútu a pri spustení. Keď sa ten istý scenár zmení na dvoch počítačoch, zmeny sa zlúčia po scénach (novšia vyhrá).'));
      if (!ncUserMode()) { card.append(h('p', { class: 'err' }, 'Najprv sa prihláste do cloudu (karta cloud nižšie – server, meno, heslo aplikácie).')); return; }
      if (storageNow === 'ncapp') { card.append(h('p', { class: 'note-s' }, 'Vypnuté – priečinok synchronizuje aplikácia cloud (karta Úložisko knižníc hore). Prihlásenie nižšie ostáva pre odkazy, podklady a online dispozície.')); }
      else if (storageNow) { conf.on = true; card.append(h('p', { class: 'note-s' }, storageNow === 'icloud' ? 'Zapnuté – Vlastný cloud je záloha iCloudu (karta Úložisko knižníc hore).' : 'Zapnuté – Vlastný cloud je hlavné úložisko (karta Úložisko knižníc hore).')); }
      if (!storageNow) card.append(h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: conf.on, onchange: async (e) => { conf.on = e.target.checked; await saveConf(); draw(); if (conf.on) toast('Synchronizácia zapnutá.'); } }), ' Synchronizovať priečinok projektov s cloudom'));
      card.append(h('div', { class: 'grid2', style: 'margin-top:8px' }, h('label', {}, 'Predvolený priečinok v cloude'),
        h('div', { class: 'btns' }, h('code', {}, conf.root), h('button', { onclick: async () => { const p = await ncPickFolder('Priečinok projektov v cloude', conf.root.split('/').slice(0, -1).join('/') || '/'); if (p) { conf.root = p; await saveConf(); } openSettings(); } }, 'Zmeniť…'))));
      card.append(h('p', { class: 'note-s' }, 'Všetko, čo appka na cloude vytvára (knižnice, scenáre, podklady, fotky, adresáre), ide do tohto priečinka. Starý neporiadok mimo neho (napr. priečinok „Rundown Companion“) zmaže tlačidlo „Vyčistiť cloud“ nižšie – najprv ukáže zoznam a spýta sa.'));
      // libraries shared with me by others in Nextcloud
      const libs = h('div', { class: 'dlist' });
      conf.libs.forEach((l, i) => libs.append(h('div', { class: 'drow3' }, h('b', {}, l.name), h('code', {}, l.remote),
        h('button', { class: 'ib', title: 'Odpojiť (súbory ostanú)', onclick: async () => { conf.libs.splice(i, 1); await saveConf(); draw(); } }, ico('x')))));
      card.append(h('div', { class: 'dsec' }, 'Knižnice zdieľané so mnou'),
        h('p', { class: 'note-s' }, 'Kolega vám v cloude nasdieľa priečinok svojej knižnice (s právom upravovať). Tu ho pripojíte – v appke bude ako knižnica a obaja budete pracovať v tých istých scenároch. Svoju knižnicu nasdieľate rovnako: v cloude zdieľajte jej priečinok (v priečinku projektov) s kolegom.'),
        libs, h('button', { class: 'addsm', onclick: async () => {
          const p = await ncPickFolder('Zdieľaná knižnica v cloude', '/'); if (!p) { openSettings(); return; }
          const nm = (p.split('/').pop() || 'Knižnica').toUpperCase();
          conf.libs.push({ remote: p, name: nm }); await saveConf(); openSettings(); toast(`Knižnica „${nm}“ pripojená – synchronizujem.`);
        } }, ico('plus', 'Pripojiť zdieľanú knižnicu…')));
      const stx = h('p', { class: 'note-s ncstat' }, syncText(syncSt));
      card.append(h('div', { class: 'btns', style: 'margin-top:10px' }, h('button', { class: 'pri', disabled: !conf.on, onclick: async () => { stx.textContent = 'Synchronizujem…'; syncSt = await Host.syncNow(); stx.textContent = syncText(syncSt); } }, ico('import', 'Synchronizovať teraz')),
        Host.ncClean ? h('button', { class: 'dng', title: 'Zmaže z cloudu všetko mimo stromu 00 SYSTEM … 04 STARS (aj starý priečinok Rundown Companion)', onclick: async () => {
          let r; try { r = await Host.ncClean({ dry: true }); } catch (e) { toast(e.message); return; }
          if (!r.items.length) { toast('Na cloude nie je nič navyše – iba strom 00–04.'); return; }
          dialog('Vyčistiť cloud?', h('div', {}, h('p', {}, 'Z cloudu sa zmaže (do koša cloudu) všetko, čo je mimo stromu 00 SYSTEM · 01 LIBRARY · 02 LOCATIONS · 03 CREW · 04 STARS:'),
            h('ul', { class: 'note-s' }, r.items.map((x) => h('li', {}, x))),
            h('div', { class: 'btns' }, h('button', { class: 'pri danger', onclick: async () => { closeDialog(); try { const d = await Host.ncClean({ dry: false }); toast(`Zmazané z cloudu: ${d.items.length} položiek.`); } catch (e) { toast(e.message); } } }, ico('trash', 'Zmazať z cloudu')), h('button', { onclick: closeDialog }, 'Zrušiť'))));
        } }, ico('trash', 'Vyčistiť cloud')) : null), stx);
      icons(card);
    };
    card.append(h('p', { class: 'note-s' }, 'Načítavam…'));
    Promise.all([Host.prefGet({ key: 'ncSync' }).catch(() => null), Host.syncStatus().catch(() => null), Host.projDir ? Host.projDir().catch(() => null) : null]).then(([c, st, pd]) => { if (c) conf = Object.assign(conf, c); conf.libs = conf.libs || []; if (/^\/?Rundown Companion\/?$/i.test(String(conf.root || ''))) conf.root = '/RUNDOWN APPS'; syncSt = st; if (pd) storageNow = pd.storage || ''; draw(); });
    return card;
  }
  // Nastavenia › Pomoc: what each part of the app does (as in Timecode Logger) + diagnostics for the developer
  const HELP = [
    ['Knižnice a projekty', [
      'Knižnica = relácia (NA NOŽE, HOTEL SK…). Každý scenár má vlastný priečinok: 01 LIBRARY/<knižnica>/<scenár>/, archivované sú v 01 LIBRARY/<knižnica>/ARCHIVE/<scenár>/.',
      'Nový scenár, Nová knižnica – tlačidlá v hlavičke prehliadača knižníc (⇧⌘O). Logo a farby knižnice: Nastavenia › Knižnica (logo sa skopíruje do všetkých scenárov knižnice).',
      'Import scenárov: tlačidlo „Importovať scenáre / .bak“ alebo pretiahnite súbory či celý priečinok myšou na stránku. Appka pomenuje scenáre podľa zoznamu epizód (Nastavenia › Archív › Série), podobný scenár uloží ako verziu a ukáže, ktoré epizódy chýbajú.',
      'Na karte scenára: priečinok (ukázať vo Finderi), presunúť do inej knižnice (alebo pretiahnuť kartu na knižnicu vľavo), verzie (hodiny), archivovať, vymazať (ide do Koša, dá sa vrátiť).',
      'Upratať knižnice – zlúči duplicity, každý scenár dá do vlastného priečinka a staré priečinky (01 Rundown, 03 Archive, Archív) prenesie do novej štruktúry. Najprv ukáže zoznam, nič sa nemaže natrvalo.',
      'Poslať knižnicu – celá knižnica v jednom súbore .rundownlib (e‑mail, AirDrop); u kolegu sa pridá dvojklikom.']],
    ['Scenár', [
      'Úvod a hlavička – relácia, názov, séria a epizóda (S03E05), dátumy výroby, vodoznak a päta exportu.',
      'Scenár – dni a bloky: scéna, PLAYOUT, delenie a zlúčenie štábu, pás (aj DOTÁČANIE / PREDTÁČANIE), poznámka, klapka z Timecode Loggera. Blok pridáte cez „+“ medzi blokmi alebo na konci dňa, presúvate za úchyt.',
      'Postavy – fotky, vek, rola, videá; ukladajú sa aj do adresára postáv. Moderátor má vlastnú kartu.',
      'Hľadať (⌘F) – v celom scenári bez ohľadu na diakritiku. Kontrola (⌘K) – chýbajúce údaje, kolízie štábu, AI kontrola cez Groq.',
      'Verzie – appka si odloží predošlý stav pri novom sedení (nie po každej zmene); obnovia sa ako nový scenár.']],
    ['Casting', [
      'Prihlášky – všetky prihlášky na jednom mieste (z webu aj z Excelu). Klik na „Prihlášky“ v menu zoznam hneď aktualizuje zo stránky, nové sú označené „NOVÁ“. „Do postáv“ prenesie uchádzača do scenára.',
      'Všeobecné údaje a Prezentácia – castingové snímky 16:9 a PDF bez limitu veľkosti. Import hotovej prezentácie z PDF: strany sa rozsekajú na snímky, fotky a texty sa vyrežú a uložia do domovského priečinka v cloude.',
      'Prehliadač prezentácií – všetky prezentácie podľa knižníc, oddelené od scenárov; dajú sa zaradiť ku knižnici, sérii a epizóde.']],
    ['Dispozície', [
      'Dispozície – odchody, zraz a príchod podľa trasy (Mapy.com / OpenStreetMap), štáb, autá, ubytovanie, vlastné riadky; PDF a Excel, online verzia cez cloud. Import starých dispozícií z .xlsx alebo PDF.',
      'Adresár štábu a lokácií – spoločné kontakty a adresy pre všetky scenáre knižnice.',
      'Výpisy – rekvizity, PP a postavy zo všetkých scén. Archív dispozícií – dispozície starších epizód, prevzatie štábu a áut.']],
    ['Archív', [
      'Archív relácií – archivované scenáre podľa sérií, hľadanie v celom texte aj cez AI, náhľad, „Vrátiť do knižnice“.',
      'Archív postáv – adresár postáv zo všetkých scenárov. Archív dispozícií – pozri Dispozície.']],
    ['Export, import a zdieľanie', [
      'Export – PDF (aj s logom z výroby z Timecode Loggera), Word, text pre Clauda, prezentácia, dispozície. AI export môže preložiť do ľubovoľného jazyka.',
      'Import – scenár z PDF, Wordu, Pages alebo textu; scenáre .rundown / .bak do knižníc; hotová prezentácia z PDF.',
      'Zdieľať – odkaz na celý scenár, deň, scénu alebo dispozície (čítanie alebo úpravy), funguje aj mimo Wi‑Fi.']],
    ['Úložisko a synchronizácia (Nastavenia › Súbory a cloud)', [
      'Aplikácia cloud – odporúčané, keď máte v počítači aplikáciu cloud: Rundown Companion pracuje v jej priečinku a synchronizuje iba ona (rýchle presuny, žiadne duplicity).',
      'Vlastný cloud (appka sama) – bez aplikácie cloud, appka synchronizuje sama každú minútu a po uložení. Nepoužívajte spolu s aplikáciou cloud na ten istý priečinok.',
      'iCloud – priečinok v iCloud Drive, cloud je záloha. Záloha (zrkadlo) – druhá kópia v iCloude alebo v lokálnom priečinku.',
      'Synchronizácia nikdy nezmaže súbor, ktorý je iba v cloude (iCloud ho dočasne nestiahol), a keď naraz zmizne veľa súborov, nezmaže nič a ohlási to.']],
    ['Aktualizácie a pomoc', [
      'Mac a Windows sa aktualizujú samé (Nastavenia › Všeobecné). iPhone/iPad: nová .ipa cez Sideloadly.',
      'Keď niečo nefunguje: „Diagnostika…“ nižšie a kliknite „Poslať vývojárovi“ (otvorí sa e-mail s prílohou). Obsahuje log aplikácie, nastavenia bez hesiel a kľúčov a prehľad priečinkov knižníc.']],
  ];
  function helpCard() {
    const card = h('div', { class: 'card help' }, h('h3', {}, 'Pomoc – čo appka vie'));
    for (const [t, items] of HELP) card.append(h('details', {}, h('summary', {}, t), h('ul', {}, items.map((x) => h('li', {}, x)))));
    if (Host.storageSet) card.append(h('div', { class: 'btns', style: 'margin-top:10px' }, h('button', { onclick: () => { firstRunWizard(true); } }, ico('spark', 'Spustiť úvodné nastavenie (úložisko, cloud)'))));
    return card;
  }
  // Diagnostika (ako vo Vimeo Viewer): okno s textom; „Poslať vývojárovi“ otvorí e-mail s prílohou, nič sa neukladá na plochu
  async function openDiag() {
    if (!Host.diagGet) { toast('Diagnostika je v aplikácii na Macu alebo vo Windows.'); return; }
    const ta = h('textarea', { readonly: true, style: 'width:100%;height:46vh;font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;white-space:pre;resize:vertical' }, 'Zbieram údaje…');
    const bsend = h('button', { class: 'pri', disabled: true }, ico('envelope', 'Poslať vývojárovi')), bcopy = h('button', { disabled: true }, ico('copy', 'Kopírovať všetko')), bsave = h('button', { disabled: true }, ico('export', 'Uložiť do súboru…'));
    dialog('Diagnostika', h('div', {},
      h('p', { class: 'note-s' }, 'Ak niečo nefunguje, zopakujte to a kliknite „Poslať vývojárovi“ – otvorí sa e-mail s priloženým záznamom (log aplikácie, nastavenia bez hesiel a kľúčov, prehľad priečinkov knižníc – nie texty scenárov). Dopíšte, čo nefungovalo, a odošlite. Na plochu sa nič neukladá.'),
      ta, h('div', { class: 'btns', style: 'margin-top:10px' }, bsend, bcopy, bsave)), true);
    let text = '';
    try { text = await Host.diagGet(); } catch (er) { ta.value = ipcErr(er); return; }
    ta.value = text; ta.scrollTop = ta.scrollHeight; [bsend, bcopy, bsave].forEach((b) => { b.disabled = false; });
    bsend.onclick = async () => { bsend.disabled = true; try { const r = await Host.diagSend({ text }); if (r && r.mode === 'mailto') toast('Diagnostika je v schránke – vložte ju do e-mailu (⌘V / Ctrl+V).'); } catch (er) { toast(ipcErr(er)); } bsend.disabled = false; };
    bcopy.onclick = async () => { try { await Host.copy({ text }); toast('Diagnostika je skopírovaná.'); } catch (er) { toast(ipcErr(er)); } };
    bsave.onclick = async () => { try { const f = await Host.diagSave({ text }); if (f) toast('Uložené: ' + f); } catch (er) { toast(ipcErr(er)); } };
  }
  function diagCard() {
    const card = h('div', { class: 'card' }, h('h3', {}, 'Diagnostika'));
    if (!Host.diagGet) { card.append(h('p', { class: 'note-s' }, 'Diagnostika je v aplikácii na Macu alebo vo Windows.')); return card; }
    card.append(h('p', { class: 'note-s' }, 'Log aplikácie, nastavenia (bez hesiel a kľúčov) a prehľad priečinkov knižníc. Zobrazí sa v okne a odošle sa vývojárovi e-mailom – na plochu sa nič neukladá.'),
      h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: openDiag }, ico('doc', 'Diagnostika…')),
        Host.helpAction ? h('button', { onclick: () => Host.helpAction({ what: 'logs' }) }, ico('folder', 'Zobraziť logy')) : '',
        Host.helpAction ? h('button', { onclick: () => Host.helpAction({ what: 'mail' }) }, ico('open', 'Napísať vývojárovi')) : ''),
      h('p', { class: 'note-s', style: 'margin-top:10px' }, 'Rundown Companion · © CREATIVISION s. r. o. · domansky@creativision.sk'));
    return card;
  }
  let setTab = 'gen';
  // Nastavenia › Export: úspora papiera
  function paperCard() {
    const box = h('div', { class: 'pdfd' }), pg = (l) => `<svg viewBox="0 0 88 40" height="44" aria-hidden="true">${l.map((p, i) => `<rect x="${2 + i * 29}" y="2" width="26" height="36" rx="2" fill="#fff" stroke="#9aa3b2"/>` + p.map(([y, hh, c]) => `<rect x="${5 + i * 29}" y="${y}" width="20" height="${hh}" rx="1" fill="${c}"/>`).join('')).join('')}</svg>`;
    const A = '#5b5bd6', B = '#E0793F', L = '#c9ced8';
    const O = [['max', 'Vysoká úspora', 'nový blok/deň nezačína na novej strane – všetko ide za sebou, na čo najmenej strán', [[[5, 3, A], [10, 9, L], [21, 3, B], [26, 9, L]]]],
      ['save', 'Úspora papiera', 'každý blok/deň na novej strane; text sa jemne zmenší, iba keď tým ušetrí stranu', [[[5, 3, A], [10, 24, L]], [[5, 3, B], [10, 12, L]]]],
      ['none', 'Bez úspory', 'každý blok/deň na novej strane, nič sa nezmenšuje', [[[5, 4, A], [12, 22, L]], [[5, 9, L]], [[5, 4, B], [12, 15, L]]]]];
    const draw = () => { box.innerHTML = ''; for (const [k, n, t, l] of O) box.append(h('button', { type: 'button', 'data-paper': k, class: (prefs.paper || 'save') === k ? 'on' : '', onclick: () => { setPaper(k); Host.prefSet({ key: 'paper', value: k }); draw(); } }, h('span', { html: pg(l) }), h('b', {}, n), h('small', {}, t))); };
    draw();
    return h('div', { class: 'card' }, h('h3', {}, 'Úspora papiera'), h('p', { class: 'note-s' }, 'Platí pre PDF scenára a dispozícií (aj v Náhľade). Vo Worde určuje, či blok/deň začína na novej strane.'), box);
  }
  // Nastavenia › Export: každý modul = stĺpec, pod ním formáty (zaškrtnuté = predvolené) a priečinok pre každý formát
  function expCard() {
    const grid = h('div', { class: 'expg' });
    const keep = (c) => { prefs.exp = c; Host.prefSet({ key: 'exp', value: c }); draw(); };
    const draw = () => {
      grid.innerHTML = '';
      for (const [m, name, ic, fmts] of EXP_MOD) {
        const on = expOn(m), col = h('div', { class: 'expc', 'data-exp': m }, h('h4', {}, ico(ic, name)));
        for (const [f, n] of fmts) {
          const key = m + '.' + f, dir = expCfg().dir[key] || '', short = dir.split(/[\\/]/).filter(Boolean).pop() || dir;
          col.append(h('div', { class: 'expf' }, h('label', { class: 'chk' }, h('input', { type: 'checkbox', 'data-f': f, checked: on.includes(f), onchange: (e) => { const c = expCfg(); keep({ on: { ...c.on, [m]: e.target.checked ? [...on, f] : on.filter((x) => x !== f) }, dir: c.dir }); } }), h('span', {}, n)),
            Host.expDirPick ? h('div', { class: 'expd' }, h('button', { class: 'expp' + (dir ? ' set' : ''), title: dir || 'Priečinok dokumentu (EXPORT) – kliknutím vyberiete vlastný', onclick: async () => { const d = await Host.expDirPick({ dir }); if (d) { const c = expCfg(); keep({ on: c.on, dir: { ...c.dir, [key]: d } }); } } }, ico('folder'), h('span', {}, dir ? short : 'Pri dokumente')),
              dir ? h('button', { class: 'ib', title: 'Vrátiť na priečinok dokumentu', onclick: () => { const c = expCfg(), q = { ...c.dir }; delete q[key]; keep({ on: c.on, dir: q }); } }, ico('x')) : null) : null));
        }
        grid.append(col);
      }
      icons(grid);
    };
    draw();
    return h('div', { class: 'card' }, h('h3', {}, 'Predvolené exporty'),
      h('p', { class: 'note-s' }, 'Zaškrtnite formáty, ktoré sa majú vytvoriť naraz tlačidlom „Exportovať“. Ku každému formátu môžete vybrať priečinok – export sa tam uloží hneď, bez otázky. Bez vlastného priečinka ide viac formátov naraz do priečinka dokumentu (EXPORT, prezentácie do CASTING), pri jednom formáte sa appka opýta, kam ho uložiť.'), grid);
  }
  async function openSettings(tab) {
    if (typeof tab === 'string') setTab = tab;
    const key = h('input', { type: 'password', value: prefs.groqKey, placeholder: 'gsk_…', style: 'width:100%' });
    const model = h('select', { style: 'width:100%' }, h('option', { value: prefs.groqModel }, prefs.groqModel));
    const loadModels = async () => { if (!key.value) return; const l = await window.RDAI.groqModels(key.value.trim()).catch(() => []); if (l.length) { model.innerHTML = ''; for (const m of l) model.append(h('option', { value: m, selected: m === prefs.groqModel }, m)); } };
    const seg = h('div', { class: 'seg' });
    for (const [v, n] of [['light', 'Svetlý'], ['dark', 'Tmavý'], ['auto', 'Automaticky']]) seg.append(h('button', { class: prefs.theme === v ? 'on' : '', onclick: (e) => {
      applyTheme(v); Host.prefSet({ key: 'theme', value: v }); [...seg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget));
    } }, n));
    // new scene defaults: same chip editor as in a scene, on a scratch object
    const sd = { cams: [...prefs.sceneDef.cams], sound: [...prefs.sceneDef.sound] };
    const saveSd = () => { prefs.sceneDef = Object.assign({}, prefs.sceneDef, { cams: [...sd.cams], sound: [...sd.sound] }); Host.prefSet({ key: 'sceneDef', value: prefs.sceneDef }); };
    const sdLoc = h('input', { value: prefs.sceneDef.location || '', placeholder: 'žiadna', list: 'sdLocs', oninput: (e) => { prefs.sceneDef.location = e.target.value.trim(); saveSd(); } });
    const sdHost = h('input', { type: 'checkbox', checked: !!prefs.sceneDef.host, onchange: (e) => { prefs.sceneDef.host = e.target.checked; saveSd(); } });
    const sdCard = h('div', { class: 'card' }, h('h3', {}, 'Nová scéna – zakliknuté vopred'),
      h('p', { class: 'note-s' }, 'Čo tu zakliknete, bude zakliknuté v každej novej scéne (v scéne to potom môžete zmeniť). Platí pre všetky scenáre na tomto zariadení.'),
      h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Kamery'), chipEditor(sd, 'cams', 'cameras', { label: 'kamery', onChange: saveSd })),
      h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Zvuk'), chipEditor(sd, 'sound', 'sound', { label: 'zvuk', onChange: saveSd })),
      h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Lokácia'), sdLoc), h('datalist', { id: 'sdLocs' }, doc.lists.locations.map((l) => h('option', { value: l }))),
      h('label', { class: 'chk' }, sdHost, ' Moderátor v každej scéne (postavy označené ako MODERÁTOR)'));
    const ncCard = h('div', { class: 'card' });
    const drawNc = () => {
      ncCard.innerHTML = '';
      ncCard.append(h('h3', {}, 'Vlastný cloud'),
        h('p', { class: 'note-s' }, ncAcc.server && ncAcc.user ? `Prihlásený: ${ncAcc.user} · ${ncAcc.server.replace(/^https?:\/\//, '')}` : 'Nie ste prihlásený. Zadajte adresu servera, meno a heslo – potom vyberáte fotky a súbory priamo z cloudu.'),
        h('div', { class: 'btns' },
          h('button', { class: ncAcc.server ? '' : 'pri', onclick: () => ncSetup(() => openSettings()) }, ico('gear', ncAcc.server ? 'Zmeniť prihlásenie' : 'Prihlásiť')),
          ncAcc.server ? h('button', { onclick: () => openNextcloud({}) }, ico('cloud', 'Prehliadať')) : null));
      if (ncFav.length) {
        const fl = h('div', { class: 'chips', style: 'margin-top:8px' });
        for (const f of ncFav) fl.append(h('span', { class: 'chip on', title: f.path }, f.name, h('span', { class: 'cx', title: 'Odobrať z obľúbených', onclick: () => { ncFav = ncFav.filter((x) => x.path !== f.path); ncFavSave(); drawNc(); } }, '×')));
        ncCard.append(h('div', { class: 'lab', style: 'margin-top:10px' }, 'Obľúbené priečinky'), fl);
      } else ncCard.append(h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Obľúbené priečinky pridáte hviezdičkou v prehliadači cloudu (napr. priečinok každého scenára).'));
      icons(ncCard);
    };
    drawNc();
    const mkey = h('input', { type: 'password', value: prefs.mapyKey || '', placeholder: 'prednastavený kľúč appky – sem môžete zadať vlastný', style: 'width:100%' });
    let mapUse = prefs.mapyUse || (prefs.mapyKey ? 'mapy' : 'osm');
    const useSeg = h('div', { class: 'seg' });
    for (const [v, n] of [['osm', 'OpenStreetMap – bez kľúča'], ['mapy', 'Mapy.com – s kľúčom']]) useSeg.append(h('button', { class: mapUse === v ? 'on' : '', onclick: (e) => { mapUse = v; [...useSeg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } }, n));
    const step = (t, url) => h('li', {}, t, url ? h('a', { href: url, onclick: (e) => { e.preventDefault(); Host.openUrl({ url }); } }, ' otvoriť') : null);
    const mapCard = h('div', { class: 'card' }, h('h3', {}, 'Mapy – výpočet trás v dispozíciách'),
      h('p', { class: 'note-s' }, 'Obe sú zadarmo: počítajú km a čas jazdy a pri písaní adresy ponúkajú miesta (napr. „Penzión Carlos, Podlužany“). OpenStreetMap nepotrebuje nič; Mapy.com majú presnejšie slovenské adresy a potrebujú bezplatný kľúč (bez platobnej karty).'),
      useSeg,
      h('div', { class: 'grid2', style: 'margin-top:8px' }, h('label', {}, 'Mapy.com kľúč'), mkey),
      h('details', { style: 'margin-top:8px' }, h('summary', {}, 'Ako získať kľúč (zadarmo)'),
        h('ol', { class: 'note-s steps' },
          step('Otvorte developer.mapy.com a prihláste sa účtom Seznam (ak ho nemáte, zaregistrujte sa – stačí e-mail).', 'https://developer.mapy.com/'),
          step('V „Môj účet“ vytvorte nový projekt (napr. Rundown Companion).', 'https://developer.mapy.com/my-account/'),
          step('V projekte vytvorte API kľúč a skopírujte ho.'),
          step('Vložte ho sem a kliknite Uložiť.'),
          step('Tarif Basic je zadarmo (250 000 kreditov mesačne, trasa = 4 kredity). Platená spotreba ostáva vypnutá – keď sa kredity minú, služba sa do konca mesiaca zastaví a appka použije OpenStreetMap. Nič sa nezaplatí.'))),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { prefs.mapyKey = mkey.value.trim(); prefs.mapyUse = mapUse; RDDisp.setMapyKey(mapUse === 'mapy' ? (prefs.mapyKey || MAPY_KEY) : ''); await Host.prefSet({ key: 'mapy', value: { key: prefs.mapyKey, use: mapUse } });
        toast(mapUse === 'mapy' && !prefs.mapyKey ? 'Bez kľúča sa použije OpenStreetMap – vložte kľúč Mapy.com.' : RDDisp.usesMapy() ? 'Uložené – mapy: Mapy.com.' : 'Uložené – mapy: OpenStreetMap.'); } }, 'Uložiť')));
    const gkey = h('input', { type: 'password', value: prefs.googleKey || '', placeholder: 'Google API kľúč (Places API – New)', style: 'width:100%' });
    const googleCard = h('div', { class: 'card' }, h('h3', {}, 'Recenzie z Google Máp'),
      h('p', { class: 'note-s' }, 'Snímka „Recenzie“ v prezentácii si podľa názvu podniku sama načíta hodnotenie, počet recenzií a recenzie z Google Máp. Google dáva najviac 5 recenzií na miesto. Potrebný je vlastný kľúč:'),
      h('ol', { class: 'note-s steps' },
        step('Otvorte Google Cloud Console, prihláste sa a vytvorte projekt (napr. Rundown Companion).', 'https://console.cloud.google.com/projectcreate'),
        step('Zapnite fakturáciu (Google vyžaduje kartu; bezplatný mesačný limit na pár desiatok načítaní stačí, v Cloud Console si nastavte rozpočet s upozornením).', 'https://console.cloud.google.com/billing'),
        step('V knižnici API zapnite „Places API (New)“.', 'https://console.cloud.google.com/apis/library/places.googleapis.com'),
        step('V „Poverenia“ vytvorte API kľúč, v obmedzeniach ho nechajte iba pre Places API (New), a skopírujte ho.', 'https://console.cloud.google.com/apis/credentials'),
        step('Vložte ho sem a kliknite Uložiť.')),
      gkey, h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { prefs.googleKey = gkey.value.trim(); await Host.prefSet({ key: 'google', value: { key: prefs.googleKey } }); toast(prefs.googleKey ? 'Google kľúč je uložený.' : 'Google kľúč je odstránený.'); } }, 'Uložiť'),
        h('button', { onclick: async () => { prefs.googleKey = gkey.value.trim(); try { const f = await placesSearch('kaviareň Bratislava'); toast(`Kľúč funguje (${f.length} výsledkov).`); } catch (e) { toast('Kľúč nefunguje: ' + e.message); } } }, 'Vyskúšať')));
    const skey = h('input', { type: 'password', value: prefs.serpOwn || '', placeholder: 'SerpApi kľúč (prázdne = vstavaný kľúč)', style: 'width:100%' });
    const srcSeg = h('div', { class: 'seg' });
    const drawSrc = () => { srcSeg.innerHTML = ''; for (const [v, n] of [['', 'Automaticky'], ['google', 'Google Places'], ['serp', 'SerpApi']]) srcSeg.append(h('button', { class: (prefs.reviewsSrc || '') === v ? 'on' : '', onclick: async () => { prefs.reviewsSrc = v; await Host.prefSet({ key: 'reviewsSrc', value: { v } }); drawSrc(); } }, n)); };
    drawSrc();
    const serpCard = h('div', { class: 'card' }, h('h3', {}, 'Recenzie cez SerpApi (bez karty)'),
      h('p', { class: 'note-s' }, 'Alternatíva ku Google kľúču: SerpApi číta Google Mapy za vás. Má bezplatný plán s obmedzeným počtom vyhľadávaní mesačne (podmienky si overte na serpapi.com). Jedna prezentácia = 2 vyhľadávania. Vráti prvú stranu najrelevantnejších recenzií.'),
      h('ol', { class: 'note-s steps' },
        step('Otvorte serpapi.com a založte si bezplatný účet (e-mail a overenie telefónom).', 'https://serpapi.com/users/sign_up'),
        step('V „Your Account“ skopírujte „Your Private API Key“.', 'https://serpapi.com/manage-api-key'),
        step('Vložte ho sem a kliknite Uložiť.')),
      skey, h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { prefs.serpOwn = skey.value.trim(); prefs.serpKey = prefs.serpOwn || SERP_KEY; await Host.prefSet({ key: 'serp', value: { key: prefs.serpOwn } }); toast(prefs.serpOwn ? 'SerpApi kľúč je uložený.' : 'Použije sa vstavaný kľúč.'); } }, 'Uložiť'),
        h('button', { onclick: async () => { prefs.serpKey = skey.value.trim() || SERP_KEY; try { const f = await serpSearch('kaviareň Bratislava'); toast(`Kľúč funguje (${f.length} výsledkov, spotrebovalo sa 1 vyhľadávanie).`); } catch (e) { toast('Kľúč nefunguje: ' + e.message); } } }, 'Vyskúšať')),
      h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Ak máte vložené oba kľúče, zdroj recenzií vyberiete tu:'), srcSeg);
    const vkey = h('input', { type: 'password', value: prefs.vimeoOwn || '', placeholder: 'Vimeo token (prázdne = vstavaný token)', style: 'width:100%' });
    const vimeoCard = h('div', { class: 'card' }, h('h3', {}, 'Vimeo – prepisy videí (SRT) a nahrávanie'),
      h('p', { class: 'note-s' }, 'Prepisy (titulky SRT) a popis videa sa čítajú z Vimea cez prístupový token (API key). Ak sa prepis nenačíta alebo Vimeo odmieta nahrávanie, vstavaný token nemá potrebné práva – vložte vlastný token. Nemá titulky? Vimeo ich vytvorí samo, ak má účet zapnuté automatické titulky (Settings › Captions).'),
      h('ol', { class: 'note-s steps' },
        step('Otvorte Vimeo › Developer › My apps a vytvorte aplikáciu (napr. Rundown Companion).', 'https://developer.vimeo.com/apps'),
        step('V aplikácii otvorte „Generate access token“, zvoľte Authenticated a zaškrtnite Public, Private, Create, Edit, Upload, Video Files (pre prepisy stačí Public a Private).'),
        step('Token skopírujte, vložte sem a kliknite Uložiť.')),
      vkey, h('div', { class: 'btns' },
        h('button', { class: 'pri', onclick: async () => { prefs.vimeoOwn = vkey.value.trim(); prefs.vimeoKey = prefs.vimeoOwn || VIMEO_TOKEN; await Host.prefSet({ key: 'vimeo', value: { key: prefs.vimeoOwn } }); toast(prefs.vimeoOwn ? 'Vimeo token je uložený.' : 'Použije sa vstavaný token.'); } }, 'Uložiť'),
        h('button', { onclick: async () => { prefs.vimeoKey = vkey.value.trim() || VIMEO_TOKEN; try { const j = await vimeoGet('https://api.vimeo.com/me?fields=name,upload_quota.space.free'); toast('Vimeo: prihlásený ako ' + (j.name || '?') + (j.upload_quota && j.upload_quota.space ? `, voľné miesto ${Math.round(j.upload_quota.space.free / 1073741824)} GB` : '') + '.'); } catch (e) { toast('Vimeo: ' + e.message); } } }, 'Vyskúšať')));
    // tabs like in Timecode Logger: one topic at a time, the last tab is remembered
    const looks = h('div', { class: 'card' }, h('h3', {}, 'Vzhľad'), seg, h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Automaticky = podľa nastavenia systému (deň svetlý, noc tmavý). Exporty PDF a Word vyzerajú vždy ako tlačený scenár.'));
    const startCard = h('div', { class: 'card' }, h('h3', {}, 'Po spustení'), (() => {
      const sg = h('div', { class: 'seg' });
      const draw = () => { sg.innerHTML = ''; for (const [v, n] of [['lib', 'Knižnice a projekty'], ['last', 'Posledný otvorený scenár']]) sg.append(h('button', { class: (prefs.start || 'lib') === v ? 'on' : '', onclick: () => { prefs.start = v; Host.prefSet({ key: 'start', value: v }); draw(); } }, n)); };
      draw(); return sg; })(), h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Čo appka ukáže, keď ju otvoríte.'),
      h('h4', { style: 'margin:14px 0 6px' }, 'Prvý aktívny modul'),
      (() => {
        const sg = h('div', { class: 'seg' });
        const draw = () => { sg.innerHTML = ''; for (const [v, n] of [['', 'Naposledy použitý'], ...MODS.map((m) => [m[0], m[1]])]) sg.append(h('button', { class: (prefs.startMod || '') === v ? 'on' : '', onclick: () => { prefs.startMod = v; Host.prefSet({ key: 'startMod', value: v }); draw(); } }, n)); };
        draw(); return sg; })(),
      h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Modul (Casting, Scenár, Dispozície, Archív), ktorý bude po otvorení appky aktívny.'));
    // AI for „Vytvoriť cez AI“ (Koncept): provider, key, model – the key is stored encrypted only on this device
    const aiCard = (() => {
      const A = Object.assign({ provider: 'gemini', key: '', model: '', url: '' }, prefs.ai || {});
      const prov = h('select', { style: 'width:100%' }, Object.entries(AI_PROV).map(([k, v]) => h('option', { value: k, selected: k === A.provider }, v.name)));
      const k2 = h('input', { type: 'password', value: A.key, placeholder: 'API kľúč', style: 'width:100%' });
      const md = h('input', { value: A.model, style: 'width:100%' }), url = h('input', { value: A.url, placeholder: AI_PROV.openai.url, style: 'width:100%' });
      const urlRow = [h('label', {}, 'Adresa API'), url];
      const cm = h('select', { style: 'width:100%' }, CLAUDE_MODELS.map(([v, n]) => h('option', { value: v, selected: v === (A.model || AI_PROV.claude.model) }, n)));
      const mdRow = [h('label', {}, 'Model'), md], cmRow = [h('label', {}, 'Model'), cm];
      const sync = () => { md.placeholder = AI_PROV[prov.value].model; urlRow.forEach((x) => { x.hidden = prov.value !== 'openai'; }); mdRow.forEach((x) => { x.hidden = prov.value === 'claude'; }); cmRow.forEach((x) => { x.hidden = prov.value !== 'claude'; }); k2.placeholder = prov.value === 'claude' ? 'sk-ant-…' : 'API kľúč'; };
      const only = h('input', { type: 'checkbox', checked: A.only !== false });
      const onlyRow = h('label', { class: 'chk' }, only, ' Kľúč Claude použiť iba na generovanie scenárov (Vytvoriť cez AI a modul AI)');
      const sync0 = sync; const sync2 = () => { sync0(); onlyRow.hidden = prov.value !== 'claude'; };
      prov.addEventListener('change', sync2); sync2();
      return h('div', { class: 'card' }, h('h3', {}, 'AI na tvorbu scenára (Vytvoriť cez AI)'),
        h('p', { class: 'note-s' }, 'Scenár › Koncept › „Vytvoriť cez AI“ pošle koncept, postavy a prehľad starých scenárov vybranej AI a ukáže náhľad. Google Gemini: kľúč na aistudio.google.com › Get API key. Claude (Haiku, Sonnet): kľúč na console.anthropic.com › API Keys (platený, účtuje sa podľa použitia). Kľúč ostáva iba v tomto zariadení (šifrovaný).'),
        h('div', { class: 'grid2' }, h('label', {}, 'AI'), prov, h('label', {}, 'API kľúč'), k2, ...mdRow, ...cmRow, ...urlRow),
        onlyRow, h('p', { class: 'note-s' }, 'Keď je zapnuté, preklady, Scenár lite, menu z webu a iné funkcie Claude nepoužijú (idú cez Gemini alebo Groq). Keď je vypnuté, používa sa aj na ne.'),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { prefs.ai = { provider: prov.value, key: k2.value.trim(), model: prov.value === 'claude' ? cm.value : md.value.trim(), url: url.value.trim(), only: only.checked }; window.RDAI.setBackend(prefs.ai); await Host.prefSet({ key: 'ai', value: prefs.ai }); toast('AI je nastavená.'); } }, 'Uložiť')));
    })();
    // AI na preklady: čo preloží exporty do iného jazyka (prezentácia, scenár, dispozície) a recenzie
    const transCard = (() => {
      const cur = (prefs.trans && prefs.trans.provider) || 'groq';
      const sel = h('select', { style: 'width:100%' }, [['groq', 'Groq (predvolené, bezplatné)'], ['gemini', 'Google Gemini'], ['ai', 'AI z nastavenia vyššie (' + ((AI_PROV[(prefs.ai && prefs.ai.provider) || 'gemini'] || {}).name || 'Gemini') + ')']].map(([v, n]) => h('option', { value: v, selected: v === cur }, n)));
      return h('div', { class: 'card' }, h('h3', {}, 'AI na preklady'),
        h('p', { class: 'note-s' }, 'Vyberte, ktorá AI preloží prezentáciu, scenár a dispozície pri exporte do iného jazyka a recenzie v prezentácii. Kľúče sa berú z nastavení Groq a Gemini.'),
        h('div', { class: 'grid2' }, h('label', {}, 'Preklady cez'), sel),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: async () => { prefs.trans = { provider: sel.value }; await Host.prefSet({ key: 'trans', value: prefs.trans }); toast('AI na preklady je nastavená.'); } }, 'Uložiť')));
    })();
    const aiCards = [
      aiCard, transCard,
      h('div', { class: 'card' }, h('h3', {}, 'Groq – kontrola scenára a AI vyhľadávanie v archíve'),
        h('p', { class: 'note-s' }, 'Bezplatný kľúč získate na console.groq.com › API Keys. Kľúč ostáva iba v tomto zariadení.'),
        h('div', { class: 'grid2' }, h('label', {}, 'API kľúč'), key, h('label', {}, 'Model'), model),
        h('div', { class: 'btns' }, h('button', { onclick: loadModels }, 'Načítať modely'),
          h('button', { class: 'pri', onclick: async () => { prefs.groqKey = key.value.trim(); prefs.groqModel = model.value || window.RDAI.DEFAULT_MODEL; await Host.prefSet({ key: 'groq', value: { key: prefs.groqKey, model: prefs.groqModel } }); toast('Uložené.'); closeDialog(); } }, 'Uložiť'))),
      h('div', { class: 'card' }, h('h3', {}, 'Claude'),
        h('p', { class: 'note-s' }, 'Claude sa nepripája cez API (nič neplatíte). Scenár › Koncept › „Skopírovať pre AI“ (alebo ⌘⇧C) skopíruje podklady s pokynmi; odpoveď vložíte späť. So skillom „rundown-scenar“ vám Claude pripraví rovno súbor .rundown.'))];
    const about = h('div', { class: 'card' }, h('h3', {}, 'O aplikácii'), h('p', { class: 'note-s' }, `Rundown Companion${window.RD_APP ? ' ' + window.RD_APP.version + ' (build ' + window.RD_APP.build + ')' : ''} · formát ${RD.FORMAT} v${RD.VERSION} · ${Host.kind === 'mac' ? (WIN ? 'Windows' : 'Mac') : Host.kind === 'ios' ? 'iPhone/iPad' : 'prehliadač'}`),
        h('p', { class: 'note-s' }, 'Vývojár: ', h('b', {}, 'CREATIVISION s.r.o.'), ' · ', h('a', { href: 'mailto:domansky@creativision.sk', onclick: (e) => { e.preventDefault(); Host.openUrl({ url: 'mailto:domansky@creativision.sk?subject=' + encodeURIComponent('Rundown Companion' + (window.RD_APP ? ' ' + window.RD_APP.version : '')) }); } }, 'domansky@creativision.sk')),
        Host.kind === 'ios' ? h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: (e) => { e.currentTarget.disabled = true; iosCheckUpdate(true).finally(() => { e.currentTarget && (e.currentTarget.disabled = false); }); } }, ico('import', 'Skontrolovať aktualizácie'))) : null);
    const updCard = Host.ghTokenGet ? (() => {
      const info = h('p', { class: 'note-s' }), inp = h('input', { type: 'password', placeholder: 'github_pat_… (nový prístupový kľúč)', style: 'width:100%', autocomplete: 'off' });
      const draw = async () => { const g = await Host.ghTokenGet().catch(() => ({})); let t = g.custom ? 'Používa sa váš vlastný kľúč.' : 'Používa sa kľúč vložený v aplikácii.'; if (g.exp) { const d = new Date(g.exp.replace(' UTC', 'Z').replace(' ', 'T')); if (isFinite(d)) t += ` Platí do ${d.toLocaleString('sk-SK')}${d - Date.now() < 7 * 864e5 ? ' – čoskoro vyprší, vložte nový!' : '.'}`; } info.textContent = t; };
      draw();
      return h('div', { class: 'card' }, h('h3', {}, 'Aktualizácie'),
        h('p', { class: 'note-s' }, 'Aplikácia sa aktualizuje zo súkromného repozitára na GitHube pomocou prístupového kľúča (token, Contents: Read-only). Keď kľúč vyprší, aktualizácie prestanú fungovať – vložte tu nový (GitHub › Settings › Developer settings › Fine-grained tokens, bez dátumu vypršania).'),
        info, inp, h('div', { class: 'btns' },
          h('button', { class: 'pri', onclick: async () => { if (!inp.value.trim()) { toast('Vložte kľúč.'); return; } await Host.ghTokenSet({ token: inp.value.trim() }); inp.value = ''; draw(); toast('Kľúč je uložený, kontrolujem aktualizácie…'); } }, 'Uložiť kľúč a skontrolovať'),
          h('button', { onclick: () => Host.checkUpdate() }, 'Skontrolovať aktualizácie'),
          h('button', { onclick: async () => { await Host.ghTokenSet({ token: '' }); draw(); } }, 'Vrátiť pôvodný kľúč')));
    })() : null;
    const langCard = (() => {
      const box = h('div', { class: 'seg' });
      const draw = () => { box.innerHTML = ''; for (const [k, n] of [['sk', 'Slovenčina'], ['en', 'English'], ['cs', 'Čeština'], ['de', 'Deutsch'], ['hu', 'Magyar'], ['pl', 'Polski']]) box.append(h('button', { type: 'button', class: (window.I18N && window.I18N.lang) === k ? 'on' : '', onclick: () => { if (window.I18N) { window.I18N.setLang(k); draw(); toast({ en: 'Language: English.', cs: 'Jazyk: čeština.', de: 'Sprache: Deutsch.', hu: 'Nyelv: magyar.', pl: 'Język: polski.' }[k] || 'Jazyk: slovenčina.'); } } }, n)); };
      draw();
      return h('div', { class: 'card' }, h('h3', {}, 'Jazyk'), h('p', { class: 'note-s' }, 'Jazyk rozhrania aplikácie – menu, tlačidlá a hlásenia. Obsah scenárov a exporty (PDF, Word) sa nemenia.'), box);
    })();
    const modulesCard = () => h('div', { class: 'card' }, h('h3', {}, 'Moduly'), h('p', { class: 'note-s' }, 'Vypnutý modul sa nezobrazuje v hornej lište ani v prehliadači knižníc. Logger je predvolene zapnutý, iba ak je v počítači nainštalovaný Timecode Logger.'),
      MODS.map(([k, label, icon]) => h('label', { class: 'chk', style: 'display:flex;gap:8px;margin:6px 0' }, ((i) => { i.addEventListener('change', () => { if (!setModOn(k, i.checked)) i.checked = true; }); return i; })(h('input', { type: 'checkbox', checked: modOn(k) })), label)));
    // poradie určil používateľ; Pomoc je vždy posledná
    const TABS = [
      ['gen', 'Všeobecné', () => [nameCard(), langCard, updCard, looks, modulesCard(), Host.libTree ? startCard : null, about]],
      ['lib', 'Knižnica', () => [libCard()]],
      ['files', 'Súbory a cloud', () => [storageCard(), projDirCard(), ncSyncCard(), ncCard, ...(Host.kind === 'ios' ? [] : [iphoneCard()])]],
      ['ai', 'AI', () => aiCards],
      ['notif', 'Oznámenia', () => [notifCard()]],
      ['cast', 'Casting', () => [vimeoCard, serpCard, googleCard]],
      ['scene', 'Scenár', () => [designCard(), durCard(), sdCard, blockColorsCard()]],
      ['dispo', 'Dispozície', () => [dispDesignCard(), mapCard]],
      ['exp', 'Export', () => [paperCard(), expCard()]],
      ['arc', 'Archív', () => [h('div', { class: 'card' }, h('h3', {}, 'Archív relácií'), h('label', { class: 'chk', title: 'Pod názvom epizódy ukáže aj názov súboru' }, h('input', { type: 'checkbox', checked: arcFiles, onchange: (e) => { arcFiles = e.target.checked; try { localStorage.setItem('rd.arcFiles', arcFiles ? '1' : ''); } catch (_) {} if (document.body.classList.contains('arc-on')) renderArc(); } }), ' Zobrazovať aj názvy súborov')), seasonsCard()]],
      ['wx', 'Počasie', () => [wxCard()]],
      ['help', 'Pomoc', () => [helpCard(), diagCard()]],
    ];
    const TIC = { gen: 'gear', lib: 'library', files: 'cloud', ai: 'spark', notif: 'clock', cast: 'user', scene: 'film', dispo: 'route', exp: 'export', arc: 'archive', wx: 'weather', help: 'list' };
    const tabs = h('div', { class: 'set-tabs' }), pages = h('div', { class: 'set-pages' }), head = h('h2', { class: 'set-h' });
    const show = (k) => {
      setTab = k; pages.innerHTML = ''; if (typeof find !== 'undefined' && find.value) find.value = '';
      [...tabs.children].forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
      const t = TABS.find((x) => x[0] === k) || TABS[0]; head.textContent = wtx(t[1]);
      for (const c of t[2]()) if (c) pages.append(c);
      icons(pages); pages.scrollTop = 0;
    };
    for (const [k, n] of TABS) tabs.append(h('button', { 'data-tab': k, onclick: () => show(k) }, h('i', { class: 'set-ic', html: svg(TIC[k]) }), h('span', {}, n)));
    // hľadanie iba v nastaveniach: prejde karty všetkých záložiek (text, popisy, polia)
    const fold = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let allCards = null;
    const find = h('input', { type: 'search', class: 'set-find', placeholder: 'Hľadať v nastaveniach…', 'aria-label': 'Hľadať v nastaveniach' });
    const doFind = () => {
      const q = fold(find.value).trim();
      if (!q) { show(TABS.some((x) => x[0] === setTab) ? setTab : 'gen'); return; }
      if (!allCards) allCards = TABS.flatMap(([k, n, fn]) => { try { return fn().filter(Boolean).map((c) => ({ k, n, c })); } catch (_) { return []; } });
      const words = q.split(/\s+/);
      const hit = allCards.filter(({ c }) => { const t = fold(c.textContent + ' ' + [...c.querySelectorAll('input,select,textarea,button')].map((x) => (x.placeholder || '') + ' ' + (x.title || '')).join(' ')); return words.every((w) => t.includes(w)); });
      [...tabs.children].forEach((b) => b.classList.remove('on'));
      pages.innerHTML = ''; head.textContent = 'Výsledky hľadania';
      if (!hit.length) pages.append(h('p', { class: 'note-s' }, 'V nastaveniach sa nič nenašlo.'));
      for (const { n, c } of hit) { pages.append(h('div', { class: 'set-from' }, 'Záložka: ' + n)); pages.append(c); }
      icons(pages); pages.scrollTop = 0;
    };
    find.addEventListener('input', doFind);
    dialog('Nastavenia', h('div', { class: 'set-box' }, h('div', { class: 'set-side' }, find, tabs), h('div', { class: 'set-main' }, head, pages)), true);
    show(TABS.some((x) => x[0] === setTab) ? setTab : 'gen');
    loadModels();
  }

  // ---------- wiring ----------
  $('btnSide').addEventListener('click', () => {
    if (innerWidth <= 900) { document.body.classList.remove('noside'); document.body.classList.toggle('side-open'); }
    else document.body.classList.toggle('noside');
  });
  $('docShow').addEventListener('click', (e) => { e.stopPropagation(); editInline($('docShow'), 'show'); });
  $('docWork').addEventListener('click', (e) => { e.stopPropagation(); if (!noScen) toggleWork(); });
  $('docTitle').addEventListener('click', (e) => { e.stopPropagation(); editInline($('docTitle'), 'title'); });
  document.querySelector('#top .ttl').addEventListener('click', () => go('head'));
  $('btnCheck').addEventListener('click', openCheck);
  $('btnFind').addEventListener('click', () => openFind());
  // kalendár: Delete / Backspace zmaže označené dni (alebo deň, nad ktorým je myš); nie počas písania a nie v dialógu
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (view !== 'plan' || noScen || doc.kind !== 'plan' || !$('dlg').hidden) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const keys = planSel.size ? [...planSel] : (planHovKey ? [planHovKey] : []); if (!keys.length) return;
    e.preventDefault(); planHoverHide(); planHovKey = ''; planDelete(keys);
  });
  // kalendár: ⌘C / Ctrl+C kopíruje označené dni (alebo deň pod myšou), ⌘X / Ctrl+X vystrihne, ⌘V / Ctrl+V vloží ako novú výrobu od dňa pod myšou (zachová odstupy medzi dňami)
  let planClip = null;
  document.addEventListener('mouseover', (e) => { const r = e.target && e.target.closest && e.target.closest('.pl-d'); if (r && r.dataset.date) planHovDate = r.dataset.date; });
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || !/^[cxv]$/i.test(e.key)) return;
    if (view !== 'plan' || noScen || doc.kind !== 'plan' || !$('dlg').hidden) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const k = e.key.toLowerCase(), P = PL();
    if (k === 'c' || k === 'x') {
      const keys = planSel.size ? [...planSel] : (planHovKey ? [planHovKey] : []); if (!keys.length) return;
      if (String(window.getSelection && window.getSelection()).trim()) return;
      if (planCopy(keys, k === 'x')) e.preventDefault();
    } else if (k === 'v') { e.preventDefault(); planPaste(planHovDate); }
  });
  $('navHome').addEventListener('click', () => { projView = 'all'; try { localStorage.setItem('rd.projView', 'all'); } catch (_) {} if (view === 'projects') { renderMain(); renderSide(); } else go('projects'); }); $('navBack').addEventListener('click', () => navStep(-1)); $('navFwd').addEventListener('click', () => navStep(1)); navBtns();
  { const sa = $('sbAct'); if (sa) sa.addEventListener('click', () => { if (sa.classList.contains('lnk')) openVersions({ id: doc.id, title: doc.title, mtime: doc.m, current: true }); }); }
  { const ss = $('saveState'); if (ss && window.MutationObserver) new MutationObserver(() => { ss.title = ss.textContent; }).observe(ss, { childList: true, characterData: true, subtree: true }); }   // na užšom okne je vidno iba bodku – text v tooltipe
  $('findIn').addEventListener('input', () => { findQ = $('findIn').value; showFind(); });
  $('findIn').addEventListener('focus', () => showFind());
  $('findIn').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const a = $('findPop').querySelector('.fhit'); if (a) a.click(); }
    if (e.key === 'Escape') { e.stopPropagation(); closeFind(); $('findIn').blur(); }
  });
  $('findX').addEventListener('click', () => { findQ = ''; $('findIn').value = ''; showFind(); if (innerWidth <= 760) closeFind(); else $('findIn').focus(); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#findWrap')) closeFind(); });
  $('btnClaude').addEventListener('click', () => openClaude(curDay() ? curDay().id : ''));
  $('btnExport').addEventListener('click', openExport);
  $('btnImport').addEventListener('click', () => askImport());
  $('btnPreview').addEventListener('click', openPreview);
  // drop a document anywhere on the window
  document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', (e) => { const fl = e.dataTransfer ? [...e.dataTransfer.files] : []; const f = fl[0]; if (!f || e.target.closest('.drop')) return; e.preventDefault(); if (fl.length > 1 && fl.filter((x) => /\.pdf$/i.test(x.name)).length > 1) { askImport(fl); return; } if (/\.(pdf|docx|pages|txt|md|rtf|rundown|rundownlib|json|xlsx|xlsm)$/i.test(f.name)) askImport(f); });
  $('btnSettings').addEventListener('click', openSettings);
  if (Host.kind === 'remote') document.body.classList.add('remote');
  if (Host.shareCreate) { $('btnShare').hidden = false; $('btnShare').addEventListener('click', () => openShare()); }
  $('dlgClose').addEventListener('click', closeDialog);
  $('dlg').addEventListener('mousedown', (e) => { if (e.target.id === 'dlg') closeDialog(); });
  document.addEventListener('keydown', (e) => {
    const t = e.target, editing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !editing) { e.preventDefault(); undo(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f' && !e.shiftKey) { e.preventDefault(); openFind(); }
    if (e.key === 'Escape') { closeDialog(); document.querySelectorAll('.menu,.lightbox').forEach((m) => m.remove()); }
  });
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('.rt a, .links a'); if (a && (e.metaKey || e.ctrlKey || !a.closest('.rt'))) { e.preventDefault(); Host.openUrl({ url: a.getAttribute('href') }); } });

  // commands from the native menu (Mac) / toolbar (iOS)
  const CMD = { check: openCheck, claude: () => openClaude(curDay() ? curDay().id : ''), export: openExport, pdf: () => exportPdf({ logs: hasLogs() }), docx: () => exportDocx({ logs: hasLogs() }),
    settings: openSettings, help: () => openSettings('help'), diag: openDiag, undo, addDay, find: openFind, import: () => askImport(), archive: () => toggleArc(true), projects: () => go('projects'),
    undoSmart: () => { const a = document.activeElement; if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName))) document.execCommand('undo'); else undo(); }, head: () => go('head'), people: () => go('people'), save,
    addScene: () => { const d = curDay() || doc.days[0]; go(d.id); insertBlock(d, d.blocks.length, 'scene'); } };
  Host.on('menu', (name) => { if (CMD[name]) CMD[name](); });
  // errors of the editor go into the app log (Pomoc › Diagnostika)
  if (Host.log) { addEventListener('error', (e) => Host.log('error', 'ui', `${e.message} @${String(e.filename || '').split('/').pop()}:${e.lineno}`)); addEventListener('unhandledrejection', (e) => Host.log('warn', 'ui', String((e.reason && e.reason.message) || e.reason))); }
  // the same file changed on another device (iCloud) – merge, newer block wins
  Host.on('libLogo', (r) => { if (!r || libKey(doc.show) !== libKey(r.show)) return; if (r.logo) doc.logo = r.logo; else if (doc.logo === r.old) doc.logo = ''; else return; commit(doc); render(); });
  Host.on('linkSync', (t) => { try { const src = RD.normalize(t); if (RD.linkSync(src, doc)) { commit(doc); render(); renderSide(); drawLibSw(); toast('Zmena z prepojeného dokumentu („' + (src.title || '') + '“) je prenesená.'); } } catch (_) {} });
  Host.on('setEp', (r) => { if (!r) return; doc.season = r.season || ''; doc.episode = r.episode || ''; commit(doc); render(); });
  Host.on('setShow', (show) => { if (!show) return; doc.show = show; commit(doc); rememberShow && rememberShow(show); render(); });
  Host.on('external', (text) => {
    try { const other = RD.normalize(text); if (other.id !== doc.id) return; doc = RD.merge(doc, other); lastSnap = JSON.stringify(doc); render(); toast('Načítané zmeny z iného zariadenia.'); }
    catch (_) {}
  });
  Host.on('open', (data) => start(data));
  Host.on('libImported', (r) => libReceived(r));
  let syncErr = '';
  Host.on('ncsync', (s) => {
    syncSt = s; try { statusDraw(); } catch (_) {} const el = document.querySelector('.ncstat'); if (el) el.textContent = syncText(s);
    if (s.state === 'error' && s.msg !== syncErr) { syncErr = s.msg; toast('Vlastný cloud: ' + s.msg); } else if (s.state === 'ok') syncErr = '';
    if (s.state === 'ok' && (s.down || s.del) && view === 'projects') renderMain();
  });
  // the projects folder changed (Nastavenia) – texts (iCloud / priečinok projektov), library and archive follow
  Host.on('projdir', (i) => { CLOUD = !!(i && i.icloud); renderSide(); if (view === 'projects') renderMain(); });
  // Mac: download of a new version (progress from main.js)
  Host.on('update', (u) => { const b = $('updBox'); if (!u || u.pct < 0 || !u.text) { b.hidden = true; return; } b.hidden = false; $('updText').textContent = u.text; $('updBar').style.width = Math.max(2, Math.min(100, u.pct)) + '%'; });

  let startModDone = false;
  function start(data) {
    const navPrev = { v: view, b: null, mod, doc: typeof doc !== 'undefined' && doc ? doc.id : null };
    try { doc = data && data.text ? (data.text.trim().startsWith('{') ? RD.normalize(data.text) : RD.fromText(data.text).project) : RD.newProject(); }
    catch (e) { toast('Súbor sa nedá otvoriť: ' + e.message); doc = RD.newProject(); }
    if (data && data.isNew && data.title && !/^(untitled|bez n|nov)/i.test(data.title)) doc.title = data.title;
    if (!data || !data.text) { let sh = (data && data.show) || ''; try { sh = sh || localStorage.getItem('rd.lib') || localStorage.getItem('rd.show') || ''; } catch (_) {} if (sh) doc.show = sh; addDefaultHosts(doc); try { const c = localStorage.getItem(colorKey(doc.show)); if (c) doc.color = c; } catch (_) {} }
    if (data && data.text && doc.show) { try { localStorage.setItem('rd.lib', doc.show); } catch (_) {} }   // otvorený scenár = jeho knižnica je vybraná
    // start / Knižnice / switching the library = nothing is open, the modules work with the library; a new empty scenario gets a file only with content
    noScen = !!(Host.libTree && Host.newHere && data && !data.text && (data.browse || data.lib));
    pristine = data && data.text ? '' : docSig(doc, false);
    // old scenarios remember /Rundown Companion/… as the folder of their files – uploads would create that folder again → move it into RUNDOWN APPS
    if (doc.nextcloud && /^\/?_?Rundown Companion(\/|$)/i.test(String(doc.nextcloud.dir || ''))) { try { doc.nextcloud.dir = ncDefDir(); } catch (_) { doc.nextcloud.dir = ''; } }
    hist.length = 0; lastSnap = JSON.stringify(doc);
    view = doc.days.some((d) => d.blocks.length) ? 'all' : 'head';      // an opened scenario starts in Scenár (all days in one scroll)
    // a shared link that may edit only one day / scene / the dispozície: open right there, without the rest of the scenario
    const sc = data && data.scope && data.scope !== 'all' ? data.scope : '';
    document.body.classList.toggle('rscope', !!sc);
    if (sc === 'dispo') view = 'dispo';
    else if (sc && doc.days[0]) view = doc.days[0].id;
    if (data && data.browse && Host.libTree && !sc) view = 'projects';
    else if (!sc && prefs.startMod && !startModDone) view = prefs.startMod === 'cast' ? 'people' : prefs.startMod === 'prod' ? 'dispo' : view;
    startModDone = true;
    if (Host.kind === 'ios') document.body.classList.add('ios');
    if (Host.kind === 'ios' && !noScen && !sc) { mod = kindMod(doc.kind); keepMod(); if (doc.kind === 'pres') view = 'pres'; else if (doc.kind === 'dispo') view = 'dispo'; else if (doc.kind === 'plan') view = 'plan'; }      // iOS: otvorí sa jeden dokument a jeho druh určuje menu, bez prepínača modulov
    else if (doc.kind && !noScen && !sc) { mod = kindMod(doc.kind); keepMod(); if (doc.kind === 'pres') view = 'pres'; else if (doc.kind === 'dispo') view = 'dispo'; else if (doc.kind === 'plan') view = 'plan'; }      // samostatný dokument sa otvorí vo svojom module
    if (innerWidth <= 900 || sc) document.body.classList.add('noside');
    if (!nav.busy) { if (!nav.list.length && nav.started) { nav.list.push(navPrev); nav.i = 0; } nav.started = true; navPush(view, null); }
    render();
    libLoad().then(() => { if (applyLib(doc)) { if (!pristine) commit(doc); render(); } });
    if (sc === 'scene' && data.id) go(view, data.id);
    $('saveState').textContent = data && data.text ? 'Uložené' : '';
  }

  try { applyTheme(localStorage.getItem('rd.theme') || 'auto'); } catch (_) {}
  if (WIN) { document.body.classList.add('win'); for (const el of document.querySelectorAll('[title]')) el.title = wtx(el.title); }
  window.App = { get doc() { return doc; }, cmd: (n) => CMD[n] && CMD[n](), start, render };
  icons();
  try { new MutationObserver(() => statusDraw()).observe($('saveState'), { childList: true, characterData: true, subtree: true }); } catch (_) {}
  (async () => {
    try { const f = await Host.prefGet({ key: 'ncFav' }); if (Array.isArray(f)) ncFav = f; } catch (_) {}
    try { const sd = await Host.prefGet({ key: 'sceneDef' }); if (sd) prefs.sceneDef = Object.assign(prefs.sceneDef, sd); } catch (_) {}
    try { const g = await Host.prefGet({ key: 'ai' }); if (g) prefs.ai = g; } catch (_) {}
    try { const m = await Host.prefGet({ key: 'modules' }); if (m && typeof m === 'object') modPref = m; } catch (_) {}
    try { if (Host.loggerInstalled) loggerInstalled = !!(await Host.loggerInstalled()); } catch (_) {}
    drawMods(); if (!modOn(mod)) { const f = MODS.find((x) => modOn(x[0])); if (f) setMod(f[0]); } else renderSide();
    try { const g = await Host.prefGet({ key: 'trans' }); if (g) prefs.trans = g; } catch (_) {}
    try { const g = await Host.prefGet({ key: 'groq' }); if (g) { prefs.groqKey = g.key || ''; prefs.groqModel = g.model || prefs.groqModel; } } catch (_) {}
    if (!prefs.groqKey) prefs.groqKey = GROQ_KEY;
    if (!prefs.ai || !prefs.ai.key) prefs.ai = { provider: 'gemini', key: GEMINI_KEY, model: '', url: '' };
    window.RDAI.setBackend(prefs.ai);      // kontrola, prevod a hľadanie v archíve idú cez vybranú AI (Gemini), nie cez Groq      // predvolená AI = Gemini (vstavaný kľúč); Groq ostáva na kontrolu scenára
    prefs.vimeoKey = VIMEO_TOKEN;
    try { const v = await Host.prefGet({ key: 'vimeo' }); if (v && v.key) { prefs.vimeoOwn = v.key; prefs.vimeoKey = v.key; } } catch (_) {}
    prefs.serpKey = prefs.serpKey || SERP_KEY;
    try { const gg = await Host.prefGet({ key: 'google' }); if (gg && gg.key) prefs.googleKey = gg.key; } catch (_) {}
    try { const sg = await Host.prefGet({ key: 'serp' }); if (sg && sg.key) prefs.serpOwn = sg.key; prefs.serpKey = prefs.serpOwn || SERP_KEY; const rs = await Host.prefGet({ key: 'reviewsSrc' }); if (rs && rs.v) prefs.reviewsSrc = rs.v; } catch (_) {}
    try { const g = await Host.prefGet({ key: 'mapy' }); if (g) { prefs.mapyKey = g.key || ''; prefs.mapyUse = g.use || 'mapy'; } else prefs.mapyUse = 'mapy'; RDDisp.setMapyKey(prefs.mapyUse === 'mapy' ? (prefs.mapyKey || MAPY_KEY) : ''); } catch (_) {}
    try { const t = await Host.prefGet({ key: 'theme' }); if (t) applyTheme(t); } catch (_) {}
    try { const nt = await Host.prefGet({ key: 'notif' }); if (nt) prefs.notif = nt; } catch (_) {}
    if (Host.libTree) libRefresh();
    try { const a = await Host.prefGet({ key: 'author' }); if (a && a.name) AUTHOR = cleanAuthor(a.name); } catch (_) {}
    try { const t = await Host.prefGet({ key: 'start' }); if (t) prefs.start = t; } catch (_) {}
    try { const t = await Host.prefGet({ key: 'startMod' }); if (t && t !== 'arc' && MODS.some((m) => m[0] === t)) { prefs.startMod = t; mod = t; keepMod(); } } catch (_) {}
    try { const c = await Host.prefGet({ key: 'pdfDesign' }); if (c) { prefs.pdfDesign = c; RDPrint.setDesign(c); } const e = await Host.prefGet({ key: 'dispDesign' }); if (e) { prefs.dispDesign = e; RDDisp.setDesign(e); } } catch (_) {}
    try { prefs.dur = !!(await Host.prefGet({ key: 'dur' })); RDPrint.setDur(prefs.dur); } catch (_) {}
    try { const x = await Host.prefGet({ key: 'exp' }); if (x) prefs.exp = x; const c = await Host.prefGet({ key: 'paper' }); if (c) setPaper(c); } catch (_) {}
    try { const w = await Host.prefGet({ key: 'wx' }); if (w) { prefs.wx = w; window.RDWeather.setOpts(w); } } catch (_) {}
    setInterval(wxTick, 20000); setTimeout(wxTick, 4000);
    try { const c = await Host.prefGet({ key: 'blockColors' }); if (c) { prefs.blockColors = c; applyBlockColors(c); } } catch (_) {}
    try { const n = await Host.prefGet({ key: 'nc' }); if (n && n.server) ncAcc = { server: n.server, user: n.user || '', key: n.key || '', type: n.type || 'nextcloud' }; } catch (_) {}
    let data = null;
    try { data = await Host.load(); } catch (e) { toast('Načítanie zlyhalo: ' + e.message); }
    start(data);
    setTimeout(() => nameSplash().then(() => (Host.storageSet ? firstRunWizard() : welcomeSplash())), 1200);
    if ($('sbWho')) $('sbWho').addEventListener('click', () => { if (AUTHOR) { presenceBeat(true).then(openWho); } });
    if (Host.sharedWrite) { setTimeout(() => presenceBeat(true), 3000); setInterval(() => presenceBeat(false), 30000); }
    if (Host.libTree) { setTimeout(() => notifRun().catch(() => {}), 9000); setInterval(() => notifRun().catch(() => {}), 3 * 3600 * 1000); }
    // iPhone/iPad: tell about a new version (installed with Sideloadly); the Mac app updates itself
    if (Host.kind === 'ios' && window.RD_APP) setTimeout(() => iosCheckUpdate(false), 4000);
  })();
})();
