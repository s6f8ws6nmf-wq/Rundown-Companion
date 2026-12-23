---
name: rundown-scenar
description: Písanie a úprava scenárov reality TV (NA NOŽE, HOTEL SK a iné) priamo vo formáte aplikácie Rundown Companion (.rundown) – scény, TMZ, delenie a zlúčenie štábu, kamery, zvuk, lokácie, produkčné poznámky. Použiť vždy, keď používateľ chce scenár, deň nakrúcania alebo scény „do Rundown Companion“, „do appky“, „.rundown“, alebo keď pošle .rundown súbor či text začínajúci „=== RUNDOWN COMPANION ===“ / „# DEŇ“.
---

# Scenár vo formáte Rundown Companion

Používateľ (producent reality TV, slovenčina) píše scenáre v aplikácii **Rundown Companion** (Mac, iPhone, iPad).
Scenár natiahne do **Timecode Loggera**, kde sa počas nakrúcania loguje po scénach. Ty píšeš scenár
**priamo v jej formáte** – výstup je súbor `.rundown`, ktorý sa otvorí v appke (alebo text, ktorý sa vloží cez
tlačidlo Claude › Vložiť od Clauda). Claude sa s appkou nespája cez API – vždy odovzdávaš súbor alebo text.

## Úprava EXISTUJÚCEHO scenára (vždy takto)
Nikdy nestavaj existujúci scenár nanovo (`build` bez `--base`, ani `--full`) – stratili by sa fotky, videá, prezentácia, komentáre.
1. Vyžiadaj si **aktuálny export `.rundown` z appky** (Export › Kópia súboru). Starý súbor z minulosti nestačí – v appke sa medzitým mohlo meniť.
2. `node scripts/rundown.js text povodny.rundown -o scenar.txt` a v texte uprav IBA to, čo používateľ chce. Riadok `EXPORT: …` a všetky `{id}`
   nechaj bez zmeny (podľa `EXPORT` appka spozná, čo sa v nej medzitým upravilo). Nová scéna = nadpis bez `{id}`. Presun do iného dňa = celý blok aj s `{id}` prenes pod druhý deň.
3. `node scripts/rundown.js diff povodny.rundown scenar.txt` – skontroluj, že sa zmenili iba scény, ktoré mali. Zoznam zmien napíš aj používateľovi.
4. `node scripts/rundown.js build scenar.txt --base povodny.rundown --patch` – výstup je pôvodný súbor, zmenené je iba to, čo sa zmenilo v texte
   (nezmenené bloky ostanú aj s časom `m`, neznáme polia sa zachovajú, zmenené bloky = pôvodný blok + nové polia). Bez `--patch` je správanie s `--base` rovnaké.
5. Odovzdaj `.rundown` (alebo text). Používateľ ho v appke vloží cez **Import › Aktualizovať tento scenár z textu / z .rundown**, kde uvidí náhľad zmien a potvrdí ich.
- Text iba so zmenenými scénami: `--partial` (v appke políčko „Text obsahuje iba zmenené scény“) – čo v texte chýba, sa nemaže; `## PO {id}` pred novou
  scénou určí, za ktorú patrí; `## ZMAZAŤ {id}` scénu zmaže. Bez prístupu ku kódu odovzdaj takýto text.
- Dve scény môžu mať rovnaké `{id}` v rôznych dňoch – platí deň + id, id neopravuj. Postava, ktorá v texte chýba, sa sama nezmaže. Uzamknutý (hotový) deň sa nemení.
- Text nevie vyjadriť podčiarknutie a vyznačenie; riadky, ktoré nezmeníš, si ich nechajú.

## Postup pri NOVOM scenári
1. Prečítaj všetky podklady (PDF prezentácia, menu, starý scenár, .rundown). Ak používateľ pošle `.rundown`,
   preveď ho na text: `node scripts/rundown.js text scenar.rundown --logs > scenar.txt` – logy „z výroby“ z TC Loggera
   sú cenné skúsenosti (čo sa reálne nakrútilo).
2. Napíš scenár v **textovom formáte** (nižšie) do súboru `.txt`.
3. Vyrob súbor: `node scripts/rundown.js build scenar.txt`.
   Skript vypíše prehľad a **kontrolu** (delenie bez zlúčenia, rovnaká kamera/zvuk/človek v dvoch štáboch, poradie
   časov a dátumov, postava, ktorá neúčinkuje, DOPLNIŤ/OVERIŤ). Chyby oprav a spusti znova.
4. Odovzdaj `.rundown` (názov `NANOZE_<Nazov>_RRRRMMDD_HHMM.rundown`, skript ho dá sám) a v krátkosti napíš,
   čo je hotové, čo treba DOPLNIŤ/OVERIŤ. Na požiadanie daj aj text (na vloženie do appky).
   Bez prístupu ku kódu (claude.ai bez nástrojov) odovzdaj iba text vo formáte v bloku kódu.

## Textový formát
```
=== RUNDOWN COMPANION ===
RELÁCIA: NA NOŽE
NÁZOV: PENZIÓN POD LESOM
SÉRIA: 3                  (voliteľné; v hlavičke S03E05, inak SxxExx)
EPIZÓDA: 5
FARBA: #3B4D6B              (voliteľné – farba hlavičky a pruhov v exporte)
PODTITUL: JEDLO JE DOBRÉ – VŠETKO OSTATNÉ NIE
@MIESTO: Horná Ves
@VÝROBA: **DEŇ 0**: 11. 12. 2026 (piatok) / **HLAVNÁ VÝROBA**: 14. – 16. 12. 2026
@PREZENTÁCIA: https://…            (riadky hlavičky „@ŠTÍTOK: hodnota“; URL dostane QR kód)
@VŠETKY FOTKY: https://…
KAMERY: CAM A, CAM B, CAM C, CAM D, PTZ, GO PRO, 360°, PRENOSÁK, CUPRA RIG
ZVUK: ZVUK A, ZVUK B, MIKROPORTY, IBA ZVUK
LOKÁCIE: Reštaurácia – sála | Reštaurácia – kuchyňa | Auto

ÚVOD:
**TÉMA 1: …** text témy
**RIEŠENIE:** …

POSTAVY:
- Peter (45) – majiteľ: bývalý vodič autobusu, …
- Fero (54) – kuchár – NEÚČINKUJE
- Maťo – MODERÁTOR
- ČAŠNÍČKA – VEDĽAJŠIA: príde iba na večeru   (vedľajšia postava: bez fotky, iba názov a popis)
- Patrícia (35) – majiteľka
  potrebujeme počuť:        (otázky pre synchróny – odrážky odsadené)
    - kaviareň – jej sen; prečo reštaurácia
    - vianočný večierok – **vytiahnuť z nej emóciu**

# DEŇ 0 – NÁZOV DŇA | 2026-12-11

## SCÉNA: PRÍCHOD MAŤA {b123}      (názov scény vždy VEĽKÝMI písmenami)
čas: 9:00
postavy: Peter, Maťo
lokácia: Reštaurácia – sála
počet kamier: 2
kamery: CAM A, CAM B, GO PRO
zvuk: ZVUK A
cieľ: hneď musí byť jasné, že …
fotky: https://…/foto.jpg
odkazy: [Prezentácia](https://…)
text:
Čo sa deje (ľavý stĺpec). *Repliky a otázky moderátora kurzívou.*
- odrážky
poznámka:
Menšia sivá poznámka pod textom scény.
rekvizity:
skrabošky (6), smaltované hrnčeky
pp:
Coca-Cola, Tesco poukážky
cliffhanger:
Čo je za dverami?          (napínavý záver scény)
pole HUDBA:
Vlastné pole – názov po „pole“, text pod ním (tiež menším sivým písmom).
poznámky:
Produkčné poznámky (pravý sivý stĺpec). !!POZOR – červené upozornenie!!

## PLAYOUT: VIDEO OD LENKY       (čo sa hrá z playoutu; staré „TMZ“ sa načíta tiež)
súbor: https://… (odkaz na súbor)
zdroj: popis
dĺžka: 0:45
text:
Maťo si v aute pustí video …

## DELENIE ŠTÁBU
A: Maťo, Lenka – CUPRA RIG
A kamery: CAM A, CUPRA RIG
A zvuk: ZVUK A
A postavy: Maťo
A poznámka: …
B: Tomáš, Zuzana – prenosový voz
B kamery: CAM B

## SCÉNA: CESTA DO REŠTAURÁCIE
štáb: A
…

## ZLÚČENIE ŠTÁBU

## PÁS: STOPTRIK            (červený pás cez celú šírku; aj PREDTÝM – POTOM, PRERÁBKA)
fotky: https://…/pred.jpg, https://…/po.jpg   (voliteľné – fotky pod pásom)

## SYNCHRÓNY: SYNCHRÓNY      (box pre každú postavu; prázdny blok = všetky postavy s „potrebujeme počuť“)
### BARBORA – majiteľka
- ako sa dostali k reštaurácii
### MICHAL
- čo nevie (variť)
Rekvizity a product placement píš do sekcií `rekvizity:` a `pp:` scény (položky oddelené čiarkou) –
appka z nich robí výpis rekvizít a výpis PP v dispozíciách (deň, čas, scéna).

## POZNÁMKA: OTVORENÉ OTÁZKY  (text cez celú šírku)
```
- Typy blokov: `SCÉNA`, `PLAYOUT` (čo sa hrá z playoutu; `TMZ` = to isté), `DELENIE ŠTÁBU` (riadky `A: kto…`,
  `A kamery:`, `A zvuk:`, `A postavy:`, `A poznámka:`, max. A–D), `ZLÚČENIE ŠTÁBU` (iba oddeľovač), `PÁS`,
  `SYNCHRÓNY` (`### MENO – rola` + odrážky), `POZNÁMKA`.
- Kľúče pod nadpisom (všetky voliteľné): `čas`, `štáb`, `lokácia`, `počet kamier`, `kamery`, `zvuk`, `postavy`, `súbor`,
  `zdroj`, `dĺžka`, `cieľ`, `fotky`, `odkazy`. Potom `text:`, `poznámka:`, `pole NÁZOV:` a `poznámky:` (viac riadkov). `z výroby:` píše iba TC Logger – nevypĺňaj.
- Formátovanie: `**tučné**`, `*kurzíva*`, `!!červené!!`, `~~prečiarknuté~~`, odrážky `- `.
- Deň v texte = celý deň (scéna, ktorá v ňom chýba, sa pri aktualizácii navrhne na zmazanie) – pri úprave posielaj deň celý, alebo použi `--partial`.

## Pravidlá obsahu
- Vždy „nakrúcať / nakrúcanie / nakrútiť“, nikdy „natáčať / natáčanie / natočiť“.
- Kamery a zvuk iba zo zoznamov `KAMERY` / `ZVUK` (nové pridaj do zoznamu). Lokácie opakuj presne rovnako.
- Každá scéna so štábom A/B leží medzi `DELENIE ŠTÁBU` a `ZLÚČENIE ŠTÁBU`. Ten istý človek, kamera ani zvuk nemôžu byť
  naraz v dvoch štáboch. Scény oboch štábov idú paralelne – zoraď ich podľa času.
- Nič nevymýšľaj (čísla, mená, nájom, mzdy, novinári) – nechaj `DOPLNIŤ` / `OVERIŤ`. Citlivé témy označ !!…!!.
- Postava s `NEÚČINKUJE` sa nesmie objaviť v scénach.
- Štýl a štruktúra relácie podľa jej skillu (napr. `na-noze-scenar`, `hotel-sk-scenar`) – tento skill určuje iba formát.
- Ak používateľ pošle minulý scenár ako vzor („postup z minulej relácie“), prevezmi štruktúru dní, rytmus scén,
  delenie štábu a techniku, a poučenia z logov „z výroby“ – nie mená a fakty.

Vzor celého súboru: `vzor_u_lipy.txt`.
