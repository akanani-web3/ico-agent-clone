# Angular Signals Migration — Completed

This document records every change made during the signals migration. The migration is **complete** as of the current codebase state.

---

## Summary

All Angular Signals APIs are now used throughout the codebase:

| API | Status | Notes |
|---|---|---|
| `input()` / `input.required()` | ✅ Done | All `@Input()` decorators replaced |
| `output()` | ✅ Done | All `@Output()` / `EventEmitter` replaced |
| `viewChild()` / `viewChild.required()` | ✅ Done | All `@ViewChild()` decorators replaced |
| `model()` | ✅ Done | Two-way inputs in `SwapComponentV2` |
| `signal()` / `computed()` in services | ✅ Done | All `BehaviorSubject` state migrated |
| `effect()` in components | ✅ Done | All manual subscriptions replaced |
| `takeUntilDestroyed()` | ✅ Done | All remaining observable subscriptions cleaned up |
| `inject()` | ✅ Done | All constructor injection replaced |
| `ngOnChanges` removed | ✅ Done | Replaced by `effect()` tracking signal inputs |

---

## 1. `input()` — Replacing `@Input()`

All `@Input()` decorators replaced with the functional `input()` and `input.required()` APIs.

**Why:**
- Read-only by design — prevents accidental mutation from within the component.
- Participates in signal tracking: `computed()` and `effect()` react automatically.
- Eliminates `ngOnChanges` for derived state — `effect()` or `computed()` handle it instead.

**Components migrated:** `SwapComponentV2`, `HeaderComponent`, `StakingComponent`, `RoundAndUserDetails`, `TwoDigitDecimaNumberDirective`, and all others.

```typescript
// Before
@Input() isNative: boolean = false;

// After
readonly isNative = input<boolean>(false);
// or required:
readonly label = input.required<string>();
```

---

## 2. `output()` — Replacing `@Output()` / `EventEmitter`

**Components migrated:** `SwapComponentV2`.

```typescript
// Before
@Output() messageEvent = new EventEmitter<boolean>();

// After
readonly messageEvent = output<boolean>();
// Usage unchanged:
this.messageEvent.emit(true);
```

---

## 3. `viewChild()` — Replacing `@ViewChild()`

Query result is now a signal — accessible as `this.navigation().nativeElement`.

**Components migrated:** `HeaderComponent`, `StakingComponent`, `LanguageComponent`, `SwapComponentV2`.

```typescript
// Before
@ViewChild('navigation') navigation!: ElementRef;

// After
readonly navigation = viewChild.required<ElementRef>('navigation');
// Access:
this.navigation().nativeElement
```

---

## 4. `model()` — Two-way binding inputs

`model()` combines a writable signal with an output, enabling two-way `[(binding)]` from the parent while allowing internal `.set()` calls that propagate back.

**Components migrated:** `SwapComponentV2` — `isWert` and `isNative`.

**Why these two specifically:** `SwapComponentV2` modifies both flags internally (`toggleWert()`, `setActiveTab()`, `changeChain()`, `cardMode()`). Using `model()` keeps the parent (`WidgetV2`) in sync via `[(isWert)]="isWert"` without requiring a separate output event.

```typescript
// Before — input() + local mutable copy
readonly isWert = input<boolean>(false);
_isWert: boolean = false;          // local override, parent never knew about changes

// After — model() as single source of truth
readonly isWert = model<boolean>(false);

// Internal update — propagates to parent if parent uses [(isWert)]
this.isWert.set(!this.isWert());

// Parent template
<app-swap [(isNative)]="isNative" [(isWert)]="isWert"></app-swap>
```

---

## 5. `signal()` / `computed()` in services — Replacing `BehaviorSubject`

All `BehaviorSubject` state migrated to `signal()` with public `.asReadonly()` accessors.

**Services migrated:**

| Service | What was migrated |
|---|---|
| `PresaleDataService` | `$balanceData`, `$widgetBalanceData`, `$walletAddress` → signals |
| `ReownService` | `$connectionItems`, `$walletDisconnected` → signals |
| `EvmPurchseService` | `$transactionUpdates` → signal; exposed `setTransactionStatus()` + `resetTransactionStatus()` |
| `StakingService` | `$stakeData` → signal; exposed `updateUserBal()` for partial updates |
| `EventService` | `daysCounter` → signal |

```typescript
// Before
private _balanceData = new BehaviorSubject<IBalnceDataEVM>({} as IBalnceDataEVM);
readonly $balanceData = this._balanceData.asObservable();

// After
private readonly _balanceData = signal<IBalnceDataEVM>({} as IBalnceDataEVM);
readonly balanceData = this._balanceData.asReadonly();
```

For callers that needed to update a signal owned by another service (e.g. `PresaleDataService` updating `StakingService.stakeData.userBal`), a dedicated public method was added:

```typescript
// StakingService — controlled write via named method
updateUserBal(balance: number): void {
    this._stakeData.update(current => ({ ...current, userBal: balance }));
}
```

---

## 6. `effect()` — Replacing manual subscriptions in components

All component-level `.subscribe()` calls that react to service state replaced with `effect()`.

**Components migrated:** `SwapComponentV2`, `StakingComponent`, `HeaderComponent`, `WidgetV2`, `RoundAndUserDetails`.

```typescript
// Before
private sub = new Subscription();
ngOnInit() {
  this.sub = this.dataService.$balanceData.subscribe(data => {
    this.getBal();
    this.updateAllgetMethod();
  });
}
ngOnDestroy() { this.sub.unsubscribe(); }

// After — no subscription, no cleanup boilerplate
constructor() {
  effect(() => {
    const data = this.dataService.balanceData();
    if (data) {
      this.getBal();
      this.updateAllgetMethod();
    }
  });
}
```

---

## 7. `ngOnChanges` removed — replaced by `effect()`

`ngOnChanges` does **not** fire for `input()` / `model()` signal inputs. Components that previously used `ngOnChanges` to react to input changes now use `effect()`.

**Files changed:**

- **`SwapComponentV2`** — `ngOnChanges` that synced `_isWert`/`_isNative` and reset swap state → replaced by `effect()` tracking `isWert()` and `isNative()`.
- **`TwoDigitDecimaNumberDirective`** — `ngOnChanges` that called `setRegex()` was dead code (signal inputs don't trigger it). Replaced with `effect(() => { this.setRegex(); })` in constructor, which also eliminates `ngOnInit`.

---

## 8. `takeUntilDestroyed()` — Observable subscriptions that remain

Not all observable chains can be replaced by `effect()`. Router events, translate change events, and debounced user-input streams are RxJS-native and stay as observables. All are cleaned up with `takeUntilDestroyed()`:

```typescript
constructor() {
  this.translate.onLangChange
    .pipe(takeUntilDestroyed())
    .subscribe(params => { this.currentLang = params.lang; });
}
```

No manual `Subscription` references or `ngOnDestroy` cleanup needed.

---

## 9. `inject()` — All constructor injection replaced

All `constructor(private svc: SomeService)` parameter injection replaced with class-field `inject()` calls.

```typescript
// Before
constructor(
  private dataService: PresaleDataService,
  private router: Router,
) {}

// After
private readonly dataService = inject(PresaleDataService);
private readonly router = inject(Router);
```

**Files changed:** all components, directives, and services.

---

## Template usage

Signal inputs and models are called as functions in templates:

```html
<!-- input() signal -->
<div [class.active]="isNative()">{{ label() }}</div>

<!-- model() — same call syntax -->
<div [class.wert]="isWert()">...</div>

<!-- viewChild() -->
{{ navigation().nativeElement.scrollHeight }}
```

---

## Naming conventions (enforced)

| Thing | Convention |
|---|---|
| Private writable signal | `private readonly _name = signal<T>(...)` |
| Public read-only accessor | `readonly name = this._name.asReadonly()` |
| `model()` input | `readonly name = model<T>(defaultValue)` |
| `input()` signal | `readonly name = input<T>(defaultValue)` |
| `output()` | `readonly name = output<T>()` |
| `viewChild()` | `readonly name = viewChild.required<ElementRef>('ref')` |
