# CV06 – REST API na třetí záložce

**Cíl:** načíst české státní svátky ze vzdáleného REST API a zobrazit načítání, výsledek, prázdný stav i chybu s možností opakování. Přihlašování ani cloudovou historii z CV05 neměníte.

Povinná část zobrazuje seznam svátků aktuálního roku. Výběr svátku a odpočet jsou bonus; nejsou podmínkou pochopení HTTP komunikace. Třetí záložka ponechá i vaše jméno z CV04.

## 1. Připravte větev a prohlédněte JSON

Ve vlastním `counter-app`, na dokončeném CV05:

```bash
git status
git switch -c cv06/rest-api
```

Otevřete v prohlížeči [svátky roku 2026](https://openholidaysapi.org/PublicHolidays?countryIsoCode=CZ&languageIsoCode=CS&validFrom=2026-01-01&validTo=2026-12-31). V dalších letech změňte rok v obou parametrech. Kód níže jej získá ze zařízení automaticky.

```text
GET https://openholidaysapi.org/PublicHolidays
```

| Parametr | Hodnota | Význam |
| --- | --- | --- |
| `countryIsoCode` | `CZ` | Česká republika |
| `languageIsoCode` | `CS` | České názvy; jazyk není `CZ` |
| `validFrom` | `2026-01-01` | Počátek období |
| `validTo` | `2026-12-31` | Konec období |

Odpověď je JSON pole. Najděte `id`, `startDate` a pole `name`. API může vracet více názvů, proto `name` není obyčejný text. [OpenHolidays API](https://www.openholidaysapi.org/en/) nevyžaduje API klíč. V aplikaci uvedeme zdroj i [licenci ODbL](https://www.openholidaysapi.org/en/faq/).

**Krátký úkol:** najděte v odpovědi Štědrý den a určete cestu k jeho českému názvu.

## 2. Zapněte HTTP klienta

Do `src/main.ts` doplňte import:

```typescript
import { provideHttpClient } from '@angular/common/http';
```

Do **existujícího** pole `providers` u `bootstrapApplication()` přidejte jednu položku:

```typescript
provideHttpClient(),
```

Ostatní poskytovatele routeru a Ionicu ponechte. Pokud váš projekt používá `app.config.ts`, doplňte poskytovatele do něj. Nový bootstrap ani další npm balíček pro HTTP nevytvářejte.

## 3. Malý datový model

Vytvořte nový krátký soubor `src/app/models/public-holiday.ts`:

```typescript
export interface PublicHoliday {
  id: string;
  startDate: string;
  name: { language: string; text: string }[];
}
```

Popisujeme pouze používanou část odpovědi. Model `SavedCounter` se nemění. TypeScript rozhraní nekontroluje data přijatá za běhu; v základní části spoléháme na dokumentovaný formát API.

## 4. API služba po blocích

```bash
npx ng generate service services/holiday-api --type=service --skip-tests
```

V `src/app/services/holiday-api.service.ts` ponechte vygenerovaný dekorátor a třídu `HolidayApiService`.

### 4.1 Importy

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { PublicHoliday } from '../models/public-holiday';
```

### 4.2 Vlastnost služby

```typescript
private readonly http = inject(HttpClient);
```

Stránka nebude sestavovat URL. Síťovou komunikaci soustředíme do služby.

### 4.3 Jedna metoda GET

```typescript
async getHolidays(year: number): Promise<PublicHoliday[]> {
  const holidays = await firstValueFrom(
    this.http.get<PublicHoliday[]>('https://openholidaysapi.org/PublicHolidays', {
      params: {
        countryIsoCode: 'CZ',
        languageIsoCode: 'CS',
        validFrom: `${year}-01-01`,
        validTo: `${year}-12-31`,
      },
    }).pipe(timeout(10000)),
  );
  return holidays.sort((a, b) => a.startDate.localeCompare(b.startDate));
}
```

`params` vytvoří dotaz za otazníkem. `HttpClient.get()` vrací `Observable`; `firstValueFrom()` provede odběr a umožní použít známé `await`. Po deseti sekundách bez odpovědi `timeout` vyvolá chybu. `HttpClient` převede JSON automaticky, `JSON.parse()` zde nepoužíváme.

Řadíme podle data ve formátu `YYYY-MM-DD`. Prázdné pole je platný výsledek; chybu nepřevádíme na prázdné pole, zachytí ji stránka.

## 5. Stav třetí záložky

V `src/app/tab3/tab3.page.ts` doplňte importy k existujícím. `IonButton` přidejte také do pole `imports` dekorátoru.

```typescript
import { inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { HolidayApiService } from '../services/holiday-api.service';
import { PublicHoliday } from '../models/public-holiday';
```

Do třídy `Tab3Page` přidejte:

```typescript
private readonly api = inject(HolidayApiService);
readonly year = new Date().getFullYear();
readonly holidays = signal<PublicHoliday[]>([]);
readonly loading = signal(false);
readonly loaded = signal(false);
readonly errorMessage = signal('');
```

`loaded` odliší „ještě jsem nepožádal o data“ od úspěšně načteného prázdného seznamu. Pro kratší postup načítáme tlačítkem, nepotřebujeme další lifecycle metodu.

## 6. Metody stránky

```typescript
async loadHolidays(): Promise<void> {
  if (this.loading()) {
    return;
  }
  this.loading.set(true);
  this.errorMessage.set('');
  this.holidays.set([]);
  this.loaded.set(false);
  try {
    this.holidays.set(await this.api.getHolidays(this.year));
    this.loaded.set(true);
  } catch {
    this.errorMessage.set('Svátky se nepodařilo načíst. Zkuste to znovu.');
  } finally {
    this.loading.set(false);
  }
}

holidayName(holiday: PublicHoliday): string {
  return holiday.name.find((name) => name.language === 'CS')?.text
    ?? holiday.name[0]?.text
    ?? 'Svátek bez názvu';
}
```

Název hledáme podle jazyka a připravíme náhradní text. `finally` ukončí čekání i při chybě. Další kliknutí během požadavku nevytvoří druhý požadavek.

## 7. HTML blok pod informacemi o autorovi

V `src/app/tab3/tab3.page.html` ponechte hlavičku, `ion-content` i své jméno. **Uvnitř `ion-content`, pod existující informace o aplikaci**, vložte:

```html
<section class="ion-padding" aria-labelledby="holidays-heading">
  <h2 id="holidays-heading">České svátky {{ year }}</h2>
  <ion-button [disabled]="loading()" (click)="loadHolidays()">
    Načíst svátky
  </ion-button>
  @if (loading()) {
    <p role="status">Načítám svátky…</p>
  } @else if (errorMessage()) {
    <p role="alert">{{ errorMessage() }}</p>
  } @else if (loaded()) {
    @if (holidays().length === 0) {
      <p>V tomto období nejsou žádné svátky.</p>
    } @else {
      <ul>
        @for (holiday of holidays(); track holiday.id) {
          <li>{{ holiday.startDate }} – {{ holidayName(holiday) }}</li>
        }
      </ul>
    }
  } @else {
    <p>Seznam načtete tlačítkem.</p>
  }
  <p>
    Zdroj: <a href="https://www.openholidaysapi.org/en/">OpenHolidays API</a>,
    <a href="https://opendatacommons.org/licenses/odbl/1-0/">licence ODbL</a>.
  </p>
</section>
```

Pro seznam použijeme běžné HTML; nepotřebujeme nové karty ani výběrové komponenty. Každý svátek rozlišujeme podle `id`, protože jeden den může mít více položek. Datum zatím zobrazujeme v podobě dodané API.

## 8. Ověření v Network a chybové stavy

Spusťte `ionic serve`, přihlaste se a otevřete třetí záložku.

1. Otevřete DevTools → **Network**, vymažte seznam a stiskněte **Načíst svátky**. Najděte požadavek `PublicHolidays`, metodu GET, parametry, status 200 a odpověď JSON.
2. Ověřte pořadí dat a české názvy.
3. V DevTools nastavte **Offline** a znovu stiskněte tlačítko. Zobrazí se chyba, ne prázdný stav. Vraťte **Online** a zkuste znovu: data se mají načíst bez obnovy stránky.
4. Pro kontrolu prázdného stavu dočasně změňte v metodě služby oba parametry období na `2026-02-02`. České státní svátky zde očekáváme jako prázdné pole. Pokud API vrátí `[]`, stránka má zobrazit prázdný stav. Potom oba parametry **vraťte na dynamický rok**.
5. Ověřte, že přidání a odstranění cloudové historie stále fungují.

**Vysvětlete:** V čem se liší jednorázová odpověď REST API a průběžný odběr `onSnapshot()`? Kde měníme signal a kde pouze posíláme požadavek?

## 9. Dokončení

```bash
npm run lint
ionic build
git diff --check
git diff
git add src
git commit -m "CV06: ceske svatky z REST API"
```

- [ ] GET požadavek má správné parametry a odpověď.
- [ ] Stránka rozlišuje výchozí stav, načítání, seznam, prázdný výsledek a chybu.
- [ ] Po chybě lze požadavek opakovat.
- [ ] Nezůstalo dočasné testovací období.
- [ ] Zdroj dat a licence jsou uvedené.
- [ ] Cloudová historie, lint a sestavení fungují.

## Když se nedaří

- **Chybí provider HttpClient:** ověřte krok 2 a správné pole `providers`.
- **Nelze použít `ion-button`:** doplňte `IonButton` do importu i pole `imports`.
- **CORS / síťová chyba:** zkontrolujte URL, HTTPS, připojení a dostupnost API. Nevypínejte zabezpečení prohlížeče; veřejný server musí požadavky z aplikace povolit.
- **Zůstává chyba i při dostupné síti:** zkontrolujte, zda DevTools nezůstaly v režimu Offline.

## Dobrovolně

Zobrazte datum česky pomocí `DatePipe`, přidejte výběr roku nebo odpočet do vybraného svátku. Odpočet je samostatné rozšíření; neukládejte jej jako ruční počítadlo do historie.

## Zdroje

- [Angular – nastavení HttpClient](https://angular.dev/guide/http/setup)
- [Angular – HTTP požadavky](https://angular.dev/guide/http/making-requests)
- [OpenHolidays API – parametry a odpovědi](https://www.openholidaysapi.org/en/)

Pokračujte na [CV07 – Android](../cv07/README.md).
