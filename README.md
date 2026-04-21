# Angular SSR — Presale/ICO Platform

A production-ready, server-side rendered crypto token presale platform built with Angular 21. Supports multi-chain purchases (EVM + Solana), multi-language UI, staking, and wallet connectivity via Reown AppKit.

---

## Tech Stack

| Category            | Technology                                                                      |
| ------------------- | ------------------------------------------------------------------------------- |
| Framework           | Angular 21.2.4 + `@angular/ssr`                                                 |
| Language            | TypeScript 5.9.3                                                                |
| Blockchain — EVM    | Wagmi 2.21.2, Viem 2.38.3, Reown AppKit 1.8.12                                  |
| Blockchain — Solana | `@solana/web3.js` 1.98.4, `@solana/spl-token` 0.4.3, `@coral-xyz/anchor` 0.29.0 |
| i18n                | NGX-Translate 17                                                                |
| UI                  | Bootstrap 5.3, ngx-bootstrap 21, ngx-toastr                                     |
| Server              | Express 4.22.1                                                                  |
| Build               | Angular CLI 21.2.6                                                              |

---

## Prerequisites

- Node.js 20+
- npm 10+

---

## Getting Started

```bash
npm install
npm start          # dev server at http://localhost:4200
```

---

## Build Commands

Builds are environment × server combinations. The `env-config.js` script patches the environment file before the Angular build runs.

| Command                         | Environment | Server target |
| ------------------------------- | ----------- | ------------- |
| `npm run build-dev-aws`         | development | AWS           |
| `npm run build-dev-firebase`    | development | Firebase      |
| `npm run build-dev-cloudfront`  | development | CloudFront    |
| `npm run build-stag-aws`        | staging     | AWS           |
| `npm run build-stag-firebase`   | staging     | Firebase      |
| `npm run build-stag-cloudfront` | staging     | CloudFront    |
| `npm run build-prod-aws`        | production  | AWS           |
| `npm run build-prod-firebase`   | production  | Firebase      |
| `npm run build-prod-cloudfront` | production  | CloudFront    |

Build output is written to `dist/my-ssr-app/`.

To run the SSR server locally after a development build:

```bash
npm run serve
# builds with development config then starts the Node SSR server
```

---

## Project Structure

```
src/
├── app/
│   ├── components/          # Feature components (banner, claim, header, swap, staking, ...)
│   ├── modals/              # Modal components (wert, bestwallet, refer, ...)
│   ├── services/
│   │   ├── connection-services/   # Wallet state, Reown/AppKit integration
│   │   ├── evm-services/          # EVM purchases, staking
│   │   └── sol-services/          # Solana program init, purchases
│   ├── shared/
│   │   ├── components/      # Reusable UI components
│   │   ├── constants/       # Enums, wallet config, language list
│   │   ├── directives/      # Input validation directives
│   │   ├── interfaces/      # Shared TypeScript interfaces
│   │   └── pipes/           # Format pipes (number, address, time-ago, ...)
│   ├── app.module.ts
│   └── app-routing.module.ts
├── environments/            # environment.ts / environment.prod.ts / environment.stag.ts
├── assets/
│   ├── i18n/                # Translation JSON files per language
│   └── scss/                # Global SCSS partials
├── polyfills.ts             # Buffer / process polyfills for Solana browser support
└── styles.scss              # Global styles entry point
```

---

## Environment Configuration

Environment files live in `src/environments/`. Before each build, `env-config.js` writes the correct `server` value (`aws | firebase | cloudfront`) into the active environment file.

Key fields to update before a production launch:

- Contract addresses (currently testnet/devnet) and socials
- `robots` — change from `'noindex, follow'` to `'index, follow'`
- `wertOrigin`, `partnerId`, `wertUrl` — switch from sandbox to live Wert endpoints
- `SolRpcUrl` / `backupRPC` — switch from devnet/testnet RPC URLs to mainnet
- `crmPixelApiKey` / `slug` — get it from the CRM team

---

## Routing

Routes are language-prefixed and generated dynamically from `shared/constants/languages.ts`:

```
/                  →  HomeComponent
/:lang/            →  HomeComponent
/staking           →  StakingComponent
/:lang/staking     →  StakingComponent
**                 →  redirect to /
```

---

## Internationalisation

Uses NGX-Translate. Translation files are at `src/assets/i18n/[lang].json`. Language switching updates the route and reloads translations. SEO hreflangs and canonical tags are set dynamically per language.

---

## Wallet Support

Wallet connectivity is handled by Reown AppKit. Supported wallet types:

- Browser extension wallets (MetaMask, etc.) via Wagmi connectors
- WalletConnect v2
- Solana wallets via `@reown/appkit-adapter-solana`
- Best Wallet (deep link / universal link)

---

## Signals Migration

The codebase is being incrementally migrated from `@Input()` / `@Output()` / `@ViewChild()` decorators to Angular Signals. See [SIGNALS_MIGRATION.md](SIGNALS_MIGRATION.md) for the full guide and remaining steps.

---

## Tests

```bash
npm test           # unit tests via Karma + Jasmine
```

No e2e test runner is configured.

---

## Sitemap

The sitemap is generated post-build:

```bash
npm run generate-sitemap
```

This compiles `src/generate-sitemap.ts` and runs it against the built output. All build scripts run this automatically.
