// Zber správ z otvoreného chatu WhatsApp Web (neoficiálne – keď WhatsApp zmení web, prestane to čítať).
// Vkladá sa do stránky web.whatsapp.com: na Macu cez main.js, v iPhone cez WAWeb.swift.
// Zapisuje iba `paste` (Mac): vloží text do poľa na písanie – odošle ho vždy až používateľ.
(function () {
  if (window.rdwa) return;
  var chat = '', order = [], by = {};
  var QUOTE = '[data-testid="quoted-message"], [aria-label*="uoted" i], [aria-label*="itovan" i], [aria-label*="itát" i]';
  var MORE = /^(read more|čítať ďalej|čítať viac|zobraziť viac|číst dál|zobrazit více|mehr lesen)/i;
  var OLDER = /(older messages|staršie správy|starší zprávy|ältere nachrichten)/i;

  function txt(n) {
    if (n.nodeType === 3) return n.nodeValue;
    if (n.nodeName === 'IMG') return n.getAttribute('alt') || '';
    if (n.nodeName === 'BR') return '\n';
    var s = ''; for (var c = n.firstChild; c; c = c.nextSibling) s += txt(c);
    return s;
  }
  function quoteOf(el, row) { var q = el.closest(QUOTE); return q && row.contains(q) ? q : null; }
  // text správy bez citovanej (na ktorú sa odpovedá) – tá ide zvlášť
  function body(row) {
    var all = Array.prototype.slice.call(row.querySelectorAll('span.selectable-text, [data-testid="selectable-text"]'));
    var own = all.filter(function (e) { return !e.classList.contains('quoted-mention') && !quoteOf(e, row); });
    own = own.filter(function (e) { return !own.some(function (o) { return o !== e && o.contains(e); }); });
    var text = own.map(function (e) { return txt(e).trim(); }).filter(Boolean).join('\n');
    var q = row.querySelector('.quoted-mention'), quote = q ? txt(q).replace(/\s+/g, ' ').trim() : '';
    // odkazy, ktoré v texte nie sú celé (náhľad odkazu, skrátená adresa)
    var bare = function (u) { return u.replace(/^https?:\/\//i, '').replace(/\/$/, ''); }, links = [];
    Array.prototype.forEach.call(row.querySelectorAll('a[href]'), function (a) {
      var u = a.getAttribute('href') || '';
      if (/^https?:\/\//i.test(u) && !quoteOf(a, row) && text.indexOf(bare(u)) < 0 && links.indexOf(u) < 0) links.push(u);
    });
    return { text: text, quote: quote, links: links };
  }
  // to, čo sa nedá preniesť, ostane v správe aspoň pomenované
  function attach(row) {
    var out = [], d = row.querySelector('[data-icon^="document"], [data-icon^="doc-"]');
    if (d) { var t = row.querySelector('[title]'); out.push('[dokument' + (t ? ': ' + t.getAttribute('title') : '') + ']'); }
    if (row.querySelector('[data-icon="media-play"], [data-icon="msg-video"], video')) out.push('[video]');
    if (row.querySelector('[data-icon="audio-play"], [data-icon="ptt-play"], [data-icon="ptt-status"]')) out.push('[hlasová správa]');
    return out;
  }
  function shots(row) { return Array.prototype.filter.call(row.querySelectorAll('img[src^="blob:"]'), function (g) { return !quoteOf(g, row); }); }
  function photos(row) {
    var imgs = shots(row), out = [], used = {};
    for (var i = 0; i < imgs.length; i++) {
      var g = imgs[i]; if (!g.complete || Math.max(g.naturalWidth, g.naturalHeight) < 200 || used[g.src]) continue;
      used[g.src] = 1;
      if (g.rdShot && g.rdShot.src === g.src) { out.push(g.rdShot.data); continue; }          // už raz prevedená
      try {
        var k = Math.min(1, 2000 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(g.naturalWidth * k); c.height = Math.round(g.naturalHeight * k); c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
        g.rdShot = { src: g.src, data: c.toDataURL('image/jpeg', 0.9) }; out.push(g.rdShot.data);
      } catch (e) {}
    }
    return out.join('|');
  }
  // fotka v správe, ktorá ešte nie je stiahnutá alebo dokreslená
  function missing(row) {
    var icon = row.querySelector('[data-icon*="media-download"], [data-icon*="image-download"]');
    if (icon) return icon;
    var imgs = shots(row);
    for (var i = 0; i < imgs.length; i++) if (!imgs[i].complete || !imgs[i].naturalWidth) return imgs[i];
    if (!imgs.length) {          // zatiaľ iba rozmazaný náhľad
      var prev = row.querySelectorAll('img[src^="data:image"]');
      for (var j = 0; j < prev.length; j++) if (prev[j].clientWidth >= 150 && !quoteOf(prev[j], row)) return prev[j];
    }
    return null;
  }
  // album: WhatsApp ukáže iba prvé fotky a na poslednej „+3“
  function hidden(row) {
    var all = row.querySelectorAll('span, div');
    for (var i = 0; i < all.length; i++) { var m = !all[i].firstElementChild && /^\+(\d{1,3})$/.exec((all[i].textContent || '').trim()); if (m && shots(row).length) return +m[1]; }
    return 0;
  }
  // celé kliknutie ako od myši (aj pointer udalosti a poloha) – samotné „click“ WhatsApp na riadku chatu niekedy ignoruje
  function click(n) {
    var r = n.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + Math.min(r.width / 2, 40), clientY: r.top + r.height / 2 };
    [['pointerdown', 1], ['mousedown', 1], ['pointerup', 0], ['mouseup', 0], ['click', 0]].forEach(function (e) {
      var p = e[0].indexOf('pointer') === 0, a = { buttons: e[1] }; for (var k in o) a[k] = o[k];
      if (p) { a.pointerId = 1; a.pointerType = 'mouse'; a.isPrimary = true; }
      try { n.dispatchEvent(p ? new PointerEvent(e[0], a) : new MouseEvent(e[0], a)); } catch (x) {}
    });
  }
  function rows(main) {
    var r = main.querySelectorAll('div[data-id]');
    return r.length ? r : main.querySelectorAll('[data-pre-plain-text]');
  }
  function scroller() {
    var n = document.querySelector('#main [data-pre-plain-text], #main div[data-id]');
    while (n && !(n.scrollHeight > n.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(n).overflowY))) n = n.parentElement;
    return n;
  }
  function visible() {
    var box = scroller(), v = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight }, main = document.querySelector('#main');
    return !main ? [] : Array.prototype.filter.call(rows(main), function (row) { var r = row.getBoundingClientRect(); return r.bottom >= v.top && r.top <= v.bottom; });
  }
  // koľko vecí na obrazovke sa ešte doťahuje: rozbalí skrátené texty, ťukne na nestiahnuté fotky (iba stiahnutie, nič sa neposiela)
  function pending() {
    var n = 0;
    visible().forEach(function (row) {
      Array.prototype.forEach.call(row.querySelectorAll('[data-testid="read-more-button"], .read-more-button, [role="button"]'), function (b) {
        if (MORE.test((b.textContent || '').trim()) && !b.rdTried) { b.rdTried = 1; click(b); n++; }
      });
      var m = missing(row); if (!m) return;
      n++;
      if (m.nodeName !== 'IMG' && !m.rdTried) { m.rdTried = 1; click(m); }
    });
    scan();
    return n;
  }
  function scan() {
    var main = document.querySelector('#main'); if (!main) return order.length;
    var name = headName();
    if (name !== chat) { chat = name; order = []; by = {}; }
    var list = rows(main), at = -1;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      var box = row.hasAttribute('data-pre-plain-text') ? row : row.querySelector('[data-pre-plain-text]');
      var pre = box ? box.getAttribute('data-pre-plain-text') : '';
      var b = body(row), extra = attach(row), img = extra.indexOf('[video]') < 0 ? photos(row) : '', miss = missing(row) ? '1' : '';
      var text = [b.text].concat(b.links, extra).filter(Boolean).join('\n');
      var id = row.getAttribute('data-id') || pre + text;
      if (!text && !img && !miss) continue;
      var k = order.indexOf(id), m = { id: id, pre: pre, text: text, quote: b.quote, img: img, miss: miss, more: hidden(row) };
      if (k < 0) { order.splice(++at, 0, id); by[id] = m; continue; }
      at = k;
      var old = by[id];
      if (m.img.length > old.img.length) old.img = m.img;
      if (m.text.length > old.text.length) old.text = m.text;
      if (m.quote.length > old.quote.length) old.quote = m.quote;
      if (m.pre && !old.pre) old.pre = m.pre;
      old.miss = old.img ? '' : m.miss || old.miss;
      old.more = Math.max(old.more, m.more);
    }
    return order.length;
  }
  // názvy sa porovnávajú bez rozdielov, ktoré človek nevidí (veľkosť písmen, medzery, neviditeľné znaky, podoba emoji)
  function key(s) { return String(s || '').normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufe0e\ufe0f\ufeff]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  // v hlavičke býva aj pomocný text („kliknite sem pre info o skupine“) – to nie je názov chatu
  var HINT = /^(info o skupine|info o kontakte|údaje o profile|údaje o skupine|group info|contact info|profile details|click here for|kliknite|info o firme|business info)/i;
  function headName() {
    var h = document.querySelector('#main header'); if (!h) return '';
    var a = h.querySelectorAll('span[dir="auto"]'), i, s;
    for (i = 0; i < a.length; i++) { s = txt(a[i]).trim(); if (s && !HINT.test(s)) return s; }
    a = h.querySelectorAll('[title]');
    for (i = 0; i < a.length; i++) { s = (a[i].getAttribute('title') || '').trim(); if (s && !HINT.test(s)) return s; }
    return '';
  }
  // riadky zoznamu konverzácií vľavo; WhatsApp ich vykreslí iba toľko, koľko sa zmestí na obrazovku
  function paneRows() {
    var side = document.querySelector('#pane-side'); if (!side) return [];
    var r = Array.prototype.slice.call(side.querySelectorAll('[role="listitem"], [role="row"]'));
    r = r.filter(function (e) { return !r.some(function (o) { return o !== e && o.contains(e); }); });
    var list = r.map(function (e) { return { row: e, el: e.querySelector('span[title][dir="auto"]') || e.querySelector('span[title]') || e.querySelector('[title]') }; }).filter(function (x) { return x.el; });
    if (!list.length) list = Array.prototype.map.call(side.querySelectorAll('span[title]'), function (e) { return { row: e, el: e }; });
    return list.map(function (x) { x.name = x.el.getAttribute('title').replace(/\s+/g, ' ').trim(); return x; }).filter(function (x) { return x.name; })
      .sort(function (a, b) { return a.row.getBoundingClientRect().top - b.row.getBoundingClientRect().top; });
  }
  function paneBox() {
    var n = document.querySelector('#pane-side'); if (!n) return null;
    if (n.scrollHeight > n.clientHeight + 4) return n;
    for (var e = n.querySelector('span[title]'); e && e !== n; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) return e;
    return n;
  }
  function paneEnd(b) { return b.scrollTop + b.clientHeight >= b.scrollHeight - 4; }
  // zoznam názvov všetkých konverzácií: volá sa opakovane, zakaždým sa posunie o kus nižšie; end = zoznam je celý
  var names = [], still = 0;
  function chats(restart) {
    var b = paneBox();
    if (restart) { names = []; still = 0; if (b) b.scrollTop = 0; }
    var before = names.length;
    if (b && !restart) {
      paneRows().forEach(function (x) { if (names.indexOf(x.name) < 0) names.push(x.name); });
      if (paneEnd(b) && names.length && names.length === before) still++; else still = 0;
      // kým zoznam nie je načítaný, ostáva hore (inak by chýbali najnovšie konverzácie)
      if (still >= 3 || !names.length) b.scrollTop = 0; else b.scrollTop += b.clientHeight * 0.7;
    }
    return JSON.stringify({ names: names, end: still >= 3 });
  }
  // otvorí chat podľa názvu; keď ho v zozname vľavo nevidno, posúva zoznam, kým ho nenájde (volá sa opakovane); true = je otvorený
  var clicked = 0, clickedHead = '', clickedName = '', opened = null;
  function open(name) {
    var want = key(name), head = headName(), since = Date.now() - clicked;
    if (head && (!want || key(head) === want)) return true;
    if (!want) return false;
    // raz otvorený chat sa už „nestratí“: hlavička môže mať iný zápis názvu a riadok v zozname sa nemusí kresliť
    if (opened && opened.want === want && head && head === opened.head) return true;
    var done = function () { opened = { want: want, head: head }; return true; };
    // hlavička sa zmenila krátko po našom kliknutí na riadok = je to on, aj keď sa názov píše inak
    if (clicked && clickedName === want && since > 1500 && since < 12000 && head && head !== clickedHead) return done();
    var hit = paneRows().filter(function (x) { return key(x.name) === want; })[0];
    if (hit) {
      // hlavička chatu môže mať iný zápis názvu ako zoznam – stačí, že je riadok vybraný a chat sa po kliknutí zmenil
      var sel = hit.row.querySelector('[aria-selected="true"]') || hit.row.closest('[aria-selected="true"]');
      if (sel && clickedName === want && since > 2500 && head && head !== clickedHead) return done();
      if (since > 2500) { clicked = Date.now(); clickedHead = head; clickedName = want; click(hit.el); }
      return false;
    }
    var b = paneBox();
    if (b && since > 2500) b.scrollTop = paneEnd(b) ? 0 : b.scrollTop + b.clientHeight * 0.7;
    return false;
  }
  // používateľ sa sám dotkol chatu → appka prestane posúvať a iba zbiera, čo sa ukáže
  var touched = false, soon = 0;
  ['touchstart', 'wheel'].forEach(function (type) {
    document.addEventListener(type, function (e) { var m = document.querySelector('#main'); if (m && e.target && m.contains(e.target)) touched = true; }, { capture: true, passive: true });
  });
  document.addEventListener('scroll', function () { if (touched && !soon) soon = setTimeout(function () { soon = 0; scan(); }, 150); }, true);
  // o kus vyššie (aby sa fotky stihli zobraziť); false = vyššie sa už nedá
  function up() {
    var n = scroller(); if (!n) return false;
    if (n.scrollTop <= 0) {          // úplne hore: WhatsApp niekedy ponúka načítať staršie z telefónu
      var bs = document.querySelectorAll('#main button, #main [role="button"]');
      for (var i = 0; i < bs.length; i++) if (OLDER.test(bs[i].textContent || '') && !bs[i].rdTried) { bs[i].rdTried = 1; click(bs[i]); return true; }
      n.scrollTop = 40; setTimeout(function () { n.scrollTop = 0; }, 100);          // znova „naraziť“ na vrch, nech WhatsApp dotiahne staršie
      return false;
    }
    n.scrollTop = Math.max(0, n.scrollTop - n.clientHeight * 0.7);
    return true;
  }
  function down() { var n = scroller(); if (n) n.scrollTop = n.scrollHeight; }
  function composer() { return document.querySelector('#main footer [contenteditable="true"]'); }
  var flat = function (s) { return String(s).replace(/\s+/g, ''); };
  function composed(text) { var b = composer(); return !!b && flat(txt(b)).indexOf(flat(text)) >= 0; }
  // vloží text na koniec rozpísanej správy (to, čo tam už je, ostáva); nikdy nestláča Odoslať
  function paste(text) {
    var b = composer(); if (!b) return false;
    if (composed(text)) return true;
    b.focus();
    var sel = window.getSelection(), r = document.createRange(); r.selectNodeContents(b); r.collapse(false); sel.removeAllRanges(); sel.addRange(r);
    var add = (flat(txt(b)) ? '\n' : '') + text, taken = false;
    try { var dt = new DataTransfer(); dt.setData('text/plain', add); taken = !b.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); } catch (e) {}
    if (!taken) add.split('\n').forEach(function (line, i) { if (i) document.execCommand('insertLineBreak'); if (line) document.execCommand('insertText', false, line); });
    return true;
  }
  // pre diagnostiku: iba počty a áno/nie – žiadne texty, mená ani názvy
  function diag() {
    var q = function (s) { return document.querySelectorAll(s).length; }, m = document.querySelector('#main'), b = scroller();
    return JSON.stringify({ qr: q('canvas[aria-label], [data-ref] canvas, [data-testid="qrcode"]'), pane: q('#pane-side'), paneRows: paneRows().length, main: q('#main'), header: headName() ? 1 : 0,
      dataId: m ? m.querySelectorAll('div[data-id]').length : 0, pre: q('#main [data-pre-plain-text]'), text: q('#main span.selectable-text, #main [data-testid="selectable-text"]'),
      blob: q('#main img[src^="blob:"]'), visible: visible().length, taken: order.length, scroll: b ? Math.round(b.scrollTop) + '/' + b.scrollHeight + '/' + b.clientHeight : 'nie', lang: document.documentElement.lang || '', w: innerWidth, h: innerHeight });
  }
  window.rdwa = {
    diag: diag, touched: function () { return touched; }, forget: function () { touched = false; }, paste: paste, composed: composed,
    scan: scan, open: open, chats: chats, up: up, down: down, pending: pending,
    title: function () { return chat; },
    oldest: function () { for (var i = 0; i < order.length; i++) if (by[order[i]].pre) return by[order[i]].pre; return ''; },
    // light = bez fotiek (iba ich počet `n`); fotky sa potom berú po jednej správe cez image(id), aby sa neprenášali stovky MB naraz
    take: function (light) {
      scan();
      return JSON.stringify(order.map(function (id) {
        var m = by[id]; if (!light) return m;
        var o = {}; for (var k in m) if (k !== 'img') o[k] = m[k];
        o.n = String(m.img ? m.img.split('|').length : 0); o.more = String(m.more); return o;
      }));
    },
    image: function (id) { return by[id] ? by[id].img : ''; }
  };
})();
