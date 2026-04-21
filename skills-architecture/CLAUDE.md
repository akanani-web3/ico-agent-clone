# CLAUDE.md — Engineering Guide

Angular 21 SSR presale/ICO platform. Multi-chain (EVM + Solana), multi-language, server-side rendered. This file is the single source of truth for how code should be written in this project.

---

## Commands

```bash
npm start                        # dev server → http://localhost:4200
npm run serve                    # build dev + run SSR node server
npm run build-dev-aws            # development build, AWS target
npm run build-stag-aws           # staging build, AWS target
npm run build-prod-aws           # production build, AWS target
# swap -aws → -firebase or -cloudfront for other deployment targets
npm test                         # Karma unit tests
```

---

## Architecture

```
src/app/
├── components/       # Feature components (banner, claim, header, swap, staking…)
├── modals/           # Overlay components (wert, bestwallet, refer…)
├── services/
│   ├── connection-services/   # Wallet state (PresaleDataService, ReownService)
│   ├── evm-services/          # EVM purchases, staking
│   └── sol-services/          # Solana program init, purchases
└── shared/
    ├── constants/    # Enums, config values, timing constants — no magic numbers elsewhere
    ├── directives/   # Input validation
    ├── interfaces/   # Shared TypeScript interfaces
    └── pipes/        # Pure, stateless formatting pipes
```

**Module pattern:** Traditional NgModule (not standalone). All components declared in `app.module.ts`. Shared utilities exported via `SharedModule`.

**Routing:** Language-prefixed — `/` and `/:lang/` → `HomeComponent`, `/staking` and `/:lang/staking` → `StakingComponent`. Routes generated from `shared/constants/languages.ts`.

---

## Coding Standards

These are non-negotiable rules. Follow them on every new file and every edit.

### 1. Dependency Injection — always use `inject()`

Never use constructor parameter injection. Use the `inject()` function at field declaration.

```typescript
// WRONG
constructor(private dataService: PresaleDataService, private router: Router) {}

// RIGHT
private readonly dataService = inject(PresaleDataService);
private readonly router = inject(Router);
```

`inject()` works at class field level, is compatible with signals and `takeUntilDestroyed()`, and removes constructor boilerplate entirely.

### Signals migration — `SIGNALS_MIGRATION.md`
- [x] Migrate `BehaviorSubject` state in `PresaleDataService` to `signal()` + `computed()`
- [ ] Migrate `BehaviorSubject` state in `ReownService` to `signal()`
- [ ] Migrate `BehaviorSubject` state in `EvmPurchaseService` to `signal()`
- [/] Replace remaining `@Input()` / `@Output()` / `@ViewChild()` decorators across all components
- [ ] Replace `ngOnChanges` derived-state logic with `computed()`
- [/] Replace reactive side-effects (manual subscriptions in components) with `effect()`
- [ ] Adopt `model()` for two-way binding inputs where applicable

---

### 2. Signals — required for all new component code

Use Angular Signals for all new inputs, outputs, and view queries. Never use `@Input()`, `@Output()`, or `@ViewChild()` in new code.

```typescript
// Inputs — read-only; use model() when the component needs to write back to the parent
readonly isNative = input<boolean>(false);
readonly label = input.required<string>();

// Two-way binding — use model() instead of input() + output() pair
readonly isWert = model<boolean>(false);
// Parent binds with [(isWert)]="flag"; component writes with this.isWert.set(true)

// Outputs
readonly selected = output<string>();

// View queries
readonly container = viewChild.required<ElementRef>('container');

// Derived state — prefer computed() over manual recalculation
readonly displayLabel = computed(() => this.label().toUpperCase());

// Side effects that react to signal changes — replaces manual subscriptions and ngOnChanges
constructor() {
  effect(() => {
    if (this.isNative()) this.initNativeMode();
  });
}

// Template — always call signals as functions
// {{ label() }}  [class.active]="isNative()"
```

Always mark signal declarations `readonly`. See `SIGNALS_MIGRATION.md` for the full migration reference.

---

### 3. RxJS subscriptions — always clean up with `takeUntilDestroyed()`

Every `.subscribe()` call in a component must be paired with `takeUntilDestroyed()`. Never store subscription references for manual cleanup — it's verbose and error-prone.

```typescript
// WRONG — memory leak
ngOnInit() {
  this.dataService.walletAddress$.subscribe(addr => this.address = addr);
}

// WRONG — manual unsubscribe boilerplate
private sub = new Subscription();
ngOnDestroy() { this.sub.unsubscribe(); }

// RIGHT — automatic cleanup, no boilerplate
constructor() {
  this.translate.onLangChange
    .pipe(takeUntilDestroyed())
    .subscribe(params => { this.currentLang = params.lang; });
}
```

For service-level streams that live for the app lifetime, no cleanup is needed — add an inline comment stating that intent explicitly.

---

### 4. TypeScript — no `any`

`any` disables the type system. Use specific types, `unknown` for truly unknown shapes, or narrow with type guards.

```typescript
// WRONG
async fetchData(): Promise<any> { ... }
const payload: any = { ... };

// RIGHT — define the shape
interface PresaleResponse {
  tokensSold: bigint;
  currentRound: number;
}
async fetchData(): Promise<PresaleResponse> { ... }

// RIGHT — unknown + type guard for external/untyped data
function isApiError(val: unknown): val is { message: string } {
  return typeof val === 'object' && val !== null && 'message' in val;
}

// RIGHT — catch blocks use unknown, then narrow
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown error';
}
```

The only accepted exceptions are third-party library callbacks where the type is genuinely undocumented — document why with an inline comment.

---

### 5. Error handling — try/catch for async/await, catchError for observables

Pick one pattern per context and be consistent.

```typescript
// Async functions — try/catch, never swallow errors silently
async buyTokens(amount: bigint): Promise<void> {
  try {
    await this.evmService.submitTransaction(amount);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Transaction failed';
    this.popupService.error(message);
  }
}

// Observables — catchError operator, return EMPTY or a fallback
this.dataService.fetchRoundData().pipe(
  catchError(_err => {
    this.popupService.error('Failed to load round data');
    return EMPTY;
  }),
  takeUntilDestroyed(),
).subscribe(data => this.roundData = data);
```

Never use empty catch blocks. Never re-throw without surfacing the error to the user.

---

### 6. No `console.log` in committed code

`console.log` / `console.error` / `console.warn` must not appear in committed source files. Use the `PopupService` for user-facing messages. Remove all debug logs before committing.

```typescript
// WRONG
console.log('wallet connected', address);
console.error('tx failed', err);

// RIGHT — user-facing feedback via PopupService
this.popupService.success('Wallet connected');
this.popupService.error('Transaction failed. Please try again.');
```

---

### 7. Comments — explain the why, not the what

Add comments wherever the reasoning behind code is not immediately obvious. Code describes *what* happens; comments explain *why*. Prioritise comments on:

- Non-obvious timing (delays, debounce, retry logic)
- SSR guards and platform checks
- Third-party quirks or workarounds
- Signal/effect design decisions

```typescript
// WRONG — restates the code
// Set isLoaded to true
this.isLoaded = true;

// RIGHT — explains intent
// Delay lets the modal close animation finish before the widget mounts
setTimeout(() => this.showWidget(), WIDGET_MOUNT_DELAY_MS);

// RIGHT — explains why a guard is needed
// isPlatformBrowser guard required: localStorage throws during SSR
if (isPlatformBrowser(this.platformId)) {
  localStorage.setItem('lang', this.currentLang);
}

// RIGHT — explains a non-obvious signal design choice
// model() instead of input() so toggleWert() can propagate the new value back to the parent
readonly isWert = model<boolean>(false);
```

Do not add comments to self-explanatory code. One clear comment on a block is better than a comment on every line.

---

### 8. SSR safety — `isPlatformBrowser()` and `DOCUMENT` token

This app runs on the server during SSR. Any access to `window`, `document`, `localStorage`, or `navigator` will throw on the server.

- Guard browser-only code with `isPlatformBrowser()`
- Use the `DOCUMENT` injection token instead of the global `document`
- Access `window` through `this.document.defaultView` — never reference the global `window` directly

```typescript
private readonly platformId = inject(PLATFORM_ID);
private readonly document = inject(DOCUMENT);

// WRONG — throws on server
ngOnInit() {
  window.scrollTo(0, 0);
  document.body.classList.add('open');
}

// RIGHT
ngOnInit() {
  if (isPlatformBrowser(this.platformId)) {
    this.document.defaultView?.scroll({ top: 0 });
    this.document.body.classList.add('open');
  }
}
```

For `globalThis` assignments (Buffer, process) — already handled in `polyfills.ts`. Do not repeat them elsewhere.

---

### 8. Global Utilities — SSR-safe guards required

Any global function or logic in `shared/constants/` that accesses `window`, `document`, `navigator`, or `localStorage` must be guarded with `typeof window !== 'undefined'`.

```typescript
// WRONG — crashes on server
export function getAgent() { return navigator.userAgent; }

// RIGHT
export function getAgent() {
  if (typeof navigator === 'undefined') return 'server';
  return navigator.userAgent;
}
```

For all components and services, prefer `inject(PLATFORM_ID)` over constructor injection to maintain consistency with the `inject()` standard.

---

### 9. Constants — no magic numbers or hardcoded strings in logic

Every numeric threshold, timeout duration, interval, or repeated string belongs in `src/app/shared/constants/app-config.const.ts`. Name constants in SCREAMING_SNAKE_CASE with a unit suffix.

```typescript
// WRONG
setTimeout(() => this.showWidget(), 500);
if (scrollY >= 50) { ... }

// RIGHT — in shared/constants/app-config.const.ts
export const WIDGET_MOUNT_DELAY_MS = 500;
export const HEADER_SCROLL_THRESHOLD_PX = 50;

// Then in the component
setTimeout(() => this.showWidget(), WIDGET_MOUNT_DELAY_MS);
if (scrollY >= HEADER_SCROLL_THRESHOLD_PX) { ... }
```

---

### 10. Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Writable signal (private) | `_camelCase`, `private readonly` | `private readonly _stakeData = signal(...)` |
| Read-only signal accessor | `camelCase`, `readonly` | `readonly stakeData = this._stakeData.asReadonly()` |
| `model()` input | `camelCase`, `readonly` | `readonly isWert = model<boolean>(false)` |
| `input()` / `output()` | `camelCase`, `readonly` | `readonly isNative = input<boolean>(false)` |
| Observable field (legacy) | `$` suffix | `walletAddress$` |
| Private service field | `private readonly` | `private readonly router = inject(Router)` |
| Constants file | `kebab-case.const.ts` | `app-config.const.ts` |
| Interface | PascalCase, no `I` prefix | `PresaleRoundData` |
| Enum | PascalCase | `ChainType`, `SwapStatus` |

---

### 11. Async patterns — async/await over `.then()` chains

Prefer `async/await` for readability. `.then()/.catch()` chains are acceptable only when chaining multiple Promise operations that benefit from it, or in contexts where `await` is unavailable.

```typescript
// WRONG — hard to follow, hides errors
getTokenPrice() {
  this.service.fetch()
    .then(res => res.json())
    .then(data => this.price = data.price)
    .catch(err => console.error(err));
}

// RIGHT
async getTokenPrice(): Promise<void> {
  try {
    const data = await this.service.fetch();
    this.price = data.price;
  } catch (err: unknown) {
    this.popupService.error('Failed to fetch token price');
  }
}
```

---

## Services Reference

| Service | Responsibility |
|---|---|
| `PresaleDataService` | Central state — wallet address, balances, chain selection |
| `ReownService` | Wallet connectivity via Reown AppKit |
| `EvmPurchseService` | EVM buy/swap transactions |
| `SolPurchaseService` | Solana buy transactions |
| `StakingService` | EVM staking operations |
| `SolanaInitialisationService` | Solana program/account initialisation |
| `AnalyticsService` | VWO A/B testing integration |
| `EventService` | CRM pixel event firing |
| `PixelService` | CRM pixel tracking |
| `PopupService` | Unified user notifications (wraps ngx-toastr) |

---

## Environment & Build

- Environment files: `src/environments/environment.ts` (dev), `environment.stag.ts`, `environment.prod.ts`.
- `env-config.js` patches the `server` field (`aws | firebase | cloudfront`) at build time before Angular compiles.
- Never import environment files with relative paths deeper than one level — use the Angular file replacement mechanism in `angular.json`.

---

## TODO

### Dependencies & security

- [ ] `angular-svg-icon@19.1.1` — built for Angular 19, verify or upgrade for Angular 21
- [ ] `bigint-buffer` vulnerability in `@solana/spl-token` / `@reown/appkit-adapter-solana` — no non-breaking fix yet; monitor upstream
- [ ] `h3` / `defu` vulnerabilities inside `@reown/appkit` — track Reown releases
- [ ] Run `npm audit` after every `npm install`

### Pre-production checklist

- [ ] Swap all contract addresses from testnet/devnet to mainnet in environment files
- [ ] Change `robots: 'noindex, follow'` → `'index, follow'` in `environment.prod.ts`
- [ ] Switch `wertOrigin` / `partnerId` / `wertUrl` from sandbox to live Wert endpoints
- [ ] Switch `SolRpcUrl` from devnet (`api.devnet.solana.com`) to mainnet RPC
- [ ] Switch EVM `rpcURL` / `backupRPC` from testnet to mainnet endpoints
- [ ] Switch crmPixelApiKey and Urls from staging to production endpoints
