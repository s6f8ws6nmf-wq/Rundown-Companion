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
      try {
        var k = Math.min(1, 2000 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(g.naturalWidth * k); c.height = Math.round(g.naturalHeight * k); c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
        out.push(c.toDataURL('image/jpeg', 0.9));
      } catch (e) {}
    }
    return out.join('|');
  }
  // fotka v správe, ktorá ešte nie je stiahnutá alebo dokreslená
  function missing(row) {
    var icon = row.querySelector('[data-icon="media-download"]');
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
  function click(n) { ['mousedown', 'mouseup', 'click'].forEach(function (e) { n.dispatchEvent(new MouseEvent(e, { bubbles: true })); }); }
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
    var head = main.querySelector('header span[dir="auto"]'), name = head ? head.textContent : '';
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
  // otvorí chat podľa názvu (ak je v zozname vľavo); true = je otvorený
  function open(name) {
    var want = String(name || '').trim().toLowerCase();
    var head = document.querySelector('#main header span[dir="auto"]');
    if (head && (!want || head.textContent.trim().toLowerCase() === want)) return true;
    var t = document.querySelectorAll('#pane-side span[title]');
    for (var i = 0; i < t.length; i++) if (t[i].getAttribute('title').trim().toLowerCase() === want) { click(t[i]); break; }
    return false;
  }
  // o kus vyššie (aby sa fotky stihli zobraziť); false = vyššie sa už nedá
  function up() {
    var n = scroller(); if (!n) return false;
    if (n.scrollTop <= 0) {          // úplne hore: WhatsApp niekedy ponúka načítať staršie z telefónu
      var bs = document.querySelectorAll('#main button, #main [role="button"]');
      for (var i = 0; i < bs.length; i++) if (OLDER.test(bs[i].textContent || '') && !bs[i].rdTried) { bs[i].rdTried = 1; click(bs[i]); return true; }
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
  window.rdwa = {
    paste: paste, composed: composed,
    scan: scan, open: open, up: up, down: down, pending: pending,
    title: function () { return chat; },
    oldest: function () { for (var i = 0; i < order.length; i++) if (by[order[i]].pre) return by[order[i]].pre; return ''; },
    take: function () { scan(); return JSON.stringify(order.map(function (id) { return by[id]; })); }
  };
})();
