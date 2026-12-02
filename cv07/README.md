# CV07 – stejná aplikace na Androidu

**Cíl:** zabalit webovou aplikaci z CV06 do Capacitor kontejneru, spustit ji na zařízení a vytvořit debug APK. Angular komponenty, cloudovou službu ani REST API nepřepisujete.

## Předem doma: připravte prostředí

Instalaci a první stažení Gradle závislostí nechte proběhnout před výukou. Potřebujete:

- Android Studio alespoň 2025.2.1 pro Capacitor 8,
- v **Tools → SDK Manager**: Android SDK Platform 36, Build-Tools, Platform-Tools a Command-line Tools,
- buď emulátor a obraz API 36 v **Tools → Device Manager**, nebo telefon s Androidem 7 / API 24 či novějším,
- internet pro první sestavení, přihlášení, Firestore a REST API.

V Device Manageru zvolte **Create Virtual Device**, telefon a obraz API 36 odpovídající procesoru počítače. Na Apple Silicon volte ARM64, na běžném Intel/AMD počítači x86_64. Emulátor jednou spusťte a počkejte na domovskou obrazovku.

Alternativa s telefonem: zapněte možnosti pro vývojáře a **Ladění USB**, připojte datovým kabelem a na telefonu potvrďte důvěru počítači. Windows někdy potřebují ovladač výrobce.

Android Studio obsahuje JDK. V **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK** použijte jeho vestavěný runtime. [Požadavky Capacitor 8](https://capacitorjs.com/docs/v8/getting-started/environment-setup)

## 1. Výchozí stav a větev

Ve vlastním `counter-app`, na dokončeném CV06:

```bash
git status
git switch -c cv07/android
npm run lint
ionic build
npm ls @capacitor/core @capacitor/cli @capacitor/android
```

Pokud lint nebo build selže, opravte web před přidáním Androidu. Projekt z kurzu používá Capacitor 8.5; instalace balíčku bez čísla verze by mohla přidat jinou hlavní verzi.

## 2. Nastavte identitu aplikace

V existujícím `capacitor.config.ts` upravte pouze vlastnosti objektu `config`:

```typescript
appId: 'cz.utb.fai.ak5pm.counterapp',
appName: 'CounterApp',
webDir: 'www',
```

`appId` identifikuje nativní aplikaci, `appName` je název pod ikonou a `webDir` odkazuje na webový výstup. V `www` musí po sestavení ležet `index.html`; projekt z CV04 má odpovídající `outputPath` v `angular.json`.

Máte-li již vlastní Android projekt, jeho `appId` ponechte a tento krok přeskočte. Po vygenerování Androidu samotná změna `appId` v konfiguraci nepřejmenuje nativní balíček. Do odevzdávané konfigurace nepřidávejte `server.url`; aplikace má používat zabalené soubory.

## 3. Přidejte platformu jednou

Pokud Android balíček ještě nemáte, do projektu z kurzu s řadou 8.5 doplňte:

```bash
npm install @capacitor/android@8.5.0
```

Pokud jej již máte ve stejné řadě jako `core` a `cli`, instalaci vynechte. Případné rozdíly hlavních verzí nejprve sjednoťte podle projektu; celý kurz nepovyšujte na Capacitor 9.

```bash
ionic build
npx cap add android
npx cap sync android
npx cap open android
```

`add` vytváří adresář `android/` pouze jednou. Pokud už adresář máte, vynechte `add` a pokračujte `sync`. `sync` zkopíruje webový výstup a aktualizuje nativní pluginy. `open` otevře Android Studio, samo aplikaci nesestaví.

Po otevření počkejte na dokončení Gradle synchronizace. Přijměte požadované licence SDK. První synchronizace může trvat několik minut.

## 4. Spusťte aplikaci

V Android Studiu vyberte modul **app**, běžící emulátor nebo připojený telefon a stiskněte **Run ▶**. Alternativně v kořeni webového projektu:

```bash
npx cap run android
```

Přihlašovací formulář používá stejné Firebase JS SDK jako web. Pro e-mail a heslo nepřidáváte nativní přihlašovací plugin ani `google-services.json`. Telefon má vlastní relaci; přihlaste se již vytvořeným účtem A, nevytvářejte pokaždé nový účet.

## 5. Ověřte propojení webu a telefonu

1. V Android aplikaci se přihlaste účtem A. Historie má obsahovat cloudové záznamy tohoto účtu.
2. V prohlížeči otevřete web se stejným účtem. V telefonu přidejte záznam: bez obnovy se objeví také na webu. Na webu ho odstraňte: zmizí i v telefonu.
3. Aplikaci ukončete a znovu spusťte. Relace se obnoví a historie se znovu načte.
4. Na třetí záložce stiskněte **Načíst svátky**. Vypněte síť zařízení, opakujte a ověřte chybu. Síť obnovte a načtení zopakujte.
5. Odhlaste se a přihlaste účtem B. Záznamy účtu A se nesmějí zobrazit.

Samotné ukončení aplikace data nemaže. Odinstalování nebo vymazání dat aplikace může odstranit místní relaci, ale cloudová historie zůstává u účtu. Po novém přihlášení ji opět získáte.

## 6. Každá další změna: build → sync → run

Změňte například jeden text v HTML a proveďte:

```bash
ionic build
npx cap sync android
```

Potom v Android Studiu znovu stiskněte Run. Ověřte nový text. Samotné `ionic serve` soubory uvnitř již nainstalované aplikace neaktualizuje.

| Příkaz | Co dělá |
| --- | --- |
| `ionic build` | Vytvoří webové soubory v `www/`. |
| `npx cap sync android` | Přenese je do Android projektu a synchronizuje pluginy. |
| Run / `npx cap run android` | Sestaví a spustí nativní aplikaci. |

## 7. Vytvořte debug APK

V Android Studiu vyberte debug variantu a v nabídce **Build** vyhledejte **Build APK(s)** / **Generate APKs** (název závisí na verzi). Po dokončení použijte odkaz **locate**.

APK běžně vznikne zde, relativně ke kořeni `counter-app`:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Jde o výukové debug sestavení podepsané vývojovým klíčem. Publikace do Google Play, release podpis a správa keystore jsou mimo povinný rozsah. APK přiložte samostatně k odevzdání, sestavený soubor necommitujte.

## 8. Git a dokončení

Vygenerovaný `android/.gitignore` ponechte. Do hlavního `.gitignore` doplňte, pokud tam ještě nejsou:

```gitignore
/node_modules/
/www/
/android/local.properties
/android/.gradle/
/android/build/
/android/app/build/
*.apk
*.aab
*.jks
*.keystore
```

`local.properties` obsahuje lokální cestu SDK. Zdrojový projekt `android/`, Gradle wrapper a jeho konfigurace do Gitu patří. Před commitem ověřte, že ignorované soubory nebyly přidány už dříve; samotné doplnění `.gitignore` již sledované soubory neodstraní.

```bash
npm run lint
ionic build
npx cap sync android
git diff --check
git status --short
git diff
git add capacitor.config.ts package.json package-lock.json .gitignore android
git commit -m "CV07: Android aplikace"
```

Pokud jste měnili také text ve `src/`, přidejte před commitem i tento konkrétní soubor.

- [ ] APK běží na emulátoru nebo telefonu.
- [ ] Stejný účet sdílí cloudovou historii mezi webem a Androidem.
- [ ] Obnovení relace, odhlášení a jiný účet fungují.
- [ ] REST API zobrazuje seznam i chybu a lze požadavek opakovat.
- [ ] Umím vysvětlit build → sync → run.
- [ ] APK je k dispozici k odevzdání; Git neobsahuje lokální cesty ani sestavené soubory.

## Když se nedaří

| Projev | Co ověřit |
| --- | --- |
| Aplikace ukazuje staré texty | Zopakujte build, sync a Run v tomto pořadí. |
| Gradle hlásí JDK chybu | Použijte Gradle JDK z Android Studia, ověřte také staré `JAVA_HOME`, pokud používáte CLI. |
| Nenalezené SDK | Doinstalujte SDK 36 a komponenty v SDK Manageru; nedoplňujte cizí `local.properties`. |
| Zařízení není v nabídce | Spusťte emulátor nebo potvrďte USB ladění na telefonu. |
| Firebase nebo API fungují jen na webu | Ověřte internet emulátoru/telefonu, HTTPS URL a aktuální build. |
| Bílá obrazovka | V Android Studiu otevřete Logcat. Pro debug WebView použijte desktopový Chrome `chrome://inspect/#devices`, Console a Network. |
| Chybí webové soubory | Ověřte `webDir: 'www'`, `www/index.html` a úspěšný webový build. |

## Zdroje

- [Capacitor 8 – Android](https://capacitorjs.com/docs/v8/android)
- [Capacitor 8 – vývojový postup](https://capacitorjs.com/docs/v8/basics/workflow)
- [Android – běh aplikace na zařízení](https://developer.android.com/studio/run/device)
