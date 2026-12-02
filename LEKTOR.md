# Poznámky pro vyučujícího

## Rozsah a organizace

Navazující materiál začíná přímo po CV04. Číslování CV05–CV07 je vlastní pro kombinované studium; neodpovídá číslům prezenčních cvičení. Jde o návody pro vlastní aplikaci studentů, nikoliv nový projekt k vytvoření od nuly.

Přípravu Firebase Console a Android Studia zadejte před kontaktní výukou. Samotná implementace Firebase vyžaduje více času než ostatní části. Pro krátké setkání lze předem zadat CV05 kroky 1–5 a společně projít cloudovou službu. Orientační časy v přehledu počítají i se čtením a ověřováním; nejsou příslibem zvládnutí celého pokračování za jednu vyučovací hodinu.

Při výuce doporučuji sledovat tři cesty:

1. Registrace / přihlášení → `onAuthStateChanged` → uživatelský signal → zobrazení aplikace.
2. Uložit → `setDoc` → Firestore → `onSnapshot` → signal historie → HTML.
3. Tlačítko API → `HttpClient` → JSON → signal stránky → HTML.

## Co se přepisuje jednou

- Přihlašování od začátku používá finální účet e-mail/heslo.
- Cloudová služba rovnou používá živý odběr a jeho odpojení při změně UID.
- Záložky Počítadlo a Historie se jednou přepojí na novou službu. Model, událost `saved`, `onSaved`, `remove` a `clear` zůstávají.
- Odstraní se pouze lokální inicializace v `ngOnInit` Historie.
- REST se doplňuje do třetí záložky bez změn přihlašování a historie.
- Android přidá cílovou platformu, nikoliv novou implementaci aplikace.

## Povinné minimum a bonusy

Povinné jsou účet a jeho obnovení, oddělená data, zápis i mazání, synchronizace, serverová pravidla, GET s chybovým stavem a Android debug APK. Odevzdání lze demonstrovat krátkým videem nebo při konzultaci: účet A na webu a telefonu, změna historie, účet B, API a APK.

Mimo povinný rozsah zůstávají anonymní účty, OAuth, migrace Preferences, odpočet svátků, offline synchronizace UI, stránkování a publikace na Google Play. Nezavádějte tyto mezikroky před dokončením základní cesty.

## Výuková omezení

- `clear()` maže načtený seznam do 400 dokumentů. Nové souběžné záznamy z jiného zařízení může ponechat.
- Pravidla ověřují vlastníka. Neověřují schéma; validace je vhodné následné téma.
- HTTP a Firestore typové přetypování nezajišťují runtime validaci.
- Zápis ve Firestore může offline čekat. `busy` blokuje další zápis; aplikace není ukázkou úplného offline UX.
- Počítadlo z CV04 vyčistí vstup při emitování. UI proto výslovně ukazuje čekající zápis a chybu; toast a zachování formuláře při selhání mohou být další téma.
- Firebase konfigurace je sdílená pro vývoj i sestavení. Je to vědomé zjednodušení pro jeden výukový backend.
- Generátory nových služeb mají `--skip-tests`: nepřidávají neúplné boilerplate testy vyžadující skutečné Firebase nebo HttpClient. Existující lokální testy se nemažou.
- Testy původních stránek mohou po přidání Firebase vyžadovat mock `AccountService` / `CloudCounterService`; jejich přepis není povinnou náplní. Povinné technické kontroly jsou lint a sestavení, funkční pokusy jsou uvedeny u každé kapitoly.

## Před zveřejněním

Repozitář lze publikovat samostatně jako `ak5pm_2026_cviceni`. Relativní odkazy fungují bez znalosti cílového GitHub účtu. Nepřidávejte osobní Firebase konfiguraci, data studentů ani hotovou referenční aplikaci do studentské větve. Ověření skutečného backendu a Androidu je potřeba provést s vlastním testovacím projektem; stav automatických kontrol je v [OVERENI.md](OVERENI.md).
