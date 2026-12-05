// Rundown Companion – editor UI (the same on Mac, iPhone/iPad and in a browser).
'use strict';
(function () {
  const RD = window.RD, Host = window.Host;
  const $ = (id) => document.getElementById(id);

  // ---------- icons (monochrome SVG, no emoji) ----------
  const P = {
    side: 'M3 5h18M3 12h18M3 19h18', check: 'M4 12l5 5L20 6', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
    export: 'M12 3v12M7 8l5-5 5 5M5 15v4h14v-4', gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l2-1-1-3-2 .3-1.4-1.4.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L5.3 7.3 3.3 7l-1 3 2 1v2l-2 1 1 3 2-.3 1.4 1.4-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .3 1-3-2-1z',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', link: 'M10 14a4 4 0 005.6 0l3-3a4 4 0 00-5.6-5.6l-1 1M14 10a4 4 0 00-5.6 0l-3 3a4 4 0 005.6 5.6l1-1',
    clear: 'M6 6l12 12M4 20h8M9 4h10M14 4l-4 12', x: 'M6 6l12 12M18 6L6 18', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
    copy: 'M8 8h11v11H8zM5 16V5h11', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', plus: 'M12 5v14M5 12h14', photo: 'M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01',
    cloud: 'M7 18h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 18z', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', doc: 'M6 3h9l4 4v14H6zM14 3v5h5',
    film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4', more: 'M5 12h.01M12 12h.01M19 12h.01', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', folder: 'M3 6h6l2 2h10v11H3z',
    import: 'M12 15V3M7 10l5 5 5-5M5 15v4h14v-4', archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4',
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n] || ''}"/></svg>`;
  const icons = (root) => (root || document).querySelectorAll('i[data-i]').forEach((i) => { if (!i.firstChild) i.innerHTML = svg(i.dataset.i); });

  // ---------- tiny DOM helper ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const ico = (n, label) => { const s = h('span', { style: 'display:inline-flex;gap:6px;align-items:center' }); s.innerHTML = `<i data-i="${n}">${svg(n)}</i>`; if (label) s.append(label); return s; };

  // ---------- state ----------
  let doc = RD.newProject();
  let view = 'head';
  let active = '';
  let saveT = null, histT = null;
  const hist = []; let lastSnap = '';
  const prefs = { groqKey: '', groqModel: window.RDAI.DEFAULT_MODEL, theme: 'auto' };

  function applyTheme(t) {
    t = /^(light|dark|auto)$/.test(t) ? t : 'auto';
    prefs.theme = t; document.documentElement.dataset.theme = t;
    try { localStorage.setItem('rd.theme', t); } catch (_) {}
  }
  function setTitle() {
    $('docShow').textContent = doc.show || '';
    $('docTitle').textContent = doc.title || 'Bez názvu';
    document.title = (doc.title || 'Rundown Companion') + ' — Rundown Companion';
  }
  // show names used before (NA NOŽE, HOTEL SK, …) – the last one is the default for a new scenario
  function knownShows() { let l = []; try { l = JSON.parse(localStorage.getItem('rd.shows') || '[]'); } catch (_) {} for (const x of ['NA NOŽE', 'HOTEL SK']) if (!l.includes(x)) l.push(x); return l; }
  function rememberShow(v) {
    v = String(v || '').trim(); if (!v) return;
    try { const l = knownShows().filter((x) => x !== v); l.unshift(v); localStorage.setItem('rd.shows', JSON.stringify(l.slice(0, 12))); localStorage.setItem('rd.show', v); } catch (_) {}
    Host.prefSet({ key: 'show', value: v }).catch(() => {});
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

  // every edit goes through here
  function commit(obj, opts) {
    const t = Date.now();
    if (obj) obj.m = t;
    doc.m = t;
    $('saveState').textContent = 'Neuložené';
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
    $('saveState').textContent = 'Ukladám…';
    try { await Host.save({ text: RD.serialize(doc), title: doc.title, base: RD.fileBase(doc) }); $('saveState').textContent = 'Uložené'; }
    catch (e) { $('saveState').textContent = 'Neuložené!'; toast('Uloženie zlyhalo: ' + e.message); }
  }

  // ---------- toast / dialogs ----------
  let toastT = null;
  function toast(msg, action) {
    const t = $('toast'); t.innerHTML = ''; t.append(h('span', {}, msg));
    if (action) t.append(h('button', { onclick: () => { t.hidden = true; action.fn(); } }, action.label));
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
      const inputs = fields.map((f) => h('input', { placeholder: f.ph || '', value: f.value || '', style: 'width:100%;margin-bottom:8px' }));
      const ok = () => { closeDialog(); resolve(inputs.map((i) => i.value.trim())); };
      inputs.forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); }));
      dialog(title, h('div', {}, fields.map((f, i) => [h('div', { class: 'note-s' }, f.label), inputs[i]]),
        h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: ok }, 'OK'), h('button', { onclick: () => { closeDialog(); resolve(null); } }, 'Zrušiť'))));
      setTimeout(() => inputs[0].focus(), 50);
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
    const blk = e.target.closest && e.target.closest('.blk');
    if (blk) setActive(blk.dataset.id);
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    const a = document.activeElement;
    if (!(a && a.closest && a.closest('.rt'))) { $('fmt').hidden = true; document.body.classList.remove('fmt-on'); }
  }, 150));
  $('fmt').addEventListener('mousedown', (e) => e.preventDefault());
  $('fmt').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || !fmtEl) return;
    const c = b.dataset.c;
    fmtEl.focus();
    document.execCommand('styleWithCSS', false, false);
    if (c === 'red') {
      const v = (document.queryCommandValue('foreColor') || '').toLowerCase();
      const red = /176,\s*28,\s*28|#b01c1c/.test(v);
      document.execCommand('foreColor', false, red ? '#15181d' : '#b01c1c');
      if (!red) document.execCommand('bold', false, null);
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
  });

  // ---------- sidebar ----------
  let sideT = null;
  const renderSideSoon = () => { clearTimeout(sideT); sideT = setTimeout(renderSide, 250); };
  function renderSide() {
    const s = $('side'); const top = s.scrollTop; s.innerHTML = '';
    s.append(h('button', { class: 'sv' + (view === 'head' ? ' on' : ''), onclick: () => go('head') }, ico('doc', 'Úvod a hlavička')));
    s.append(h('button', { class: 'sv' + (view === 'people' ? ' on' : ''), onclick: () => go('people') }, ico('user', `Postavy (${doc.people.length})`)));
    s.append(h('button', { class: 'sv' + (view === 'archive' ? ' on' : ''), onclick: () => go('archive') }, ico('archive', 'Archív relácií')));
    const days = h('div', { class: 'sdays' });
    for (const d of doc.days) {
      const map = RD.crewMap(d);
      const outs = h('div', { class: 'souts' });
      for (const b of d.blocks) {
        const info = map.get(b.id);
        const dot = h('span', { class: 'dot', style: info && info.inside && b.crew && RD.CREW_COLORS[b.crew] ? `background:${RD.CREW_COLORS[b.crew]}` : '' });
        const label = b.type === 'split' || b.type === 'merge' ? (b.title || RD.BLOCK_TYPES[b.type].short) : b.type === 'band' ? b.title : (b.time ? b.time + ' ' : '') + (b.title || '(bez názvu)');
        outs.append(h('div', { class: 'so ' + b.type, title: label, onclick: () => go(d.id, b.id) }, b.type === 'split' || b.type === 'merge' || b.type === 'band' ? null : dot, label));
      }
      days.append(h('div', { class: 'sday' }, h('button', { class: 'sv' + (view === d.id ? ' on' : ''), onclick: () => go(d.id) }, d.label || 'DEŇ', h('small', {}, d.title ? d.title : '')), outs));
    }
    s.append(days, h('button', { class: 'sadd', onclick: addDay }, ico('plus', 'Pridať deň')));
    s.scrollTop = top; icons(s);
  }
  function go(v, blockId) {
    view = v; document.body.classList.remove('side-open');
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
    d.blocks.push(RD.newBlock('scene'));
    doc.days.push(d); commit(d); go(d.id);
  }

  // ---------- main ----------
  function render() { setTitle(); renderSide(); renderMain(); }
  function renderMain() {
    const m = $('main'); m.innerHTML = '';
    if (view === 'head') m.append(viewHead());
    else if (view === 'people') m.append(viewPeople());
    else if (view === 'archive') m.append(viewArchive());
    else { const d = curDay(); if (!d) { view = 'head'; m.append(viewHead()); } else m.append(viewDay(d)); }
    icons(m);
  }

  function setActive(id) {
    if (active === id) return;
    active = id;
    document.querySelectorAll('.blk.act').forEach((e) => e.classList.remove('act'));
    const el = document.querySelector(`.blk[data-id="${id}"]`); if (el) el.classList.add('act');
  }

  function viewDay(d) {
    const page = h('div', { class: 'page' });
    const head = h('div', { class: 'dayhead' },
      h('input', { class: 'dl', value: d.label, placeholder: 'DEŇ 1', oninput: (e) => { d.label = e.target.value; commit(d); } }),
      h('input', { class: 'dt', value: d.title, placeholder: 'Názov dňa – napr. „NIE SME KOLIBA“', oninput: (e) => { d.title = e.target.value; commit(d); } }),
      h('input', { class: 'dd', type: 'date', value: d.date, onchange: (e) => { d.date = e.target.value; commit(d); dt.textContent = RD.fmtDate(d.date); } }),
      h('button', { class: 'ib', title: 'Deň – ďalšie možnosti', onclick: (e) => dayMenu(e, d) }, ico('more')));
    const dt = h('div', { class: 'datetxt' }, RD.fmtDate(d.date));
    head.append(dt);
    page.append(head);
    const box = h('div', { class: 'blocks' });
    const map = RD.crewMap(d);
    d.blocks.forEach((b, i) => {
      box.append(insLine(d, i));
      box.append(blockEl(d, b, map.get(b.id)));
    });
    if (!d.blocks.length) box.append(h('div', { class: 'empty' }, 'Deň je prázdny – pridajte prvú scénu.'));
    page.append(box);
    const add = h('div', { class: 'addrow' });
    for (const t of ['scene', 'tmz', 'split', 'merge', 'band', 'note']) add.append(h('button', { onclick: () => insertBlock(d, d.blocks.length, t) }, ico('plus', RD.BLOCK_TYPES[t].short)));
    page.append(add);
    return page;
  }
  function insLine(d, i) {
    return h('div', { class: 'ins' }, h('button', { title: 'Vložiť sem', onclick: (e) => menu(e, Object.keys(RD.BLOCK_TYPES).map((t) => ({ label: RD.BLOCK_TYPES[t].name, fn: () => insertBlock(d, i, t) }))) }, '+'));
  }
  function insertBlock(d, i, type) {
    const b = RD.newBlock(type);
    if (type === 'scene' || type === 'tmz') {
      const tmp = { blocks: d.blocks.slice(0, i).concat([b]) };
      const info = RD.crewMap(tmp).get(b.id);
      if (info && info.inside) { const prev = d.blocks[i - 1]; b.crew = prev && prev.crew ? prev.crew : (info.split.crews[0] || {}).id || 'A'; }
    }
    if (type === 'split') b.crews = [{ id: 'A', who: '' }, { id: 'B', who: '' }];
    d.blocks.splice(i, 0, b);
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
      { label: 'Posunúť deň vyššie', fn: () => { if (i > 0) { doc.days.splice(i - 1, 0, doc.days.splice(i, 1)[0]); commit(d); render(); } } },
      { label: 'Posunúť deň nižšie', fn: () => { if (i < doc.days.length - 1) { doc.days.splice(i + 1, 0, doc.days.splice(i, 1)[0]); commit(d); render(); } } },
      { label: 'Kopírovať deň pre Clauda', fn: () => openClaude(d.id) },
      { label: 'Exportovať iba tento deň (PDF)', fn: () => exportPdf({ day: d.id }) },
      '-',
      { label: 'Vymazať deň', cls: 'dng', fn: () => {
        const copy = JSON.stringify(d); doc.days.splice(i, 1); if (!doc.days.length) doc.days.push(RD.newDay('DEŇ 0'));
        commit(null); go('head');
        toast(`Deň „${d.label}“ vymazaný.`, { label: 'Vrátiť', fn: () => { doc.days.splice(i, 0, JSON.parse(copy)); commit(null); go(d.id); } });
      } },
    ]);
  }

  // ----- one block -----
  function blockEl(d, b, info) {
    const inside = !!(info && info.inside);
    const cls = ['blk', b.type];
    if (inside && b.crew && (b.type === 'scene' || b.type === 'tmz')) cls.push('crew-' + b.crew);
    if (b.type === 'band') cls.push('c-' + (b.color || 'red'));
    if (active === b.id) cls.push('act');
    const el = h('div', { class: cls.join(' '), 'data-id': b.id, onmousedown: () => setActive(b.id) });
    el.append(tools(d, b));
    const title = (ph) => h('input', { class: 'title', value: b.title, placeholder: ph, spellcheck: 'true', oninput: (e) => { b.title = e.target.value; commit(b); } });

    if (b.type === 'split') {
      el.append(h('div', { class: 'bar' }, title('DELENIE ŠTÁBU')));
      const defs = h('div', { class: 'crewdef' });
      const draw = () => {
        defs.innerHTML = '';
        b.crews.forEach((c, k) => {
          defs.append(h('div', { class: 'cd' },
            h('span', { class: 'sw', style: `background:${RD.CREW_COLORS[c.id] || '#ddd'}` }, RD.crewLabel(c.id)),
            h('input', { value: c.who, placeholder: 'Kto ide so štábom ' + c.id + ' – ľudia, kamery, auto…', oninput: (e) => { c.who = e.target.value; commit(b); } }),
            b.crews.length > 2 ? h('button', { class: 'ib', title: 'Odstrániť štáb', onclick: () => { b.crews.splice(k, 1); commit(b); draw(); } }, ico('x')) : null));
        });
        if (b.crews.length < 4) defs.append(h('div', {}, h('button', { onclick: () => { const id = 'ABCD'[b.crews.length]; b.crews.push({ id, who: '' }); commit(b); draw(); } }, ico('plus', 'Pridať štáb'))));
        icons(defs);
      };
      draw(); el.append(defs);
      return el;
    }
    if (b.type === 'merge') { el.append(h('div', { class: 'bar' }, title('ZLÚČENIE ŠTÁBU'))); return el; }
    if (b.type === 'band') { el.append(h('div', { class: 'L' }, title('STOPTRIK'))); return el; }
    if (b.type === 'note') {
      el.append(h('div', { class: 'L' }, title('Poznámka (nadpis voliteľný)'), rt(b.text, (v) => { b.text = v; commit(b, { side: false }); }, 'Text cez celú šírku…'), mediaEl(d, b, true)));
      return el;
    }
    // scene / tmz
    const crewBadge = inside && b.crew ? h('span', { class: 'crewbadge' }, RD.crewLabel(b.crew)) : null;
    const L = h('div', { class: 'L' },
      h('div', { class: 'thead' }, b.type === 'tmz' ? h('span', { class: 'tmzb' }, 'TMZ') : null,
        h('input', { class: 'time', value: b.time, placeholder: 'čas', title: 'Čas (voliteľné), napr. 16:00', oninput: (e) => { b.time = e.target.value.trim(); commit(b); } }),
        title(b.type === 'tmz' ? 'NÁZOV ZÁZNAMU' : 'NÁZOV SCÉNY'), crewBadge),
      rt(b.text, (v) => { b.text = v; commit(b, { side: false }); }, b.type === 'tmz' ? 'Čo prehrávame a prečo…' : 'Čo sa v scéne deje – priebeh, repliky, otázky…'),
      mediaEl(d, b, true));
    const R = h('div', { class: 'R' });
    // summary (visible when the block is not active)
    const sum = h('div', { class: 'sum' });
    const drawSum = () => {
      sum.innerHTML = '';
      if (b.location) sum.append(h('div', { class: 'loc' }, b.location));
      const t = RD.techSummary(b); sum.append(h('div', { class: t ? 'tech' : 'muted' }, t || 'kamery, zvuk, lokácia – kliknite'));
      if (b.type === 'tmz' && b.tmz && b.tmz.source) sum.append(h('div', { class: 'links' }, 'Záznam: ', h('a', { href: b.tmz.source, onclick: openLink }, b.tmz.source)));
      if (b.goal) sum.append(h('div', { class: 'goal' }, 'CIEĽ: ' + b.goal));
    };
    drawSum();
    const ed = h('div', { class: 'ed' });
    const locId = 'loc-' + b.id;
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Lokácia'),
      h('input', { class: 'loc', list: locId, value: b.location, placeholder: 'Vyberte alebo napíšte…', oninput: (e) => { b.location = e.target.value; commit(b, { side: false }); drawSum(); },
        onchange: (e) => { const v = e.target.value.trim(); if (v && !doc.lists.locations.includes(v)) { doc.lists.locations.push(v); commit(null, { side: false }); } } }),
      h('datalist', { id: locId }, doc.lists.locations.map((l) => h('option', { value: l })))));
    const chipRow = (label, list, key, extra) => {
      const row = h('div', { class: 'row' }, h('div', { class: 'lab' }, label));
      const chips = h('div', { class: 'chips' });
      for (const c of list) {
        const on = b[key].includes(c);
        chips.append(h('span', { class: 'chip' + (on ? ' on' : ''), role: 'button', onclick: (e) => {
          const i = b[key].indexOf(c); if (i >= 0) b[key].splice(i, 1); else b[key].push(c);
          b[key].sort((x, y) => list.indexOf(x) - list.indexOf(y));
          e.target.classList.toggle('on', i < 0); commit(b, { side: false }); drawSum();
        } }, c));
      }
      if (extra) chips.append(extra);
      row.append(chips); return row;
    };
    const cnt = h('span', { class: 'count', title: 'Počet kamier (keď ešte nie je jasné, ktoré)' });
    const drawCnt = () => { cnt.innerHTML = ''; cnt.append(h('button', { onclick: () => { b.camCount = Math.max(0, (b.camCount || 0) - 1); commit(b, { side: false }); drawCnt(); drawSum(); } }, '−'), h('b', {}, b.camCount ? b.camCount + '× cam' : 'počet'), h('button', { onclick: () => { b.camCount = Math.min(12, (b.camCount || 0) + 1); commit(b, { side: false }); drawCnt(); drawSum(); } }, '+')); };
    drawCnt();
    ed.append(chipRow('Kamery', doc.lists.cameras, 'cams', cnt));
    ed.append(chipRow('Zvuk', doc.lists.sound, 'sound'));
    if (inside) {
      const row = h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Štáb'));
      const chips = h('div', { class: 'chips' });
      for (const c of info.split.crews) chips.append(h('span', { class: `chip c${c.id}` + (b.crew === c.id ? ' on' : ''), role: 'button', onclick: () => { b.crew = b.crew === c.id ? '' : c.id; commit(b); rerender(d, b); } }, RD.crewLabel(c.id)));
      row.append(chips); ed.append(row);
    }
    if (b.type === 'tmz') {
      ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Záznam (súbor / odkaz)'), h('input', { class: 'src', value: b.tmz.source, placeholder: 'https://… alebo názov súboru', oninput: (e) => { b.tmz.source = e.target.value; commit(b, { side: false }); drawSum(); } })));
      ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Dĺžka'), h('input', { value: b.tmz.dur, placeholder: '0:45', style: 'width:90px', oninput: (e) => { b.tmz.dur = e.target.value; commit(b, { side: false }); } })));
    }
    ed.append(h('div', { class: 'row' }, h('div', { class: 'lab' }, 'Cieľ'), h('input', { class: 'goal', value: b.goal, placeholder: 'CIEĽ scény (červeno)', oninput: (e) => { b.goal = e.target.value; commit(b, { side: false }); drawSum(); } })));
    R.append(sum, ed, h('div', { class: 'lab', style: 'margin-top:6px' }, 'Produkčné poznámky'),
      rt(b.notes, (v) => { b.notes = v; commit(b, { side: false }); }, 'Poznámky pre produkciu…'), mediaEl(d, b, false));
    if (b.log && b.log.length || b.prod || b.status) {
      const lb = h('div', { class: 'logbox' }, h('b', {}, 'Z VÝROBY (TC Logger)'));
      if (b.status === 'shot') lb.append(h('div', { style: 'color:#2b7a3d;font-weight:bold' }, 'NATOČENÉ'));
      if (b.prod) lb.append(h('div', { html: b.prod }));
      for (const e of b.log || []) lb.append(h('div', {}, h('code', {}, e.tc), ' ', e.label ? h('b', {}, e.label + ' ') : null, e.note));
      R.append(lb);
    }
    el.append(L, R);
    return el;
  }
  const rerender = (d, b) => { const el = document.querySelector(`.blk[data-id="${b.id}"]`); if (!el) return renderMain(); const map = RD.crewMap(d); const n = blockEl(d, b, map.get(b.id)); el.replaceWith(n); icons(n); };

  function tools(d, b) {
    const i = () => d.blocks.indexOf(b);
    const move = (dir) => { const k = i(), j = k + dir; if (j < 0 || j >= d.blocks.length) return; d.blocks.splice(j, 0, d.blocks.splice(k, 1)[0]); commit(b); renderMain(); setTimeout(() => { const el = document.querySelector(`.blk[data-id="${b.id}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); }, 10); };
    const sel = h('select', { title: 'Typ', onchange: (e) => {
      b.type = e.target.value;
      if (b.type === 'tmz' && !b.tmz) b.tmz = { source: '', dur: '' };
      if (b.type === 'split' && !b.crews) b.crews = [{ id: 'A', who: '' }, { id: 'B', who: '' }];
      commit(b); renderMain();
    } }, Object.keys(RD.BLOCK_TYPES).map((t) => h('option', { value: t, selected: t === b.type }, RD.BLOCK_TYPES[t].short)));
    const box = h('div', { class: 'tools' }, sel,
      b.type === 'band' ? h('select', { title: 'Farba pásu', onchange: (e) => { b.color = e.target.value; commit(b); rerender(d, b); } },
        [['red', 'červený'], ['navy', 'modrý'], ['grey', 'sivý']].map(([v, n]) => h('option', { value: v, selected: (b.color || 'red') === v }, n))) : null,
      h('button', { title: 'Vyššie', onclick: () => move(-1) }, ico('up')),
      h('button', { title: 'Nižšie', onclick: () => move(1) }, ico('down')),
      h('button', { title: 'Ďalšie', onclick: (e) => menu(e, [
        { label: 'Duplikovať', fn: () => { const c = RD.normalize({ days: [{ blocks: [JSON.parse(JSON.stringify(b))] }] }).days[0].blocks[0]; c.id = RD.rid('b'); delete c.log; d.blocks.splice(i() + 1, 0, c); commit(c); renderMain(); } },
        { label: 'Presunúť do iného dňa…', fn: () => moveToDay(d, b) },
        { label: 'Kopírovať deň pre Clauda', fn: () => openClaude(d.id) },
      ]) }, ico('more')),
      h('button', { title: 'Vymazať', class: 'dng', onclick: () => {
        const k = i(); const copy = JSON.stringify(b); d.blocks.splice(k, 1); commit(null); renderMain();
        toast(`Vymazané: ${b.title || RD.BLOCK_TYPES[b.type].short}`, { label: 'Vrátiť', fn: () => { d.blocks.splice(k, 0, JSON.parse(copy)); commit(null); renderMain(); } });
      } }, ico('trash')));
    return box;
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
  function mediaEl(d, b, photos) {
    const box = h('div', {});
    if (photos) {
      const list = b.media.filter((m) => m.kind === 'photo');
      if (list.length) {
        const g = h('div', { class: 'media' });
        for (const m of list) g.append(h('div', { class: 'ph' }, h('img', { src: m.thumb || m.url, loading: 'lazy', onclick: () => lightbox(m) }),
          h('input', { value: m.title, placeholder: 'popis', oninput: (e) => { m.title = e.target.value; commit(b, { side: false }); } }),
          h('button', { class: 'x', title: 'Odstrániť fotku', onclick: () => { b.media.splice(b.media.indexOf(m), 1); commit(b); rerender(d, b); } }, '×')));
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
    box.append(h('div', { class: 'mbtns ed' },
      h('button', { onclick: () => pickPhotos((list) => { b.media.push(...list); commit(b); rerender(d, b); }, `${d.label}_${b.title}`) }, ico('photo', 'Fotka')),
      h('button', { onclick: async () => { const r = await ask('Odkaz', [{ label: 'Adresa', ph: 'https://…' }, { label: 'Názov (voliteľné)', ph: 'napr. fotky jedál prvého kuchára' }]); if (!r || !r[0]) return; b.media.push({ id: RD.rid('m'), kind: 'link', url: /^https?:/i.test(r[0]) ? r[0] : 'https://' + r[0], title: r[1] }); commit(b); rerender(d, b); } }, ico('link', 'Odkaz')),
      h('button', { title: 'Prehliadať Nextcloud projektu – pridať fotky a odkazy, nahrať súbory', onclick: () => openNextcloud({ name: `${d.label}_${b.title}`,
        onPhotos: (list) => { b.media.push(...list); commit(b); rerender(d, b); }, onLinks: (list) => { b.media.push(...list); commit(b); rerender(d, b); } }) }, ico('cloud', 'Nextcloud'))));
    return box;
  }

  // photo → resized copy in the project (works offline, in PDF and Word) + original to Nextcloud (if set)
  let pickCb = null, pickName = '';
  function pickPhotos(cb, name) { pickCb = cb; pickName = name || 'foto'; const f = $('filePick'); f.multiple = true; f.value = ''; f.click(); }
  $('filePick').addEventListener('change', async (e) => {
    const files = [...e.target.files]; if (!files.length || !pickCb) return;
    const cb = pickCb; pickCb = null;
    const out = [];
    for (const [k, f] of files.entries()) {
      try {
        const { data, w, hgt } = await shrink(f, 1400);
        const m = { id: RD.rid('m'), kind: 'photo', url: '', title: '', thumb: data, w, h: hgt };
        if (doc.nextcloud.url) {
          toast(`Nahrávam do Nextcloudu ${k + 1}/${files.length}…`);
          try { m.url = await ncUpload(f, pickName); } catch (err) { toast('Nextcloud: ' + err.message + ' – fotka je uložená v projekte.'); }
        }
        out.push(m);
      } catch (err) { toast('Fotku sa nepodarilo načítať: ' + err.message); }
    }
    if (out.length) { cb(out); if (doc.nextcloud.url && out.every((m) => m.url)) toast('Fotky sú v Nextcloude aj v scenári.'); }
  });
  function shrink(file, max) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve({ data: c.toDataURL('image/jpeg', 0.8), w: c.width, hgt: c.height });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('neznámy formát (HEIC skúste previesť na JPG)')); };
      img.src = url;
    });
  }
  // Nextcloud public share with "allow upload": https://host/index.php/s/TOKEN (or /s/TOKEN)
  function ncParts() {
    const m = /^(https?:\/\/[^/]+(?:\/[^/]+)*?)\/(?:index\.php\/)?s\/([A-Za-z0-9]+)/.exec(doc.nextcloud.url.trim());
    if (!m) throw new Error('Odkaz na Nextcloud nemá tvar https://…/s/KÓD');
    return { base: m[1], token: m[2] };
  }
  async function ncUpload(file, nameHint) {
    const { base, token } = ncParts();
    const ext = (/\.([a-z0-9]+)$/i.exec(file.name) || [, 'jpg'])[1].toLowerCase();
    const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const safe = (nameHint + '_' + stamp).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 80);
    const name = `${safe}.${ext}`;
    const b64 = Host.b64(new Uint8Array(await file.arrayBuffer()));
    const auth = 'Basic ' + btoa(token + ':' + (doc.nextcloud.password || ''));
    const hdr = { 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': file.type || 'application/octet-stream' };
    let r = await Host.http({ url: `${base}/public.php/dav/files/${token}/${encodeURIComponent(name)}`, method: 'PUT', headers: doc.nextcloud.password ? Object.assign({ Authorization: auth }, hdr) : hdr, base64: b64 });
    if (!(r.status >= 200 && r.status < 300)) r = await Host.http({ url: `${base}/public.php/webdav/${encodeURIComponent(name)}`, method: 'PUT', headers: Object.assign({ Authorization: auth }, hdr), base64: b64 });
    if (r.status === 401 || r.status === 403) throw new Error('zdieľanie nepovoľuje nahrávanie (v Nextcloude zapnite „Povoliť nahrávanie a úpravy“)');
    if (!(r.status >= 200 && r.status < 300)) throw new Error('nahrávanie zlyhalo (' + r.status + ')');
    return `${base}/index.php/s/${token}/download?path=%2F&files=${encodeURIComponent(name)}`;
  }

  // ---------- Nextcloud browser (public share of the project): folders, photo previews, pick photos / links, upload ----------
  let ncMode = '';                       // 'dav' (Nextcloud 29+) or 'webdav' (older), found on the first call
  const ncAuth = () => { const { token } = ncParts(); return 'Basic ' + btoa(token + ':' + (doc.nextcloud.password || '')); };
  const ncEnc = (p) => p.split('/').map(encodeURIComponent).join('/');
  async function ncReq(path, method, opts) {
    opts = opts || {};
    const { base, token } = ncParts();
    const hdr = Object.assign({ 'X-Requested-With': 'XMLHttpRequest' }, opts.headers || {});
    const tryOne = async (mode) => {
      const url = mode === 'dav' ? `${base}/public.php/dav/files/${token}${ncEnc(path)}` : `${base}/public.php/webdav${ncEnc(path)}`;
      const h2 = mode === 'webdav' || doc.nextcloud.password ? Object.assign({ Authorization: ncAuth() }, hdr) : hdr;
      return Host.http({ url, method, headers: h2, body: opts.body, base64: opts.base64 });
    };
    let r;
    if (ncMode) return tryOne(ncMode);
    r = await tryOne('dav'); if (r.status >= 200 && r.status < 300) { ncMode = 'dav'; return r; }
    const r2 = await tryOne('webdav'); if (r2.status >= 200 && r2.status < 300) { ncMode = 'webdav'; return r2; }
    return r2.status === 404 ? r : r2;
  }
  const PROPFIND = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><d:getcontenttype/><d:getcontentlength/><d:getlastmodified/><d:resourcetype/></d:prop></d:propfind>';
  async function ncList(dir) {
    const r = await ncReq(dir.endsWith('/') ? dir : dir + '/', 'PROPFIND', { headers: { Depth: '1', 'Content-Type': 'application/xml' }, body: PROPFIND });
    if (r.status === 401 || r.status === 403) throw new Error('Nextcloud odmietol prístup – skontrolujte heslo zdieľania v Úvode › Nextcloud.');
    if (r.status === 404) throw new Error('Priečinok sa nenašiel – skontrolujte odkaz na zdieľanie.');
    if (r.status !== 207) throw new Error('Nextcloud neodpovedá (' + r.status + ').');
    const xml = new DOMParser().parseFromString(r.text, 'application/xml');
    const D = 'DAV:', out = [];
    const tag = (el, n) => { const x = el.getElementsByTagNameNS(D, n)[0]; return x ? x.textContent : ''; };
    const resps = [...xml.getElementsByTagNameNS(D, 'response')];
    const hrefs = resps.map((x) => decodeURIComponent(tag(x, 'href')));
    const self = hrefs.reduce((a, b) => (a.length <= b.length ? a : b), hrefs[0] || '');   // the folder itself = shortest href
    resps.forEach((x, i) => {
      const href = hrefs[i]; if (href === self) return;
      const name = href.replace(/\/$/, '').split('/').pop();
      const folder = x.getElementsByTagNameNS(D, 'collection').length > 0;
      out.push({ name, folder, path: (dir.replace(/\/$/, '') + '/' + name), type: tag(x, 'getcontenttype'), size: Number(tag(x, 'getcontentlength')) || 0, mtime: Date.parse(tag(x, 'getlastmodified')) || 0 });
    });
    return out.sort((a, b) => (b.folder - a.folder) || a.name.localeCompare(b.name, 'sk', { numeric: true }));
  }
  const ncIsImg = (it) => /^image\//.test(it.type) || /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(it.name);
  function ncLink(it, download) {
    const { base, token } = ncParts();
    const dir = it.folder ? it.path : it.path.slice(0, it.path.lastIndexOf('/')) || '/';
    if (it.folder) return `${base}/index.php/s/${token}?path=${encodeURIComponent(dir)}`;
    return download ? `${base}/index.php/s/${token}/download?path=${encodeURIComponent(dir)}&files=${encodeURIComponent(it.name)}`
      : `${base}/index.php/s/${token}?path=${encodeURIComponent(dir)}&openfile=true&scrollto=${encodeURIComponent(it.name)}`;
  }
  const b64ToBlob = (b64, type) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: type || 'application/octet-stream' });
  // preview image: Nextcloud's public preview first (small), the file itself as fallback
  const ncThumbs = new Map();
  async function ncPreview(it, size) {
    const k = it.path + '|' + size; if (ncThumbs.has(k)) return ncThumbs.get(k);
    const { base, token } = ncParts();
    const p = (async () => {
      try {
        const r = await Host.http({ url: `${base}/index.php/apps/files_sharing/publicpreview/${token}?file=${encodeURIComponent(it.path)}&x=${size}&y=${size}&a=1`, headers: doc.nextcloud.password ? { Authorization: ncAuth() } : {} });
        if (r.status === 200 && /^image\//.test(r.type)) return (await shrink(b64ToBlob(r.base64, r.type), size)).data;
      } catch (_) {}
      if (it.size > 25e6) return '';
      const r = await ncReq(it.path, 'GET');
      if (r.status !== 200) return '';
      try { return (await shrink(b64ToBlob(r.base64, it.type || r.type), size)).data; } catch (_) { return ''; }
    })();
    ncThumbs.set(k, p);
    return p;
  }
  // a few downloads at a time
  function limiter(n) { let act = 0; const q = []; const next = () => { if (act >= n || !q.length) return; act++; const [fn, res, rej] = q.shift(); fn().then(res, rej).finally(() => { act--; next(); }); }; return (fn) => new Promise((res, rej) => { q.push([fn, res, rej]); next(); }); }
  const ncLimit = limiter(4);

  function ncSetup(after) {
    const url = h('input', { value: doc.nextcloud.url, placeholder: 'https://cloud…/index.php/s/KÓD', style: 'width:100%' });
    const pw = h('input', { type: 'password', value: doc.nextcloud.password, placeholder: 'heslo zdieľania (ak je)', style: 'width:100%' });
    dialog('Nextcloud projektu', h('div', {},
      h('p', { class: 'note-s' }, 'Vložte odkaz na zdieľaný priečinok projektu v Nextcloude (Zdieľať › Odkaz). Pre nahrávanie zapnite „Povoliť nahrávanie a úpravy“.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Odkaz'), url, h('label', {}, 'Heslo'), pw),
      h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => { doc.nextcloud.url = url.value.trim(); doc.nextcloud.password = pw.value; ncMode = ''; ncThumbs.clear(); commit(doc); after(); } }, 'Pokračovať'), h('button', { onclick: closeDialog }, 'Zrušiť'))));
  }

  // opts.onPhotos(list of media), opts.onLinks(list of media), opts.name = hint for uploaded file names
  function openNextcloud(opts) {
    if (!doc.nextcloud.url) { ncSetup(() => openNextcloud(opts)); return; }
    try { ncParts(); } catch (e) { toast(e.message); ncSetup(() => openNextcloud(opts)); return; }
    let dir = localStorage.getItem('rd.nc.dir.' + doc.id) || '/';
    const sel = new Map();
    const crumbs = h('div', { class: 'nc-crumbs' });
    const grid = h('div', { class: 'nc-grid' });
    const status = h('span', { class: 'note-s' });
    const upl = h('input', { type: 'file', multiple: true, hidden: true });
    const addPhotos = h('button', { class: 'pri', disabled: true }, 'Pridať fotky');
    const addLinks = h('button', { disabled: true }, 'Pridať ako odkaz');
    const curLink = h('button', { title: 'Pridá odkaz na tento priečinok' }, ico('link', 'Odkaz na priečinok'));
    const upBtn = h('button', { title: 'Nahrať súbory do tohto priečinka', onclick: () => { upl.value = ''; upl.click(); } }, ico('import', 'Nahrať sem'));
    const web = h('button', { title: 'Otvoriť v prehliadači', onclick: () => Host.openUrl({ url: ncLink({ folder: true, path: dir }) }) }, ico('open'));
    const gear = h('button', { title: 'Odkaz a heslo zdieľania', onclick: () => ncSetup(() => openNextcloud(opts)) }, ico('gear'));
    const upd = () => {
      const ph = [...sel.values()].filter((x) => !x.folder && ncIsImg(x)).length;
      addPhotos.disabled = !ph || !opts.onPhotos; addPhotos.textContent = ph ? `Pridať ${ph} ${ph === 1 ? 'fotku' : ph < 5 ? 'fotky' : 'fotiek'}` : 'Pridať fotky';
      addLinks.disabled = !sel.size || !opts.onLinks; addLinks.textContent = sel.size ? `Pridať ${sel.size} ako ${sel.size === 1 ? 'odkaz' : 'odkazy'}` : 'Pridať ako odkaz';
    };
    async function load(d) {
      dir = d || '/'; sel.clear(); upd();
      try { localStorage.setItem('rd.nc.dir.' + doc.id, dir); } catch (_) {}
      crumbs.innerHTML = '';
      const parts = dir.split('/').filter(Boolean);
      crumbs.append(h('button', { onclick: () => load('/') }, ico('cloud', 'Projekt')));
      parts.forEach((p, i) => crumbs.append(h('span', {}, '›'), h('button', { onclick: () => load('/' + parts.slice(0, i + 1).join('/')) }, p)));
      grid.innerHTML = ''; grid.append(h('p', { class: 'note-s' }, 'Načítavam…'));
      let items;
      try { items = await ncList(dir); } catch (e) { grid.innerHTML = ''; grid.append(h('p', { class: 'err' }, e.message)); return; }
      grid.innerHTML = '';
      if (!items.length) grid.append(h('p', { class: 'note-s' }, 'Priečinok je prázdny – nahrajte sem fotky tlačidlom Nahrať sem.'));
      const io = new IntersectionObserver((ents) => { for (const en of ents) if (en.isIntersecting) { io.unobserve(en.target); en.target._load(); } }, { root: grid, rootMargin: '200px' });
      for (const it of items) {
        const img = ncIsImg(it);
        const cell = h('div', { class: 'nc-it' + (it.folder ? ' dir' : img ? ' img' : ' file'), title: it.name });
        const pic = h('div', { class: 'nc-pic' }, it.folder ? ico('folder') : img ? h('span', { class: 'ld' }) : ico('doc'));
        cell.append(pic, h('div', { class: 'nc-n' }, it.name));
        if (img) { cell._load = () => ncLimit(() => ncPreview(it, 320)).then((src) => { pic.innerHTML = ''; if (src) pic.append(h('img', { src })); else pic.append(ico('photo')); icons(pic); }); io.observe(cell); }
        cell.addEventListener('click', (e) => {
          if (it.folder && !e.metaKey && !e.shiftKey && !e.target.closest('.nc-chk')) { load(it.path); return; }
          if (sel.has(it.path)) sel.delete(it.path); else sel.set(it.path, it);
          cell.classList.toggle('on', sel.has(it.path)); upd();
        });
        if (it.folder) cell.append(h('span', { class: 'nc-chk', title: 'Označiť priečinok (pre odkaz)' }, '✓'));
        if (img) cell.addEventListener('dblclick', () => { sel.clear(); sel.set(it.path, it); addPhotos.click(); });
        grid.append(cell);
      }
      icons(grid);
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
      toast(`Pridané ${out.length} ${out.length === 1 ? 'fotka' : out.length < 5 ? 'fotky' : 'fotiek'} z Nextcloudu.`);
    });
    addLinks.addEventListener('click', () => {
      const out = [...sel.values()].map((it) => ({ id: RD.rid('m'), kind: 'link', url: ncLink(it, false), title: it.folder ? 'Nextcloud › ' + it.name : it.name }));
      closeDialog(); opts.onLinks(out); toast('Odkazy pridané.');
    });
    curLink.addEventListener('click', () => { const nm = dir === '/' ? 'Nextcloud – priečinok projektu' : 'Nextcloud › ' + dir.split('/').filter(Boolean).pop(); closeDialog(); opts.onLinks([{ id: RD.rid('m'), kind: 'link', url: ncLink({ folder: true, path: dir }), title: nm }]); toast('Odkaz na priečinok pridaný.'); });
    upl.addEventListener('change', async () => {
      const files = [...upl.files]; if (!files.length) return;
      for (let i = 0; i < files.length; i++) {
        status.textContent = `Nahrávam ${i + 1} z ${files.length}…`;
        try {
          const r = await ncReq(dir.replace(/\/$/, '') + '/' + files[i].name, 'PUT', { headers: { 'Content-Type': files[i].type || 'application/octet-stream' }, base64: Host.b64(new Uint8Array(await files[i].arrayBuffer())) });
          if (r.status === 401 || r.status === 403) throw new Error('zdieľanie nepovoľuje nahrávanie (zapnite „Povoliť nahrávanie a úpravy“)');
          if (!(r.status >= 200 && r.status < 300)) throw new Error('chyba ' + r.status);
        } catch (e) { toast(`${files[i].name}: ${e.message}`); }
      }
      status.textContent = ''; ncThumbs.clear(); load(dir);
    });
    if (!opts.onLinks) curLink.hidden = true;
    dialog('Nextcloud', h('div', { class: 'nc' },
      h('div', { class: 'nc-bar' }, crumbs, h('span', { class: 'grow' }), upBtn, curLink, web, gear),
      grid, upl,
      h('div', { class: 'btns nc-foot' }, addPhotos, opts.onLinks ? addLinks : null, status, h('span', { class: 'grow' }),
        h('span', { class: 'note-s' }, 'Klik = označiť · priečinok otvoríte klikom'))), true);
    load(dir);
  }

  // ---------- header page ----------
  function viewHead() {
    const p = doc;
    const page = h('div', { class: 'page head' });
    const inp = (obj, key, ph, extra) => h('input', Object.assign({ value: obj[key] || '', placeholder: ph || '', style: 'width:100%', oninput: (e) => { obj[key] = e.target.value; commit(p); } }, extra || {}));
    const logo = h('div', { class: 'logo-prev', title: 'Kliknite pre logo relácie', onclick: () => pickPhotos((l) => { p.logo = l[0].thumb; commit(p); renderMain(); }, 'logo') });
    if (p.logo) logo.append(h('img', { src: p.logo })); else logo.append('Logo relácie');
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Relácia'),
      h('div', { style: 'display:flex;gap:12px;flex-wrap:wrap' }, logo,
        h('div', { class: 'grid2', style: 'flex:1;min-width:260px' },
          h('label', {}, 'Relácia'), inp(p, 'show', 'NA NOŽE, HOTEL SK…', { list: 'showList', onchange: () => rememberShow(p.show) }),
          h('datalist', { id: 'showList' }, knownShows().map((x) => h('option', { value: x }))),
          h('label', {}, 'Názov'), inp(p, 'title', 'REŠTAURÁCIA U LIPY'),
          h('label', {}, 'Podtitul'), inp(p, 'tagline', 'ĽUDIA, KTORÍ…'),
          h('label', {}, 'Pás hore'), inp(p, 'watermark', 'NETLAČIŤ – POUŽÍVAŤ IBA ELEKTRONICKÚ VERZIU')))));
    const rows = h('div', {});
    const drawRows = () => {
      rows.innerHTML = '';
      p.header.forEach((r, i) => rows.append(h('div', { class: 'hrow' },
        h('input', { class: 'l', value: r.label, oninput: (e) => { r.label = e.target.value; commit(p); } }),
        h('input', { value: r.value, placeholder: 'text alebo odkaz; **tučné**, [360° #1](https://…)', oninput: (e) => { r.value = e.target.value; commit(p); } }),
        h('button', { class: 'ib', title: 'Odstrániť riadok', onclick: () => { p.header.splice(i, 1); commit(p); drawRows(); } }, ico('x')))));
      rows.append(h('button', { onclick: () => { p.header.push({ label: 'NOVÝ', value: '' }); commit(p); drawRows(); } }, ico('plus', 'Riadok')));
      icons(rows);
    };
    drawRows();
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Hlavička (miesto, výroba, prezentácia, fotky, 360°)'), rows,
      h('div', { class: 'grid2', style: 'margin-top:8px' }, h('label', {}, 'QR kód vedie na'), inp(p, 'qr', 'prázdne = odkaz z riadku PREZENTÁCIA'))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Témy, riešenie, tlak na večeri'), rt(p.intro, (v) => { p.intro = v; commit(p, { side: false }); }, 'TÉMA 1: … RIEŠENIE: … TLAK NA VEČERI: …', 'box')));
    const place = p.place;
    const pl = h('div', { class: 'media' });
    for (const m of place.photos) pl.append(h('div', { class: 'ph' }, h('img', { src: m.thumb || m.url, onclick: () => lightbox(m) }),
      h('input', { value: m.title, placeholder: 'popis', oninput: (e) => { m.title = e.target.value; commit(p); } }),
      h('button', { class: 'x', onclick: () => { place.photos.splice(place.photos.indexOf(m), 1); commit(p); renderMain(); } }, '×')));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Kde sme'),
      h('div', { class: 'grid2' }, h('label', {}, 'Nadpis'), inp(place, 'title', 'KDE SME – Reštaurácia…')), pl,
      h('div', { class: 'mbtns' }, h('button', { onclick: () => pickPhotos((l) => { place.photos.push(...l); commit(p); renderMain(); }, 'kde_sme') }, ico('photo', 'Pridať fotky')),
        h('button', { onclick: () => openNextcloud({ onPhotos: (l) => { place.photos.push(...l); commit(p); renderMain(); } }) }, ico('cloud', 'Z Nextcloudu'))),
      h('div', { style: 'margin-top:8px' }, rt(place.text, (v) => { place.text = v; commit(p, { side: false }); }, 'Text o mieste (voliteľné)…', 'box'))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Nextcloud – fotky a súbory projektu'),
      h('p', { class: 'note-s' }, 'Vložte odkaz na zdieľaný priečinok projektu (v Nextcloude: Zdieľať › Odkaz › „Povoliť nahrávanie a úpravy“). Fotky pridané do scén sa nahrajú sem a v scenári ostane odkaz aj náhľad.'),
      h('div', { class: 'grid2' }, h('label', {}, 'Odkaz'), inp(p.nextcloud, 'url', 'https://cloud.vasa-firma.sk/index.php/s/…'),
        h('label', {}, 'Heslo zdieľania'), inp(p.nextcloud, 'password', 'ak je zdieľanie chránené heslom', { type: 'password' })),
      h('div', { class: 'mbtns' }, h('button', { onclick: () => p.nextcloud.url ? Host.openUrl({ url: p.nextcloud.url }) : toast('Najprv vložte odkaz.') }, ico('cloud', 'Otvoriť v prehliadači')))));
    const listArea = (key, label, sep) => h('div', { class: 'listedit' }, h('div', { class: 'note-s' }, label),
      h('textarea', { value: p.lists[key].join('\n'), oninput: (e) => { p.lists[key] = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); commit(p, { side: false }); } }));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Zoznamy na zaklikávanie (ako v TC Loggeri)'),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px' },
        listArea('cameras', 'Kamery (jedna na riadok)'), listArea('sound', 'Zvuk'), listArea('locations', 'Lokácie'))));
    return page;
  }

  // ---------- people ----------
  function viewPeople() {
    const page = h('div', { class: 'page head' });
    const grid = h('div', { class: 'ppl' });
    doc.people.forEach((q, i) => {
      const ph = h('div', { class: 'ph', title: 'Kliknite pre fotku', onclick: () => pickPhotos((l) => { q.photo = l[0].thumb; commit(doc); renderMain(); }, 'postava_' + q.name) });
      if (q.photo) ph.append(h('img', { src: q.photo })); else ph.append('fotka');
      grid.append(h('div', { class: 'person' + (q.absent ? ' abs' : '') }, ph,
        h('div', { class: 'nm' }, h('input', { class: 'n', value: q.name, placeholder: 'MENO', oninput: (e) => { q.name = e.target.value; commit(doc); } }),
          h('input', { class: 'a', value: q.age, placeholder: 'vek', oninput: (e) => { q.age = e.target.value; commit(doc, { side: false }); } })),
        h('div', { class: 'body' },
          h('input', { value: q.role, placeholder: 'rola – majiteľka, kuchár…', oninput: (e) => { q.role = e.target.value; commit(doc, { side: false }); } }),
          rt(q.desc, (v) => { q.desc = v; commit(doc, { side: false }); }, 'Kto to je, príbeh, POZOR…'),
          h('input', { value: q.story, placeholder: 'Pozícia v príbehu („chceme pokračovať“)', style: 'color:#B01C1C;font-weight:bold', oninput: (e) => { q.story = e.target.value; commit(doc, { side: false }); } }),
          h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: q.absent, onchange: (e) => { q.absent = e.target.checked; commit(doc); renderMain(); } }), 'NEÚČINKUJE'),
          h('div', { style: 'display:flex;gap:4px' },
            h('button', { title: 'Doľava', onclick: () => { if (i > 0) { doc.people.splice(i - 1, 0, doc.people.splice(i, 1)[0]); commit(doc); renderMain(); } } }, ico('up')),
            h('button', { class: 'dng', title: 'Vymazať postavu', onclick: () => { const c = doc.people.splice(i, 1)[0]; commit(doc); renderMain(); toast(`Vymazaná postava ${c.name}`, { label: 'Vrátiť', fn: () => { doc.people.splice(i, 0, c); commit(doc); renderMain(); } }); } }, ico('trash'))))));
    });
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Postavy'), grid,
      h('div', { class: 'mbtns' }, h('button', { class: 'pri', onclick: () => { doc.people.push({ id: RD.rid('p'), name: '', age: '', role: '', desc: '', story: '', photo: '', absent: false }); commit(doc); renderMain(); setTimeout(() => { const l = document.querySelectorAll('.person .n'); l[l.length - 1].focus(); }, 20); } }, ico('plus', 'Pridať postavu')))));
    page.append(h('div', { class: 'card' }, h('h3', {}, 'Ďalšie postavy (hostia, experti, novinári…)'), rt(doc.peopleNote, (v) => { doc.peopleNote = v; commit(doc, { side: false }); }, 'NAĎA KAČERA – marketingový špecialista Deň 2 …', 'box')));
    return page;
  }

  // ---------- check ----------
  function openCheck() {
    const list = h('div', { class: 'issues' });
    const draw = (items) => {
      list.innerHTML = '';
      if (!items.length) list.append(h('p', {}, 'Bez nálezov.'));
      for (const c of items) list.append(h('div', { class: 'issue', onclick: () => { closeDialog(); if (c.block) go(c.day, c.block); else if (c.day) go(c.day); } },
        h('span', { class: 'lv ' + c.level }, c.level === 'error' ? 'CHYBA' : c.level === 'warn' ? 'POZOR' : 'INFO'),
        h('div', {}, h('div', {}, c.msg), h('div', { class: 'w' }, c.where || ''), c.src ? h('span', { class: 'src' }, c.src) : null)));
    };
    const local = RD.checks(doc);
    draw(local);
    const gbtn = h('button', { class: 'pri', onclick: async () => {
      gbtn.disabled = true; gbtn.textContent = 'Groq kontroluje…';
      try { const g = await window.RDAI.groqCheck(doc, prefs.groqKey, prefs.groqModel); draw(g.concat(local)); gbtn.textContent = `Groq: ${g.length} nálezov`; }
      catch (e) { toast(e.message); gbtn.textContent = 'Skontrolovať cez Groq'; gbtn.disabled = false; if (/kľúč/.test(e.message)) openSettings(); }
    } }, 'Skontrolovať cez Groq');
    dialog('Kontrola scenára', h('div', {}, h('p', { class: 'note-s' }, 'Automatická kontrola: delenie a zlúčenie štábov, kamery a zvuk v dvoch štáboch naraz, poradie časov a dátumov, postavy, ktoré neúčinkujú, chýbajúce údaje. Groq navyše hľadá nezmysly a veci, ktoré sa bijú.'),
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
        snapshot();
        if (r.json) doc = r.json.id === doc.id ? RD.merge(doc, r.json) : Object.assign(r.json, { id: doc.id });
        else doc = r.project;
        commit(doc); closeDialog(); render(); toast('Vložené od Clauda. Ak niečo nesedí, ⌘Z vráti zmenu.', { label: 'Vrátiť', fn: undo });
      } }, 'Použiť')));
  }


  // ---------- import: PDF / Word / Pages / TXT → scenario (Groq in the app, or Claude via copy/paste) ----------
  const isFormat = (t) => /^\s*(===\s*RUNDOWN|#\s+\S)/m.test(t) && /^##\s+\S/m.test(t);
  function blankLike() { const p = RD.newProject(); p.days = []; p.lists = JSON.parse(JSON.stringify(doc.lists)); p.show = doc.show; return p; }
  // put an imported project into the open scenario
  function mergeImported(imp, mode) {
    const f = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    if ((!doc.title || /^(bez n|n[áa]zov$)/i.test(doc.title)) && imp.title && !/^n[áa]zov$/i.test(imp.title)) doc.title = imp.title;
    if (!doc.tagline && imp.tagline) doc.tagline = imp.tagline;
    if (!RD.htmlToText(doc.intro).trim() && imp.intro) doc.intro = imp.intro;
    for (const r of imp.header || []) { const o = doc.header.find((x) => f(x.label) === f(r.label)); if (o && !o.value && r.value) o.value = r.value; else if (!o && r.value) doc.header.push(r); }
    for (const q of imp.people || []) if (!doc.people.some((x) => f(x.name) === f(q.name))) doc.people.push(q);
    for (const l of imp.lists.locations || []) if (!doc.lists.locations.includes(l)) doc.lists.locations.push(l);
    let first = null, nb = 0;
    for (const d of imp.days) {
      if (!d.blocks.length) continue;
      nb += d.blocks.length;
      const ex = doc.days.find((x) => f(x.label) === f(d.label));
      if (ex && mode === 'replace') { ex.blocks = d.blocks; if (d.title) ex.title = d.title; if (d.date) ex.date = d.date; ex.m = Date.now(); first = first || ex; }
      else if (ex && !ex.blocks.some((b) => RD.htmlToText(b.text).trim() || b.title)) { ex.blocks = d.blocks; ex.title = ex.title || d.title; ex.date = ex.date || d.date; first = first || ex; }
      else if (ex) { ex.blocks.push(...d.blocks); ex.m = Date.now(); first = first || ex; }
      else { doc.days.push(d); first = first || d; }
    }
    return { first, nb };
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
    return { id: p.id, show: p.show, title: p.title, logs: p.days.some((d) => d.blocks.some((b) => b.log && b.log.length)),
      days: p.days.map((d) => ({ id: d.id, label: d.label, title: d.title, date: d.date, scenes: d.blocks.filter((b) => b.type === 'scene' || b.type === 'tmz').length })) };
  }
  async function archiveList() {
    if (!Host.archiveList) return [];
    const list = await Host.archiveList();
    const out = [];
    for (const it of list) {
      if (!it.needsRead) { out.push(it); continue; }
      const k = it.path + '|' + it.mtime;
      if (!arcCache.has(k)) { try { arcCache.set(k, summarize(await Host.archiveRead({ path: it.path }))); } catch (_) { arcCache.set(k, null); } }
      const s = arcCache.get(k); if (s) out.push(Object.assign({}, it, s));
    }
    return out.filter((x) => x.id !== doc.id).sort((a, b) => b.mtime - a.mtime);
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
      box.innerHTML = ''; box.append(h('p', {}, `Čítam ${f.name}…`));
      let r;
      try { r = await window.RDImport.read(f, (i, n) => { box.firstChild.textContent = `Čítam ${f.name} – strana ${i} z ${n}…`; }); }
      catch (e) { box.innerHTML = ''; box.append(h('p', { class: 'err' }, e.message), drop, pick); icons(box); return; }
      step(r);
    }
    function step(r) {
      box.innerHTML = '';
      const ready = r.json || isFormat(r.text);
      const ta = h('textarea', { class: 'imp-text' }); ta.value = r.text;
      const tgt = h('select', {},
        h('option', { value: 'add' }, 'Do tohto scenára – pridať (rovnaké dni sa doplnia)'),
        h('option', { value: 'replace' }, 'Do tohto scenára – nahradiť dni s rovnakým názvom'),
        h('option', { value: 'archive', selected: target === 'archive' }, 'Do archívu – minulá relácia (vzor pre ďalšie scenáre)'));
      const ref = refPicker();
      const prog = h('p', { class: 'note-s' }, '');
      const base = r.name.replace(/\.[a-z0-9]+$/i, '');
      const apply = (text) => {
        let imp;
        try { imp = r.json && text === r.text ? RD.normalize(text) : RD.fromText(text, blankLike()).project; } catch (e) { toast('Nedá sa prečítať: ' + e.message); return; }
        if (tgt.value === 'archive') {
          if (!imp.title || /^(bez n|n[áa]zov$)/i.test(imp.title)) imp.title = base;
          if (r.json) imp.id = RD.rid('p');
          Host.archiveSave({ name: RD.fileBase(imp).replace(/_\d{8}_\d{4}$/, ''), text: RD.serialize(imp) })
            .then(() => { closeDialog(); toast(`Uložené do archívu: ${imp.title} (${imp.days.length} dní).`); if (view === 'archive') renderMain(); })
            .catch((e) => toast('Archív: ' + e.message));
          return;
        }
        snapshot();
        const res = mergeImported(imp, tgt.value);
        if (!res.nb && !imp.people.length) { toast('V texte som nenašiel scény ani postavy.'); return; }
        commit(doc); closeDialog(); go(res.first ? res.first.id : 'head');
        toast(`Vložené: ${res.nb} blokov${imp.people.length ? ', ' + imp.people.length + ' postáv' : ''}. ⌘Z vráti zmenu.`, { label: 'Vrátiť', fn: undo });
      };
      const review = (text, from) => {
        box.innerHTML = '';
        const out = h('textarea', { class: 'imp-text' }); out.value = text;
        const info = h('p', { class: 'note-s' });
        const sum = () => { try { const p = RD.fromText(out.value, blankLike()).project; info.textContent = `${from}: ${p.days.length} dní, ${p.days.reduce((a, d) => a + d.blocks.length, 0)} blokov, ${p.people.length} postáv. Text môžete pred vložením upraviť.`; } catch (e) { info.textContent = e.message; } };
        out.addEventListener('input', sum); sum();
        box.append(h('div', { class: 'grid2' }, h('label', {}, 'Kam'), tgt), info, out,
          h('div', { class: 'btns' }, h('button', { class: 'pri', onclick: () => apply(out.value) }, 'Vložiť'), h('button', { onclick: () => step(r) }, 'Späť')));
      };
      const groq = h('button', { class: 'pri', onclick: async () => {
        if (!prefs.groqKey) { toast('Najprv zadajte Groq kľúč (zadarmo na console.groq.com).'); openSettings(); return; }
        groq.disabled = true;
        try {
          const t = await window.RDAI.groqConvert(doc, ta.value, prefs.groqKey, prefs.groqModel, { ref: refSel.p,
            onProgress: (i, n) => { prog.textContent = `Groq spracúva časť ${i} z ${n}…`; }, onWait: (s) => { prog.textContent = `Groq: bezplatný limit – čakám ${s} s a pokračujem…`; } });
          review(t, 'Groq pripravil');
        } catch (e) { prog.textContent = ''; toast(e.message); groq.disabled = false; }
      } }, ico('spark', 'Spracovať cez Groq'));
      const claude = h('button', { onclick: async () => {
        try { await Host.copy({ text: window.RDAI.importPrompt(doc, ta.value, r.name, { ref: refSel.p }) }); } catch (e) { toast('Kopírovanie zlyhalo.'); return; }
        toast('Skopírované – vložte do Clauda, jeho odpoveď vložte sem.');
        review('', 'Odpoveď od Clauda');
      } }, ico('copy', 'Poslať Claudovi'));
      const raw = h('button', { onclick: () => {
        if (ready) return review(r.text, 'Dokument je už vo formáte');
        const d = curDay() || doc.days[0];
        const b = RD.newBlock('note'); b.title = r.name; b.text = RD.mdToHtml(ta.value.slice(0, 20000));
        snapshot(); d.blocks.push(b); commit(d); closeDialog(); go(d.id, b.id); toast('Text vložený ako poznámka.', { label: 'Vrátiť', fn: undo });
      } }, ready ? 'Vložiť priamo' : 'Vložiť bez AI ako poznámku');
      box.append(h('p', {}, h('b', {}, r.name), ` · ${r.kind}${r.pages ? ' · ' + r.pages + ' strán' : ''} · ${r.text.length.toLocaleString('sk')} znakov${r.images ? ' · ' + r.images + ' obrázkov (neprenášajú sa)' : ''}`),
        h('div', { class: 'grid2' }, h('label', {}, 'Kam'), tgt, h('label', {}, 'Vzor z archívu'), ref), ta, prog,
        h('div', { class: 'btns' }, ready ? null : groq, ready ? null : claude, raw),
        h('p', { class: 'note-s' }, ready ? 'Súbor je už scenár Rundown Companion – vloží sa bez AI.' : 'Groq je zadarmo, dlhý dokument spracuje po častiach. Claude (bez API) dostane text s pokynmi – jeho odpoveď vložíte späť.'));
      icons(box);
      if (r.json && tgt.value === 'archive') { /* json goes straight */ }
    }
    if (file) read(file);
  }

  // ---------- archive of past episodes ----------
  let arcQuery = '';
  function viewArchive() {
    const page = h('div', { class: 'page arc' });
    const q = h('input', { type: 'search', placeholder: 'Hľadať v archíve – reštaurácia, relácia…', value: arcQuery, oninput: (e) => { arcQuery = e.target.value; draw(); } });
    page.append(h('div', { class: 'arc-head' }, h('div', {}, h('h2', {}, 'Archív relácií'), h('p', { class: 'note-s' }, 'Minulé scenáre (aj s logmi z výroby). Vložte z nich deň, alebo ich dajte Claudovi či Groqu ako vzor – použije postup, nie fakty.')),
      h('div', { class: 'btns' },
        h('button', { onclick: () => openImport(null, 'archive') }, ico('import', 'Pridať starý scenár (PDF, Word, Pages)')),
        h('button', { onclick: async () => { const c = JSON.parse(RD.serialize(doc)); c.id = RD.rid('p'); try { await Host.archiveSave({ name: RD.fileBase(c).replace(/_\d{8}_\d{4}$/, ''), text: JSON.stringify(c, null, 1) }); toast('Kópia scenára je v archíve.'); draw(); } catch (e) { toast('Archív: ' + e.message); } } }, ico('archive', 'Archivovať kópiu tohto scenára')),
        Host.archivePick ? h('button', { onclick: async () => { const n = await Host.archivePick(); if (n) { toast('Priečinok archívu: ' + n); draw(); } } }, ico('cloud', 'Priečinok so scenármi…')) : null)), q);
    const list = h('div', { class: 'arc-list' }, h('p', { class: 'note-s' }, 'Načítavam…'));
    page.append(list);
    let items = null;
    const draw = async () => {
      if (!items) { try { items = await archiveList(); } catch (e) { list.innerHTML = ''; list.append(h('p', { class: 'err' }, e.message)); return; } }
      list.innerHTML = '';
      const f = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const shown = items.filter((it) => !arcQuery || f([it.title, it.show, it.name].join(' ')).includes(f(arcQuery)));
      if (!shown.length) list.append(h('div', { class: 'empty' }, items.length ? 'Nič sa nenašlo.' : (Host.kind === 'ios' ? 'Archív je prázdny. Vyberte priečinok so scenármi (napr. iCloud Drive › Rundown Companion) alebo pridajte starý scenár.' : 'Archív je prázdny. Pridajte starý scenár (PDF, Word, Pages) – AI ho prevedie – alebo archivujte tento.')));
      for (const it of shown) list.append(arcCard(it));
      icons(list);
    };
    draw();
    return page;
  }
  function arcCard(it) {
    const scenes = it.days.reduce((a, d) => a + d.scenes, 0);
    const card = h('div', { class: 'arc-card' });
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
      h('div', { class: 'arc-t' }, h('small', {}, it.show || ''), h('b', {}, it.title || it.name)),
      h('div', { class: 'arc-m' }, `${it.days.length} dní · ${scenes} scén`, it.logs ? h('span', { class: 'arc-log' }, 'logy z výroby') : null, h('small', {}, new Date(it.mtime).toLocaleDateString('sk-SK') + (it.folder ? ' · ' + it.folder : '')))),
      body,
      h('div', { class: 'btns arc-acts' },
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
  const hasLogs = () => doc.days.some((d) => d.blocks.some((b) => (b.log && b.log.length) || b.prod));
  function openExport() {
    const logs = h('input', { type: 'checkbox', checked: hasLogs() });
    const opt = () => ({ logs: logs.checked });
    dialog('Export', h('div', {},
      h('div', { class: 'exp' },
        h('button', { onclick: () => { closeDialog(); exportPdf(opt()); } }, h('b', {}, 'PDF'), h('small', {}, 'Na čítanie a zdieľanie – ako scenár v prílohe')),
        h('button', { onclick: () => { closeDialog(); exportDocx(opt()); } }, h('b', {}, 'Word (.docx) / Pages'), h('small', {}, 'Otvoríte v Pages alebo Worde a upravíte')),
        h('button', { onclick: () => { closeDialog(); Host.exportFile({ name: RD.fileBase(doc) + '.rundown', text: RD.serialize(doc), mime: 'application/json' }); } }, h('b', {}, 'Súbor pre TC Logger (.rundown)'), h('small', {}, 'Kópia scenára – TC Logger ho natiahne a loguje po scénach')),
        h('button', { onclick: () => { closeDialog(); Host.exportFile({ name: RD.fileBase(doc) + '.txt', text: RD.toText(doc, opt()), mime: 'text/plain' }); } }, h('b', {}, 'Text (.txt)'), h('small', {}, 'Čitateľný text – aj pre Clauda'))),
      h('label', { class: 'chk', style: 'display:flex;gap:8px;margin-top:12px' }, logs, 'Pridať logy a poznámky z výroby (z TC Loggera)'),
      h('p', { class: 'note-s', style: 'margin-top:8px' }, `Názov súboru: ${RD.fileBase(doc)}.…`)));
  }
  async function exportPdf(opts) {
    toast('Pripravujem PDF…');
    try { await Host.exportPdf({ html: window.RDPrint.html(doc, opts || {}), name: RD.fileBase(doc) + '.pdf', watermark: doc.watermark || '' }); }
    catch (e) { toast('PDF zlyhalo: ' + e.message); }
  }
  async function exportDocx(opts) {
    toast('Pripravujem Word…');
    try { const u8 = await window.RDDocx.build(doc, opts || {}); await Host.exportFile({ name: RD.fileBase(doc) + '.docx', base64: Host.b64(u8), mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); }
    catch (e) { console.error(e); toast('Word zlyhal: ' + e.message); }
  }

  // ---------- settings ----------
  async function openSettings() {
    const key = h('input', { type: 'password', value: prefs.groqKey, placeholder: 'gsk_…', style: 'width:100%' });
    const model = h('select', { style: 'width:100%' }, h('option', { value: prefs.groqModel }, prefs.groqModel));
    const loadModels = async () => { if (!key.value) return; const l = await window.RDAI.groqModels(key.value.trim()).catch(() => []); if (l.length) { model.innerHTML = ''; for (const m of l) model.append(h('option', { value: m, selected: m === prefs.groqModel }, m)); } };
    const seg = h('div', { class: 'seg' });
    for (const [v, n] of [['light', 'Svetlý'], ['dark', 'Tmavý'], ['auto', 'Automaticky']]) seg.append(h('button', { class: prefs.theme === v ? 'on' : '', onclick: (e) => {
      applyTheme(v); Host.prefSet({ key: 'theme', value: v }); [...seg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget));
    } }, n));
    dialog('Nastavenia', h('div', {},
      h('div', { class: 'card' }, h('h3', {}, 'Vzhľad'), seg, h('p', { class: 'note-s', style: 'margin-top:8px' }, 'Automaticky = podľa nastavenia systému (deň svetlý, noc tmavý). Exporty PDF a Word vyzerajú vždy ako tlačený scenár.')),
      h('div', { class: 'card' }, h('h3', {}, 'Groq – kontrola scenára'),
        h('p', { class: 'note-s' }, 'Bezplatný kľúč získate na console.groq.com › API Keys. Kľúč ostáva iba v tomto zariadení.'),
        h('div', { class: 'grid2' }, h('label', {}, 'API kľúč'), key, h('label', {}, 'Model'), model),
        h('div', { class: 'btns' }, h('button', { onclick: loadModels }, 'Načítať modely'),
          h('button', { class: 'pri', onclick: async () => { prefs.groqKey = key.value.trim(); prefs.groqModel = model.value || window.RDAI.DEFAULT_MODEL; await Host.prefSet({ key: 'groq', value: { key: prefs.groqKey, model: prefs.groqModel } }); toast('Uložené.'); closeDialog(); } }, 'Uložiť'))),
      h('div', { class: 'card' }, h('h3', {}, 'Claude'),
        h('p', { class: 'note-s' }, 'Claude sa nepripája cez API (nič neplatíte). Tlačidlo Claude skopíruje scenár s pokynmi; odpoveď vložíte späť. So skillom „rundown-scenar“ vám Claude pripraví rovno súbor .rundown.')),
      h('div', { class: 'card' }, h('h3', {}, 'O aplikácii'), h('p', { class: 'note-s' }, `Rundown Companion · formát ${RD.FORMAT} v${RD.VERSION} · ${Host.kind === 'mac' ? 'Mac' : Host.kind === 'ios' ? 'iPhone/iPad' : 'prehliadač'}`))));
    loadModels();
  }

  // ---------- wiring ----------
  $('btnSide').addEventListener('click', () => {
    if (innerWidth <= 900) { document.body.classList.remove('noside'); document.body.classList.toggle('side-open'); }
    else document.body.classList.toggle('noside');
  });
  $('docShow').addEventListener('click', (e) => { e.stopPropagation(); editInline($('docShow'), 'show'); });
  $('docTitle').addEventListener('click', (e) => { e.stopPropagation(); editInline($('docTitle'), 'title'); });
  document.querySelector('#top .ttl').addEventListener('click', () => go('head'));
  $('btnCheck').addEventListener('click', openCheck);
  $('btnClaude').addEventListener('click', () => openClaude(curDay() ? curDay().id : ''));
  $('btnExport').addEventListener('click', openExport);
  $('btnImport').addEventListener('click', () => openImport());
  // drop a document anywhere on the window
  document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f || e.target.closest('.drop')) return; e.preventDefault(); if (/\.(pdf|docx|pages|txt|md|rtf|rundown|json)$/i.test(f.name)) openImport(f); });
  $('btnSettings').addEventListener('click', openSettings);
  $('dlgClose').addEventListener('click', closeDialog);
  $('dlg').addEventListener('mousedown', (e) => { if (e.target.id === 'dlg') closeDialog(); });
  document.addEventListener('keydown', (e) => {
    const t = e.target, editing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !editing) { e.preventDefault(); undo(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    if (e.key === 'Escape') { closeDialog(); document.querySelectorAll('.menu,.lightbox').forEach((m) => m.remove()); }
  });
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('.rt a, .links a'); if (a && (e.metaKey || !a.closest('.rt'))) { e.preventDefault(); Host.openUrl({ url: a.getAttribute('href') }); } });

  // commands from the native menu (Mac) / toolbar (iOS)
  const CMD = { check: openCheck, claude: () => openClaude(curDay() ? curDay().id : ''), export: openExport, pdf: () => exportPdf({ logs: hasLogs() }), docx: () => exportDocx({ logs: hasLogs() }),
    settings: openSettings, undo, addDay, import: () => openImport(), archive: () => go('archive'),
    undoSmart: () => { const a = document.activeElement; if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName))) document.execCommand('undo'); else undo(); }, head: () => go('head'), people: () => go('people'), save,
    addScene: () => { const d = curDay() || doc.days[0]; go(d.id); insertBlock(d, d.blocks.length, 'scene'); } };
  Host.on('menu', (name) => { if (CMD[name]) CMD[name](); });
  // the same file changed on another device (iCloud) – merge, newer block wins
  Host.on('external', (text) => {
    try { const other = RD.normalize(text); if (other.id !== doc.id) return; doc = RD.merge(doc, other); lastSnap = JSON.stringify(doc); render(); toast('Načítané zmeny z iného zariadenia.'); }
    catch (_) {}
  });
  Host.on('open', (data) => start(data));
  // Mac: download of a new version (progress from main.js)
  Host.on('update', (u) => { const b = $('updBox'); if (!u || u.pct < 0 || !u.text) { b.hidden = true; return; } b.hidden = false; $('updText').textContent = u.text; $('updBar').style.width = Math.max(2, Math.min(100, u.pct)) + '%'; });

  function start(data) {
    try { doc = data && data.text ? (data.text.trim().startsWith('{') ? RD.normalize(data.text) : RD.fromText(data.text).project) : RD.newProject(); }
    catch (e) { toast('Súbor sa nedá otvoriť: ' + e.message); doc = RD.newProject(); }
    if (data && data.isNew && data.title && !/^(untitled|bez n|nov)/i.test(data.title)) doc.title = data.title;
    if (!data || !data.text) { let sh = ''; try { sh = localStorage.getItem('rd.show') || ''; } catch (_) {} if (sh) doc.show = sh; }
    hist.length = 0; lastSnap = JSON.stringify(doc);
    view = doc.days.some((d) => d.blocks.length) ? doc.days[0].id : 'head';
    if (innerWidth <= 900) document.body.classList.add('noside');
    render();
    $('saveState').textContent = data && data.text ? 'Uložené' : '';
  }

  try { applyTheme(localStorage.getItem('rd.theme') || 'auto'); } catch (_) {}
  window.App = { get doc() { return doc; }, cmd: (n) => CMD[n] && CMD[n](), start, render };
  icons();
  (async () => {
    try { const g = await Host.prefGet({ key: 'groq' }); if (g) { prefs.groqKey = g.key || ''; prefs.groqModel = g.model || prefs.groqModel; } } catch (_) {}
    try { const t = await Host.prefGet({ key: 'theme' }); if (t) applyTheme(t); } catch (_) {}
    let data = null;
    try { data = await Host.load(); } catch (e) { toast('Načítanie zlyhalo: ' + e.message); }
    start(data);
    // iPhone/iPad: tell about a new version (installed with Sideloadly); the Mac app updates itself
    if (Host.kind === 'ios' && window.RD_APP) setTimeout(async () => {
      try {
        const r = await Host.http({ url: 'https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/version.json?t=' + Date.now() });
        const v = JSON.parse(r.text).ios;
        if (v && Number(v.build) > Number(window.RD_APP.build) && localStorage.getItem('rd.iosSkip') !== String(v.build))
          toast(`Nová verzia pre iPhone/iPad (${v.version} · ${v.build}). ${v.notes || ''}`, { label: 'Stiahnuť', fn: () => { localStorage.setItem('rd.iosSkip', String(v.build)); Host.openUrl({ url: v.url }); } });
      } catch (_) {}
    }, 4000);
  })();
})();
