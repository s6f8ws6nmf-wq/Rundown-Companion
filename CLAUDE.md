# Rundown Companion – poznámky pre vývoj

Používateľ píše po slovensky; odpovedaj po slovensky. Producent reality TV (NA NOŽE, HOTEL SK). Mac: 12" MacBook,
macOS 11.7 Big Sur → Electron 32.3.3. iPhone/iPad iOS 16+, sideload cez Sideloadly. Pozri aj skill `.claude/skills/macos-ios-apps`.

## Architektúra
- `web/` = jeden editor pre všetko (Electron okno, WKWebView v iOS, prehliadač). Platforma cez most `Host` (`web/host.js`):
  Mac `window.rdHost` (preload.js → ipc `rd:*` v main.js), iOS `webkit.messageHandlers.host` → `Host._reply`, prehliadač localStorage.
- `web/model.js` (UMD) – formát `.rundown` (JSON, `format: rundown-companion`, `version 1`), bloky scene/tmz/split/merge/band/note,
  `m` na zlučovanie (novší vyhráva), `toText`/`fromText` (textový formát pre Clauda/Groq), `checks`.
  **Kópia je v Timecode Loggeri (`src/rundown-model.js`) – pri zmene formátu skopírovať.**
- `web/print.js` – PDF vzhľad scenára; s `logs:true` tretí stĺpec LOG Z VÝROBY. Kópia v TC Loggeri `src/rundown-print.js`.
- `web/docx.js` – Word (OOXML ručne, poradie elementov rPr/pPr je dôležité). `web/ai.js` – Claude prompt, Groq (kontrola,
  `groqConvert` po častiach s čakaním na limit 429, `groqAdapt`), vzor z archívu `refText`.
- `web/importer.js` – PDF (pdf.js v `web/vendor/pdfjs`, načíta sa až pri potrebe), DOCX (vlastný ZIP + DecompressionStream),
  Pages (IWA/snappy – iba text, best effort), TXT/RTF.
- Archív: Mac = všetky `.rundown` v iCloud priečinku a podpriečinkoch (`Archív/`), iOS = priečinok vybraný raz
  (security-scoped bookmark) + Documents, prehliadač localStorage. `archiveList/Read/Save(/Open/Pick)`.
- iOS: `ios/` (XcodeGen, DocumentGroup + WKWebView, `PDFMaker` cez UIPrintPageRenderer). Swift sa lokálne nekompiluje –
  po pushi skontrolovať Actions (`** BUILD SUCCEEDED **`).

## Úskalia / želania
- Po zatvorení okna nepristupovať k `win.webContents` (pád „Object has been destroyed“) – id si uložiť vopred, watchFile odhlásiť (`unwatch`).
- App vyzerá moderne (nie ako scenár); ako scenár vyzerajú iba exporty. Svetlý/tmavý/auto.
- Claude nie cez API (iba kopírovať/vložiť a skill `skills/rundown-scenar`); Groq áno (kľúč šifrovaný lokálne, bez kľúčenky).
- Názvy exportov `NANOZE_<Nazov>_RRRRMMDD_HHMM` (`RD.fileBase`).
- `window.prompt` v Electrone neexistuje → `ask()`.
- Testy: `RDC_DIR` (priečinok projektov), `RDC_EXPORT_DIR` (exporty bez dialógov); Electron pod xvfb + CDP 9333.
- Aktualizácie (ako TC Logger): dialóg „Aktualizovať teraz“ → ZIP sa stiahne v appke s priebehom (`#updBox`), reštart; nikdy neotvárať prehliadač.
  Pôvodne: Mac sa aktualizuje sám (version.json `version` > package.json → ZIP z releases/latest na pozadí, výmena
  .app po ukončení cez skript, bez karantény → bez Gatekeepera; menu Automatické aktualizácie). Pri vydaní zvýš `version`
  v package.json aj version.json. iOS: `version.json.ios.build` > CFBundleVersion → toast „Stiahnuť“ (.ipa, Sideloadly) –
  zvýš `CURRENT_PROJECT_VERSION` v ios/project.yml aj `ios.build`. Inštalácia bez Gatekeepera: `install.sh` (curl).
- Vydanie: push na main → `.github/workflows/release.yml` (DMG x64/arm64, .ipa, GitHub Release).
