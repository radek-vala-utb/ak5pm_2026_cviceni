# CV05 – účet a cloudová historie

**Cíl:** uživatel se zaregistruje e-mailem a heslem, přihlásí se a pracuje pouze se svou historií ve Firestore. Stejný účet má stejná data i na jiném zařízení.

Navazujeme na dokončené [CV04 – sdílená služba a lokální perzistence](https://github.com/radek-vala-utb/ap5pm_2026_cviceni/blob/main/cv04/README.md) z [podkladů ke cvičením AP5PM](https://github.com/radek-vala-utb/ap5pm_2026_cviceni).

Můžete pokračovat ve svém projektu po CV04 nebo použít [finální zdrojový kód CV04](https://github.com/radek-vala-utb/ap5pm-cviceni-solution) ve větvi `cv04_final`. Připravené řešení získáte následujícími příkazy. Spusťte je v adresáři pro své projekty, kde ještě neexistuje podadresář `counter-app`:

```bash
git clone https://github.com/radek-vala-utb/ap5pm-cviceni-solution.git counter-app
cd counter-app
git switch cv04_final
npm install
```

Další příkazy a úpravy provádějte v tomto projektu `counter-app`.

Pokud jste si projekt připravili podle úvodu těchto podkladů, klonování a instalaci neopakujte.

Nejprve přidejte registraci, přihlášení a odhlášení (kroky 1–5). Potom vytvořte `CloudCounterService` a propojte ji se stránkami Počítadlo a Historie (kroky 6–9).

## 1. Připravte projekt a Firebase

V terminálu vlastního `counter-app`:

```bash
git status
git switch -c cv05/firebase
npm install firebase@12
```

Ve [Firebase Console](https://console.firebase.google.com/) vytvořte projekt. Google Analytics pro cvičení nepotřebujete.

1. Přidejte do projektu **webovou aplikaci** (ikona `</>`); Hosting nyní nezapínejte. Zkopírujte její objekt `firebaseConfig`.
2. V **Authentication → Sign-in method** povolte **Email/Password**.
3. V **Firestore Database** vytvořte databázi **Standard**, zvolte evropskou oblast a **Production mode**. Pro výuku postačí plán Spark; placené služby nepotřebujeme.
4. Na kartě **Rules** nahraďte pravidla obsahem níže a stiskněte **Publish**. Stejný obsah uložte do `firestore.rules` v kořeni vlastní aplikace. Je také v [podkladech](../podklady/firestore.rules).

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/counters/{counterId} {
      allow read, write: if request.auth != null
                        && request.auth.uid == userId;
    }
  }
}
```

Dokument bude na cestě `users/{uid}/counters/{id}`. Pravidlo porovnává vlastníka v cestě s identitou ověřenou Firebase. Skrytí cizích dat v HTML nestačí. Soubor v Gitu sám pravidla nenasazuje. Tato základní pravidla ověřují vlastnictví; validace polí je rozšiřující úkol.

## 2. Lokální konfigurace a Firebase klient

### 2.1 Vyplňte lokální `.env`

V kořeni vlastní aplikace `counter-app` vytvořte `.env.example` podle [připravené šablony](../podklady/.env.example). Šablonu ponechte bez hodnot; bude součástí Gitu.

Vedle ní vytvořte soubor `.env` se stejnými názvy proměnných a doplňte hodnoty webové konfigurace z Firebase Console:

```dotenv
FIREBASE_API_KEY=VLASTNI_API_KEY
FIREBASE_AUTH_DOMAIN=VLASTNI_PROJEKT.firebaseapp.com
FIREBASE_PROJECT_ID=VLASTNI_PROJEKT
FIREBASE_STORAGE_BUCKET=HODNOTA_Z_FIREBASE_CONSOLE
FIREBASE_MESSAGING_SENDER_ID=HODNOTA_Z_FIREBASE_CONSOLE
FIREBASE_APP_ID=HODNOTA_Z_FIREBASE_CONSOLE
```

Vlastnost `apiKey` odpovídá `FIREBASE_API_KEY`, `authDomain` odpovídá `FIREBASE_AUTH_DOMAIN` atd. Zástupné hodnoty nahraďte vlastními. `.env` patří do kořene projektu, nikoliv do `src/` nebo `src/assets/`.

Do hlavního `.gitignore` aplikace doplňte:

```gitignore
.env
.env.*
!.env.example
/src/app/firebase.config.ts
```

Do Gitu patří prázdná šablona `.env.example`. Soubor `.env` a vygenerovaný `firebase.config.ts` budou ignorované. Pokud už některý z nich Git sleduje, přestaňte jej sledovat pomocí `git rm --cached .env` nebo `git rm --cached src/app/firebase.config.ts` podle skutečného stavu; lokální soubor zůstane zachovaný. Již publikované hodnoty tím nezmizí z historie.

**Co `.env` řeší:** odděluje lokální konfiguraci od zdrojového kódu v Gitu. Webová konfigurace Firebase se při buildu vloží do JavaScriptu a je dostupná uživateli také ve WebView na Androidu. Firebase API klíč identifikuje projekt; přístup k datům chrání přihlášení a Firestore Rules. Soukromé klíče servisního účtu a jiné serverové secrets do klientské aplikace ani tohoto `.env` nepatří. [Vysvětlení Firebase API klíčů](https://firebase.google.com/docs/projects/api-keys)

### 2.2 Připravte konfiguraci před spuštěním

Angular samotný `.env` automaticky nenačte. Vytvořte v aplikaci složku `scripts` a uložte do ní [připravený skript generate-firebase-config.mjs](../podklady/generate-firebase-config.mjs) jako `scripts/generate-firebase-config.mjs`. Je to pomocný nástroj pro build; nepatří do Angular služby. Používá vestavěnou podporu Node.js 26 a nepotřebuje další npm balíček.

Skript načte `.env`, ověří šest povinných hodnot a vygeneruje `src/app/firebase.config.ts`. Z ostatních proměnných nic nekopíruje a hodnoty nevypisuje do terminálu. Při chybě zastaví příkaz.

Do existujícího objektu `scripts` v `package.json` **doplňte následující položky**. Zachovejte `start`, `build`, `lint`, `test`, `watch` a ostatní položky. Pokud již některý z uvedených přípravných skriptů máte, spojte jeho příkazy pomocí `&&`.

```json
"config:firebase": "node scripts/generate-firebase-config.mjs",
"prestart": "npm run config:firebase",
"prebuild": "npm run config:firebase",
"prelint": "npm run config:firebase",
"pretest": "npm run config:firebase",
"prewatch": "npm run config:firebase"
```

Jde o položky objektu, nikoliv celý soubor JSON; mezi položkami musí být čárky. npm spouští `prestart` před `npm start`, `prebuild` před `npm run build` atd.

Ověřte přípravu:

```bash
npm run config:firebase
git check-ignore .env src/app/firebase.config.ts
git status --short
```

`git check-ignore` má vypsat oba soubory. V `git status` se mají objevit `.env.example`, skript a úpravy `package.json` a `.gitignore`, nikoliv `.env` ani vygenerovaná konfigurace.

Od tohoto kroku aplikaci spouštějte přes **`npm start`** a sestavujte přes **`npm run build`**. Tyto příkazy zajistí přípravu konfigurace i po čerstvém klonování. Samostatné `ionic serve`, `ionic build` nebo `ng build` npm přípravné skripty nespouštějí. Po změně `.env` zastavte vývojový server a znovu spusťte `npm start`.

### 2.3 Připojte Firebase SDK

Vytvořte `src/app/firebase.client.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './firebase.config';

const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);
export const firestore = getFirestore(app);
```

Používáme webové Firebase SDK také uvnitř Capacitor WebView. Android aplikaci ve Firebase ani `google-services.json` pro tento postup nepotřebujete.

## 3. Přihlašovací služba po blocích

```bash
npx ng generate service services/account --type=service --skip-tests
```

### 3.1 Importy a vlastnosti

Do `src/app/services/account.service.ts` doplňte importy. Ponechte `@Injectable({ providedIn: 'root' })` a třídu `AccountService`. Prázdný vygenerovaný konstruktor odstraňte, v dalším kroku vložíte skutečný.

```typescript
import { Injectable, computed, signal } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { firebaseAuth } from '../firebase.client';
```

Dovnitř třídy přidejte stav:

```typescript
private readonly userState = signal<User | null>(null);
private readonly readyState = signal(false);
readonly user = this.userState.asReadonly();
readonly ready = this.readyState.asReadonly();
readonly userId = computed(() => this.user()?.uid ?? null);
```

`ready()` rozlišuje „ještě obnovuji relaci“ od „uživatel není přihlášen“. UID je identifikátor účtu, nikoliv e-mail.

### 3.2 Konstruktor

```typescript
constructor() {
  onAuthStateChanged(firebaseAuth, (user) => {
    this.userState.set(user);
    this.readyState.set(true);
  });
}
```

Firebase SDK obnoví relaci a oznamuje přihlášení i odhlášení. Posluchač sleduje stav účtu po celou dobu existence aplikace. Stav účtu měníme na jediném místě.

### 3.3 Tři operace

```typescript
async register(email: string, password: string): Promise<void> {
  await createUserWithEmailAndPassword(firebaseAuth, email, password);
}

async login(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(firebaseAuth, email, password);
}

async logout(): Promise<void> {
  await signOut(firebaseAuth);
}
```

Po registraci je uživatel rovnou přihlášen. Heslo neukládáme do Preferences ani do Firestore; relaci spravuje SDK. Chyby těchto metod zachytí formulář.

## 4. Samostatná přihlašovací komponenta

`LoginComponent` bude obsahovat formulář a jeho obsluhu. `AppComponent` bude podle stavu přihlášení zobrazovat buď tuto komponentu, nebo aplikaci se záložkami. Obě komponenty si injektují stejnou službu `AccountService`, takže nepotřebujeme `@Input`, `@Output` ani předávání hesla rodiči.

### 4.1 Vygenerujte komponentu a připravte importy

V kořeni vlastní aplikace spusťte:

```bash
npx ng generate @schematics/angular:component components/login --type=component --style=scss --standalone --skip-tests
```

V `src/app/components/login/login.component.ts` ponechte vygenerovanou třídu `LoginComponent` a dekorátor `@Component`. K importu `Component` z Angularu doplňte `inject` a `signal` a přidejte další importy:

```typescript
import { inject, signal } from '@angular/core';
import { FormsModule, type NgForm } from '@angular/forms';
import { FirebaseError } from 'firebase/app';
import { IonButton, IonContent, IonInput } from '@ionic/angular';
import { AccountService } from '../../services/account.service';
```

Do pole `imports` v dekorátoru `@Component` doplňte:

```typescript
FormsModule, IonButton, IonContent, IonInput,
```

`NgForm` je typ a do pole `imports` nepatří. Do stejného dekorátoru přidejte vlastnost:

```typescript
host: { class: 'ion-page' },
```

Třída `ion-page` na hostitelském elementu zajistí, aby přihlašovací obrazovka s `ion-content` vyplnila dostupnou plochu. Selektor komponenty má být `app-login`.

### 4.2 Stav formuláře

Do třídy `LoginComponent` přidejte:

```typescript
private readonly auth = inject(AccountService);
readonly busy = signal(false);
readonly errorMessage = signal('');
registering = false;
email = '';
password = '';
```

E-mail, heslo a stav formuláře patří pouze přihlašovací komponentě. Služba zajišťuje komunikaci s Firebase a sdílený stav účtu.

### 4.3 Metody formuláře

Do stejné třídy přidejte přepínání registrace a obsluhu odeslání:

```typescript
toggleMode(): void {
  this.registering = !this.registering;
  this.password = '';
  this.errorMessage.set('');
}

async submit(form: NgForm): Promise<void> {
  const email = this.email.trim();
  if (form.invalid || !email || this.busy()) {
    return;
  }
  this.busy.set(true);
  this.errorMessage.set('');
  try {
    if (this.registering) {
      await this.auth.register(email, this.password);
    } else {
      await this.auth.login(email, this.password);
    }
    this.password = '';
    this.registering = false;
  } catch (error) {
    this.errorMessage.set(this.messageFor(error));
  } finally {
    this.busy.set(false);
  }
}
```

`busy` zablokuje dvojí odeslání. `finally` vrátí formulář do použitelného stavu i při chybě. E-mail ořízneme, heslo předáváme přesně tak, jak ho uživatel zadal.

Pod metody přidejte převod chyb:

```typescript
private messageFor(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Zadejte platný e-mail.';
    case 'auth/email-already-in-use':
      return 'Účet nelze vytvořit. Pokud ho již máte, přihlaste se.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Heslo nesplňuje požadavky projektu.';
    case 'auth/network-request-failed':
      return 'Zkontrolujte připojení k internetu.';
    default:
      return 'Akce se nezdařila. Zkontrolujte údaje a nastavení Firebase.';
  }
}
```

Pro nesprávné přihlašovací údaje používáme obecnou zprávu. Vývojářské podrobnosti případně hledejte v Network a Firebase Console.

### 4.4 Šablona přihlašovací komponenty

V `src/app/components/login/login.component.html` odstraňte vygenerovaný ukázkový odstavec. Nejprve vložte obal obrazovky:

```html
<ion-content class="ion-padding">
  <h1>{{ registering ? 'Registrace' : 'Přihlášení' }}</h1>
  <!-- Sem vložte formulář z následujícího bloku. -->
</ion-content>
```

Komentář pod nadpisem nahraďte formulářem:

```html
<form #form="ngForm" (ngSubmit)="submit(form)">
  <ion-input label="E-mail" labelPlacement="stacked" type="email"
    name="email" autocomplete="email" [(ngModel)]="email"
    [disabled]="busy()" required email></ion-input>
  <ion-input label="Heslo" labelPlacement="stacked" type="password"
    name="password" [(ngModel)]="password" [disabled]="busy()"
    [autocomplete]="registering ? 'new-password' : 'current-password'"
    [minlength]="registering ? 6 : 1" required></ion-input>
  @if (errorMessage()) {
    <p role="alert">{{ errorMessage() }}</p>
  }
  <ion-button expand="block" type="submit" [disabled]="form.invalid || busy()">
    {{ registering ? 'Vytvořit účet' : 'Přihlásit se' }}
  </ion-button>
  <ion-button type="button" fill="clear" [disabled]="busy()" (click)="toggleMode()">
    {{ registering ? 'Mám účet' : 'Vytvořit nový účet' }}
  </ion-button>
</form>
```

`name` připojí pole k `NgForm`, `ngSubmit` funguje i klávesou Enter. Šestimístné minimum je základ formuláře; případnou přísnější politiku hesel vyhodnotí Firebase.

### 4.5 Zapojte komponentu do kořene aplikace

V `src/app/app.component.ts` ponechte import `Component`, `IonApp` a `IonRouterOutlet`. Doplňte:

```typescript
import { inject } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { AccountService } from './services/account.service';
import { LoginComponent } from './components/login/login.component';
```

`IonContent` a `LoginComponent` přidejte do pole `imports` v dekorátoru `AppComponent`. Do třídy přidejte jedinou vlastnost:

```typescript
readonly auth = inject(AccountService);
```

V `src/app/app.component.html` ponechte obal `<ion-app>` a existující `<ion-router-outlet>`. **Uvnitř `ion-app` před router** vložte:

```html
@if (!auth.ready()) {
  <ion-content class="ion-padding">
    <p role="status">Obnovuji přihlášení…</p>
  </ion-content>
} @else if (auth.user()) {
```

**Za router, před `</ion-app>`** vložte:

```html
} @else {
  <app-login></app-login>
}
```

Po přihlášení Firebase zavolá posluchač `onAuthStateChanged()` ve službě. Ten aktualizuje signal uživatele a `AppComponent` zobrazí aplikaci se záložkami. `LoginComponent` o úspěchu neposílá vlastní událost rodiči; sdílený stav účtu poskytuje `AccountService`.

## 5. Odhlášení a první kontrolní bod

V `src/app/tab2/tab2.page.ts` doplňte import `signal` z Angularu a import:

```typescript
import { AccountService } from '../services/account.service';
```

Do třídy `Tab2Page` přidejte:

```typescript
readonly auth = inject(AccountService);
readonly signingOut = signal(false);
readonly logoutError = signal('');

async logout(): Promise<void> {
  if (this.signingOut()) {
    return;
  }
  this.signingOut.set(true);
  this.logoutError.set('');
  try {
    await this.auth.logout();
  } catch {
    this.logoutError.set('Odhlášení se nezdařilo. Zkuste to znovu.');
  } finally {
    this.signingOut.set(false);
  }
}
```

`IonButton` už Historie z CV04 používá. Do existujícího `ion-toolbar` v `tab2.page.html` doplňte:

```html
<ion-button slot="end" fill="clear" [disabled]="signingOut()" (click)="logout()">
  Odhlásit se
</ion-button>
```

Na začátek existujícího `ion-content` přidejte:

```html
<p class="state-message">Účet: {{ auth.user()?.email }}</p>
@if (logoutError()) {
  <p class="state-message" role="alert">{{ logoutError() }}</p>
}
```

**Teď ověřte:** `npm run lint`, `npm run build`, potom `npm start`. Vytvořte cvičný účet A, obnovte stránku, odhlaste se a přihlaste znovu. Ve Firebase **Authentication → Users** najděte jeho e-mail a UID. Vyzkoušejte nesprávné heslo a následný správný pokus.

Historie je v tomto kontrolním bodě ještě lokální. Přihlášení samo data nepřesouvá a účty zatím neslouží k oddělení historie. V následující části přidáte ukládání a oddělení dat podle účtu ve Firestore.

## 6. Cloudová služba s živým odběrem

```bash
npx ng generate service services/cloud-counter --type=service --skip-tests
```

V `src/app/services/cloud-counter.service.ts` ponechte dekorátor a třídu `CloudCounterService`. Odstraňte pouze prázdný vygenerovaný konstruktor.

### 6.1 Importy

```typescript
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, writeBatch,
} from 'firebase/firestore';
import { firestore } from '../firebase.client';
import { SavedCounter } from '../models/saved-counter';
import { AccountService } from './account.service';
```

### 6.2 Vlastnosti

```typescript
private readonly auth = inject(AccountService);
private readonly owner = signal<string | null>(null);
private readonly items = signal<SavedCounter[]>([]);
private readonly loaded = signal(false);
private readonly error = signal('');
readonly busy = signal(false);

readonly initialized = computed(
  () => this.owner() === this.auth.userId() && this.loaded(),
);
readonly counters = computed(() => this.initialized() ? this.items() : []);
readonly errorMessage = computed(
  () => this.owner() === this.auth.userId() ? this.error() : '',
);
```

`counters` poskytuje seznam záznamů a `initialized` oznamuje dokončení načítání. `owner` zabrání zobrazení předchozí historie hned při změně účtu, ještě před spuštěním efektu. `busy` slouží pro rozběhnutý zápis.

### 6.3 Konstruktor reaguje na účet

```typescript
constructor() {
  effect((onCleanup) => {
    const uid = this.auth.userId();
    this.owner.set(uid);
    this.items.set([]);
    this.loaded.set(false);
    this.error.set('');
    if (uid === null) {
      return;
    }

    const countersQuery = query(this.userCounters(uid), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(countersQuery, (snapshot) => {
      if (this.auth.userId() !== uid) {
        return;
      }
      this.items.set(snapshot.docs.map((item) => item.data() as SavedCounter));
      this.loaded.set(true);
    }, () => {
      if (this.auth.userId() === uid) {
        this.items.set([]);
        this.error.set('Historii se nepodařilo načíst. Ověřte připojení a pravidla.');
        this.loaded.set(true);
      }
    });
    onCleanup(unsubscribe);
  });
}
```

`effect` sleduje UID. Přihlášení připojí dotaz na vlastní kolekci, odhlášení nebo jiný účet odpojí starý posluchač. `onSnapshot` dodá první data i následné změny; stav „načteno“ nastavujeme až při odpovědi. Kontrola UID v callbacku ignoruje opožděnou odpověď předchozího účtu.

`as SavedCounter` není validace dat za běhu. V povinné části čteme dokumenty vytvořené vlastní aplikací; validace je bonus.

### 6.4 Kolekce aktuálního účtu

Do třídy přidejte krátkou metodu pro sestavení odkazu na kolekci:

```typescript
private userCounters(uid: string) {
  return collection(firestore, 'users', uid, 'counters');
}
```

Vytvoření odkazu ještě data nenačítá. UID určuje vlastníka historie a předáme ho každé operaci.

### 6.5 Přidání záznamu

```typescript
async add(counter: SavedCounter): Promise<void> {
  const uid = this.auth.userId();
  if (uid === null || this.busy()) {
    return;
  }

  this.error.set('');
  this.busy.set(true);
  try {
    await setDoc(doc(this.userCounters(uid), counter.id), counter);
  } catch {
    if (this.auth.userId() === uid) {
      this.error.set('Záznam se nepodařilo uložit. Zkontrolujte síť a pravidla.');
    }
  } finally {
    this.busy.set(false);
  }
}
```

Postup čtěte shora: získáme UID, ověříme přihlášení a volný stav, smažeme starou chybu a zapneme čekání. `setDoc()` uloží objekt pod jeho `id`. `catch` zobrazí chybu a `finally` ukončí čekání při úspěchu i neúspěchu.

UID zachytíme před asynchronním zápisem, aby se rozběhnutá operace po přepnutí účtu nepřesměrovala na jiného vlastníka. V `catch` ověříme, že jde stále o stejný účet; opožděná chyba se tak nezobrazí jinému uživateli. Stejnou kontrolu použijeme i při mazání.

Zápis ve Firestore může bez sítě čekat na potvrzení. Toto cvičení provádějte online.

### 6.6 Odstranění záznamu

```typescript
async remove(id: string): Promise<void> {
  const uid = this.auth.userId();
  if (uid === null || this.busy()) {
    return;
  }

  this.error.set('');
  this.busy.set(true);
  try {
    await deleteDoc(doc(this.userCounters(uid), id));
  } catch {
    if (this.auth.userId() === uid) {
      this.error.set('Záznam se nepodařilo odstranit. Zkontrolujte síť a pravidla.');
    }
  } finally {
    this.busy.set(false);
  }
}
```

`deleteDoc()` odstraní dokument podle `id`. Kontrola účtu, stav čekání a obsluha chyby mají stejný postup jako při přidání. Změnu dat předá posluchač `onSnapshot()` do signalu historie a Angular aktualizuje seznam.

### 6.7 Vymazání celé načtené historie

```typescript
async clear(): Promise<void> {
  const uid = this.auth.userId();
  if (uid === null || this.busy()) {
    return;
  }
  if (!this.initialized() || this.counters().length > 400) {
    this.error.set('Hromadné mazání použijte až po načtení, nejvýše pro 400 záznamů.');
    return;
  }

  const counters = this.counters();
  this.error.set('');
  this.busy.set(true);
  try {
    const batch = writeBatch(firestore);
    for (const counter of counters) {
      batch.delete(doc(this.userCounters(uid), counter.id));
    }
    await batch.commit();
  } catch {
    if (this.auth.userId() === uid) {
      this.error.set('Historii se nepodařilo vymazat. Zkontrolujte síť a pravidla.');
    }
  } finally {
    this.busy.set(false);
  }
}
```

Metodu `clear()` zavolá tlačítko **Vymazat vše**. Po kontrole účtu a načtení historie připravíme dávku odstranění. `batch.commit()` odešle všechny operace společně; čekání a chybu obsloužíme stejně jako v předchozích metodách.

Dávka smaže všechny **aktuálně načtené** dokumenty jedním potvrzením. Limit 400 je konzervativní omezení výukové aplikace; velké databáze bychom mazali jinak. Současně přidaný záznam z jiného zařízení může zůstat. Do dotazu proto v povinné části nepřidávejte `limit()`.

## 7. Propojení stránek s cloudovou službou

### První záložka

V `src/app/tab1/tab1.page.ts` nahraďte import lokálního `CounterService`:

```typescript
import { CloudCounterService } from '../services/cloud-counter.service';
```

Injekci služby nahraďte následující. Je veřejná, protože její chybu doplníme do šablony.

```typescript
readonly counterService = inject(CloudCounterService);
```

Metodu `onSaved()` ponechte: už volá `await this.counterService.add(counter)`. Do `tab1.page.html` za `app-counter`, uvnitř `ion-content`, vložte:

```html
@if (counterService.busy()) {
  <p role="status">Čekám na potvrzení zápisu…</p>
}
@if (counterService.errorMessage()) {
  <p role="alert">{{ counterService.errorMessage() }}</p>
}
```

Po dobu zápisu neukládejte další záznam. Opakované volání služba ignoruje; nepovažujte vyčištění vstupů komponenty za potvrzení serveru.

### Historie

Stejný import a náhradu injekce proveďte v `tab2.page.ts`:

```typescript
readonly counterService = inject(CloudCounterService);
```

Odstraňte `implements OnInit`, import `OnInit` a metodu `ngOnInit()`. Posluchač spouští služba sama podle účtu. Metody stránky `remove()` a `clear()` zůstávají, protože nová služba má stejné rozhraní.

Do `tab2.page.html` pod identitu vložte:

```html
@if (counterService.errorMessage()) {
  <p class="state-message" role="alert">{{ counterService.errorMessage() }}</p>
}
```

U obou existujících tlačítek **Odstranit** a **Vymazat vše** doplňte atribut:

```html
[disabled]="counterService.busy()"
```

Ponechte větvení načítání / prázdná historie / seznam i `DatePipe`. Stránky nyní používají `CloudCounterService`. Data z Preferences se do Firestore automaticky nepřenášejí.

## 8. Ověření účtů a synchronizace

Spusťte `npm start`. Použijte dva cvičné účty s odlišným e-mailem.

1. Pod účtem A uložte dva záznamy. V Console najděte `users/UID_UCTU_A/counters`. Obnovte stránku přímo na Historii; relace i data se mají obnovit.
2. Odstraňte jeden záznam a ověřte změnu v Console. Zkuste i **Vymazat vše** a znovu vytvořte záznam pro další pokusy.
3. Odhlaste A a vytvořte B. Historie má být prázdná, bez krátkého zobrazení dat A. Uložte vlastní záznam B a vraťte se k A.
4. V soukromém okně se přihlaste **stejným účtem A**. Přidání i odstranění se projeví v obou oknech bez obnovování stránky.
5. Ve Firestore **Rules → Rules Playground** nastavte operaci `get`, cestu k existujícímu dokumentu účtu A a autentizaci s UID účtu B: požadavek musí být zamítnut. Pro UID A musí být povolen. Bez autentizace musí být také zamítnut. Nastavení Playground pravidla nemění.

Pouhé otevření různých účtů ověřuje správné cesty v aplikaci. Pokus s cizím UID ověřuje skutečné vynucení oprávnění serverem.

**Vysvětlete:** Kdo po zápisu změní signal historie? Proč stejný účet v jiném zařízení dostane stejná data, ale jiný účet nikoliv?

## 9. Dokončení

```bash
npm run lint
npm run build
git diff --check
git diff
git add package.json package-lock.json .gitignore .env.example scripts src firestore.rules
git commit -m "CV05: ucet a cloudova historie"
```

- [ ] Registrace, přihlášení, obnovení relace a odhlášení fungují.
- [ ] Nesprávné údaje zobrazí chybu a další pokus je možný.
- [ ] Přidání, odstranění i vymazání celé malé historie fungují.
- [ ] Dva účty mají oddělené historie; dvě okna stejného účtu sdílejí změny.
- [ ] Rules Playground odmítne cizí i nepřihlášený přístup.
- [ ] Pravidla v Console jsou publikovaná a odpovídají souboru v Gitu.
- [ ] `.env` a vygenerovaná konfigurace nejsou v Gitu; prázdná `.env.example` a generovací skript ano.
- [ ] Lint a sestavení prošly.

## Když se nedaří

| Projev | Co ověřit |
| --- | --- |
| `auth/operation-not-allowed` | Email/Password je povolen ve správném projektu. |
| Chybný API klíč nebo projekt | Opravte hodnoty v `.env` a znovu spusťte `npm start` nebo `npm run build`. |
| Chybí `firebase.config.ts` | Doplňte `.env` a spusťte `npm run config:firebase`; zkontrolujte npm přípravné skripty. |
| `permission-denied` | Publikovaná pravidla, UID účtu a cesta dokumentu. Pravidla neuvolňujte. |
| Historie je po přepojení prázdná | Preferences se nepřenášejí, vytvořte nový cloudový záznam. |
| Čekání na zápis nekončí | Obnovte internet, zkontrolujte Network a Console; čekající operace může být potvrzena až po připojení. |
| Druhé okno má jiná data | Porovnejte e-mail i UID; přihlaste stejný účet. |
| Chyba `initialize()` při sestavení | Odstraňte metodu `ngOnInit()` Historie podle kroku 7; odběr dat zajišťuje cloudová služba. |

## Dobrovolně po dokončení

Vyberte jeden úkol: potvrzení před smazáním historie, reset hesla přes `sendPasswordResetEmail()`, nebo validace polí ve Firestore Rules.

## Zdroje

- [Node.js – načtení formátu .env pomocí parseEnv](https://nodejs.org/api/util.html#utilparseenvcontent)
- [npm – přípravné skripty](https://docs.npmjs.com/cli/v11/using-npm/scripts/)
- [Firebase – přihlášení e-mailem a heslem](https://firebase.google.com/docs/auth/web/password-auth)
- [Firebase – živé změny a odpojení posluchače](https://firebase.google.com/docs/firestore/query-data/listen)
- [Firebase – pravidla podle identity uživatele](https://firebase.google.com/docs/firestore/security/rules-conditions)

Pokračujte na [CV06 – REST API](../cv06/README.md).
