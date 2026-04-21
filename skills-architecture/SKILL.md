# SKILL.md — Angular 21 Skills Reference

This file documents Angular 21 features, patterns, and APIs actively used in this project. It is the canonical reference for what the platform can do and how each capability should be implemented.

---

## Table of Contents

1. [Signals & Reactivity](#1-signals--reactivity)
2. [Dependency Injection with inject()](#2-dependency-injection-with-inject)
3. [Component Inputs, Outputs & Queries](#3-component-inputs-outputs--queries)
4. [RxJS Integration](#4-rxjs-integration)
5. [Server-Side Rendering (SSR)](#5-server-side-rendering-ssr)
6. [Routing](#6-routing)
7. [Forms](#7-forms)
8. [HTTP & Data Fetching](#8-http--data-fetching)
9. [Pipes](#9-pipes)
10. [Directives](#10-directives)
11. [Change Detection](#11-change-detection)
12. [Modules (NgModule)](#12-modules-ngmodule)
13. [Animations](#13-animations)
14. [Internationalization (i18n)](#14-internationalization-i18n)
15. [Angular Platform APIs](#15-angular-platform-apis)
16. [Build & Environments](#16-build--environments)
17. [Testing](#17-testing)

---

## 1. Signals & Reactivity

Angular 21 uses Signals as the primary reactivity primitive. All new state should use signals; RxJS is used for async orchestration only.

### signal() — Writable State

```typescript
import { signal } from '@angular/core';

// Private writable signal
private readonly _walletAddress = signal<string>('');

// Expose read-only view
readonly walletAddress = this._walletAddress.asReadonly();

// Update
this._walletAddress.set('0xabc...');
this._walletAddress.update(addr => addr.toLowerCase());
```

### computed() — Derived State

```typescript
import { computed } from '@angular/core';

readonly isConnected = computed(() => this._walletAddress() !== '');
readonly displayAddress = computed(() => {
  const addr = this._walletAddress();
  return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';
});
```

Computed signals are lazy and memoized — they only recalculate when a tracked dependency changes.

### effect() — Side Effects

```typescript
import { effect } from '@angular/core';

constructor() {
  effect(() => {
    // Re-runs whenever walletAddress() or chainType() changes
    if (this.walletAddress()) {
      this.loadBalances(this.walletAddress(), this.chainType());
    }
  });
}
```

`effect()` replaces manual `ngOnChanges` logic and subscription-based side effects. Effects run inside an injection context (constructor or field initialiser).

### Naming Convention

| Signal type | Access modifier | Name pattern | Example |
|---|---|---|---|
| Writable (internal) | `private readonly` | `_camelCase` | `private readonly _stakeData = signal(...)` |
| Read-only accessor | `readonly` | `camelCase` | `readonly stakeData = this._stakeData.asReadonly()` |
| `computed()` | `readonly` | `camelCase` | `readonly totalBalance = computed(...)` |
| `model()` | `readonly` | `camelCase` | `readonly isWert = model<boolean>(false)` |

### toObservable() — Bridge to RxJS

```typescript
import { toObservable } from '@angular/core/rxjs-interop';

// Convert a signal to an observable when RxJS operators are needed
readonly walletAddress$ = toObservable(this.walletAddress);
```

---

## 2. Dependency Injection with inject()

Always use the `inject()` function. Never use constructor parameter injection.

```typescript
import { inject } from '@angular/core';

export class SwapComponent {
  private readonly dataService  = inject(PresaleDataService);
  private readonly router       = inject(Router);
  private readonly translate    = inject(TranslateService);
  private readonly platformId   = inject(PLATFORM_ID);
  private readonly document     = inject(DOCUMENT);
}
```

### Services

```typescript
@Injectable({ providedIn: 'root' })
export class PresaleDataService {
  private readonly http = inject(HttpClient);
}
```

`providedIn: 'root'` makes a service a singleton for the app lifetime — no cleanup needed on service-level streams.

### Custom Injection Tokens

```typescript
// shared/services/window.ts
export const WINDOW = new InjectionToken<Window>('WINDOW', {
  providedIn: 'root',
  factory: () => {
    const { defaultView } = inject(DOCUMENT);
    if (!defaultView) throw new Error('Window not available');
    return defaultView;
  },
});

// Usage in component
private readonly win = inject(WINDOW);
```

---

## 3. Component Inputs, Outputs & Queries

Angular 21 provides function-based equivalents for all decorator-based component APIs.

### input() — Read-Only Props

```typescript
import { input } from '@angular/core';

// Optional with default
readonly isNative = input<boolean>(false);

// Required — throws at runtime if parent omits it
readonly label = input.required<string>();

// Typed
readonly chainData = input.required<IChainData>();
```

Template: `[isNative]="true"` / `[label]="'Buy Tokens'"`

### model() — Two-Way Binding

```typescript
import { model } from '@angular/core';

// Replaces @Input() + @Output() EventEmitter pair
readonly isWert = model<boolean>(false);

// Component writes back — parent's binding updates automatically
this.isWert.set(true);
```

Parent template: `[(isWert)]="showWert"`

### output() — Events

```typescript
import { output } from '@angular/core';

readonly selected = output<string>();
readonly purchaseComplete = output<{ txHash: string; amount: bigint }>();

// Emit
this.selected.emit('ETH');
this.purchaseComplete.emit({ txHash: '0x...', amount: BigInt(100) });
```

### viewChild / viewChildren — Template Queries

```typescript
import { viewChild, viewChildren, ElementRef } from '@angular/core';

// Single required ref — throws if not found
readonly container = viewChild.required<ElementRef>('container');

// Single optional ref
readonly tooltip = viewChild<ElementRef>('tooltip');

// Multiple refs
readonly items = viewChildren<ElementRef>('item');

// Access value — it's a signal
ngOnInit() {
  const el = this.container().nativeElement;
}
```

### contentChild / contentChildren — Content Queries

```typescript
import { contentChild, contentChildren } from '@angular/core';

readonly slot = contentChild<TemplateRef<unknown>>('slot');
readonly rows  = contentChildren(RowComponent);
```

---

## 4. RxJS Integration

RxJS is used alongside signals for async orchestration and HTTP streams.

### takeUntilDestroyed() — Automatic Cleanup

Every `.subscribe()` in a component must use `takeUntilDestroyed()`.

```typescript
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor() {
  this.translate.onLangChange
    .pipe(takeUntilDestroyed())
    .subscribe(({ lang }) => { this.currentLang = lang; });
}
```

For service-level streams that live for the app lifetime, no cleanup is needed — add a comment:

```typescript
// App-lifetime stream — no takeUntilDestroyed needed
this.walletAddress$.subscribe(addr => this._walletAddress.set(addr));
```

### Common Operators in This Project

```typescript
import { debounceTime, distinctUntilChanged, filter, map, switchMap, catchError, EMPTY } from 'rxjs/operators';

// Debounced input → API call
this.inputCtrl.valueChanges.pipe(
  debounceTime(SWAP_INPUT_DEBOUNCE_MS),
  distinctUntilChanged(),
  filter(v => v !== null && v !== ''),
  switchMap(value => this.fetchPrice(value)),
  catchError(() => EMPTY),
  takeUntilDestroyed(),
).subscribe(price => this.tokenPrice.set(price));
```

### toObservable() — Signal to Observable

```typescript
import { toObservable } from '@angular/core/rxjs-interop';

readonly walletAddress$ = toObservable(this.dataService.walletAddress);
```

Use when you need RxJS operators on a signal value.

### toSignal() — Observable to Signal

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

readonly price = toSignal(this.priceService.price$, { initialValue: 0 });
```

---

## 5. Server-Side Rendering (SSR)

This app uses Angular SSR (CommonEngine) with prerendering.

### Entry Points

| File | Purpose |
|---|---|
| `src/main.ts` | Browser bootstrap with `provideClientHydration()` |
| `src/main.server.ts` | Server bootstrap — exports `AppServerModule` |
| `server.ts` | Express server using `CommonEngine` |
| `app.module.server.ts` | SSR-specific module |

### isPlatformBrowser() Guard

Always guard browser-only code:

```typescript
private readonly platformId = inject(PLATFORM_ID);

ngOnInit() {
  if (isPlatformBrowser(this.platformId)) {
    // localStorage, window, navigator — safe here
    localStorage.setItem('lang', this.currentLang);
    this.document.defaultView?.scroll({ top: 0 });
  }
}
```

### DOCUMENT Token — Never Use Global `document`

```typescript
private readonly document = inject(DOCUMENT);

// Access window through DOCUMENT
const win = this.document.defaultView;
win?.scrollTo(0, 0);
```

### Global Utility Guards

Any function in `shared/constants/` that touches browser globals:

```typescript
// WRONG — crashes on server
export function getAgent() { return navigator.userAgent; }

// RIGHT
export function getAgent(): string {
  if (typeof navigator === 'undefined') return 'server';
  return navigator.userAgent;
}
```

### Hydration

`provideClientHydration()` in `main.ts` enables incremental hydration — the browser reuses server-rendered DOM instead of re-rendering.

---

## 6. Routing

### Language-Prefixed Routes

Routes are generated programmatically from `shared/constants/languages.ts`:

```typescript
// app-routing.module.ts
const langRoutes = allLanguages.flatMap(lang => [
  { path: lang.code, component: HomeComponent },
  { path: `${lang.code}/staking`, component: StakingComponent },
]);

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'staking', component: StakingComponent },
  ...langRoutes,
  { path: '**', redirectTo: '' },
];
```

### Router Injection

```typescript
private readonly router  = inject(Router);
private readonly route   = inject(ActivatedRoute);

navigate() {
  this.router.navigate([`/${this.currentLang}/staking`]);
}

// Read current params
const lang = this.route.snapshot.paramMap.get('lang');
```

---

## 7. Forms

The project uses both Reactive Forms and Template-Driven forms.

### ReactiveFormsModule

```typescript
private readonly fb = inject(FormBuilder);

form = this.fb.group({
  amount:   ['', [Validators.required, Validators.min(0)]],
  currency: ['ETH', Validators.required],
});

// Access value
const amount = this.form.get('amount')?.value;

// Typed form (Angular 14+)
form = new FormGroup({
  amount: new FormControl<number>(0, { nonNullable: true }),
});
```

### FormsModule (Template-Driven)

```html
<input [(ngModel)]="tokenAmount" type="number" [appTwoDigitDecimalNumber] />
```

### Custom Validators

```typescript
// As a function
export function positiveAmount(): ValidatorFn {
  return (control: AbstractControl) => {
    return control.value <= 0 ? { negativeAmount: true } : null;
  };
}
```

---

## 8. HTTP & Data Fetching

### HttpClient

```typescript
private readonly http = inject(HttpClient);

fetchRoundData(): Observable<ITokenomics> {
  return this.http.get<ITokenomics>('/api/round').pipe(
    catchError(_err => {
      this.popup.error('Failed to load round data');
      return EMPTY;
    }),
  );
}
```

### Async/Await with HttpClient

```typescript
async fetchTokenPrice(): Promise<void> {
  try {
    const data = await firstValueFrom(
      this.http.get<{ price: number }>('/api/price')
    );
    this._tokenPrice.set(data.price);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch price';
    this.popup.error(msg);
  }
}
```

### HttpInterceptors (Functional, Angular 15+)

```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// Register in providers
provideHttpClient(withInterceptors([authInterceptor]))
```

---

## 9. Pipes

All pipes in this project are pure (stateless, no side effects).

### Built-In Pipes

```html
{{ amount | number:'1.2-6' }}
{{ date | date:'mediumDate' }}
{{ text | uppercase }}
{{ obj | json }}
{{ obs$ | async }}
```

### Project Pipes

| Pipe | Input | Output | Example |
|---|---|---|---|
| `numberFormat` | number | `1.2M` / `450K` | `{{ 1200000 \| numberFormat }}` |
| `significantDecimal` | number | `0.000123` (no sci-notation) | `{{ 0.000000123 \| significantDecimal }}` |
| `trimAddress` | string | `0x1234...abcd` | `{{ address \| trimAddress }}` |
| `safe` | string (HTML) | `SafeHtml` | `[innerHTML]="html \| safe"` |
| `timeAgo` | Date/string | `2 mins ago` | `{{ timestamp \| timeAgo }}` |
| `translate` | i18n key | Translated string | `{{ 'HEADER.TITLE' \| translate }}` |

### Writing a Pure Pipe

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'numberFormat' })
export class NumberFormatPipe implements PipeTransform {
  transform(value: number): string {
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000)     return `${(value / 1_000).toFixed(1)}K`;
    return value.toString();
  }
}
```

Declare in `SharedModule` and export for cross-module use.

---

## 10. Directives

### Attribute Directives

```typescript
@Directive({ selector: '[appOnlyNumber]' })
export class OnlyNumberDirective {
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const isNumber = /^[0-9]$/.test(event.key);
    if (!isNumber && !allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }
}
```

Usage: `<input appOnlyNumber type="text" />`

### Available Directives

| Directive | Selector | Purpose |
|---|---|---|
| `OnlyNumberDirective` | `[appOnlyNumber]` | Prevents non-numeric input (no decimals) |
| `TwoDigitDecimaNumberDirective` | `[appTwoDigitDecimalNumber]` | Allows decimals with max 2 decimal places |

---

## 11. Change Detection

The project uses **Default** change detection throughout (no `OnPush`). Signals automatically schedule targeted updates without requiring zone.js dirty-checking.

### Signal-Driven Updates

When a signal used in a template changes, Angular marks only that component for re-check — no `markForCheck()` needed:

```typescript
// In template: {{ walletAddress() }}
// Updating the signal schedules a targeted re-render automatically
this._walletAddress.set(newAddress);
```

### Manual Trigger (Legacy)

For components not yet on signals:

```typescript
private readonly cdr = inject(ChangeDetectorRef);

this.cdr.markForCheck();   // Mark for next cycle (OnPush)
this.cdr.detectChanges();  // Synchronous check (use sparingly)
```

---

## 12. Modules (NgModule)

This app uses **traditional NgModule** architecture — no standalone components.

### app.module.ts Structure

```typescript
@NgModule({
  declarations: [
    AppComponent,
    // All components and pipes declared here
    SwapComponent,
    HeaderComponent,
    NumberFormatPipe,
    // ...
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    AppRoutingModule,
    SharedModule,
    TranslateModule.forRoot({ loader: { ... } }),
    // ngx-bootstrap
    ModalModule.forRoot(),
    AccordionModule.forRoot(),
    // ...
  ],
  providers: [
    provideClientHydration(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
```

### SharedModule Pattern

```typescript
// shared/shared.module.ts
@NgModule({
  declarations: [
    NumberFormatPipe,
    TrimAddressPipe,
    OnlyNumberDirective,
    // ...
  ],
  exports: [
    NumberFormatPipe,
    TrimAddressPipe,
    OnlyNumberDirective,
    CommonModule,
    TranslateModule,
    // ...
  ],
})
export class SharedModule {}
```

Import `SharedModule` in any feature module to get all shared utilities.

---

## 13. Animations

The project uses `BrowserAnimationsModule`. Angular animations run via the `@angular/animations` package.

```typescript
import { trigger, state, style, animate, transition } from '@angular/animations';

@Component({
  animations: [
    trigger('fadeInOut', [
      state('void', style({ opacity: 0 })),
      transition(':enter', [animate('200ms ease-in', style({ opacity: 1 }))]),
      transition(':leave', [animate('200ms ease-out', style({ opacity: 0 }))]),
    ]),
  ],
})
```

Template: `[@fadeInOut]` or `[@fadeInOut]="state"`

---

## 14. Internationalization (i18n)

The project uses `@ngx-translate/core` (v17) — not Angular's built-in i18n.

### Setup

```typescript
// Loaded in AppModule
TranslateModule.forRoot({
  loader: {
    provide: TranslateLoader,
    useFactory: (http: HttpClient) => new TranslateHttpLoader(http, '/assets/i18n/', '.json'),
    deps: [HttpClient],
  },
})
```

Translation files: `src/assets/i18n/en.json`, `src/assets/i18n/bg.json`

### Component Usage

```typescript
private readonly translate = inject(TranslateService);

// Imperative translation
const msg = this.translate.instant('ERRORS.TRANSACTION_FAILED');

// Reactive translation
this.translate.get('HEADER.TITLE').subscribe(t => this.title = t);

// Language switch
this.translate.use('bg');

// React to lang changes
this.translate.onLangChange
  .pipe(takeUntilDestroyed())
  .subscribe(({ lang }) => { this.currentLang = lang; });
```

### Template Usage

```html
{{ 'SWAP.BUY_BUTTON' | translate }}
<span [translate]="'SWAP.LABEL'" [translateParams]="{ amount: tokenAmount() }"></span>
```

### Adding a Language

1. Add the language code to `src/app/shared/constants/languages.ts`
2. Create `src/assets/i18n/{code}.json` with all translation keys
3. Routes are auto-generated from the languages constant

---

## 15. Angular Platform APIs

### Meta & Title (SEO)

```typescript
private readonly meta  = inject(Meta);
private readonly title = inject(Title);

// Set page title
this.title.setTitle('Presale — Buy ICO Tokens');

// Open Graph / Twitter Card
this.meta.updateTag({ property: 'og:title',       content: 'Presale'  });
this.meta.updateTag({ property: 'og:description', content: 'Buy now' });
this.meta.updateTag({ name: 'twitter:card',        content: 'summary' });

// Canonical & hreflang
const link = this.document.createElement('link');
link.setAttribute('rel', 'canonical');
link.setAttribute('href', `https://example.com/${lang}`);
this.document.head.appendChild(link);
```

### PLATFORM_ID

```typescript
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

private readonly platformId = inject(PLATFORM_ID);

get isBrowser(): boolean {
  return isPlatformBrowser(this.platformId);
}
```

### Router Events

```typescript
this.router.events.pipe(
  filter((e): e is NavigationEnd => e instanceof NavigationEnd),
  takeUntilDestroyed(),
).subscribe(event => {
  this.analyticsService.trackPageView(event.urlAfterRedirects);
});
```

---

## 16. Build & Environments

### Environment Files

| File | Used for |
|---|---|
| `src/environments/environment.ts` | Local dev (`ng serve`) |
| `src/environments/environment.stag.ts` | Staging builds |
| `src/environments/environment.prod.ts` | Production builds |

Angular CLI swaps files via `fileReplacements` in `angular.json`.

```typescript
// Usage — always import from 'src/environments/environment'
import { environment } from 'src/environments/environment';

const rpcUrl = environment.eth.rpcURL;
```

### Build Commands

```bash
npm start                        # Dev server (hot reload)
npm run serve                    # Build + run SSR Express server
npm run build-dev-aws            # Dev build, AWS target
npm run build-stag-aws           # Staging build, AWS target
npm run build-prod-aws           # Production build, AWS target
```

Swap `-aws` with `-firebase` or `-cloudfront` for other deployment targets.

### Constants Over Environment Values

Business logic thresholds and timing values go in `src/app/shared/constants/app-config.const.ts`, not environment files. Environment files hold infrastructure config (RPC URLs, contract addresses, feature flags).

---

## 17. Testing

### Unit Tests (Karma + Jasmine)

```bash
npm test
```

### Component Test Pattern

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('SwapComponentV2', () => {
  let component: SwapComponentV2;
  let fixture: ComponentFixture<SwapComponentV2>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwapComponentV2],
      imports: [SharedModule, HttpClientTestingModule],
      providers: [
        { provide: PresaleDataService, useValue: mockDataService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SwapComponentV2);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should display connected wallet address', () => {
    mockDataService.walletAddress.set('0xabc');
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.wallet-address');
    expect(el.textContent).toContain('0xabc');
  });
});
```

### Service Test Pattern

```typescript
describe('PresaleDataService', () => {
  let service: PresaleDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PresaleDataService],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(PresaleDataService);
  });

  it('should update wallet address signal', () => {
    service.setWalletAddress('0x123');
    expect(service.walletAddress()).toBe('0x123');
  });
});
```

---

## Quick Reference — Angular 21 Signal APIs

```typescript
import {
  signal,        // signal<T>(initialValue) → WritableSignal<T>
  computed,      // computed(() => expr) → Signal<T>
  effect,        // effect(() => sideEffect) → EffectRef
  input,         // input<T>(default?) / input.required<T>()
  output,        // output<T>() → OutputEmitterRef<T>
  model,         // model<T>(default?) → ModelSignal<T>
  viewChild,     // viewChild<T>('ref') / viewChild.required<T>('ref')
  viewChildren,  // viewChildren<T>('ref') → Signal<readonly T[]>
  contentChild,  // contentChild<T>('ref')
  contentChildren,
} from '@angular/core';

import {
  toObservable,  // Signal<T> → Observable<T>
  toSignal,      // Observable<T> → Signal<T | undefined>
  takeUntilDestroyed, // RxJS operator — ties subscription to component lifetime
} from '@angular/core/rxjs-interop';
```

---

## Quick Reference — SSR Safety Checklist

| Access | Safe Pattern |
|---|---|
| `window` | `inject(DOCUMENT).defaultView` or `inject(WINDOW)` |
| `document` | `inject(DOCUMENT)` |
| `localStorage` | `isPlatformBrowser(platformId)` guard |
| `navigator` | `typeof navigator !== 'undefined'` guard |
| DOM manipulation | Inside `isPlatformBrowser` or `afterNextRender()` |
| Third-party widgets | Delay mount until browser, use `WIDGET_MOUNT_DELAY_MS` |

---

*Last updated: 2026-04-07 | Angular 21.2.4 | Angular CLI 21.2.6*
