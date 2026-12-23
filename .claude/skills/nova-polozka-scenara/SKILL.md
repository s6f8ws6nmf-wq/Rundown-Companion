---
name: nova-polozka-scenara
description: Vytváranie nových položiek do scenára a dispozícií v Rundown Companion (nové pole pod scénou alebo blok/dňom – napr. Komentár, Cliffhanger, PP, rekvizity, cieľ). Použiť vždy, keď používateľ chce „pridať do scenára položku/pole“, aby nič nevypadlo (uloženie, zlúčenie, editor, dispozície, PDF, Word, export, import, preklady).
---

# Nová položka v scenári / dispozíciách

Pred prácou `CLAUDE.md`. Pri nejasnosti sa spýtaj iba na to, čo mení výsledok: pod čím má byť, či ide do exportov, či sa dá vypnúť.

## 1. Rozhodni, kde bude uložená
- Jednoduchá hodnota scény (text) → pole bloku `b.xxx` (vzor `b.cliff`, `b.goal`).
- Niečo, čo píše aj iný človek / na inom zariadení (komentáre) → vlastný zoznam na projekte `p.xxx[{id, at, m, del}]`
  so zjednotením podľa id (vzor `p.comments`, `mergeComments`); zmena bloku inak prepíše cudzí zápis.

## 2. Kontrolný zoznam
1. `web/model.js`: `normalize` (inak sa po uložení stratí), `newBlock`, `merge`, export nových funkcií v `return` na konci.
2. Prenos: `toText`/`fromText` (text pre AI), `linkSync` (scenár ↔ dispozícia), `mergeImported` v app.js, `translatedDoc` (preklad).
3. Editor: `blockEl`/`viewDay` (scenár), `viewDispo` (riadok programu aj karta dňa); po zmene `commit(objekt)`, pred zmazaním `snapshot()` + toast „Vrátiť“.
4. Zapnutie/vypnutie: tlačidlo v lište alebo pref v localStorage; vypnuté = nič nezaberá miesto.
5. Exporty: `web/print.js` (PDF, náhľad, iPhone), `web/docx.js`, `web/disp.js` (oba dizajny, Excel); voľba v `openExport`.
   Interné veci (poznámky, komentáre) sa predvolene NEexportujú.
6. iPhone: editor (ceruzka) používa `web/`; natívne zobrazenie `ios/Resources/doc.html` a zápis `rdApply` – skontroluj, či pole zachová.
7. `web/i18n-data*.js` (en, cs, de, hu, pl). Po slovensky „nakrúcať“, nikdy „natáčať“.
8. TC Logger má kópiu `model.js` – nové pole by zahodil; uveď to v `CLAUDE.md`.

## 3. Vzhľad
Nenápadné, bez emoji (ikony zo sady `P` v app.js), farba podľa významu; over svetlý aj tmavý režim a šírku 560 px.
Do hornej lišty pridávaj iba tlačidlo s ikonou (text skracuje názvy modulov).

## 4. Overenie a ukážka
Electron cez Playwright `_electron` + `RDC_DIR` s vymysleným scenárom (`xvfb-run`): vyplniť → uložený súbor → vypnúť → PDF/Word s voľbou aj bez.
Používateľ chce UI vidieť: pošli screenshot (`SendUserFile`). Vydať až na jeho pokyn.
