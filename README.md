# AK5PM 2026 – pokračování po CV04

Výukové návody pro kombinované studium předmětu Programování mobilních aplikací. Navazují na vlastní CounterApp z CV01–CV04: komponentu počítadla, model `SavedCounter`, sdílenou službu a historii v Capacitor Preferences.

Tento repozitář obsahuje **zadání**, nikoliv hotovou aplikaci. Návody si otevřete vedle svého projektu `counter-app`; všechny příkazy a úpravy zdrojových souborů provádějte v něm. Vaše aplikace má vlastní Git repozitář.

## Výchozí projekt po CV04

Navazujeme na dokončené [CV04 – sdílená služba a lokální perzistence](https://github.com/radek-vala-utb/ap5pm_2026_cviceni/blob/main/cv04/README.md) z [podkladů ke cvičením AP5PM](https://github.com/radek-vala-utb/ap5pm_2026_cviceni).

Můžete pokračovat ve svém projektu po CV04 nebo použít [finální zdrojový kód CV04](https://github.com/radek-vala-utb/ap5pm-cviceni-solution) ve větvi `cv04_final`. Připravené řešení získáte následujícími příkazy. Spusťte je v adresáři pro své projekty, kde ještě neexistuje podadresář `counter-app`:

```bash
git clone https://github.com/radek-vala-utb/ap5pm-cviceni-solution.git counter-app
cd counter-app
git switch cv04_final
npm install
```

Další příkazy a úpravy provádějte v tomto projektu `counter-app`.

## Postup

| Cvičení | Výsledek | Orientační čas samostatné práce |
| --- | --- | --- |
| [CV05 – účet a Firebase cloud](cv05/README.md) | Registrace, přihlášení a vlastní živá historie | 90–120 min |
| [CV06 – REST API](cv06/README.md) | České svátky na třetí záložce | 35–45 min |
| [CV07 – Android](cv07/README.md) | Stejná aplikace na telefonu nebo emulátoru, debug APK | 30–45 min s připraveným prostředím |

Časy jsou odhady, nikoliv délka povinné kontaktní výuky. Firebase Console a Android Studio si připravte před setkáním. Vyučující může rozdělit CV05 na přihlášení a cloudovou historii.

## Než začnete

- Funguje vlastní projekt po CV04: uložení počítadla, historie, odstranění jednoho i všech záznamů, obnovení stránky.
- `SavedCounter` má `id`, `name`, `value` a `createdAt` jako ISO řetězec.
- Projekt používá standalone komponenty, Angular signals a `@if` / `@for`.
- Projdou `npm run lint` a `ionic build`.
- Máte Google účet pro Firebase a přístup k internetu.

Používáme: Node.js 26, Angular 22, Ionic 9, Capacitor 8.5 a TypeScript 6. Existující projekt nepřevádějte na novou hlavní verzi frameworku. V CV05 doplníte Firebase JS SDK 12.

## Firebase konfigurace

V CV05 nastavíte lokální `.env` podle [prázdné šablony](podklady/.env.example). Konfigurace se před spuštěním a buildem vygeneruje pomocí [přípravného skriptu](podklady/generate-firebase-config.mjs). `.env` ani vygenerovaný soubor se necommitují. Od CV05 používejte `npm start` a `npm run build`, které přípravu spustí automaticky. Podrobný postup je v [CV05, kroku 2](cv05/README.md#2-lokální-konfigurace-a-firebase-klient).

## Jak číst ukázky

Každý krok uvádí cílový soubor a místo vložení. **Importy** patří nad třídu, **vlastnosti, konstruktor a metody** dovnitř třídy. Když už import ze stejného balíčku existuje, doplňte jej. Samostatně vypsané Ionic komponenty patří také do pole `imports` v dekorátoru `@Component`.

Vygenerovanou kostru ponechte a skládejte ji z bloků. Krátké nové soubory modelu nebo konfigurace uvádíme celé. Celé existující stránky nekopírujeme. Příkaz `git switch -c` vytvoří další větev z aktuálního dokončeného stavu; nevracejte se k CV04 před každou kapitolou.

## Jak se aplikace rozšiřuje

1. V CV05 přidáte přihlášení e-mailem a heslem a cloudovou historii. Změny dat sleduje `onSnapshot()` a přístup k historii se řídí přihlášeným účtem.
2. V CV06 doplníte službu REST API a seznam svátků na třetí záložce.
3. V CV07 zabalíte dokončený web do Android aplikace a ověříte přihlášení, historii i REST API na zařízení.

Každý nový účet začíná prázdnou cloudovou historií. Data uložená v Preferences se automaticky nepřenášejí.
