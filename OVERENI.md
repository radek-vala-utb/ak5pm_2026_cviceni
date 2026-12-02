# Ověření návodů

Datum: 2. 12. 2026.

## Sestavení ukázek

Z aktuální CounterApp po CV04 v `AK5PM/ap5pm-cviceni-solution` vznikla dočasná kontrolní kopie mimo výukový repozitář. Do ní byly vloženy bloky přímo z Markdown návodů CV05 a CV06, včetně jednorázového přepojení služeb a doplnění HTML. Původní aplikace nebyla upravena.

Ověřeno na Node.js 26.7.0 s dostupnými závislostmi kurzu a Firebase JS SDK 12.19.0:

| Kontrola | Výsledek |
| --- | --- |
| `npm run lint` | Prošlo. |
| `ngc -p tsconfig.app.json --noEmit` | Prošlo včetně Angular šablon. |
| `npm run build` | Produkční build prošel, výstup `www/index.html`. |
| Relativní odkazy v návodech | Zkontrolovány. |
| Uzavření kódových bloků a koncové mezery | Zkontrolováno. |
| Pravidla v CV05 a `podklady/firestore.rules` | Shodná. |

Výchozí lokální aplikace měla v `Tab1Page` pět nepotřebných Ionic importů (`IonItem`, `IonLabel`, `IonList`, `IonListHeader`, `IonNote`). Angular je hlásil jako varování NG8113; nebrání sestavení a nesouvisejí s novými bloky. Čistý výchozí stav podle zadání CV04 je již nepotřebuje.

Produkční build v sandboxu nejprve končil pádem procesu bez chybového výpisu. Stejný build kontrolní kopie mimo sandbox úspěšně doběhl. Závislosti byly použity z již existující instalace; nová čistá instalace přes `npm ci` nebyla součástí ověření.

## Co toto ověření neprokazuje

Použita byla zástupná webová konfigurace. Nebyla provedena registrace proti skutečnému Firebase projektu, testy serverových oprávnění ani synchronizace mezi zařízeními. Nebyl sestaven nebo spuštěn Android APK. Tyto funkční pokusy jsou uvedeny jako konkrétní kontrolní kroky v CV05 a CV07 a je třeba je provést s vlastním backendem a Android prostředím.

Nebyla spouštěna existující sada testů původního projektu: přidané závislosti stránek vyžadují odpovídající mocky; výukový materiál jejich aktualizaci nezařazuje do povinného rozsahu.

## Ověřené podklady

Při přípravě byly porovnány postupy s oficiální dokumentací Firebase Authentication, Firestore, Angular HttpClient a Capacitor 8. Odkazy jsou uvedeny u jednotlivých kapitol. Dokumentace Androidu je záměrně v řadě v8, aby odpovídala výchozím projektům kurzu.
