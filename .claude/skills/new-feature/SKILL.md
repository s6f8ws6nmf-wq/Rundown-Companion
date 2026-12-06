---
name: new-feature
description: Ako pridať do Rundown Companion nové tlačidlo, položku menu „+“, typ bloku/pásu, riadok v dispozíciách, voľbu exportu, záložku v Nastaveniach alebo AI funkciu cez Groq – tak, aby to vyzeralo a fungovalo ako zvyšok appky (Mac, Windows, iPhone, prehliadač, PDF, Word). Použiť pri každej novej funkcii alebo tlačidle v Rundown Companion.
---

# Nové tlačidlá a funkcie v Rundown Companion

Používateľ píše po slovensky, chce **jednoduché a prehľadné UI bez neporiadku**. Všetko je v `web/` (jeden editor pre Mac/Windows/iPhone/prehliadač).
Pred prácou si prečítaj `CLAUDE.md` v repozitári. Repozitár je **verejný** – žiadne skutočné mená, adresy serverov ani kľúče v kóde ani v testoch.

## 1. Tlačidlo
- Prvky sa robia cez `h(tag, attrs, ...deti)` (app.js) – `on*` = udalosti, `class`, `title`, `html`; `null`/`false` deti sa vynechajú.
  **Pozor:** `el.append(null)` (nie `h`) vypíše text „null“ → v `append` použiť `''` alebo `filter(Boolean)`.
- Ikona + text: `ico('názov', 'Text')`. Ikony = monochromatické SVG v `P` hore v app.js (path 24×24, stroke). **Žiadne emoji na tlačidlách.**
  Novú ikonu pridaj do `P`. Ak sa prvok vloží neskôr, zavolaj `icons(koreň)`.
- Každé tlačidlo má `title` (vysvetlenie po slovensky). Tlačidlá v rade rovnako veľké (`.mbtns`, `.btns`); hlavná akcia `class: 'pri'`.
- Prepínač medzi 2–3 možnosťami = segment `h('div', { class: 'seg' }, …)` s `button.on` (ako Svetlý/Tmavý/Automaticky, S výpismi/Bez výpisov/Iba výpisy).
- Windows: texty idú cez `wtx()` v `h()` automaticky (⌘ → Ctrl+, Finder → Prieskumník). Klávesové skratky píš s ⌘, pri kliknutí kontroluj `metaKey || ctrlKey`.
- Dialóg: `dialog(titulok, telo, wide)`, `closeDialog()`. Otázka namiesto `window.prompt` (v Electrone neexistuje):
  `await ask('Titulok', [{ label, ph, value }, { label, seg: [[hodnota, 'Text'], …], value }])` → pole hodnôt alebo `null`.
- Toast s vrátením: `toast('Hotovo.', { label: 'Vrátiť', fn: undo })`. Pred zmenou dokumentu `snapshot()`, po zmene `commit(objekt)`.

## 2. „+“ medzi položkami (plávajúce menu)
- Scenár: `insLine(d, i)` – lišta s `.ins/.insbar` sa ukáže pri prejdení myšou, na dotyk ťuk na `+`. Vkladá `insertBlock(d, i, typ, druh)`.
- Dispozície: `insRow(after, afterRow)` v `viewDispo` – riadok `tr.insr` s rovnakou lištou; položky v `DISPO_INS` ([druh, text, popis]).
  Vlastný riadok dispozícií = `x.rows[{id, after ('' / id scény / 'end'), time, text, who, shade, kind ('meal'|'break'|'note')}]` – nové pole pridaj aj do `normDispo` v model.js, inak sa po uložení stratí.
- **Nedávaj „+“ do pravého stĺpca riadkov** – používateľ ho chce iba v plávajúcom menu medzi položkami.

## 3. Nový typ bloku / pásu a farby
- Typy v `RD.BLOCK_TYPES` (model.js). Pás s vlastnou farbou = `type 'band'` + `b.color` (`RD.BAND_KINDS`: dot = DOTÁČANIE, pred = PREDTÁČANIE);
  farba `RD.bandColor(b)`, štítok `RD.bandLabel(b)`.
- Farby, ktoré si používateľ mení v Nastaveniach › Scenár › Farby blokov: `RD.BLOCK_COLORS` + `blockColorsCard()` + `applyBlockColors()`
  (CSS premenné `--kľúč` a `--kľúč-s`) – v PDF `print.js` (`blockCss`, inline štýl), vo Worde `docx.js` (`BC/BT`, `RD.bandColor(b).slice(1)`).
- Každý nový typ musí ísť: editor (`blockEl`, `tools`), bočný panel (`.so`), PDF (`print.js` `blockRow`), Word (`docx.js`), text pre Clauda (`toText/fromText`),
  dispozície (`programOf` SKIP), zlučovanie (`RD.merge`). **Formát mení iba Rundown Companion** – po zmene model.js/print.js skopírovať do
  Timecode Loggera (`src/rundown-model.js`, `src/rundown-print.js`) a do `skills/rundown-scenar/scripts/rundown-model.js`.
- Polia z Timecode Loggera (`log`, `prod`, `status 'cut'`, pole `tcl-chg`, `fromLogger`, blok `slate`) nikdy nemazať.

## 4. Export s voľbami
- Najprv otázka čo (`openExport(start)` – krok 1), potom formát a voľby (krok 2). Voľby ako `seg`, predvolená prvá.
  Funkcia exportu berie objekt volieb (`RDDisp.html(p, { lists: 'with'|'without'|'only' })`, rovnako `xlsx`).
- PDF: HTML + CSS → `Host.exportPdf({ html, name, watermark, footer })` (Mac printToPDF, iOS PDFMaker). Tabuľky v PDF: `body{padding:0 1px}`
  (inak sa stratí pravý okraj tabuľky), `tr{break-inside:avoid}`, nevynucovať novú stranu pre každý deň (zbytočne veľa strán).
- Názov súboru `RD.fileBase(p)` (`NANOZE_<Nazov>_RRRRMMDD_HHMM`), varianty s príponou (`_DISPOZICIE`, `_VYPISY`).

## 5. Nastavenia
- `openSettings()` = záložky ako v Timecode Loggeri (`TABS`: Všeobecné, Scenár, Súbory a cloud, Dispozície, AI). Novú kartu daj do správnej záložky,
  nie na koniec dlhého zoznamu. Karta = `h('div', { class: 'card' }, h('h3', {}, 'Názov'), h('p', { class: 'note-s' }, 'Čo to robí'), …)`.
- Uloženie: `Host.prefSet({ key, value })`, načítanie pri štarte v bloku `Host.prefGet` na konci app.js. Kľúče (API) sa šifrujú v main.js – nikdy do repozitára,
  nikdy do kľúčenky macOS.

## 6. AI (Groq) – zadarmo, Claude nie cez API
- Pomocníci v `web/ai.js`: `groqText(key, model, system, user, { max, onWait })` (čaká na bezplatný limit 429), JSON odpoveď vytiahni `jsonOf`.
- Výsledky, ktoré stoja čas (napr. anotácie archívu), ukladaj lokálne (localStorage, kľúč podľa cesty + mtime), počas práce ukazuj priebeh („3 / 12“).
- Bez kľúča: toast „zadajte ho v Nastaveniach“. Nič sa neodošle bez kliknutia.
- **Bezplatný Groq má limit ~7000 vstupných tokenov za minútu aj na jednu požiadavku** (slovenčina ≈ 2,5 znaku na token). Dlhý text posielaj
  po častiach (≤ 9000 znakov + krátka hlavička), pri `e.tooLong` (413) časti zmenši, ako `groqCheck`. Celý scenár naraz neposielať.

## 7. Overenie (bez Macu)
- Prehliadač: `python3 -m http.server 8777` v `web/`, Playwright: localStorage `rd.doc` = `RD.serialize(projekt)`, sieť cez mock `Host.http`.
  Uloženie je oneskorené → pred kontrolou `localStorage` počkaj ~1,5 s. Screenshot pri 1250 px aj 390 px, pozri ho (nie iba čísla).
- Electron: `HOME=<tmp> RDC_DIR=<tmp> xvfb-run electron . --remote-debugging-port=9333` + `connectOverCDP`.
- PDF: vyrenderovať `page.pdf`, `pdftoppm -r 60 -png`, pozrieť strany. Konzola bez chýb.
- Vydanie: `package.json`, `version.json` (+ ios), `ios/project.yml`, `ios/NOVINKY.txt`, `CLAUDE.md`; push na main = release (Mac, Windows, iPhone).
  Pushnúť iba keď to používateľ dovolí; pred pushom `git pull --rebase` (na repozitári pracuje aj session TC Logger).
