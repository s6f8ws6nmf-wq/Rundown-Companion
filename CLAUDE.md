# Rundown Companion – poznámky pre vývoj

Používateľ píše po slovensky; odpovedaj po slovensky. Producent reality TV (NA NOŽE, HOTEL SK). Aj Windows verzia (Electron win32 x64). Mac: 12" MacBook,
macOS 11.7 Big Sur → Electron 32.3.3. iPhone/iPad iOS 16+, sideload cez Sideloadly. Pozri aj skill `.claude/skills/macos-ios-apps`.

## Architektúra
- `web/` = jeden editor pre všetko (Electron okno, WKWebView v iOS, prehliadač). Platforma cez most `Host` (`web/host.js`):
  Mac `window.rdHost` (preload.js → ipc `rd:*` v main.js), iOS `webkit.messageHandlers.host` → `Host._reply`, prehliadač localStorage.
- `web/model.js` (UMD) – formát `.rundown` (JSON, `format: rundown-companion`, `version 1`), bloky scene/tmz(=PLAYOUT)/split/merge/band/sync/note,
  scéna má aj `note`, `fields[{label,text}]`, `people` (id postáv); split má `crews[{id,name,who,cams,sound,people,notes}]`;
  projekt `season`/`episode` (`epCode` → S03E05 / SxxExx), postavy `host` (moderátor, pamätá sa v localStorage `rd.hosts.<RELÁCIA>`), `videos`,
  `m` na zlučovanie (novší vyhráva), `toText`/`fromText` (textový formát pre Clauda/Groq), `checks`.
  **Kópia je v Timecode Loggeri (`src/rundown-model.js`) – pri zmene formátu skopírovať.**
- Blok `slate` = KLAPKA (žltá `#F5C400`, Nastavenia › Farby blokov): `tc`, `title`, `cams`, `text` (poznámka), `src` (id zápisu v TC Loggeri),
  `fromLogger`. Vkladá ho Timecode Logger za scénu, kde sa klapka zalogovala; v PDF/Worde jeden žltý riadok.
- Z Timecode Loggera: `status 'cut'` = scéna zrušená na výrobe (sivá, prečiarknutá, štítok ZRUŠENÁ – ostáva), pole `fields {id:'tcl-chg',
  label:'ZMENA NA VÝROBE'}` (čo sa zmenilo), `fromLogger` (nová scéna z výroby), `log`, `prod`. Nikdy nemazať.
- Fotky: `media[].crop = {r (pomer, 0 = celá), x, y (0–1 posun), z (priblíženie)}`, bez `crop` = automaticky (`RD.cropOf`: 1 fotka celá,
  viac = 110:76 zo stredu). `RD.cropRect` = výrez v pixeloch (docx canvas); v appke/PDF CSS cover + object-position + scale (rovnaký výsledok).
- Dispozície: `web/disp.js` (`RDDisp`) – `p.dispo` (`normDispo` v model.js): hlavička, kontakty, základňa, dni (`dayId` = deň scenára
  alebo vlastný deň), odchody (zraz = príchod − jazda, príchod = začiatok výroby − rezerva), vlastné riadky (`after` = id scény/''/'end'),
  návrat, ubytovanie (ďalší deň vyráža z neho). `crew`/`cars`/`hotels` (pamätajú sa v `rd.dispo.<RELÁCIA>`), deň `stay{crewId:hotelId}`,
  odchod `car` + `crew[]` → vyráža sa z hotela, kde spali (rôzne hotely = `mixed` POZOR); `lodgingOf` zoskupí `stay` podľa hotela. Trasy: Nominatim (1 req/s, User-Agent) + OSRM, cache v localStorage `rd.geo`/`rd.route`;
  v cloude sú tieto hosty blokované → testovať s mock `Host.http`.
  Voliteľne Mapy.com (bezplatný kľúč, pref `mapy`, `RDDisp.setMapyKey`; geocode + routing `api.mapy.com/v1`, pri chybe kvóty späť na OSM).
  Našepkávač adries `RDDisp.suggest` (Mapy.com `/v1/suggest`, bez kľúča Photon photon.komoot.io – OSM, Nominatim na to nesmie) →
  `attachSuggest` pri poliach s `o.place`; `dispoRedraw` počas písania do takého poľa čaká na blur (inak zavrie ponuku).
  Pref `mapy` = {key, use: 'osm'|'mapy'}. Google Mapy nie (vyžadujú kartu). Ručný zraz → príchod = zraz + jazda (`late` = meškanie oproti začiatku − rezerva).
  Adresár: súbor v iCloud priečinku `<RELÁCIA>/adresar.json` + `adresar.json` („zapamätať“), Host `sharedRead/sharedWrite`
  (Mac projectsDir, iOS priečinok archívu alebo Documents, prehliadač localStorage); kópia v prefs `dir.<RELÁCIA>`/`dirAll`.
  {crew[{id,role,name,phone,email,m}], places[{id,name,addr,m}], gone{id:ts}} – `dirMerge` (novší m, tombstones), `dirLoad/dirSave/dirPut/dirKeep/dirDrop`, `openDir()`.
  Online dispozície: `D.online {path,url,at}` – `Host.renderPdf` (Mac `makePdf`/ipc rd:renderPdf, iOS PDFMaker → base64) → WebDAV PUT
  do Nextcloudu pod stálym menom, verejný odkaz cez OCS shares (shareType 3); `onlineSoon()` po uložení (20 s, iba pri zmene HTML).
  Import dispozícií: `web/dispimport.js` (`RDDispImport.read`) – XLSX (vlastné čítanie sheet1 + sharedStrings, dátumy/časy podľa numFmt)
  a PDF (pdf.js cez `RDImport.loadPdfjs`; bunky podľa orámovania – tenké vyplnené obdĺžniky alebo čiary, inak riadky a medzery) → `interpret`
  (Relácia/Termín/Miesto/Odchod z, kontakty, ŠTÁB/AUTÁ/UBYTOVANIE, červený text, dni = riadok pred hlavičkou dátum/čas/Výkon/Zodpovedný).
  Výsledok `D.imported {name, days[{label,date,rows[{time,text,sub,who}]}]}` = karta „Importované dispozície“, „Vložiť do dňa“ → vlastné riadky. Staré .xls nie (uložiť ako .xlsx).
  Vzhľad dispozícií ako scenár: `themed()` nahradí #3B4D6B farbou `RD.themeColor`, Excel fill `XC`. Export `html()` (PDF) a `xlsx()` (cez `RDDocx.zip`).
- PP a rekvizity = polia scény `b.props` / `b.pp` (text formát `rekvizity:` / `pp:`; staré riadky „PP:“ v poznámke presunie `moveNoteLists`) (`RD.noteItems`, `RD.sceneLists` aj postavy zo scén, `RD.usesText`),
  výpisy na konci dispozícií (`RDDisp.listsOf`, `D.lists`). Staré `p.props` sa pri načítaní presunú do poznámky scény.
  Termíny: `daysEditor()` (Úvod a hlavička aj Dispozície) – výrobné dni = dni scenára (označenie, pomenovanie = d.title, dátum z `miniCal`);
  export: `RD.headerRows(p)` – riadok VÝROBA = dni s dátumami (`RD.prodText`), keď nejaký deň má dátum.
  Adresár postáv: `dir.*.people` (rovnaký adresar.json, s fotkou a videami), `pplDirChk/pplDirPick/pplDirSoon`, `openDir('people')`.
  Export/Import: najprv otázka čo a kam (`openExport` kroky, `askImport`).
  iOS PDF: UIPrintPageRenderer zahodí odkazy → host.js `markLinks` vloží neviditeľné značky qzS<n>q/qzE<n>q, PDFMaker ich nájde (PDFKit) a pridá link anotácie.
  `RD.merge` zlučuje aj `people` (podľa id, `gone`) a `lists` – inak zmizli postavy pridané na druhom zariadení a odškrtli sa v scénach.
  Bývalé rekvizity `p.props` (`RD.propsList`), vedľajšie postavy `q.minor`, avatar `RD.photoOf`.
  Zmazané dni/bloky v `p.gone` (inak ich `merge` so staršou kópiou vráti).
- `web/print.js` – PDF vzhľad scenára; s `logs:true` tretí stĺpec LOG Z VÝROBY. Kópia v TC Loggeri `src/rundown-print.js`.
- `web/docx.js` – Word (OOXML ručne, poradie elementov rPr/pPr je dôležité). `web/ai.js` – Claude prompt, Groq (kontrola,
  `groqConvert` po častiach s čakaním na limit 429, `groqAdapt`), vzor z archívu `refText`.
- `web/importer.js` – PDF (pdf.js v `web/vendor/pdfjs`, načíta sa až pri potrebe); `pdfLayout` + `layoutToProject` = import
  scenára z PDF bez AI podľa farieb (navy 3B4D6B, tmavý pás 4A4E57, červená B01C1C, štáb A/B, sivý pravý stĺpec) a stĺpcov,
  sleduje CTM (Chromium PDF z appky má transformácie) – funguje pre staré scenáre aj PDF exporty z appky; DOCX (vlastný ZIP + DecompressionStream),
  Pages (IWA/snappy – iba text, best effort), TXT/RTF.
- Knižnice: Mac `iCloud/Rundown Companion/<RELÁCIA>/` (relácia = knižnica, ako strom v TC Loggeri), prehliadač projektov
  (`viewProjects`, ⇧⌘O), ipc `rd:libTree/libCreate/openHere/newHere/moveToLibrary`. Archív = pravý vysúvací panel (`toggleArc`).
- Nextcloud: prihlásenie server + meno + heslo (WebDAV `remote.php/dav/files/<user>`, heslo šifrované v prefs `nc`), aj verejný odkaz.
  Do repozitára nedávať skutočné adresy serverov ani mená (repo je verejné).
- Zdieľanie (skill `share-server`): `share.js` – HTTP server v Macu (port 8790) + cloudflared quick tunnel (binárka
  sa sťahuje v release.yml do `vendor/cloudflared`, pribalí `scripts/pack.js`). Odkazy `/s/<token>` v `userData/shares.json`:
  celý scenár (úpravy → editor s `Host.kind='remote'`, POST + `RD.merge`) / deň / scéna (iba čítanie, `web/share.html`,
  `viewer.js`, živo cez SSE) / dispozície (`scope:'dispo'`, share.js posiela iba polia blokov pre program – bez textov
  scén a fotiek; viewer kreslí `RDDisp.html`). UI `openShare()` (tlačidlo Zdieľať). Nastavenia: predvolené štítky novej scény (`sceneDef`),
  Nextcloud + obľúbené priečinky (`ncFav`).
- Archív: Mac = všetky `.rundown` v iCloud priečinku a podpriečinkoch (`Archív/`), iOS = priečinok vybraný raz
  (security-scoped bookmark) + Documents, prehliadač localStorage. `archiveList/Read/Save(/Open/Pick)`.
- iOS: `ios/` (XcodeGen, DocumentGroup + WKWebView, `PDFMaker` cez UIPrintPageRenderer). Swift sa lokálne nekompiluje –
  po pushi skontrolovať Actions (`** BUILD SUCCEEDED **`).

## Úskalia / želania
- Po zatvorení okna nepristupovať k `win.webContents` (pád „Object has been destroyed“) – id si uložiť vopred, watchFile odhlásiť (`unwatch`).
- App vyzerá moderne (nie ako scenár); ako scenár vyzerajú iba exporty. Svetlý/tmavý/auto.
- Claude nie cez API (iba kopírovať/vložiť a skill `skills/rundown-scenar`); Groq áno (kľúč šifrovaný lokálne, bez kľúčenky).
- Názvy exportov `NANOZE_<Nazov>_RRRRMMDD_HHMM` (`RD.fileBase`). Záhlavie = `p.watermark`, päta = `p.footer`
  (prázdna = názov dokumentu, `RD.footerText`), vpravo STRANA x z y – main.js footerTemplate, docx footer, iOS PDFMaker.
- `window.prompt` v Electrone neexistuje → `ask()`.
- Vkladanie medzi bloky `insLine` (hover lišta, na dotyk ťuk na +), presúvanie `startDrag` (pointer events, úchyt `.grip`).
- Testy: `RDC_DIR` (priečinok projektov), `RDC_EXPORT_DIR` (exporty bez dialógov); Electron pod xvfb + CDP 9333.
- Aktualizácie: ponúknutá verzia = tag posledného GitHub Release (api.github.com …/releases/latest), nie iba version.json
  (ten sa zmení hneď po pushi, ZIP až o 3–5 min → inak sa nainštalovala stará verzia a appka sa pýtala dookola).
  Pred výmenou sa overí verzia v stiahnutom balíku; skript píše `userData/update.log`, nedokončená aktualizácia (`prefs.updateTo`) sa ohlási pri štarte.
- Aktualizácie (ako TC Logger): dialóg „Aktualizovať teraz“ → ZIP sa stiahne v appke s priebehom (`#updBox`), reštart; nikdy neotvárať prehliadač.
  Pôvodne: Mac sa aktualizuje sám (version.json `version` > package.json → ZIP z releases/latest na pozadí, výmena
  .app po ukončení cez skript, bez karantény → bez Gatekeepera; menu Automatické aktualizácie). Pri vydaní zvýš `version`
  v package.json aj version.json. iOS: `version.json.ios.build` > CFBundleVersion → toast „Stiahnuť“ (.ipa, Sideloadly) –
  zvýš `CURRENT_PROJECT_VERSION` v ios/project.yml aj `ios.build`. Inštalácia bez Gatekeepera: `install.sh` (curl).
- Vydanie: push na main → `.github/workflows/release.yml` (DMG x64/arm64, .ipa, GitHub Release).
- Pás a Poznámka idú v editore cez rovnakú cestu ako scéna (všetky polia, odznak PÁS/POZNÁMKA, bez riadku štábu).
  `RD.sceneLike(b)` = pás/poznámka s vyplnenými poľami scény → v PDF/Worde riadok ako scéna (bandx/notex), inak starý pruh.
  Farby: `RD.BLOCK_COLORS` {tmz fialová, band červená, note sivá}, `RD.setBlockColors`/`blockColor`, pref `blockColors`,
  v appke CSS premenné `--tmz/--band/--note` (`applyBlockColors`), v PDF `blockCss()` v print.js, vo Worde `BC/BT`.
- Windows: rovnaký main.js (`WIN`/`MAC`): iCloud = `%USERPROFILE%\iCloudDrive` (iCloud pre Windows), inak Dokumenty; bez app menu
  (O aplikácii/aktualizácie v Pomoci, Nastavenia v Súbore), `CmdOrCtrl`, `setRep` (setRepresentedFilename iba Mac), single instance
  + `second-instance` (dvojklik na .rundown), `pickFile`/`openUrl` cez pathToFileURL/fileURLToPath. preload `platform`, `icloud` (ipc `rd:info` sync)
  → app.js `WIN`/`wtx()` v `h()` prepíše ⌘→Ctrl+, „na Macu“→„v počítači“, Finder→Prieskumník, iCloud→priečinok projektov (keď nie je iCloud).
  Build: release.yml job `windows` (windows-latest): `node scripts/pack.js x64 win32` (icon.ico, cloudflared-x64.exe), ZIP
  `Rundown-Companion-Windows.zip` (priečinok „Rundown Companion“, pre aktualizácie) + Inno Setup `build/windows.iss` → `Rundown-Companion-Windows-Setup-v<verzia>-b<build>.exe`
  (per-user `%LOCALAPPDATA%\Programs`, asociácia .rundown v HKCU, jazyk sk/cs fallback). Aktualizácia `installUpdateWin`: tar/Expand-Archive,
  PowerShell skript počká na koniec procesu, robocopy /E, spustí exe; log `userData/update.log`. Exe nie je podpísané (SmartScreen).
- Zdieľanie s úpravami pre každý rozsah: share.js `writeBack` – deň/scéna/dispozície zapíšu iba svoju časť (+ postavy; pri dispozíciách aj názvy/dátumy dní);
  editor s `data.scope` otvorí rovno deň/scénu/dispozície, `body.rscope` skryje bočný panel.
- Produkcia › Výpisy (`viewLists`, view 'lists') – rekvizity/PP/postavy z `RD.sceneLists` (scény, playout, pás/poznámka ak sceneLike).
- Tlačidlo play (videá postáv): plný červený kruh #E53935 s veľkým zaobleným bielym trojuholníkom podľa vzoru používateľa – `playSvg` v app.js a `PLAY` v print.js majú rovnaký path; trojuholník musí byť zvisle presne v strede, pri zmene overiť screenshotom.
- Priečinok projektov (Mac/Windows): pref `projectsDir` (Nastavenia › Priečinok projektov, `projDirCard`) > iCloud > Dokumenty; ipc `rd:projDir/projDirPick/projDirReset`,
  pri zmene `copyMissing` (iba .rundown/.json, neprepisuje, nemaže), koreň cloudu bez scenárov → podpriečinok „Rundown Companion“, udalosť `projdir`
  → app.js `CLOUD` (texty iCloud → „priečinok projektov“). Test bez dialógov: `RDC_PICK_DIR` (+ automaticky Skopírovať).
- Poslať knižnicu: `.rundownlib` = ZIP (vlastný zipMake/zipRead v main.js cez zlib, UTF-8 mená) s `rundown-library.json` (manifest) + `<RELÁCIA>/…` (.rundown, adresar.json).
  ipc `rd:libExport` (save dialog, Plocha) / `rd:libImport` (base64) → `importLib`: rovnaké id scenára = `RD.merge`, adresar.json = `mergeDir`, inak nové súbory;
  dvojklik/argv/open-file → `openLibFile` → udalosť `libImported`. UI: Projekty › Poslať knižnicu / Pridať prijatú knižnicu, drop .rundownlib.
  Asociácia: Info.extra.plist (UTI sk.creativision.rundownlib), windows.iss (HKCU .rundownlib; súbor s BOM kvôli diakritike). iOS zatiaľ nie.
- Nextcloud synchronizácia (Mac/Windows): `sync.js` (`createSync`) v main procese – páry: koreň (pref `ncSync.root`, predvolene /Rundown Companion) ⇄ projectsDir
  + `ncSync.libs[{remote,name}]` (zdieľané knižnice od kolegov ⇄ projectsDir/<name>, koreň ich lokálne preskočí). Súbory *.rundown + adresar.json.
  Stav `userData/ncsync-state.json` {pair:{rel:{etag,sig(mtime:size)}}}; obe strany zmenené → `RD.merge` / zlúčenie adresára; zmazané na jednej strane a nezmenené
  na druhej → zmaže (Nextcloud kôš / `userData/Nextcloud-kos`). Spúšťa sa pri štarte, každú minútu, 4 s po uložení, po zmene prefs `nc`/`ncSync`.
  Heslo z prefs `nc` (dec). UI `ncSyncCard`, `ncPickFolder` (ipc `rd:ncFolders`), udalosť `ncsync`. Test: mock WebDAV server v Node (PROPFIND/GET/PUT/MKCOL/DELETE, ETag).
- `RD.merge` – OPRAVENÉ: `other` sa určoval porovnaním kópie (`out === mine` nikdy neplatilo) → keď bola vlastná kópia novšia, zmeny druhej strany sa ignorovali.
  Kópia modelu v TC Loggeri má rovnakú chybu – pri ďalšej synchronizácii skopírovať model.js.
- Skill `.claude/skills/new-feature` – postup pre nové tlačidlá a funkcie (h/ico, seg, ask so `seg`, plávajúce „+“, typy pásov, export s voľbami, záložky Nastavení, Groq).
- Dispozície PDF kompaktné (7,5 pt, bez novej strany pre každý deň, `body{padding:0 1px}` = pravý okraj tabuľky). `RDDisp.html/xlsx(p, { lists: 'with'|'without'|'only' })`,
  voľba v exporte (`openExport('dispo')`, `dispoListsMode`), `listsOf(p, all)`. V programe: čas zrazu/príchodu/konca priamo v tabuľke (`timeIn` → g.time/g.arrive/x.end),
  čas scény = `b.time` (spoločný so scenárom). Plávajúce „+“ `insRow` (`DISPO_INS`): riadok `kind` meal/break (sivý) / note (farba poznámky scenára, `.dnote`, v PDF `noteCss`).
- DOTÁČANIE / PREDTÁČANIE = pás `b.color` 'dot'/'pred' (`RD.BAND_KINDS`, `bandColor`, `bandLabel`), farby v Nastaveniach (BLOCK_COLORS dot/pred), v menu „+“ scenára.
- „+“ pri postavách v scéne: `ask` so segmentom – predvolene vedľajšia postava (`minor`). `place.title` predvolene DOPLŇUJÚCE INFORMÁCIE (staré „KDE SME“ sa premenuje).
- Archív: hľadanie slov v celom texte scenárov (`arcText`, cache path|mtime, úryvky „DEŇ › scéna“), AI vyhľadávanie (`arcAiSearch`): `RDAI.groqAnnotate`
  (zhrnutie/problém/riešenie/položky, localStorage `rd.arcAI`) + `RDAI.groqArcSearch`. Tlačidlo „Archivovať tento“ zrušené (na želanie).
- Nastavenia = záložky (`TABS` v `openSettings`, posledná sa pamätá). Štart bez súboru → prehliadač Projekty (`createWindow(null,{isNew,browse})`, load `browse`),
  pref `start` = 'last' otvorí posledný scenár.
- Groq zadarmo má limit ~7000 vstupných tokenov za minútu aj na jednu požiadavku (413 „Request too large … ITPM“). `groqCheck` posiela hlavičku (max 2500 znakov) + dni po častiach ≤ 9000 znakov,
  pri 413 (`e.tooLong`) časti zmenší na polovicu, 429 čaká (`groqText`). Archív: anotácia max 12000 znakov (pri 413 iba `outline`), vyhľadávanie max 12000. Nové Groq funkcie písať rovnako.
- Vydávanie: používateľ chce, aby sa každá hotová zmena hneď pushla a vydala automaticky (push na main = release; zvýšiť verziu). Pred pushom git pull --rebase; počkať, kým dobehne predošlý release (concurrency ho inak zruší). Keď povie „počkaj / nevydávaj“, čakať na jeho pokyn.
- Projekty: vymazanie scenára = ikona koša na karte (nie pri otvorenom) → dialóg → ipc `rd:trashScenario` (iba .rundown v priečinku projektov, nie otvorený) → `shell.trashItem` (Kôš/Recycle Bin).
- Koniec dňa v scenári: rovnaké menu ako plávajúce „+“ (`insLine(d, n, true)`, trieda `.ins-end`, stále viditeľné) – farby tlačidiel podľa Farieb blokov (`.ins-tmz/band/note/dot/pred`).
- Úložisko knižníc (Mac/Windows): pref `storage` 'icloud' | 'nextcloud' (`storageCard`, ipc `rd:storageSet`, kopíruje chýbajúce súbory ako `setProjDir`). Druhý cloud = ZÁLOHA, vždy rovnaké súbory:
  icloud = projectsDir iCloud/Rundown Companion + sync.js do Nextcloudu (ak je prihlásenie); nextcloud = lokálny priečinok mimo iCloudu (`ncLocal`) + sync.js
  + `mirror.js` (OD 1.5.0 JEDNOSMERNÉ podľa existencie: hlavné úložisko rozhoduje, záloha sa prispôsobí – pozri 1.5.0 nižšie; `mergeText` zo sync.js, stav `userData/icloud-mirror-state.json`,
  zmazané → `userData/iCloud-kos`). Spúšťa sa pri štarte, každú minútu, po uložení (`backupSoon`), po stiahnutí z Nextcloudu. ipc `rd:backupNow/backupStatus`. '' = ako predtým.
  sync.js synchronizuje aj `serie.json` (novší `m` vyhráva).
- Archivovanie: ipc `rd:archiveMove` → `<projekty>/Archív/<RELÁCIA>/` (aj otvorený scenár – `moveScenario` prepne `st.file`), `rd:archiveRestore` späť do knižnice;
  libTree pridá pseudo-knižnicu Archív (`archive:true`). iOS/prehliadač: „Archivovať tento“ v paneli = kópia s novým id (`archiveScenario(null)`).
  Bočný panel „Scenár“ = view 'all' (všetky dni za sebou, `go` v ňom iba roluje k bloku). Archívny panel ukazuje aj otvorený scenár (`archiveList(true)`, štítok otvorený).
- Série: zdieľaný súbor `serie.json` (sharedRead/Write) {seasons[{id,num,year,eps[]}]}, Nastavenia › Archív (`seasonsCard`, `parseSeasons` – aj riadky z tabuľky Wikipédie).
  `seasonOf`: iná relácia než NA NOŽE / HOTEL SK → Nezatriedené; pole `season` scenára; názov podniku z `eps` v názve/mene súboru; inak najnovšia séria. Zoznam epizód nie je v repozitári (verejné) – používateľ ho vloží.
- Archív dispozícií: zdieľaný súbor `dispozicie-archiv.json` {items[{id (= id scenára), show, title, season, episode, at, p (`dispoOnly` – bez textov scén a fotiek)}], m};
  `archiveScenario` uloží aj dispozície (`archiveDispo`, jedna položka na scenár, novšia nahradí). UI `openDispoArc` (Dispozície › Archív): podľa sérií (`seasonOf`), Zobraziť (iframe `RDDisp.html`),
  PDF, Prevziať štáb a autá (doplní crew/cars/hotels/contacts), Archivovať tieto dispozície. sync.js/mirror.js ho synchronizujú (zjednotenie podľa id, novší `at`).
- Verzie (Mac/Windows) ÚSPORNE (používateľ nechce verzie po minútach): pri uložení `keepVersion(prev, prevSaved)` odloží PREDOŠLÝ obsah iba keď bol súbor naposledy uložený
  pred ≥ 2 h (nové sedenie) alebo posledná verzia je staršia ako 8 h; preriedenie: posledných 14 dní všetky, staršie 1 za týždeň, max 40 (`RDC_VERS_GAP` pre testy).
  `<projekty>/.verzie/<id>/<RRRRMMDD_HHMMSS>.rundown` (čas = kedy bol ten stav uložený) – skrytý priečinok: nie je v knižniciach, archíve, hľadaní ani v sync/záloh.
  ipc `rd:versions/versionCopy` (obnoví ako nový scenár s novým id). UI `openVersions` (ikona `clock` na karte v Projektoch, tlačidlo Verzie v Archíve) – AKTUÁLNA + STARŠIE,
  Zobraziť = `arcPreview` so štítkom STARŠIA VERZIA. Archivovať = ikona `archive` (nie `box`). Bočný panel Produkcia › Archív dispozícií (`openDispoArc`).
- Automatický archív: `autoArcSoon` po uložení (15 s) – dispozície vždy posledná verzia (`archiveDispo`, ak sa zmenili); iOS/prehliadač aj kópia scenára `archiveSave({replace:true})`
  pod stálym menom (`arcName`, localStorage `rd.arcNames`). `archiveList` zobrazí z rovnakého id iba najnovší súbor.
- Archív relácií: zoradenie `arcSort` 'season'|'year'|'name' (localStorage `rd.arcSort`), v skupine podľa čísla epizódy. Názov na karte = `epInfo(it)`: názov epizódy zo zoznamu série
  (`epMatch` → {s, i}, miesto v zátvorke ide do riadku nad názvom), inak titul scenára (nikdy názov súboru) + (S01E03) z polí scenára alebo poradia v zozname; „Názvy súborov“ (`rd.arcFiles`) ukáže aj súbor.
- 1.4.27 Priečinky (Mac/Windows, `main.js`): `01 Rundown/<názov scenára>/` (scenár + `<názov> – dispozície.pdf`, ipc `rd:dispoPdfBeside`, web `dispoPdfSoon` 30 s po uložení pri zmene),
  `02 Addressbook/` (adresar.json, `<RELÁCIA>/adresar.json`), `03 Archive/` (archív + importy, iOS tiež), `04 System/` (serie.json, dispozicie-archiv.json, archiv-epizody.json, .verzie).
  EXISTUJÚCE SÚBORY SA NEPRESÚVAJÚ (používateľ si ich preusporiada ručne) – všetko číta obe štruktúry: libTree = všetky scenáre mimo archívu/04 System zoskupené podľa `show`,
  archív = `03 Archive` + staré `Archív` (`isArchived`), web `sharedGet(nové, staré)`, verzie aj zo starého `.verzie`. Prvé uloženie → nový priečinok; zmena titulu premenuje priečinok
  (`renameScenarioFolder`, 8 s, iba vlastný priečinok v 01 Rundown). Archivovať = celý priečinok do 03 Archive (ak v ňom je jeden scenár), obnoviť späť. Knižnica = `prefs.web.libs` + show.
  sync.js/mirror.js prenášajú aj PDF dispozícií ako bajty (bez zlúčenia) a archiv-epizody.json.
- Bočný panel: Produkcia (Dispozície, Adresár štábu, Výpisy) / Scenár (Úvod a hlavička, Postavy, Scenár) / Archív (Archív postáv = adresár postáv, Archív relácií, Archív dispozícií).
  Hľadanie v scenári: pole `#findIn` v hornej lište (`#findWrap`, výsledky `#findPop` pod ním; telefón ≤760 px = lupa, `body.find-open` roztiahne pole cez lištu;
  `findQ`, `findHits`, `drawFind`, `showFind/openFind/closeFind`, ⌘F/Ctrl+F, menu Upraviť), bez diakritiky. Focus synchrónne v tape (iOS klávesnica).
  Otvorený scenár začína vo view 'all' (Scenár), na telefóne so zatvoreným panelom.
- Dispozície (1.4.27): štáb `c.days` (id dní dispozícií, prázdne = celý čas) + `c.note` → PDF/XLSX „iba: DEŇ …“ (`crewDays`); vlastný deň `addDispoDay` (Inštalácia/Deinštalácia/Cestovný/Iný, začiatok/koniec, dátum od suseda);
  „Zoradiť podľa času“ (`sortByTime`: `after` = posledná scéna s časom ≤ čas riadku), `normTime` berie aj „10“, „10h“, „1030“, „o 10.30“; „+ Aj do scenára“ / ikona filmu (`toScenario`) vloží scénu do dňa scenára.
  Bočný panel: dni dispozícií pod Dispozície (zbaliteľné, `sfold.dispoDays`, karta dňa `#dd-<id>`), Produkcia › Adresár lokácií = `openDir('places')`, `openDir('crew')`.
  Kontrola v dispozíciách = `dispoChecks`. Delenie štábu: dialóg predvyplní štáby z predošlého delenia. Moderátor má vlastnú kartu, nikdy nie vedľajší.
- 1.4.28: moduly v hornej lište `#mods` (`MODS`, `mod` v localStorage `rd.mod`, `modOf(view)`, `setMod`) – bočný panel kreslí iba menu modulu; telefón = lišta dole.
  Náhľad `openPreview` / `previewInto` (Mac skutočné PDF cez `Host.renderPdf` → blob iframe, inak srcdoc HTML). Knižnice: ipc `rd:libRename` (zmení `show` vo všetkých scenároch; otvorený cez udalosť `setShow`),
  `rd:scenarioSetShow`, ťahanie karty na knižnicu, zoradenie `projSort` (`rd.projSort`). `rd:tidyProjects` (dry/run): duplicity podľa id → `RD.merge` do najnovšej + Kôš, presun do `01 Rundown/<názov>/`,
  Archív → 03 Archive, adresáre → 02 Addressbook (mergeDir), serie/archív json → 04 System, .verzie → 04 System/.verzie; zdieľané knižnice (`ncSync.libs`) sa nemenia.
  Nastavenia knižnice: `04 System/kniznice.json` {libs:{RELÁCIA:{color,dispoColor,presColor,m}}} (sync.js/mirror.js, novší m), `applyLib(doc)` pri otvorení, `openLibSettings`, `libCard` (Nastavenia › Knižnica);
  model `dispoColor`/`presColor`, disp.js `dcol`. Koncept: `p.concept {m, sections[{id,title,items[{id,text,lvl}],photos}]}` (model normalize + merge podľa `concept.m`), view 'concept'.
  AI: `aiPrompt` (CLAUDE_RULES + koncept + postavy + dni + `aiRefs` = outline 3 posledných archívnych scenárov relácie), `aiCall` (pref `ai` {provider gemini|groq|openai, key, model, url}),
  „Vytvoriť cez AI“ → `RD.fromText` → náhľad → Schváliť / Prerobiť (PREDOŠLÝ NÁVRH + pripomienky). Tlačidlo Claude v lište skryté (Koncept › Skopírovať pre AI). Scenár lite `openLite` (AI JSON {id:[body]} alebo `liteQuick`),
  ipc `rd:saveBeside` (nový priečinok v 01 Rundown). Mapy.com kľúč prednastavený (`MAPY_KEY`, repo je súkromné).
  POZOR: repo je súkromné → aktualizácie v appke (raw.githubusercontent / releases/latest) bez prihlásenia nefungujú – treba verejný repozitár na vydania alebo token.
- PDF: `makePdf(html, watermark, footer, maxMB=15, slides)` – opakuje `makePdfOnce` so zmenšením fotiek, kým nie je pod limitom; `dayFooters` (pdf-lib) dopíše „DEŇ n názov“ k číslu strany
  podľa neviditeľných odkazov `https://rd.day/?l=` v hlavičkách dní (print.js `.rdm`). iOS to zatiaľ nemá.
- Nextcloud priečinok epizódy: `doc.nextcloud.dir`, predvolene `ncDefDir()` = /Rundown Companion/Podklady/<RELÁCIA>/<názov> (vytvorí `ncMkdirs` cez MKCOL pri prvom nahratí);
  nový scenár → `ncEpisodeSplash` (Vytvoriť a použiť / Vybrať existujúci / Neskôr).
- Castingová prezentácia (Casting › Prezentácia, view 'pres'): `p.pres {m, sub, slides[{id, kind title|text|people|photos, title, text, link, photos, people}]}` (model + merge podľa `pres.m`),
  `web/pres.js` (`RDPres.html/defaults/KINDS`) – snímky 1280×720 CSS px, farba `presColor`, vodoznak = relácia, postavy po 4 na snímku (fotka, play = videá, NEBUDE ÚČINKOVAŤ).
  PDF: `Host.renderPdf/exportPdf({slides:true, maxMB:10})` → main.js printToPDF 13,333 × 7,5 in bez hlavičky/päty; iOS PDFMaker `slides` = 960×540 pt bez okrajov (bez zmenšovania fotiek).
- Prihlášky (Casting › Prihlášky, view 'talent'): pref `talent {user, key (šifrovaný), url}`, `talentLogin` = všeobecné prihlásenie cez formulár s heslom (skryté polia ostanú, prvé textové pole = meno),
  cookies v `talentJar` (Host.http vracia `setCookie`, `location`, `redirect:'manual'`; iOS URLSession si cookies drží sám), `talentParse` = najväčšia tabuľka stránky, „Do postáv“ = `talentToPerson`
  (meno/priezvisko/vek/dátum narodenia podľa hlavičiek, ostatné stĺpce do popisu, fotka z riadku). Skutočnú stránku som nevidel – pri problémoch požiadať o názvy stĺpcov (nie heslo).
- Adresár postáv: `src` = podnik/epizóda (titul scenára), zoskupenie v `openDir('people')`. Prvé spustenie: `welcomeSplash` (pref `welcome`).
- Aktualizácie zo súkromného repozitára: token GitHub (fine-grained, iba čítanie) natvrdo v main.js (`GH_TOKEN`, `ghHead`, `ghSigned` = asset API s `Accept: application/octet-stream`,
  `redirect:'manual'` → podpísaná URL bez tokenu, `ghAssetUrl`) a v app.js pre iOS (`iosCheckUpdate`: HEAD na asset → `location`/`url`). version.json cez `/contents/version.json?ref=…` (raw).
  Token potrebuje Repository permissions › Contents: Read-only pre Rundown-Companion (iba Metadata → 403).
- 1.4.31 Prihlášky (Mac/Windows): talentová stránka sa otvára ako NORMÁLNA stránka v samostatnom okne (ipc `rd:talentOpen`, session `persist:talent` = prihlásenie ostáva),
  každá načítaná stránka → udalosť `talentPage` {html,url} → `talentTake` (tabuľka ≥ 2 riadky, nie prihlasovací formulár); „Načítať prihlášky“ = `rd:talentFetch` s cookies okna,
  pri prihlasovacej stránke otvorí okno; fotky `Host.http({partition:'talent'})`; `rd:talentLogout` vymaže session. Meno/heslo sa v appke už neukladá (iOS ostáva starý formulár).
  (Electron `net.fetch` s `redirect:'manual'` hádzal „Redirect was cancelled“.)
- 1.4.31 Upratať: počas presunov sa sync.js/mirror.js pozastavia (`pause/resume`), všetky odstránené staré cesty idú do `dropped(rels)` (state `_drop`) → v Nextclude/iCloud zálohe
  sa zmažú aj bez stavu synchronizácie (predtým sa stiahli späť = duplicity). PDF dispozícií sa presúva so scenárom (`moveWithPdf`).
- ☰ (`#btnSide`) iba pod 901 px; na širšej obrazovke je bočný panel vždy (na želanie).
- 1.4.32 Aktualizácie: `ghSigned` = `net.request` + udalosť `redirect` (ako TC Logger) – `net.fetch` s `redirect:'manual'` hádže „Redirect was cancelled“, preto sťahovanie aktualizácie vždy zlyhalo.
  Verzie ≤ 1.4.29 hľadali aktualizácie bez tokenu (súkromný repo → 404) → treba raz nainštalovať ručne. V cloude proxy odstraňuje hlavičku Authorization pre Electron → token sa tu nedá overiť (curl dostane prihlásenie od proxy).
- 1.4.33 Vydávanie: workflow už NEPOUŽÍVA artefakty Actions (plná kvóta úložiska → `upload-artifact` padal a vydania 1.4.31/32 nevznikli). Job `draft` vytvorí koncept vydania, mac/windows/ios
  nahrávajú súbory cez `gh release upload`, `release` ho zverejní (`--draft=false --latest`). Staré artefakty (8 GB) sa dajú zmazať v Settings › Actions; kvóta sa prepočítava 6–12 h.
- 1.4.33 Prezentácia: úvodná snímka má `addr`, `zoom`, `map` (JPEG data URL, výrez dlaždíc OpenStreetMap 800×600 + špendlík, `presMapRender` v app.js, `RDDisp.locate` = Mapy.com → OSM geokódovanie);
  v PDF `.map` vpravo dole s adresou.
- 1.4.34 Casting: view 'venue' (Údaje o podniku, `p.venue {m, fields[{label,value,note}]}`, merge podľa m), snímka kind 'info', `presAdd(k, after)`; menu Prihlášky › Postavy › Údaje › Prezentácia (adresár postáv z menu preč). Kľúče GROQ_KEY/VIMEO_TOKEN/MAPY_KEY natvrdo v app.js (súkromné repo); Vimeo zatiaľ bez použitia.
- 1.4.35 NOVÁ ŠTRUKTÚRA (koreň `RUNDOWN APPS`, `ROOT_NAME`; Nextcloud /RUNDOWN APPS): `00 SYSTEM` (serie/kniznice/archiv… json, `.verzie`), `01 LIBRARY/<KNIŽNICA>/<scenár>/{scenár.rundown, EXPORT/}` + `<KNIŽNICA>/ARCHIVE/<scenár>/` + `<KNIŽNICA>/CASTING/` (PDF prezentácií) + `library.json` {color, logo, stars, crew},
  `02 LOCATIONS/locations.json` (spoločné), `03 CREW/<KNIŽNICA>/crew.json`, `04 STARS/<KNIŽNICA>/stars.json` (stále postavy). Staré súbory sa NEPRESÚVAJÚ (používateľ ich presúva ručne) – libTree/archív čítajú oboje (`rundownFiles` hĺbka 4, `isArchived`, `isSystem`).
  Web číta/zapisuje `02 Addressbook/[<RELÁCIA>/]adresar.json` → main.js `addrCompose/addrSplit` ho rozdelí na locations/crew/stars (+ staré adresar.json ako záloha); `00 SYSTEM/x` sa pri čítaní vráti na `04 System/x`. Nová knižnica `rd:libCreate {name,color,logo,stars('' | '*' | knižnica),crew}`, `rd:libMeta`.
  Exporty: `exportDirOf` (<scenár>/EXPORT), `castingDirOf` (<knižnica>/CASTING), PDF dispozícií → EXPORT. sync.js/mirror.js prenášajú všetko v 00–04 (json, pdf, xlsx, docx, png, jpg; hĺbka 6). Prepínač knižníc `#libsw` v hornej lište (`drawLibSw`, `openLibPop`), tlačidlo „Upratať“ zrušené.
  TODO (ďalšie etapy): TC Logger (prístup ku knižniciam/scenárom, logy do EXPORT), scenár z prezentácie v Castingu a naopak, voľba zálohy (lokálne/iCloud) pri Nextcloude ako hlavnom úložisku, iOS, preklad do angličtiny (najnižšia priorita).
- 1.4.37 Casting: `<knižnica>/CASTING/<podnik>.presentation.json` (`castingSnap`, `castingSoon` 4 s po uložení; ipc `rd:castingSave/List/Read`; sync: novší `m`/súbor), nový scenár `pickCasting(show)` natiahne názov, miesto, postavy, venue, pres; `newPresentation()` = nový scenár s prezentáciou.
  Záloha pri Nextcloude: `prefs.web.backup {kind icloud|local|off, dir}`, `backupDir()`, ipc `rd:backupSet` (vynuluje stav zrkadla, aby sa nič nemazalo). iOS: sken do hĺbky 5, archív do `01 LIBRARY/<knižnica>/ARCHIVE` (`show`), adresár rozdelený vo webe (`addrComposeW/addrSplitW`, bez libTree) – Swift sa nekompiloval, skontrolovať Actions.
- 1.4.40 Prihlášky: automatické prihlásenie v okne stránky – `userData/talent-cred.json` (meno/heslo/TOTP kľúč šifrované `safeStorage` = macOS kľúčenka, inak `enc`), ipc `rd:talentCredGet/Set/Clear/TotpTest`;
  `talentAuto(wc)` po každom `did-finish-load` vyplní prihlasovací formulár a pole na kód (`FILL_JS`, TOTP `totpCode` RFC 6238, aj otpauth://), max 3 pokusy za 3 min (kvôli zamknutiu konta). iCloud kľúčenku Electron čítať nevie; SMS/push sa nedá automatizovať.
- Lokálne vydanie bez Actions (keď GitHub zastaví buildy kvôli platbe): na Macu `scripts/release-local.sh [--ios]` (potrebuje `gh auth login`); Mac DMG/ZIP (+ .ipa), Windows ostáva z posledného behu Actions. Pred ním push na main a zhodné verzie v package.json aj version.json (POZOR: package.json zvyšovať vždy spolu s version.json – raz zostal na 1.4.38 a vydania mali zlé číslo).
- 1.4.69 Knižnice: JEDINÉ usporiadanie `01 LIBRARY/<knižnica>/<scenár>/` a `01 LIBRARY/<knižnica>/ARCHIVE/<scenár>/`. `isArchived` = ktorýkoľvek priečinok cesty ARCHIVE/Archív/03 Archive (`ARC_SEG`),
  knižnica = priečinok v 01 LIBRARY (`libNameOf` – archivovať/obnoviť podľa priečinka, nie podľa `show`). `tidyProjects`: duplicity podľa id (novší `m`), všetko mimo kanonického miesta do vlastného priečinka
  (s EXPORT a PDF dispozícií), .bak → `00 SYSTEM/.zalohy`, staré adresar.json → 02/03/04 (addrCompose/addrSplit), prázdne priečinky (aj staré 01 Rundown, 03 Archive, Archív) preč.
  `writeAtomic` robí zálohu do `00 SYSTEM/.zalohy/<cesta>.bak` (nie vedľa súboru). Test: Playwright `_electron` + `RDC_DIR` (bez xvfb-run nejde).
- 1.4.70 iCloud zástupné súbory: na Big Sur iCloud nahradí súbor iba v cloude skrytým `.<meno>.icloud` → sync.js/mirror.js ho brali ako zmazaný a MAZALI druhú stranu.
  `cloudph.js` (`ph(name)`, `fetch(file)` = `brctl download`): localList/list ich zaznamenajú do `ph` a preskočia, `rundownFiles` požiada o stiahnutie. Poistka `noDel`: ak by sa naraz mazalo
  > max(5, 20 % stavu) súborov pravidlom „zmazané na jednej strane“, nemaže sa nič (hlásenie v stave). `dropped` (Upratať, presuny, mazanie v appke) poistka neblokuje. Test: mock fetch do createSync.
- 1.4.71 Aplikácia Nextcloud (desktop klient): `ncClientCfg` číta `nextcloud.cfg` (Mac ~/Library/Preferences/Nextcloud, Win %APPDATA%\\Nextcloud, test `RDC_NCCFG`), `ncClient()` nájde lokálny priečinok
  pre `/RUNDOWN APPS` (`ncRemoteRoot`, rovnaký server). Úložisko `storage 'ncapp'` (`useNcApp`, `prefs.web.ncAppDir`): projectsDir = priečinok klienta, `syncOn()` false (WebDAV sync appky vypnutý),
  záloha (mirror) zostáva voliteľná. `ncClientCheck` pri štarte raz upozorní na súbeh (`ncAppAsked`). `copyMissing` hĺbka 6 aj pdf/png/jpg/xlsx/docx. UI: storageCard tretia voľba, ipc `rd:ncClient`.
- 1.4.72 Log a Pomoc: `logger.js` (ako TC Logger, `~/Library/Logs/Rundown Companion/app.log`, rotácia 4 MB, maskuje kľúče/tokeny), `log` v main.js; obal `ipcMain.handle` zapíše každú chybu IPC,
  uncaughtException, sync/záloha/upratovanie/presuny/archív/kôš/úložisko, chyby editora (`Host.log` → ipc `rd:log`). `saveDiagnostics` → plocha `RundownCompanion-diagnostika-*.txt`
  (verzia, systém, úložisko, sync/záloha stav, aplikácia Nextcloud, náhľad Upratať, strom priečinkov s počtami scenárov/.bak/iba v cloude, update.log, log). Nastavenia › Pomoc (`HELP`, `helpCard`, `diagCard`),
  menu Pomoc (`send('help')` → `openSettings('help')`), ipc `rd:saveDiag/helpAction`. SxxExx: `epCodeChip`/`setEpCode` (karta archívu `arcCard` aj `pc-ep` v Projektoch) → `arcOver` + ipc `rd:scenarioSetEp` (otvorený cez udalosť `setEp`).
- 1.4.75 Bez otvoreného scenára (Mac/Windows): `noScen` (štart / `browse` / prepnutie knižnice `switchLib` → `start({lib:true})`), body `.noscen` skryje Kontrolu, Náhľad, Export, hľadanie.
  Moduly: Scenár = zoznam epizód knižnice v bočnom paneli + Nový scenár (`view 'projects'`), Casting = `presbrowser`/prihlášky, Produkcia = `viewNoScen` (adresáre). `go`/`render` mapujú pohľady scenára cez `needsScen`/`noScenView`.
  Prepínač knižníc (`switchLib`): scenár inej knižnice sa uloží a zavrie (`Host.newHere`), v ponuke „Nový scenár v …“. Nový prázdny scenár sa NEUKLADÁ, kým nemá obsah: `pristine` = `docSig` (bez m, loga, farieb, show, nextcloud,
  pres/concept/venue bez `m`, dispo iba pri otvorenom scenári) – `save()` ho preskočí; `applyLib` pri štarte prázdneho scenára necommituje (predtým vznikali prázdne „NÁZOV“ scenáre).
  Orezanie loga `cropLogo(src, max)` – vlastné okno `.crop-ov` (nad dialógom), výrez ťahaním/rohmi, „Orezať okraje“ (pozadie z ľavého horného pixelu), PNG ak je priehľadnosť, inak JPEG; knižnica max 512 px (`logoFromFile`, `logoRow` › Orezať),
  scenár max 600 px (Úvod › logo, Orezať) – ak má knižnica logo, mení sa logo knižnice (`setLibLogo`), inak by ho `applyLib` prepísal.
- 1.4.76 Názvy knižníc NFC: macOS/aplikácia Nextcloud píše priečinky rozložene (Z + ˇ) → `safeName`, libTree `add`, `prefs.web.libs` (deduplikácia) aj web `actLib`/`libKey` normalizujú `.normalize('NFC')` – inak dvakrát NA NOŽE (prázdna sa nedala zmazať).
  Modul Archív z hornej lišty zrušený (na želanie): klik na pseudo-knižnicu Archív v Projektoch = `toggleArc(true)`, hlavička archívu má Archív postáv a Archív dispozícií; uložené `rd.mod`/`startMod` 'arc' → Scenár.
- 1.4.77 Import prezentácie z PDF (`presImportPdf`): 1. prechod pdf.js – bunky textu (poloha, veľkosť; medzery-položky sa vynechajú, inak spoja štítok s hodnotou) a viditeľné obrázky (CTM × orezanie `clip` – fotky „cover“ sú väčšie ako rámik);
  `web/presimport.js` (`RDPresImport.analyze`): opakujúci sa text = vodoznak/riadok nad názvom (`sub`), nadpis = najväčší riadok hore, postavy = fotka + meno pod ňou/vedľa (`splitName`: „Meno (52)“, „Meno, 52 rokov“, „Meno – rola“), bez fotiek = mená s vekom ako kotvy stĺpcov,
  údaje = „Štítok: hodnota“ alebo dva stĺpce (+ poznámka pod hodnotou); názov prezentácie/scenára = nadpis 1. strany. 2. prechod vykreslí strany, vyreže fotky a portréty (600 px) → `doc.people` (rovnaké meno doplní), `doc.venue`, snímky s `people` id.
  Testované na PDF exporte z appky a vlastnom „cudzom“ PDF – skutočnú prezentáciu agentúry som nevidel.
- 1.4.78 Rola postavy pri importe prezentácie (`roleOf` v presimport.js): krátky riadok pod menom, prvá veta/úvod vety začínajúci pozíciou (ROLE_RE v prvých 2 slovách), inak nadpis strany s jednou postavou (nie „Postavy“) – na želanie, nie iba v popise.
- 1.4.79 Recenzie (Casting › Prezentácia): snímka `kind 'reviews'` (`sl.reviews {place, addr, url, rating, count, at, items[{id, author, rating, text, when, on}]}`, model normalize, `RDPres.reviewsHtml` – vľavo hodnotenie 4,1 + hviezdičky, vpravo karty). Zdroj = Google Places API (New): `placesSearch` (POST places.googleapis.com/v1/places:searchText, FieldMask s `places.reviews`, max 5 recenzií), kľúč v prefs `google` {key} (Nastavenia › Casting, `googleCard`; fakturácia v Google Cloud potrebná, kľúč nie je v repozitári).
  `presReviewsLoad` (výber podniku pri viacerých výsledkoch), `presReviewsAuto` – pri novej prezentácii (`newPresentation`) a pri pridaní snímky Recenzie sa načíta samo podľa názvu + adresy úvodnej snímky (používateľ kontroluje podnik); `reviewsEditor` (vypnúť/upraviť/pridať recenziu). `defaults()` obsahuje snímku Recenzie. Testované iba s mock `Host.http` (kľúč nemám).
  Import PDF: `RDPresImport.pageInfo` (strana → bunky, obrázky, odkazy), strany RECENZIE z PDF ostávajú ako fotogaléria screenshotov. Horná lišta: `#mods` max 440 px (bez scenára sa skryjú tlačidlá a lišta sa roztiahla).
- 1.4.80 Import › „Scenár z PDF/Wordu/textu → nový scenár v knižnici“ (`askImport` → `openImport(file,'new')`, cieľ `new` v `apply`: uloží otvorený, `Host.newHere`, `start({isNew, show: actLib()})`, `mergeImported`). Možnosť „do knižníc“ (`importScenarios`) berie iba .rundown/.bak (natívny výber `scenPick`) – preto sa PDF nedalo vybrať. Bez otvoreného scenára (`noScen`) sa „do tohto scenára“ nenúka.
- 1.4.81 `body.noscen`: tlačidlá Kontrola/Zdieľať/Náhľad/Export/hľadanie sa NESKRÝVAJÚ (na želanie), iba `opacity .45`; capture listener v app.js (pred `needsScen`) ich klik zruší a ukáže toast „Najprv otvorte scenár…“. Skrytý ostáva iba `#docEp`.
- 1.4.82 Dávkový import: `presImportPdf` berie viac PDF (`run(file, ctx)`, `runAll`, jedna otázka na Nextcloud priečinok, súhrnný dialóg), `importScenarioPdfs` (PDF/.rundown → `importScenarios`, nové scenáre v knižnici), `askImport` prijme pole súborov (drop viacerých PDF). Import prezentácie: na 1. strane sa opakujúce bunky nevyhadzujú (z lišty vznikne názov), riadky nad názvom idú do `sl.addr` (nie do textu).
- 1.4.83 Import prezentácie: play odkazy (`pageInfo.links`) sa priradia postave, ak ich stred leží na jej fotke alebo tesne pri nej (`q.videos` → `P0.videos`), odkaz na 1. strane = `sl.link` úvodnej snímky. Rovnaké meno na jednej snímke = dve postavy (`onSlide`).
- 1.4.84 Videá: `openVideoUpload` (menu Video pri postave › „Nahrať video na Vimeo alebo do Nextcloudu…“) – ipc `rd:videoPick` / `rd:vimeoUpload` (tus po 16 MB, `me/projects` zložky, nová zložka, súkromie) / `rd:ncUploadFile` (Nextcloud chunking v2 `dav/uploads`, inak PUT streamom), priebeh udalosťou `upProg`; iba Mac/Windows (veľké súbory sa čítajú z disku, nie cez base64). Vimeo token s právami Upload/Edit/Create/Private = Nastavenia › Casting (`vimeoCard`, pref `vimeo`), vstavaný token (`VIMEO_TOKEN` natvrdo v app.js, na želanie používateľa) sa používa aj na nahrávanie; ak chýbajú práva, treba vlastný. `openVimeo` má filter zložiek. Test: `RDC_VIMEO_BASE` (mock server). Import prezentácie: `paragraphs`/`flow` (odseky, odrážky, dva stĺpce), `readOrder` (fotky po riadkoch).
- 1.4.86 Názov dokumentu (`#docBox` = relácia + SxxExx + názov, klik prepíše) sa z hornej lišty presunul na vrch bočného panelu (`renderSide` ho znovu vloží; uzol treba držať v premennej pred `innerHTML=''`). Pri noscen skrytý.
- 1.4.87 Prvé spustenie (Mac/Windows): `firstRunWizard` (pref `welcome2`, ukáže sa iba keď nie je zvolené úložisko, prihlásenie ani scenáre; znova z Nastavenia › Pomoc): úložisko Nextcloud (prihlásenie heslom aplikácie → nájde `/RUNDOWN APPS`, vypíše knižnice z `01 LIBRARY`, `prefSet nc` + `ncSync {on,root}` + `storageSet nextcloud` + `syncNow`), aplikácia Nextcloud (`ncClient`), iCloud, iba lokálne. Casting menu: Prehliadač prezentácií prvý + `.ssep`. Test: `davsrv.js` (mock WebDAV test/pw).
- 1.4.88 Drag & drop kariet na knižnice: `dragCard`/`libDropStrip`/`dragAny` v app.js – prehliadač prezentácií (karta → tlačidlo knižnice, `castingMove`; klik na knižnicu = `switchLib`, import/nová prezentácia idú do `presSel`), archív scenárov (pás knižníc, `scenarioSetShow` = vráti z archívu do knižnice), archív dispozícií (zmení `show` položky). Test DnD: Playwright `locator.dragTo`.
- 1.4.89 `GEMINI_KEY` natvrdo v app.js (na želanie používateľa, ako GROQ/MAPY/VIMEO) – predvolená AI (`prefs.ai`) = Gemini; kľúč overený na generativelanguage (Places API kľúč NIE JE, ten sa zadáva v Nastaveniach › Casting). Groq ostáva na kontrolu/anotácie. Predvolený model `gemini-flash-latest` (2.5-flash nový kľúč odmieta). Kľúč `AQ.…` je z AI Studia – Places API (recenzie) ho odmieta (401 „API keys are not supported“), na recenzie treba kľúč `AIza…` z Google Cloud Console s Places API (New) a fakturáciou.
- 1.4.89 AI backend: `RDAI.setBackend(prefs.ai)` – ak je zvolená AI Gemini, `groqText` (kontrola, prevod, adaptácia, anotácie, hľadanie v archíve) volá `geminiText` (generateContent, `gemini-flash-latest`, retry 429/5xx); inak Groq. Zdroj nálezov v kontrole sa ukáže ako „AI“. Skúšané naživo s vstavaným kľúčom.
- 1.4.90 Recenzie – druhý zdroj SerpApi (`serpSearch`: engine google_maps → miesta, google_maps_reviews → recenzie vybraného miesta, načítajú sa až pri výbere = šetrí bezplatné vyhľadávania); `reviewsSrc()` (pref `reviewsSrc`, kľúč pref `serp`), `reviewsSearch`/`reviewsReady`; karta `serpCard` v Nastavenia › Casting. Testované iba s mock `Host.http` (serpapi.com je v cloude blokované, kľúč nemám) – polia odpovede podľa dokumentácie SerpApi, pri prvom použití overiť.
- 1.4.91 `SERP_KEY` natvrdo v app.js (na želanie používateľa), `prefs.serpKey = serpOwn || SERP_KEY`; recenzie fungujú bez nastavovania (zdroj: Google kľúč ak je, inak SerpApi).

- 1.4.92: Globálne vyhľadávanie (`findHits` + `findFar` v app.js): sekcie Scenár / Dispozície / Prezentácia (otvorený scenár, synchrónne) a Archív scenárov / Archív dispozícií / Prezentácie v knižniciach (asynchrónne, cache `arcFull`, `castFull`).

- 1.4.93: Vyhľadávanie je aktívne aj bez otvoreného scenára (`noscen` ho už nezosvetľuje ani neblokuje).

- 1.4.94: Archív dispozícií je aj v bočnom menu modulu Produkcia. Tlačidlá Späť/Dopredu v hornej lište (`nav`, `navPush`, `navStep` v app.js; história sa plní v `go()`, záznamy iného scenára sa preskakujú).

- 1.4.95: Výber viacerých scenárov v prehliadači knižníc (`sel` Map vo `viewProjects`, lišta `.proj-sel`, `bulk(act)`: trash / arc / move / restore).

- 1.4.96: mirror.js – súbor, ktorý v hlavnom úložisku zmizol, sa z iCloud zálohy už nekopíruje späť, ak iCloud zmenil len čas úpravy (rovnaká veľkosť); `now(true)` = „Zosúladiť zálohu“ (záloha sa prispôsobí hlavnému úložisku, v hlavnom sa nič nemaže; zmazané ide do `iCloud-kos` v userData).

- 1.4.97: Horná lišta na šírke > 760 px: všetky prvky (#libsw, #mods, #findWrap, tlačidlá, šípky Späť/Dopredu) majú výšku 38 px (blok na konci style.css).

- 1.4.98: Späť/Dopredu zapisuje históriu aj pri otvorení scenára (`start()` volá `navPush`) a pri návrate na stránku iného scenára ho otvorí. Hlavička knižnice (`.proj-libh`) je v jednom riadku; container query v `.proj-right` skryje popisky tlačidiel.

- 1.4.99: `libLogo(name, meta)` – logo knižnice sa berie z library.json, inak z Nastavení (`kniznice.json`), aby po strate `logo.png` v priečinku knižnice nezmizlo z prepínača.

- 1.5.0 ZÁLOHA PREROBENÁ (príčina „scenáre sa po každom štarte pridávajú / knižnica sa vracia“): mirror.js bol symetrický – zmena zálohy (`rd:backupSet`) alebo úložiska vynulovala stav
  a CELÝ starý obsah iCloud zálohy (zmazané epizódy, staré knižnice HOTEL SOS…, staré cesty premenovaných priečinkov) sa skopíroval späť do Nextcloudu; poistka `noDel` („Naraz chýba N súborov“)
  navyše držala zmazané súbory v iCloude navždy. Teraz: A (hlavné) = jediný zdroj pravdy o existencii. Nové/zmenené v A → B; chýba v B → doplní sa; zmazané/presunuté v A → preč z B
  (`iCloud-kos/<čas>/<cesta>` v userData); iba v B: scenár s id, ktoré už je v A (`idOf` = id zo začiatku súboru, cache) → novší obsah sa zlúči (`fold`) a kópia z B preč; nový scenár z B
  (mtime > `state._since[key]` = kedy záloha začala) → do A; staršie (starý obsah zálohy) → preč z B. Zmena iba v B (iPhone) pri súbore, ktorý je v A → do A; obe → mergeText (rôzne id = A vyhrá).
  Mtime-only zmena v iCloude (rovnaká veľkosť) nie je úprava. Kľúče ciest NFC (Nextcloud/iCloud píšu Ž rozložene). Prázdne priečinky v B, ktoré nie sú v A, sa zmažú (inak iPhone ukazuje staré knižnice).
  A prázdne/menej ako polovica scenárov B → záloha čaká (hlásenie), „Zosúladiť zálohu“ (`now(true)`) poistku obíde. V A sa zálohou NIKDY nič nemaže.
  main.js: `goneOf(paths)` + `told(gone)` – `renameScenarioFolder`, `libRename` a `castingDelete` hlásia staré cesty sync.js/mirror.js (`dropped`). Prehliadač knižníc: `.dup-bar` (rovnaké id vo viacerých súboroch → „Zlúčiť duplicity“ = `openTidy`).
  Test: `mt2.js`/`mt3.js` v scratchpade (simulácia) + Electron s prefs {storage:'ncapp', ncAppDir, backup:{kind:'local', dir}}.

- 1.5.1: Horná lišta (> 760 px) má výšku 32 px (bloky na konci style.css), ikony v tlačidlách vycentrované (`i` inline-flex, line-height 0); `#mods` container query (≤ 340 px) skryje popisky modulov.
  Prehliadač knižníc: `.page.proj` container – hlavička `.arc-head` v jednom riadku (≤ 1180 px bez popisu, ≤ 980 px tlačidlá iba ikony), karta `.proj-card` nowrap (≤ 620 px skryje `.pc-open` a `.pc-path`), ikona `tidy` (metla).
- 1.5.2: Prepínač knižníc ukazuje celý názov (na želanie, nie iba logo): šípky Späť/Dopredu 22 px spojené, `#libsw` flex 0 1 auto (max 320 px) – moduly sa zmenšia skôr; ≤ 1180 px `#saveState` iba bodka (text v tooltipe, MutationObserver), hľadanie 170/130 px, ≤ 940 px Import/Export iba ikony.
  Moduly `min-width:0` → „Uložené“ sa už neprekrýva s Produkciou (1.5.0). release.yml: XcodeGen ako hotová binárka z GitHub Releases (Homebrew na Intel runneri kompiluje zo zdrojákov a padal pri výpadku siete).
- 1.5.3: Veľkosť a poloha okna (Mac/Windows) – `prefs.winBounds {x,y,width,height,max}`, `keepPlace(win)` ukladá `getNormalBounds()` pri resize/move (600 ms) a pri close, `winPlace()` pri `createWindow`
  (orezanie na workArea monitora, nepripojený monitor → stred, ďalšie okno +24 px). Test: Playwright `_electron` + `setBounds` → reštart → `getBounds`.
- 1.5.4 Prihlášky: farebné označenie riadkov (`MARKS` 7 farieb, pref `talentMarks` {kľúč riadka = prvý odkaz alebo bunky: číslo farby}, filter podľa farby v `.tl-bar`). Session cookies okna Prihlášok (`talentKeepCookies`)
  sa predlžujú na 60 dní (Chromium ich po ukončení appky zahadzoval → stále nové prihlasovanie). `talentAuto` 45 pokusov, nekončí po vyplnení hesla (kód 2FA môže prísť bez nového načítania), beží aj pri `did-navigate-in-page`.
  Apple Heslá kód aplikácii nevydajú – treba uložiť TOTP kľúč (setup key) v Prihláškach › Stránka prihlášok.
- 1.5.5: `talentKeepCookies` v 1.5.4 menila cookies „iba pre server“ na doménové → duplicity → „Bad Gateway“ na stránke prihlášok. Teraz sa `domain` nastavuje iba pre doménové cookies (`!c.hostOnly`) a raz (`prefs.talentCookiesFix`) sa cookies okna Prihlášok zmažú (treba sa prihlásiť znova).
- 1.5.6: „Načítať prihlášky“ = `talentLoad`: najprv `rd:talentFetch` (rýchly HTTP), potom `rd:talentRender` (skryté okno persist:talent, `talentAuto`, čaká ≤ 50 s na tabuľku ≥ 3 riadky bez hesla), okno `talentOpen` až keď zlyhá.
- 1.5.7 Prihlášky: tabuľka kompaktná (`.tl-c`/`.tl-s`, sticky stĺpec akcií), výber stĺpcov (pref `talentCols`, predvolene skryté prázdne a > 90 znakov), „iba nové“ (pref `talentSeen` {kľúč riadka:1}, `isNew`, `showAll`; videné = pridané do postáv alebo „Označiť ako videné“). Farby neskrývajú riadok.
- 1.5.8: Produkcia › „+ Nová dispozícia“ (`newDispoMenu`: z otvoreného scenára = `go('dispo')`, vlastná = `newDispo(lib)` prázdny scenár, z iného = `newDispoFrom` kópia `dispoOnly` do nového scenára). `rd:talentRender` hľadá tabuľku aj vo vnorených rámoch a pri zlyhaní vráti `diag` (URL, polia, počet tabuliek/rámov, krátky text; do logu `talent`), app.js ju ukáže v hlásení.
- 1.5.9 Prihlášky: spoločný súbor `00 SYSTEM/casting/prihlasky.json` (`TL`, `tlLoad`, `tlSaveSoon`: riadky, `marks` {kľúč:[farba, čas]}, `seen`) – synchronizuje sync.js/mirror.js; staré pref `talentMarks/talentSeen` sa raz prevezmú. Po prihlásení/2FA okno aj skryté vykreslenie samy prejdú na URL zoznamu (`talentTarget`, `goes`); skryté okno na stránke s kódom 2FA bez uloženého kľúča zlyhá hneď (`needCode`).
  Excel import Adresára prihlášok: `RDDispImport.xlsxSheets` (všetky hárky), `cdirImportFile` spája riadky z hárkov podľa e-mail/telefón/id/meno, nenamapované stĺpce → `c.extra[hárok][stĺpec]` (detail, hľadanie, popis postavy).
- 1.5.10 Prihlášky: `tlDetail(r)` = detail načítanej prihlášky v appke (riadok `.tl-row`, všetky stĺpce, fotka cez `Host.http` partition talent, farba, ďalšie dvojice štítok–hodnota z `talentFetch` odkazu prihlášky); stránka sa otvára iba tlačidlom. Adresár prihlášok (`viewCdir`): výber `sel`, lišta `.proj-sel` (štádium, relácia, upraviť pole, zmazať s „ÁNO“), úprava údajov v detaile (`EDF`), radenie `venue`, Podnik `<b>`.
- 1.5.11: stránka 2FA talent.markiza.sk (`admin/ident2factor.php`: pole `code` + checkbox) – `FILL_JS` vyplní kód, zaškrtne checkbox (`trust`), širšie hľadá tlačidlo; `talentRender` a `talentOpen` pri novom pokuse nulujú `autoTries`; diagnostika má `auto` (kroky `autoLog`). Simulácia celého reťazca (login → 2FA → zoznam) prešla; ak na skutočnej stránke zlyhá, najčastejšie je zlý TOTP kľúč (porovnať „Vyskúšať kód“ s autentifikátorom).
- 1.5.12: `talentAuto` – ak sa kód 2FA po ~6 krokoch nevyplnil, `clipboard.writeText(kód)` + titulok okna Prihlášok; `rd:talentOpen` nuluje `autoTries`.
- 1.5.13: `talentAuto` po vyplnení kódu skúsi, či pole na kód stále je (4 s); ak áno, `OTP_FOCUS_JS` + `wc.insertText` + `sendInputEvent` Return = trusted písanie (stránky, ktoré ignorujú programovo nastavenú hodnotu). Test: `tf2.js` (stránka s `event.isTrusted`).
- 1.5.14: `rd:talentProbe` (skryté okno + auto-prihlásenie + prechod na zoznam) vráti `STRUCT_JS` = štruktúra stránky BEZ osobných údajov (tabuľky: hlavičky, počet riadkov; opakované bloky; menu odkazy; polia; iframe; knižnice) – tlačidlo „Skopírovať štruktúru stránky“ v Prihláškach › Stránka prihlášok. Skutočnú stránku talent.markiza.sk som nikdy nevidel (z cloudu blokovaná) → podľa tohto výpisu nastaviť `talentParse`/zoznam.
- 1.5.15: talent.markiza.sk `admin/ident2factor.php` má Google reCAPTCHA (iframe `recaptcha/api2/anchor|bframe`, `g-recaptcha-response`, tlačidlo „Submit code“, pole `code`, checkbox) → v skrytom okne sa nepotvrdí. Skryté načítanie sa na stránke 2FA vzdá po 9 s (`needCode`) a otvorí okno (kód vyplnený/v schránke, checkbox „dôverovať“ zaškrtnutý); po jednom ručnom potvrdení cookie zariadenia (predĺžená na 60 dní) kód nabudúce nepýta. `autoLog` hlási aj `kľúč-2FA-nie-je-uložený / limit-pokusov / kľúč-2FA-neplatný`. Zoznam prihlášok za prihlásením zatiaľ nepoznáme (štruktúra z `talentProbe` až po prihlásení).
- 1.5.16: Casting menu: Nová prezentácia → Prehliadač prezentácií → čiara → Prihlášky → Adresár prihlášok → (so scenárom) Postavy, Údaje o podniku, Prezentácia. `rd:talentOpen {autoClose}` – okno otvorené kvôli jednorazovému prihláseniu sa po načítaní zoznamu (≥ 3 riadky bez hesla/kódu) samo zavrie.
- 1.5.17: `rd:talentProbeWin` = `STRUCT_JS` zo všetkých rámov otvoreného okna Prihlášok + `auto` (autoLog) + stav kľúča 2FA (`key2fa`); tlačidlo „Skopírovať štruktúru okna“. Používateľ nikdy neprešiel 2FA automaticky (kľúč nie je overený) a zoznam za prihlásením sa nenačíta – štruktúru stránky za 2FA zatiaľ nepoznáme.
- 1.5.18: `checkUpdate` – keď `ghFetch` (API, bez tokenu aj s tokenom) zlyhá (limit 403 / vypršaný vstavaný token 401), `publicLatestTag()` zistí tag z presmerovania github.com/…/releases/latest a ZIP sa berie z `releases/latest/download/` (bez API a tokenu). Vstavaný `GH_TOKEN` je zbytočný (repo je verejné).
- 1.5.19: `totpCode` tolerantnejší (otpauth:// aj s textom okolo, `secret=`, zámeny 0/O 1/L 8/B, min. 16 znakov); používateľ mal kľúč NEPLATNÝ (`key2fa` v `talentProbeWin`) → autoprihlásenie 2FA nikdy nezbehlo.
- 1.5.20: Casting menu: Prihlášky, Adresár prihlášok → čiara → Nová prezentácia, Prehliadač prezentácií → (so scenárom) Postavy, Údaje o podniku, Prezentácia.
- 1.5.21 Prihlášky – SKUTOČNÁ stránka (výpis od používateľa): `admin.talent.markiza.sk/admin/jobmanagement.php?pageType=contestants&jid=16233&tab=<štádium>` (Advision), uchádzači NIE sú v tabuľke, ale v blokoch s odkazmi `viewcontester.php?app=<id>` (ID + meno + „Pridať do“), 12 na stranu, pager „Ďalej [2] Všetko", štádiá v menu s počtom (tab=2508 Nové, 0 = Všetko). `talentCards` (app.js) nájde pre každé app id najvyšší predok, ktorý obsahuje iba jeho odkazy → stĺpce ID, Meno, Štádium, Údaje; `partial` (riadkov < počet v štítku štádia) → rýchla cesta `talentFetch` sa zahodí. main.js `APPS_JS`/`MORE_JS`/`expandAll` klikne na „Všetko" (iba keď je v pageri Ďalej/[2]) a počká na doplnenie; stav `rows` v probe = max(riadky tabuľky, počet app id). Predvolená URL = TALENT_URL (S04 Nové, jid 16233). Štruktúra kariet (presné údaje) nie je overená na skutočnej stránke – `tlDetail` dotiahne podrobnosti z viewcontester.php. 2FA kľúč je stále NEPLATNÝ (používateľ musí vložiť setup key).
  1.5.21 navyše: `talentTake` ZLUČUJE (kľúč riadka = prvý odkaz) – uložená tabuľka je offline, načítanie z webu iba doplní/aktualizuje, staršie riadky ostávajú (iná hlavička = nahradí).
- 1.5.22: `talentCards` štádium = odkaz menu `jobmanagement…tab=<id>` (nie prvý odkaz uchádzača s rovnakým tab); stĺpec „Údaje“ sa nikdy nerozhodí ako „príliš dlhý“. Skutočná stránka načíta 75 uchádzačov (Nové).
- 1.5.23: zoznam má štádiá (menu `jobmanagement…tab=<id>` s počtom, Nové = 75 z 221, `tab=0` = Všetko). `talentCards` vráti `stages`; `talentStages` po prvom načítaní prejde ostatné štádiá cez `rd:talentRender {url, min}` (min = počet v štádiu, lebo štádium s 1–2 prihláškami nemá ≥3 riadky) a zlúči (`talentTake`); `expandAll` sa pri každom renderi resetuje (`talentExpandAt = 0`). Filter štádia vo `viewTalent` (`fst`).
  ĎALEJ (na želanie): detail prihlášky vyzerať ako z Excelu (Vek, Telefón, Podnik, Nedostatky…) → dotiahnuť `viewcontester.php?app=` a zmapovať štítky cez `CD_COLS` do adresára prihlášok.
- 1.5.24 Prihlášky: štítky štádií `.tl-stg` (načítané/očakávané z `talentRows.stages[{tab,label,n}]`, oranžové = neúplné), `talentStages` s 2. pokusom a hlásením „Chýba: …", bez štádií v menu → zoznam tab=0; predvolene `showAll=true`, zoradenie podľa poradia štádií, prepínač „Nevidené" (nie „Nové" – to je štádium).
- 1.5.25: Casting menu: Prihlášky, Adresár prihlášok, Prehliadač prezentácií → čiara → Nová prezentácia → (so scenárom) Postavy, Údaje o podniku, Prezentácia.
  1.5.25 navyše: Prihlášky – stĺpec „Prihlásený" (`talentDate` z „Vytvorené dňa: dd/mm/rrrr", `r.d` = RRRRMMDD), zoradenie `fsort` new (dátum, potom vyššie ID) | name | stage; predvolene najnovšie hore.
- 1.5.26 PRIHLÁŠKY = ADRESÁR: osobný zoznam načítaných prihlášok zrušený. `talentRefresh` = `talentLoad` (všetky štádiá do `talentRows`, iba staging, `prihlasky.json` ukladá len marks/seen/stages) → `talentToContacts` (zlúči do `cdir.contacts` podľa `cdKeys`: appId > e-mail > telefón > meno; nový = `fresh` ts → odznak NOVÁ do otvorenia; `link`, `imgUrl`, `mark` 1–7 (migrácia z `TL.marks`)) → `talentEnrich` (stránka `viewcontester.php?app=` cez `talentFetch`, inak skryté okno `rd:talentPageHtml`; `talentPairs` štítok–hodnota → `CD_COLS` rovnako ako Excel import, ostatné do `extra['Web']`, `webAt`). Adresár: tlačidlo „Načítať z webu", filter Iba nové, farby, stĺpec Prihlásený, predvolené zoradenie najnovšie. Štruktúra detailu uchádzača na skutočnej stránke NIE JE overená – tlačidlo „Skopírovať polia prihlášky" (iba názvy polí) slúži na doladenie mapovania.
- 1.5.27: Adresár prihlášok – `.cd-tab` jednoriadkové bunky (ellipsis), `tr.cd-fresh` červený pás + odznak `.tl-new` NOVÁ pred menom, počet nových pri „Adresár prihlášok" v bočnom menu; `talentEnrich` krátke polia max 160 znakov (dlhší text → `extra['Web']`).
- 1.5.28: menu „Prihlášky" = `cdirAuto=true; go('cdir')` → viewCdir po načítaní spustí `webLoad()` (načítanie z webu do zoznamu); nastavenia prihlásenia (view 'talent') cez tlačidlo „Prihlásenie na web" v Adresári prihlášok.
  1.5.28 navyše: jedna položka menu „Prihlášky" (view 'cdir'; položka „Adresár prihlášok" zrušená), badge nových pri nej.
- 1.5.29 Duplikáty v Prihláškach: `cdDupGroups` (zhoda e-mail / telefón (posl. 9 číslic) = isté, iba meno ≥2 slová = možné; union-find; `c.notDup` = ids vylúčené z páru), `cdMerge` (najnovšia podľa `registered`/appId ostane, prázdne polia sa doplnia, poznámky/štítky/extra sa spoja, staré ID do `c.dups[{appId,link,stage,registered}]` – `cdKeys` ich zahŕňa, takže načítanie z webu ani import Excelu ich nevytvorí znova). UI: `dupBtn`/`openDups`, odznak `.tl-dup`; po načítaní z webu hlásenie o počte skupín.
- 1.5.30: Projekty › Pridať prijatú knižnicu = ikona `library` (predtým rovnaké `import` ako Importovať scenáre). Pri nových tlačidlách vedľa seba nepoužívať rovnakú ikonu.

- 1.5.31: Koncept – nové polia `kind:'pres'` (PREZENTÁCIA: `file` base64 do 20 MB alebo `link` na casting prezentáciu) a `kind:'links'` (ODKAZY: `urls[{title,url}]`, služba sa rozpozná z adresy – YouTube/Vimeo/Nextcloud/Disk…). Každému konceptu sa pridajú raz (`presAdded`/`linksAdded`). POZOR: TC Logger má vlastnú kópiu model.js (`src/rundown-model.js`) – pri uložení z TC Loggera by tieto polia zahodil, kým sa kópia nezosynchronizuje.

- 1.5.32: Koncept sa nikdy nezahŕňa do exportov kópie (.rundown/.txt) ani do prekladu (`translatedDoc` ho maže); import .rundown do scenára nechá vlastný Koncept. Export › Kópia súboru má výber jazyka (AI preklad).

- 1.5.33: `mergeImported(imp, mode)` je jediná cesta, ako sa cudzí .rundown/text dostane do otvoreného scenára: postavy sa párujú podľa id/mena a DOPLNIA (fotka, videá ostanú), idčka postáv v scénach sa premapujú, miesto (interiér) zachová fotky, scény s rovnakým id/názvom zachovajú media/log/prod. Nikdy nenahrádzať celý `doc` (stratila by sa prezentácia, venue, dispo, Koncept).

- 1.5.34: Hlavička – tlačidlo odkazu (`headLink`) pri každom riadku okrem VÝROBA: Nextcloud (pickOne), schránka, súbor z počítača (upload do Nextcloudu alebo file:// cesta).

- 1.5.35: openNextcloud – pole hľadania (`searchQ`, `drawItems`): živý filter priečinka, Enter = rekurzívne PROPFIND do 300 priečinkov. Overené len syntakticky (bez servera Nextcloud).

- 1.5.36: Prezentácia – `presIns(after)` hover „+“ medzi snímkami (CSS `.ins` ako v scenári); `presAdd(k, '__start')` vloží na začiatok.

- 1.5.37: Scenár lite (`openLite`) skracuje iba `b.text` scény; `b.note`, ciele, kamery, účinkujúci a polia ostávajú nedotknuté; Koncept sa do lite kópie nekopíruje.

- 1.5.38: Scenár lite sa neukladá ako .rundown/scenár, iba náhľad + PDF export.

- 1.5.39: Recenzie – položka má `date` (ISO), `link` (pôvodná recenzia; zemeguľa `.rvl` na snímke), `photo`; R.did/next/sort pre „Načítať ďalšie“ (SerpApi next_page_token). Filtre v `reviewsEditor` (hviezdy, dátum, `REV_TOPICS` kľúčové slová, text), „Na snímku iba tieto“. Testované s falošnou odpoveďou SerpApi, nie so skutočnou.

- 1.5.40: `doc.menu` {m,url,place,sections[{title,items[{name,desc,price}]}],links} – Casting › Menu podniku (`viewMenu`, `menuFromWeb`: stiahne stránku + podstránky s „menu/jedálny lístok“, AI alebo `menuHeuristic`), snímka `kind:'menu'` (strany po 34 riadkoch). `insertFromPres`/`slideToBlock`: snímka prezentácie → blok Poznámka v scenári. Testované na lokálnom falošnom webe, nie na skutočných stránkach (JS-renderované weby a menu v PDF/obrázku sa nevyťažia – ukážu sa len odkazy). TC Logger kópia model.js nepozná `menu`.

- 1.5.41: `RDPres.reviewsFit(items)` odhadne, čo sa vojde na jednu snímku Recenzie (výška podľa dĺžky textu, písmo 19→14, 1–2 stĺpce); zvyšok sa nezobrazí a editor ponúkne novú snímku s ostatnými. Tlačidlo „Vložiť recenzie" (`presInsertReviews`). Odhad výšky je približný, nie meraný.

- 1.5.42: recenzia má `html` (bohatý text cez `rt`, `text` ostáva čistý pre filtre/AI), `src` (Google/Booking.com/Tripadvisor/Iné), reviews.cont = pokračovacia snímka bez odznaku a tlačidla `.rvall`.

- 1.5.43: HEIC – `shrink()` pri chybe načítania súboru .heic/.heif použije `web/vendor/heic2any.min.js` (MIT, načíta sa lazy) a prevedie na JPEG; iOS/Safari ich čítajú natívne. Týka sa všetkých ciest cez `shrink`/`fileUrl`. Priame nahrávanie súborov do Nextcloudu (ncUpload) posiela pôvodné bajty bez prevodu.

- 1.5.44: UI „Nextcloud“ → „Cloud“ (iba texty; kód `openNextcloud`/`doc.nextcloud` ostal). `ncAcc.type`: nextcloud/ownCloud (rovnaká cesta remote.php/dav) alebo `webdav` (server = celá WebDAV adresa). Mapa v bloku: `b.map {lat,lon,zoom,addr,img}` cez `mapPicker` (dlaždice OSM cez Host.http, `tileImg` cache), náhľad v bočnom stĺpci scény. `web/maps.js` = zjednodušené obrysy SVK/CZE (Natural Earth) → `sl.map2` (PNG s priehľadným pozadím) na úvodnej snímke. Recenzie: preklad (`revTranslate`, `orig`/`tr`), opätovné načítanie zachová zaškrtnuté. Hover menu medzi blokmi je konfigurovateľné (`rd.insMenu`), bočný panel sa dá ťahať (`rd.sideW`), náhľady v prehliadači cloudu sa držia v IndexedDB `rd-thumbs`. Netestované na reálnych dátach: preklad AI, náhľady HEIC z reálneho cloudu. TC Logger kópia model.js nové polia zahodí.

- 1.5.45: HEIC v prehliadači cloudu – `heicToJpeg(file, tmo)` má limit 45 s (fronta `heicQ` sa už nezasekne), `ncPreview` skončí najneskôr po 40/70 s (prázdny náhľad → štítok „HEIC – bez náhľadu“). Skutočný súbor z iPhonu (HDR) neoverený.

- 1.5.46: HEIC na Macu cez `sips` (ipc `rd:heicConvert`, `Host.heicConvert`; heic2any nezvláda HDR/gain map fotky z novších iPhonov); Windows ostáva heic2any. Tlačidlá médií v scéne (`.mbtns.ed`) kompaktné, poradie Fotka, Cloud, Mapa, Z prezentácie, Odkaz = 2 riadky. `sips` nebol overený na reálnom Macu (iba mock).

- 1.5.47: `b.map.route {way:[[lat,lon]], path:[[lat,lon]], road}` – trasa na mape v scéne (`mapPicker` režim Trasa, OSRM `overview=full` cez Host.http, `drawRoute`, `mapFit` prispôsobí výrez). Mapa `b.map.img` je v PDF (print.js `.bmap`) aj Worde (docx.js) v pravom stĺpci scény; v PDF/Worde z prezentácie ešte nie je mapa štátu mimo prezentácie. Overené s falošným OSRM, nie so skutočným.

- 1.5.48: Fotogaléria v prezentácii – plátno 16 × 16: `sl.gn=[16,16]`, `sl.grid` dlaždice {c,r,w,h} v bunkách 0–15 (`RDPres.tileRect(t,w,h,gn)`, medzera len pri susedných okrajoch); nová prázdna galéria = plátno (`ensureBoard`), galéria s fotkami z importu ostáva 5 × 2 s tlačidlom „Plátno 16 × 16“ (prepočet). Výber ťahaním (pointer events na `.phempty`), potom Pridať fotku/Z cloudu/text. Tlačidlo Orezať (ikona crop) pri každej fotke v prezentácii. Overené v Electrone (ťahanie, pridanie, orezanie), PDF export plátna nie.

- 1.5.49: plátno 16 × 16 sú ŠTVORCE: štvorcové plátno (výška galérie 616/560 px, vodorovne vycentrované, `tileRect` gn), v editore 480 × 480 px; text v políčku = „Pridať text“ po označení. Staré 5 × 2 galérie ostávajú, tlačidlo „Plátno 16 × 16“ ich znova rozloží.

- 1.5.50: plátno 16 × 16 (1.5.48/49) ZRUŠENÉ. Prezentácia: dosky políčok – Fotogaléria 7 × 2 (`sl.gc` 7, staršie 5 × 2), „Text a fotky“ a „Základné údaje“ 3 × 4 (`sl.gc` 3, 516 × 616 px, `RDPres.autoBoardSide`, `sideGal`, `tileRect(t,w,h,cols,rows)`). Editor `drawBoard`: ťahom označiť voľné políčka → fotka/text, ťahanie okrajov políčka (`.phhandle`) na všetky štyri strany, hover šípky `.phmg` na spojenie so susedným, klik = menu (orezať, text, rozdeliť, vyprázdniť). `openCrop(m, n, done, fixed)` pri pevnom rámiku: Automaticky / Celá fotka / Vyplniť rámik. Staré `sl.gn` sa pri načítaní zahodí (rozloženie sa zostaví z `photos`).

- 1.5.51: AI na preklady = pref `trans {provider: groq|gemini|ai}` (Nastavenia › AI › „AI na preklady“, `transCard`; predvolene Groq). `aiCall(sys, user, {via})` – `groq` volá `RDAI.groqText(..., {direct:true})` (obíde Gemini backend), `gemini` použije vstavaný/vlastný Gemini kľúč, `ai` = AI z nastavení. Používa `translatedDoc` (prezentácia, scenár, dispozície) aj `revTranslate`.

- 1.5.52: Ignorované nálezy kontroly: `doc.ignored [{t, b, m}]` (text nálezu, blok) – políčko „Ignorovať“ pri každom náleze v `openCheck`, zhoda podľa podobnosti slov (`igSim` ≥ 0,6, v rovnakom bloku ≥ 0,4), odkaz „Ignorované nálezy: N · zobraziť“; model normalizuje a `RD.merge` zjednocuje. Žiadne plošné skrývanie v AI promptoch. Iba kontrola scenára (nie dispozícií). Kópia modelu v TC Loggeri pole nepozná.

- 1.5.53: nová Fotogaléria = 6 × 2 (`sl.gc` 6; 5 a 7 ostávajú podporené, `autoBoard(photos, cols)`), tlačidlo „Rozloženie 6 × 2“.

- 1.5.54: Prezentácia – nové snímky len z `ADD_KINDS` (Postavy, Základné údaje, Text a fotky, Fotogaléria, Videogaléria, Doplňujúce info → výber Menu podniku / Recenzie; existujúce druhy `menu`/`reviews` ostali). Úvodná snímka je povinná: `presOf()` ju vytvorí/presunie na začiatok, nedá sa zmazať ani presunúť. Popisok fotky `m.cap` (prázdny sa neukladá ani nezobrazí; v PDF `.ph .cap`). Videogaléria `sl.vids[{id,url,title,cap,thumb}]` (`videosEditor`, `videoThumbData`: YouTube / Vimeo oEmbed / Nextcloud preview / og:image), v PDF 6 videí na stranu, náhľad s odkazom. TC Logger kópia model.js nové polia zahodí. Spájanie políčok: rohové „L“ (`.phmg.phl`, ph-nw/ne/se/sw) natiahnu políčko smerom k rohu o 1 políčko vodorovne aj zvislo (`fits` musí byť voľné); tlačidlá Popisok a Orezať sú hore v strede.

- 1.5.55: Prezentácia – snímky `docs` (Dokumenty: `sl.docs[{id,url,title,cap,thumb}]`, `videosEditor(sl,'docs')`, náhľad `videoThumbData`/`docThumbFile`/`docPlaceholder`) a `extra` (prázdna stránka; tlačidlá Recenzie, Text a fotky, Fotogaléria, Videogaléria, Dokumenty, **Načítať z webstránky** = `extraFromWeb`: adresa → appka prezrie stránku/PDF (`pdfTextLines`) a ponúkne Fotky / Text / Dokumenty; Text sám rozpozná menu (≥ 4 riadky s cenou alebo odkaz na menu → `menuFromWeb`, Groq ak je kľúč, inak AI/heuristika) a po načítaní upozorní, ak prepis zaberie viac ako jednu snímku). Samostatná voľba „Menu podniku“ zrušená. Menu v PDF sa delí do 2–3 vyvážených stĺpcov (`wt`, `CAP`), na spodku každej strany okrem poslednej „⇊ pokračovanie ⇊“ (`.cont`, aj videá/dokumenty), `sl.one` = iba jedna strana. Export PowerPoint: `web/pptx.js` (`RDPptx.build`, snímky = obrázky z PDF cez pdf.js + klikateľné odkazy z anotácií), tlačidlo „PowerPoint (.pptx)“ (`presExportPptx`); .key sa vyrobiť nedá (Keynote otvorí .pptx). Overené na skutočných stránkach restaurace-laguna.cz (HTML) a PDF z dish.co; Groq sa v cloude nedal volať (blokovaný host).

- 1.5.56: tlačidlá v PDF prezentácie: menu = „PREJSŤ NA WEB“ so zemeguľou (`GLOBEIC`), galéria/text = „VŠETKY FOTKY“ s ikonou fotografie (`PHOTOIC`), biele čiarové ikony.

- 1.5.57: nová prezentácia (`newPresentation`) vždy dostane `RDPres.defaults` (6 snímok), `presOf()` naplní šablónou aj prázdnu `pres.slides` (predtým po zavedení povinnej úvodnej snímky ostala iba úvodná).

- 1.5.58: pozadie snímky prezentácie = `RDPres.bgOf(farba)`: sivý zvislý prechod (#f1f2f4 → #d3d6dc) s ~14 % príměsou akcentovej farby dole (funguje pre každú hex farbu, aj vlastnú; `presColor` je iba akcent). Názov snímky `.bar` = zaoblený box (12 px) s tieňom na celú šírku (24–1256 px), `head()` odhadne 1–3 riadky (24 px na znak) a `shiftPage` posunie obsah nižšie; hlavička (`.sub`) a telo sú v obale s `translateX(18px) scale(.9708)` (väčší ľavý/pravý okraj, zarovnané s textom v boxe), tlačidlá `.all` a `.cont` ostávajú pri okraji boxu. Fotky vpravo (text/info) sú pod boxom, 516 × 500 px. Tlačidlá 26 px kurzíva, výška 50 px.

- 1.5.59: úvodná snímka – `sl.vids` (viac videoodkazov, staré `sl.link` sa pri otvorení editora prenesie), `sl.nomap` vypne mapku aj mapu štátu; mapa štátu `.map2` prekrýva box s názvom (box má `padding-right` 215 px, `.map2` sa v `shiftPage` vyberie mimo posunutého obalu), mapka `.map` je v akcentovom zaobleno boxe s tieňom vpravo dole. Nová snímka `kind 'map'` (`sl.mp` {lat,lon,zoom,addr,img,route} z `mapPicker` – bod alebo trasa, `sl.map2` = štát, `sl.text`), v `ADD_KINDS` aj medzi tlačidlami Extra. PDF prezentácie bez limitu (`maxMB: 0` = bez zmenšovania fotiek). `.cph .ib` je centrovaný (krížik nebol vycentrovaný).
- 1.5.60: mapa pri postave `q.map` (model `normMapObj`, tlačidlo Mapa pri postave → `mapPicker`; v prezentácii `.pmap` POD textom postavy, výška sa počíta v `narrowH`/`wideH`); mapa štátu má jemný prechod (`RDMaps.render(..., fill)`, `RDPres.mapFill(doc)` = od bielej k odtieňu spodku pozadia; zapečie sa pri vložení); snímka Mapa bez akcentového rámika.
- 1.5.61: editor snímky – riadky karty sú dvojice (popisok + obsah v mriežke): osamelý `label.chk` posunie všetko za ním o stĺpec, preto vždy `h('label',{},'Názov'), obsah`. „Údaje o podniku“ → „Všeobecné údaje“ (UI texty, kľúče v i18n).
- 1.5.62: mapa štátu `sl.mc {cc,lat,lon,f}` – `presMapRefresh` (volá `presOf`) ju prekreslí, keď sa zmení kľúč výplne (`RDPres.mapFill(doc)`); stará biela mapa na snímke Mapa sa prekreslí z `sl.mp`, na úvodnej raz podľa adresy (`RDDisp.locate`). Stály odkaz na iOS: https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest/download/Rundown-Companion.ipa
- 1.5.63: `extraFromWeb` – ak stránka nemá `p/h/li` odseky, berie text cez `pageLines` (jedálny lístok býva v div/td); možnosť Text je zapnutá aj pri `priced >= 4` alebo odkaze na menu. „Menu podniku“ zmizlo z bočného panela Casting (view 'menu' ostáva, otvára sa tlačidlom „Upraviť menu“ pri snímke Menu).
- 1.5.64: Extra › Načítať z webstránky má voľbu „Čítať cez AI“ (`useAI` → `menuFromWeb`, úprava textu). Všeobecné údaje (`viewVenue`): začínajú prázdne, `RDPres.VENUE_DEF` sú iba návrhy (tlačidlá). Náhľad v lište podľa modulu (`mod`: cast = prezentácia, prod = dispozície, scen = scenár). Bočné menu: `sideReorder` – ťahanie snímok prezentácie (úvodná ostáva prvá) a blokov scenára (aj medzi dňami).
- 1.5.65: Moderátori (viewPeople): karta „Moderátori“ pod sebou + „Pridať moderátora“ (viac ich); `q.hideOv` = „Zobraziť v prehľade postáv“ vypnuté (print.js `people()`, docx.js `mainP` ich vynechá, v scénach ostávajú). „Automaticky v novom scenári“ = `autoNew` v zozname `rd.hosts.<RELÁCIA>` a v adresári postáv (Archív postáv, `dirClean`); nový moderátor ho nemá. Prehliadač prezentácií (`openOne`) po otvorení scenára prepne na `go('pres')`.
- 1.5.66: Adresár postáv v bočnom menu Casting/Scenár/Produkcia (`openDir('people')`). Export dispozícií › „Poslať štábu e-mailom“ (`mailCrew`): Štáb s platným e-mailom, Bcc, PDF cez `Host.renderPdf`; ipc `rd:mailCompose` – Mac: osascript → Mail.app s prílohou (NSAppleEventsUsageDescription v Info.extra.plist), inak mailto + ukáže súbor. Mail.app cez AppleScript nebol vyskúšaný na reálnom Macu (iba dialóg s mock Host.mailCompose).
- 1.5.67: karta moderátora (`.person.host` v style.css): fotka vľavo (280 px), údaje vpravo, karty pod sebou (hostGrid max 860 px); do 760 px fotka hore.
- 1.5.68: karta moderátora (`q.host` vo `viewPeople`) má iba meno, vek, funkciu (`role`), poznámku (`story`) a „Zobraziť v prehľade postáv“ (`hideOv`); fotka 150 px vľavo. Ostatné polia (popis, hear, videá, mapa, neúčinkuje) sa pri moderátorovi nezobrazujú.
- 1.5.69: ikonky druhu dokumentu `kindIc(kind)` (`KINDS_IC`: scen = film, dispo = route, pres = photo; farby `.kic.k-*`) v hlavičke bočného panela (`#docKind` podľa modulu), vo vyhľadávaní (`FSEC`) a na kartách (knižnice, archív scenárov/dispozícií, prehliadač prezentácií).
- 1.5.70: Adresár postáv (`openDir('people')`) = tri karty (data-t 0 moderátori, 1 vedľajšie, 2 účinkujúci) s vlastným „Nový …“; ikonka `ppl`; moderátor z archívu sa zapíše do `rd.hosts.<RELÁCIA>` (`syncHostAuto`). Postava má `phone` a `email` (model, karta, adresár `dirClean`, minor riadok) – zatiaľ nie sú v exportoch.
- 1.5.71: Moderátor z adresára postáv aj priamo v scenári (`pplDirPick(false, true)`); `pplDirSoon` zapíše moderátora s menom do adresára sám (po `dirLoad`).
- 1.5.72 (nevydané): ikonka druhu dokumentu `#docKind` je veľká (38 px) vľavo od riadkov SxxExx + názov (grid v `#side .ttl`), nie pri názve knižnice.
- 1.5.72 tvOS (`tvos/`, XcodeGen RundownTV, bez WebView – natívny SwiftUI iba na čítanie): `Dav.swift` (PROPFIND/GET), `App.swift` (Store, LoginView s QR + ručné prihlásenie), `Scenario.swift` (parse .rundown → dni/scény/postavy), `PDFReader.swift` (CGPDFDocument, tvOS nemá PDFKit; EXPORT a CASTING PDF), `Pair.swift` (NWListener + QR `rundowntv://pair?ip&port&code`). iOS: `TVPair.swift` (URL scheme rundowntv, AppDel `application(_:open:)` + `.onOpenURL`, pošle rd.nc na Apple TV). Workflow `tvos.yml` + job `tvos` v release.yml (continue-on-error, `Rundown-Companion-tvOS.ipa`). NEOVERENÉ na reálnom Apple TV/iPhone (iba kompilácia v Actions); inštalácia tvOS .ipa bez Xcode neznáma. Ikona veľká `#docKind` 38 px vľavo od SxxExx + názvu.
- 1.5.73 iOS bez DocumentGroup: `WindowGroup` + `Workspace.current` (cesta otvoreného scenára), Swift Host `libTree/openHere/newHere/libCreate`, `save` zapisuje do súboru (nový → `01 LIBRARY/<knižnica>/<scenár>/`), `load` vráti `browse:true` → prehliadač Projekty (`noScen`). Root = priečinok z `archivePick` (bookmark) alebo Documents; tlačidlo „Priečinok projektov…" vo `viewProjects` pre iOS. `Host.libTree` je teraz aj na iOS, preto adresár na iOS stále ide cez `addrComposeW/addrSplitW` (`Host.kind === 'ios'`). Mac-only tlačidlá (premenovať knižnicu, kôš, archivovať) na iOS zatiaľ nefungujú. `ioscheck.yml` = kompilácia iOS na vetvách. NEOVERENÉ na reálnom iPhone.
- 1.5.74 Koncept: ⌘A označí všetky polia (`allsel`), ⌘C skopíruje `conceptPlain()`. Apple TV ručné prepojenie `tvCard()` (iOS, Nastavenia › Súbory a cloud): POST `http://<ip:port>/pair` {code,server,user,key}; Apple TV ukazuje adresu a kód pod QR.
- 1.5.75 (nevydané): iOS pracuje priamo s cloudom (host.js: WebDAV vrstva `libTree/openHere/newHere/libCreate/save/sharedRead/sharedWrite` cez `iosCall('http')`, `cloud.cur`); bez výberu priečinka, `load` vracia `browse:true`; tlačidlo „Prihlásiť do cloudu" (`ncSetup`) v Projektoch. Súbor otvorený zo Súborov ide lokálne (Swift). Názov scenára v zozname = názov priečinka (obsah súborov sa nečíta). Test: `ios1.js` (Chromium + falošný webkit most + davsrv.js).
- 1.5.76 (nevydané, etapa 1 oddelenia): `doc.kind` '' (starý spoločný) | scen | pres | dispo, `doc.link {id,title}` (dispozícia → scenár). Každý modul má svoj zoznam (`KOK`, `docFits`, `leaveDoc`, `kindMod`), nový dokument dostane druh, `newDispoLinked`. Prepínač knižníc `openLibPop`: knižnica + druh (Scenár/Prezentácia/Dispozícia) + zoznam dokumentov. ZOSTÁVA: migrácia starých kombinovaných súborov na samostatné dokumenty, automatická synchronizácia prepojených dokumentov, iOS libTree bez `kind`.
- iOS (1.5.76): bez prepínača modulov (`body.ios #mods` skrytý). Otvára sa vždy jeden dokument a jeho `kind` určuje menu (`mod = kindMod(doc.kind)`), prehliadač Projekty ukazuje všetky druhy (`docFits` je na iOS vždy true).
- 1.5.76 migrácia: ipc `rd:migrateKinds {dry}` (main.js `migrateKinds`) – každý starý súbor (`kind ''`) s prezentáciou alebo dispozíciami → nové súbory `<názov> – prezentácia/` a `<názov> – dispozícia/` v knižnici (`kind` pres/dispo, `link {id,title}` na scenár), potom sa pôvodný prepíše ako `kind:'scen'` bez pres/venue/menu/dispo (záloha v 00 SYSTEM/.zalohy; otvorené súbory sa preskočia). Tlačidlo „Oddeliť“ v pruhu nad zoznamom v Projektoch. Test: `mig1.js`. Staré CASTING snímky `*.presentation.json` ostávajú (po otvorení novej prezentácie sa prepíšu rovnakým názvom).
- 1.5.76 Prehliadač knižníc (viewProjects): knižnicu určuje prepínač hore (actLib), okno ukazuje sekcie PREZENTÁCIE / SCENÁRE / DISPOZÍCIE / ARCHÍV (cardOf); stĺpec knižníc vľavo skrytý. Otvorenie dokumentu prepne modul hore podľa kind.
- 1.5.76 Ľavé menu bez scenára = prepínač zobrazenia knižnice (projView, rd.projView): Všetko (3 stĺpce) / Prezentácie / Scenáre / Dispozície / Archív.
- 1.5.77 (nevydané): Prehliadač knižníc – Všetko = riadky prezentácia | scenár | dispozícia prepojené cez link.id; samostatné bez scenára. Drag and drop na riadok scenára = prepojiť, na pruh dole = zrušiť (ipc rd:setLink).
- 1.5.77: puzzle spoje v riadkoch prehliadača (.pr-cell.jl/.jr, ::before výrez / ::after výčnelok), ľavé menu: Nový scenár / Nová prezentácia / Nová dispozícia, fialové tlačidlo Nový scenár v hlavičke knižnice zrušené, nový dokument prepne modul.
- 1.5.78: tlačidlo knižníc hore iba prepína knižnice (openLibPop), karty v riadkoch prehliadača majú akcie pod názvom a názov skrátený na jeden riadok.
- 1.5.79 PREPOJENÉ DOKUMENTY: RD.linkSync(src,dst) (model.js) – názov, séria/epizóda, postavy (m), pri dispozícii program zo scenára (dni/bloky), čas bloku späť (novší b.m). main.js syncPartners po rd:save (2,5 s, index knižnice 120 s, keepVersion(...,true) pred zápisom partnera = dá sa vrátiť cez Verzie + .zalohy); otvorený partner dostane udalosť linkSync. Dispozícia a prezentácia majú rovnaký názov ako scenár. Nefunguje na iOS/prehliadači. Test: lk1.js.
- 1.5.79 WORK: `p.work`, `p.workAt` (model), chip #docWork v hlavičke panela a `.pc-work` na kartách (ipc rd:setWork pre zatvorené), WORK vždy prvé v zoznamoch, štítok W_RRRRMMDD_HHMM (workTag), bočné menu bez otvoreného dokumentu: ROZPRACOVANÉ zo všetkých knižníc (workSide), klik prepne knižnicu aj modul.
- 1.5.79: WORK tag v exportoch (RD.fileBase: _W_RRRRMMDD_HHMM za názvom; interné stabilné názvy ho strhnú regexom). Druh 'log' = scenár s logmi z TC Loggera (stĺpec LOG, link na scenár, linkSync ho ignoruje). Archív v prehliadači = rovnaké riadky s prepojeniami (linkedRows). Modul Logger (mod 'log', view 'logger'): otvoriť TC Logger (ipc rd:openApp, open -a 'Timecode Logger'/'TC Logger'), export kópie scenára (.rundown) a import z TC Loggera (vznikne kind log, nové id, link na pôvodný). Formát výmeny s TC Loggerom a názov aplikácie sú ODHAD – overiť na reálnom TC Loggeri. Test: lg1.js.
- 1.5.79 moduly: Nastavenia › Všeobecné › Moduly (pref modules, modOn/setModOn); Logger predvolene zapnutý iba ak rd:loggerInstalled (aplikácia Timecode Logger / TC Logger v Applications alebo Programs; test RDC_LOGGER=0|1). Farby: Dispozície červená #E8423D, Logger azúrovozelená #12A9A0.
- 1.5.80: farba modulu Dispozície červená #E8423D.
- 1.5.80: import prezentácie z PDF nastaví kind pres (predtým kind "" = zobrazené ako scenár).
- 1.5.81: prehliadač knižníc – riadky majú 3 viditeľné stĺpce, LOG je za vodorovným posuvníkom (`--cols`, `.pr-rows` overflow-x); akcie karty v `.pc-acts` v jednom riadku; archivovať/vrátiť = predvolene celý riadok (`rowAct`/`groupOf`, dialóg „celý riadok / iba tento“); WORK farba bridlicová #4A5568 (oranžová sa kryla s prezentáciami).
- 1.5.81 (úprava): LOG už nie je stĺpec – štítok „LOG“ na karte scenára (`pc-logchip`, `openLogs`) otvorí scenár s logmi; samostatný log je karta v stĺpci scenárov; riadky majú iba 3 stĺpce. WORK aktívne = akcentový gradient (--acc-d → --acc-t).
- 1.5.82 (nevydané): logy z TC Loggera majú vlastnú príponu `.rundownlog` (rovnaký JSON ako .rundown; import ho berie ako druh log, .rundown sa pýta na potvrdenie), aby sa nemiešali so scenármi. TC Logger musí export ukladať ako .rundownlog – treba doplniť v TC Loggeri. Uložený dokument v knižnici ostáva .rundown s kind log. Asociácia prípony (dvojklik) zatiaľ nie je.
- 1.5.82 (nevydané): `.rundownlog` sa otvorí aj dvojklikom/argv/Otvoriť (`importLogFile` v main.js → samostatný dokument druhu log s `link` na pôvodné id, scenár sa nemení); asociácia prípony v Info.extra.plist (UTI sk.creativision.rundownlog) a windows.iss. TC Logger (vetva claude/rundownlog v repozitári Timecode-Logger) ukladá export ako .rundownlog a vie ho otvoriť.
- 1.5.82 (úprava): WORK zapnuté = celý panel karty má jemný akcentový gradient, tlačidlo WORK je plná akcentová farba; štítok LOG je v riadku s údajmi (`.pc-meta`), neprekrýva text.
- 1.5.82 (úprava): všetky karty v riadku majú rovnakú šírku (bunky vždy padding 0 7px), spoj prepojených kariet = kruhový článok v medzere (`.pr-cell.jr .proj-card::after`), nie zrezané okraje.
- 1.5.82 (úprava): WORK karta – gradient, rámik, pruh a farba názvu podľa modulu dokumentu (`kc-pres/scen/dispo/log`, premenné --kc/--kcs); tlačidlo WORK ostáva akcentové.
- 1.5.82 (úprava): puzzle spoje sú späť (zúbkované okraje), rovnaké šírky kariet – prepojená prezentácia/dispozícia sa posunie o 14 px ku scenáru (`.pr-cell.k-pres.jr`, `.k-dispo.jl` translateX); tlačidlo WORK na karte má farbu modulu (--kc).
- 1.5.82 (úprava): karty v jednom riadku majú rovnakú VÝŠKU (`.pr-cell` flex, karta flex:1), puzzle spoje s polmesiačikom ostali pôvodné (kruhové články aj posun o 14 px zrušené).
- 1.5.82 Export logu z výroby: `web/logexport.js` (`RDLogExport.build(kind, doc, {filter})`, kind avid|premiere|resolve|txt; filter all|slates|logs; fps z `doc.logger.fps`, zápisy z `b.log` a blokov `slate`) – rovnaké formáty ako TC Logger; Export › „Log z výroby“ (iba ak scenár má logy) + PDF s logmi. TC Logger ich už mal.
- 1.5.83 PREPRODUKCIA (modul `pre`, modrý #2F80ED, `doc.kind 'plan'`, `doc.plan`, `web/plan.js` = `RDPlan`): harmonogram výroby – `plan {teams, prods[{name, place, code, team, color, start, prep (D0), days, ret, wk, hol, lock, glue, todo[{text, done, auto}], manual}], marks (obmedzenia s vlastnou farbou), school (prázdniny, `off` = ignorovať), rules, disp (čo sa zobrazí v položke vrátane loga knižnice), warnOff, dateDismiss}`. `expand` rozloží výroby na dni (D0, D1…, Návrat; preskakuje víkendy/sviatky), `warnings` (víkend, sviatok, prázdniny, obmedzenie, tím dvakrát aj v prekrytých plánoch z iných knižníc), `move` (ťahanie: celá výroba, dni držia k sebe, `glue` = uzamknutie k inej výrobe, Alt = jeden deň iba odomknutej; tvrdé porušenie = obmedzenie/tím → dialóg „Presunúť aj tak“), `html`/`xlsx` (PDF A3 na šírku cez `plan:true` v main.js makePdf, Excel ručne OOXML), `fromItems` (import z PDF cez pdf.js, stĺpce podľa polohy dátumov). Sviatky/prázdniny/obmedzenia farbia celé políčko dňa. Oznámenia (`notifRun`, Nastavenia › Oznámenia, pref `notif`): výroba do N dní bez scenára/dispozícií/prezentácie (nájde sa podľa slov z názvu), nehotové úlohy z to-do, upozornenia harmonogramu; po štarte a každé 3 h, raz denne pre položku. `planDateOffers`: scenár alebo dispozície s rovnakým názvom ako výroba a s dátumami → ponuka prevziať začiatok a počet dní. Školské prázdniny sú predvyplnené NEOVERENE (minedu.sk). Excel nemá logo knižnice. TC Logger kópia model.js `plan` nepozná.
- 1.5.84: Kontrola dispozícií cez AI (`RDAI.groqCheckDispo`, po dňoch, tlačidlo v `openCheck` pri view dispo). Krížik `.dup-x` na oznámeniach v prehliadači knižnice (localStorage `rd.dupOff` = podpis, ukáže sa znova pri zmene počtu). Stavový riadok `#sbar` dole (`statusDraw`, `setStatus`; vľavo knižnica › modul › pohľad › dokument, vpravo uložené/sync/hlásenia; skrytý na iOS a ≤ 760 px).

- 1.5.85: čitateľné upozornenia harmonogramu v tmavom režime (.pl-w má explicitnú farbu textu; triedy k-tim/k-obmedzenie).

- 1.5.86: harmonogram – ťahanie DNÍ (`RDPlan.moveDays`): klik na deň ho označí (`planSel` kľúče „výroba|štítok“), ťahaním sa hýbu označené + spojené dni (`plan.links`, `lock` výroby, `glue`); celá výroba = posun `start` (preskakuje víkendy), inak `manual` dátumy všetkých dní výroby (expand reťazí dni za sebou, preto sa pripnú všetky). Lišta Spojiť dni / Rozpojiť / Celá výroba. Klik na prázdny deň = `planNewAt` (nová výroba). Výber mesiacov `planMonths`, kalendár sa otvorí na aktuálnom mesiaci (`planScroll`). Import PDF do harmonogramu s výrobami = `RDPlan.compare` + dialóg porovnania. Sviatky/prázdniny = červené písmo + jemný červený prechod (Excel červené písmo + svetlé výplne). Harmonogram nemá WORK. WORK karta v tmavom režime = jednotný odtieň (`color-mix`). iOS build 200.
