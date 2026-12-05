# Rundown Companion

Písanie scenárov pre reality TV (NA NOŽE, HOTEL SK, …) – Mac (aj Big Sur), iPhone a iPad.
Scenár sa natiahne do **Timecode Loggera**, kde sa počas natáčania loguje po scénach; späť z neho príde
scenár s logmi z výroby (PDF s tretím stĺpcom LOG).

- Scény, TMZ, delenie a zlúčenie štábu (A–D), pásy (STOPTRIK), poznámky; lokácie, kamery a zvuk na zaklikávanie.
- Dva stĺpce ako v scenári: čo sa deje / produkčné poznámky. Fotky a odkazy – vstavaný prehliadač Nextcloudu (náhľady, výber, nahrávanie).
- Projekty v iCloud Drive › Rundown Companion – dostupné na Macu aj v iPhone.
- **Import** PDF / Word / Pages / TXT – Groq (zadarmo) alebo Claude (kopírovať/vložiť) z nich urobí scenár.
- **Archív relácií** – minulé scenáre (aj s logmi); deň zo vzoru, „prispôsobiť cez AI“, vzor pre Clauda.
- Kontrola (štáby, kamery, časy, postavy) + Groq hľadá nezmysly a rozpory.
- Export PDF a Word (.docx pre Pages) vo vzhľade scenára NA NOŽE, `.rundown` pre TC Logger, text pre Clauda.
- Svetlý, tmavý a automatický vzhľad.

## Inštalácia na Mac (bez upozornenia „neoverený vývojár“)
Otvorte Terminál a vložte:
```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/install.sh)"
```
Skript stiahne správnu verziu (Intel / Apple Silicon), dá ju do Aplikácií a spustí. Rovnako Timecode Logger:
```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/install.sh)" _ tc
```
Ďalšie verzie sa nainštalujú samy z aplikácie (Aktualizovať teraz).
Ručne: DMG z https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest – prvé spustenie pravý klik › Otvoriť.

iPhone/iPad: `Rundown-Companion.ipa` z tej istej stránky, inštalácia cez Sideloadly.

## Claude
Claude sa nepripája cez API. V appke tlačidlo **Claude** skopíruje scenár s pokynmi, odpoveď sa vloží späť.
Skill `skills/rundown-scenar` (zip v `dist-skill/`) naučí Clauda písať rovno súbor `.rundown`.
