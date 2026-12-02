# AK5PM 2026 – pokračování po CV04

Výukové návody pro kombinované studium předmětu Programování mobilních aplikací. Navazují na vlastní CounterApp z CV01–CV04: komponentu počítadla, model `SavedCounter`, sdílenou službu a historii v Capacitor Preferences.

Tento repozitář obsahuje **zadání**, nikoliv hotovou aplikaci. Návody si otevřete vedle svého projektu `counter-app`; všechny příkazy a úpravy zdrojových souborů provádějte v něm. Vaše aplikace má vlastní Git repozitář.

## Postup

| Cvičení | Výsledek | Orientační čas samostatné práce |
| --- | --- | --- |
| [CV05 – účet a Firebase cloud](cv05/README.md) | Registrace, přihlášení a vlastní živá historie | 90–120 min |
| [CV06 – REST API](cv06/README.md) | České svátky na třetí záložce | 35–45 min |
| [CV07 – Android](cv07/README.md) | Stejná aplikace na telefonu nebo emulátoru, debug APK | 30–45 min s připraveným prostředím |

Časy jsou odhady, nikoliv délka povinné kontaktní výuky. Firebase Console a Android Studio si připravte před setkáním. Vyučující může rozdělit CV05 na přihlášení a cloudovou historii; mezi nimi se kód nepřepisuje.

## Než začnete

- Funguje vlastní projekt po CV04: uložení počítadla, historie, odstranění jednoho i všech záznamů, obnovení stránky.
- `SavedCounter` má `id`, `name`, `value` a `createdAt` jako ISO řetězec.
- Projekt používá standalone komponenty, Angular signals a `@if` / `@for`.
- Projdou `npm run lint` a `ionic build`.
- Máte Google účet pro Firebase a přístup k internetu.

Držíme technologickou řadu původního kurzu: Node.js 26, Angular 22, Ionic 9, Capacitor 8.5 a TypeScript 6. Existující projekt nepřevádějte na novou hlavní verzi frameworku. V CV05 doplníte Firebase JS SDK 12.

## Jak číst ukázky

Každý krok uvádí cílový soubor a místo vložení. **Importy** patří nad třídu, **vlastnosti, konstruktor a metody** dovnitř třídy. Když už import ze stejného balíčku existuje, doplňte jej. Samostatně vypsané Ionic komponenty patří také do pole `imports` v dekorátoru `@Component`.

Vygenerovanou kostru ponechte a skládejte ji z bloků. Krátké nové soubory modelu nebo konfigurace uvádíme celé. Celé existující stránky nekopírujeme. Příkaz `git switch -c` vytvoří další větev z aktuálního dokončeného stavu; nevracejte se k CV04 před každou kapitolou.

## Jak se aplikace rozšiřuje

1. V CV05 přidáte hotový způsob přihlášení e-mailem a heslem. Potom novou cloudovou službu a jednou na ni přepojíte dvě stránky.
2. Cloudová historie od začátku používá `onSnapshot()` a reaguje na změnu účtu. Nevytváříte dočasnou verzi s anonymním účtem ani opakovaným ručním načítáním.
3. V CV06 doplníte službu REST API a obsah třetí záložky. Počítadlo a historii již neměníte.
4. V CV07 zabalíte dokončený web do Android aplikace. Přihlašování i REST používají stejný kód.

Data z Preferences se automaticky nepřenášejí. Po přepojení na cloud začíná každý nový účet prázdnou historií; původní lokální služba zůstává v projektu pro porovnání.

## Odevzdání

Ve vlastním repozitáři odevzdejte zdrojový kód, `package-lock.json`, `firestore.rules` a po CV07 také nativní projekt `android/` bez sestavených souborů a lokálních cest. Přiložte krátké ověření: dva účty mají oddělená data, stejný účet sdílí historii mezi webem a Androidem, API zobrazí data i chybu. Debug APK přiložte k odevzdání samostatně podle pokynů vyučujícího.

Pro vyučujícího: [organizace výuky a omezení rozsahu](LEKTOR.md), [záznam ověření návodů](OVERENI.md).
