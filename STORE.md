# Platené moduly a obchody – rozbor a stav

Vetva `claude/moduly-store`. Nič z tohto nie je vydané. Terajšia verzia je zazálohovaná na vetve `zaloha/1.7.21-pred-modulmi`
(Mac a Windows 1.7.21, iPhone 1.8.21; súbory sú vo vydaní v1.7.21-2aa8ad2).

## Ako sa vrátiť
Stačí túto vetvu nezlúčiť do `main`. Ak už bude zlúčená a vydaná: vrátiť stav zo zálohovej vetvy a vydať ho s vyšším číslom verzie
(appka sa na nižšie číslo sama neaktualizuje). Dáta scenárov sa nemenia, licencia je uložená iba v nastaveniach appky.

## Moduly
| Modul | Cena | Produkt v obchode |
|---|---|---|
| Scenár, Casting, Logger | zadarmo | – |
| Harmonogram (Kalendár) | dokúpiť | `sk.creativision.rundown.harmonogram` |
| Dispozície | dokúpiť | `sk.creativision.rundown.dispozicie` |

- **Teraz je všetko zadarmo.** Platený režim sa zapína v `web/license.js` (`ENFORCE`) a v `ios/Sources/Licence.swift` (`enforce`) – obe naraz.
- Skúška bez zapnutia: v prehliadači / vývojárskych nástrojoch `localStorage 'rd.lic.test' = '1'`.
- Skúšobná verzia: jeden projekt na každý platený modul, spustí sa tlačidlom. Iba PDF, s vodoznakom v hlavičke aj cez stranu.
- Odporúčané produkty: **jednorazový nákup (non-consumable)**. Predplatné by potrebovalo ďalšie texty, pravidlá a obnovovanie.

## Čo je pripravené
- Mac a Windows: ponuka namiesto zamknutého modulu, pruh skúšobnej verzie, karta Nastavenia › Moduly a licencia, kontrola exportov a náhľadu.
- Mac App Store: nákupy cez StoreKit (`store.js`), vypnuté vlastné aktualizácie, sandbox entitlementy, `scripts/pack-store.js mas`.
- App Store (iPhone, iPad): StoreKit 2 (`Licence.swift`), zamknutý Kalendár a Dispozície, privacy manifest, vyhlásenie o šifrovaní.
- Microsoft Store: `scripts/pack-store.js appx`, ikony v `build/appx/`.
- Balíky pre obchody vznikajú bez vstavaných kľúčov, tokenu a bez cloudflared.
- `.github/workflows/store.yml`: skúšobné zostavenie (nepodpísané, nič neukladá a nenahráva).

## Čo treba od vás
**Apple**
1. Apple Developer Program (99 USD ročne). Pre firmu treba D‑U‑N‑S číslo.
2. Certifikáty Apple Distribution a Mac Installer Distribution, provisioning profile pre `sk.creativision.rundown`.
3. App Store Connect: aplikácia, dva produkty (ID vyššie), zmluva o platených aplikáciách, bankové a daňové údaje.
4. Podpis a nahratie potrebuje Mac alebo macOS bežec; iOS build s Xcode 26 (to workflowy už majú).
5. Premenné pre `pack-store.js`: `APPLE_TEAM_ID`, `MAS_IDENTITY`, `MAS_INSTALLER_IDENTITY`, `MAS_PROFILE`.

**Microsoft**
1. Účet v Partner Center, rezervovať názov appky.
2. Z neho `APPX_IDENTITY`, `APPX_PUBLISHER`, `APPX_PUBLISHER_NAME`. Balík podpíše obchod.

**Do oboch obchodov:** zásady ochrany súkromia (webová adresa), podpora, popisy, snímky obrazovky, testovací účet cloudu pre recenzenta.

## Riziká pri schvaľovaní a fungovaní (neoverené, treba rozhodnúť)
1. **Funkcie bez kľúčov.** V obchodnej verzii nefungujú vstavané AI, Vimeo, recenzie a Mapy.com, kým si používateľ nezadá vlastný kľúč.
   Riešenie: vlastný server, ktorý kľúče drží a stráži limity.
2. **Sandbox na Macu.** Bez výberu priečinka appka neuvidí iCloud Drive priečinok, priečinok klienta Nextcloud ani export z TC Loggera.
   Treba doplniť výber priečinka so záložkou (security-scoped bookmark) a otestovať. **Toto je najväčšia zostávajúca práca.**
3. **AppleScript a pomocné programy** (Mail, Numbers, `sips`, `brctl`) v sandboxe zrejme nepôjdu; treba ich skryť alebo nahradiť.
4. **WhatsApp Web** v appke číta stránku neoficiálne: pravdepodobný dôvod zamietnutia. Odporúčam v obchodnej verzii nechať iba import exportu chatu.
5. **Sťahovanie recenzií a videí** z cudzích služieb a automatické prihlasovanie na talentový web môžu recenzenti odmietnuť;
   sú to aj interné funkcie jednej produkcie.
6. **Názvy relácií** NA NOŽE, HOTEL SK a logo sú cudzie značky; vo verejnej appke ich nepredvyplňovať.
7. **Kúpa mimo obchodu** (dnešné sťahovanie z GitHubu, priame .exe): nákup tam nie je. Treba vybrať poskytovateľa platieb a overovanie licencie.
8. **Ochrana licencie** je iba v appke. Kto upraví súbory, obíde ju; Mac účtenka sa neoveruje.
9. **Nákup Mac + iPhone:** pri rovnakom bundle id sa dá nastaviť ako jeden spoločný nákup. Windows je vždy samostatný.
10. **Nákupy v Microsoft Store** zatiaľ nie sú napojené; vo Windows appke tlačidlo „Kúpiť“ iba oznámi, že kúpa bude vo verzii z obchodu.

## Neoverené
Podpis, odoslanie do obchodov, skutočný nákup, beh v sandboxe na Macu, balík appx na Windows. Nové texty sú iba po slovensky.
