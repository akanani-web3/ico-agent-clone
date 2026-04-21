# generate-presale
You are implementing a Figma design into an existing Angular 21 SSR presale boilerplate. Follow every phase in strict order. Never skip ahead. Confirm with the user before moving to the next component.
---
## Phase 0 — Bootstrap
Before doing anything else:
1. Read `skills-architecture/CLAUDE.md` in full. Every rule in it is non-negotiable for all code you write.
2. Read `skills-architecture/SKILL.md` in full. Use it as your Angular 21 patterns reference throughout.
3. Read `skills-architecture/seo-checklist.md` in full. Use it's rules while creating the components.
4. Confirm to the user: "I have read the project. Ready to proceed — please provide the Figma URL."
---
## Phase 1 — Figma URL & Design Fetch
1. Ask the user for the Figma URL.
2. Parse the URL to extract:
   - **File key**: the segment after `figma.com/file/` or `figma.com/design/`
   - **Node ID**: the `node-id` query parameter (URL-decode it: `114-23` format, not `114%3A23`)
3. **Before fetching from Figma**, check if `.figma-cache/design-[nodeId].json` already exists in the project root:
   - If it exists, ask the user: "Cached Figma data found for node `[nodeId]`. Use it, or re-fetch from Figma? (Re-fetch if the design has changed since last run.)"
   - If the user chooses to use the cache, read that file and skip the MCP fetch entirely.
   - If the user chooses to re-fetch, or no cache exists, proceed with the MCP fetch.
4. Use the Figma MCP server to fetch the design for that specific node only. Do not fetch the entire file. If MCP server is not available then fetch it via calling a figma api. If needed ask user to share the figma token.
5. After a successful fetch, save the raw response to `.figma-cache/design-[nodeId].json`. Create the `.figma-cache/` directory if it does not exist. Inform the user: "Figma data saved to `.figma-cache/design-[nodeId].json` — this will be reused in future runs to avoid redundant API calls."
   > Note: add `.figma-cache/` to `.gitignore` if not already present, so cached data is never committed.
6. From the fetched (or cached) Figma data, extract and document the following design tokens before touching any code:
   - **Colors**: all fills, strokes, background colors → map to semantic names (primary, secondary, accent, surface, text-primary, text-secondary, border, etc.)
   - **Typography**: font families, weights, sizes, line heights, letter spacing
   - **Spacing**: padding and gap values that appear repeatedly
   - **Border radius**: recurring radius values
   - **Gradients**: all gradient definitions
   - **Shadows**: box-shadow / drop-shadow values
7. Present the extracted token summary to the user and ask: "Does this look correct? Shall I update the design tokens?"
---
## Phase 2 — Design Tokens
Update these files **only**. Do not touch component files yet.
### `src/assets/scss/_variables.scss`
- Replace/add color variables to match the Figma palette
- Replace/add spacing, border-radius, shadow variables
- Follow existing variable naming convention (kebab-case Sass vars: `$color-primary`, `$spacing-lg`, etc.)
### `src/assets/scss/_fonts.scss`
- Update `@font-face` declarations to match Figma font families
- If new web fonts are needed, note them to the user and ask where the font files are located
### `src/assets/scss/_gradient.scss`
- Replace gradient utility classes/variables with those from the Figma design
After updating, tell the user: "Design tokens updated. Moving to component implementation — starting with **Header**. Proceed?"
---
## Phase 3 — Component Implementation
Work through components in this exact order. After completing each component, **stop and ask the user**: "**[ComponentName]** is done. Shall I proceed to **[NextComponentName]**?"
### Component order:
1. Header
2. Banner / Hero
3. Feature
4. How to Buy
5. FAQ
6. Footer
### Rules that apply to every component:
**DO NOT TOUCH:**
- `src/app/components/widget/` — leave this folder completely untouched
**For each component, follow these steps in order:**
#### Step A — Read before writing
Read the existing component's `.ts`, `.html`, and `.scss` files in full before making any changes. Understand what logic already exists so you don't break functionality.
#### Step B — Images
List every image asset required by this component from the Figma design (backgrounds, icons, illustrations, logos). Ask the user:
> "This component needs these images: [list]. Please provide them or let me know which ones already exist in `src/assets/images/`. Where should new images be saved?"
Wait for confirmation before proceeding.
#### Step C — Translation keys
Identify all user-visible text strings in the component. Add new keys **only to `src/assets/i18n/en.json`** — do not touch any other language file. Other locale files are maintained by the translation team; ngx-translate will fall back to `en.json` for any key not yet translated.
Use the existing key format (e.g. `"BANNER.TITLE": "Launch your token"`). Never hardcode display strings in templates — always use `{{ 'KEY' | translate }}`.
#### Step D — Implement
Update the component `.html` and `.scss` to match the Figma design. Follow all CLAUDE.md rules:
- `inject()` only — no constructor injection
- Signals for all new inputs/outputs/view queries (`input()`, `output()`, `viewChild()`, `model()`)
- `takeUntilDestroyed()` on every `.subscribe()` in a component
- No `any` types
- No `console.log`
- `isPlatformBrowser()` guard for any browser API
- Use `DOCUMENT` token, never global `document` or `window`
- No magic numbers — add any new thresholds/delays to `src/app/shared/constants/app-config.const.ts`
- Comments for non-obvious logic only (explain *why*, not *what*)
#### Step E — Verify module
Confirm the component is already declared in `app.module.ts`. If it is a new component that didn't previously exist, add it. Never add `widget` to this list.
---
## Phase 4 — Home Component
Once all components are done, update `src/app/components/home/home.component.html` to reflect the final section order from the Figma design.
If a component is not present in the Figma design, do not add it to the home component.
### Step 1 — Determine section order
List the components in the order they appear in the Figma design, top to bottom.
### Step 2 — Identify shared backgrounds
Before writing any HTML, scan the Figma design for consecutive sections that sit on the **same background image or the same background gradient/color region**. Group them mentally: a group is two or more consecutive sections visually contained within one background layer.
### Step 3 — Wrap shared-background groups
For each group identified in Step 2:
- Wrap the relevant component tags in a single `<div>` with a descriptive BEM-style class, e.g. `bg-hero-section`, `bg-dark-section`, `bg-gradient-section`.
- Choose class names that describe the visual region, not the components inside it.
- Example:
```html
<!-- Two components share the same dark background image -->
<div class="bg-hero-section">
  <app-banner></app-banner>
  <app-feature></app-feature>
</div>
<app-how-to-buy></app-how-to-buy>
<!-- Footer sits on its own gradient background -->
<div class="bg-footer-section">
  <app-footer></app-footer>
</div>
```
### Step 4 — Update `home.scss`
For every wrapper class added in Step 3, add a corresponding rule in `src/app/components/home/home.scss`:
```scss
.bg-hero-section {
  background-image: url('/assets/images/hero-bg.png');
  background-size: cover;
  background-position: center;
  position: relative; // required if any child uses position: absolute
}
```
Use Sass variables from `_variables.scss` for colors and gradients where applicable. Do not hardcode hex values.
### Step 5 — Verify child component positioning
After wrapping, check whether any enclosed component relies on `position: absolute` or `position: fixed` relative to its own parent. If so, add `position: relative` and `overflow: hidden` to the wrapper class to prevent layout breakage.
### Step 6 — `.ts` changes
Do not change `home.component.ts` unless a newly added component exposes an `output()` that must be handled at the home level. If that is the case, add only the minimum required method.
---
## Phase 5 — SEO Audit Report

Once all components and the home component are done, audit every item in `skills-architecture/seo-checklist.md` against the generated code and produce a report **before** declaring the implementation complete.

### Step 1 — Inspect the generated output

Check each of the following sources:
- `src/index.html` — head tags, meta, canonical, viewport, robots, hreflang
- `src/app/components/**/*.html` — headings (`h1`/`h2`/…), `alt` attributes, anchor text, `rel` attributes on links, `<strong>` / `<em>` usage
- `src/app/components/**/*.ts` — structured data injection (JSON-LD), SSR content checks
- `robots.txt` (project root or `src/`)
- `src/generate-sitemap.ts` (or equivalent) — sitemap generation script
- `src/assets/i18n/en.json` — translation keys (indirectly confirms visible text is not hardcoded)
- `angular.json` / environment files — `robots` meta value, build script entries

### Step 2 — Produce the audit table

Print the following table to the user, filling in **Status** and **Notes** for every row.

Use these status values only:
- `✅ Pass` — fully implemented
- `⚠️ Partial` — partially implemented or needs manual verification
- `❌ Fail` — missing or incorrect
- `N/A` — not applicable to this project

```
| # | SEO Check | Status | Notes |
|---|-----------|--------|-------|
| 1 | robots.txt accessible at root | | |
| 2 | robots.txt only blocks non-valuable pages | | |
| 3 | Sitemap URL referenced in robots.txt | | |
| 4 | sitemap.xml auto-generated by build script | | |
| 5 | Sitemap contains only canonical 200 OK URLs | | |
| 6 | No noindex/redirected pages in sitemap | | |
| 7 | Sitemap submitted to Google Search Console | | |
| 8 | hreflang alternate links in sitemap (multilingual) | | |
| 9 | noindex meta on non-valuable pages | | |
| 10 | X-Robots-Tag for PDFs / non-HTML files | | |
| 11 | URLs are static, lowercase, hyphen-separated | | |
| 12 | Self-referencing canonical tag on every page | | |
| 13 | Canonical points to preferred master URL | | |
| 14 | 301 redirects for moved/retired pages | | |
| 15 | No meta-refresh or JS redirects for permanent moves | | |
| 16 | No redirect chains (max 1 hop) | | |
| 17 | <title> present and unique on every page | | |
| 18 | <title> length 50–60 characters | | |
| 19 | Primary keyword in <title> near the start | | |
| 20 | <meta description> present and unique per page | | |
| 21 | <meta description> length 150–160 characters | | |
| 22 | <meta description> includes keyword + CTA | | |
| 23 | <link rel="canonical"> with absolute URL in <head> | | |
| 24 | <meta name="robots" content="index, follow"> on public pages | | |
| 25 | <meta name="viewport"> present on every page | | |
| 26 | hreflang alternate tags implemented (multilingual) | | |
| 27 | Exactly one <h1> per page | | |
| 28 | <h2>–<h6> hierarchy correct across sections | | |
| 29 | Keywords included naturally in headings | | |
| 30 | Every <img> has a descriptive alt attribute | | |
| 31 | Alt text accurately describes image content | | |
| 32 | Anchor text is descriptive (no "click here") | | |
| 33 | rel="nofollow / sponsored / ugc" on appropriate links | | |
| 34 | <strong> / <em> used sparingly for emphasis | | |
| 35 | Schema.org JSON-LD implemented (BreadcrumbList, FAQPage / HowTo) | | |
| 36 | Structured data validated via Rich Results Test | | |
| 37 | Critical content present in initial SSR HTML (not JS-only) | | |
| 38 | Mobile layout stable — no layout shift (CLS) | | |
| 39 | Core Web Vitals targets met (LCP, CLS, INP) | | |
| 40 | baseRoutes in generate-sitemap.ts covers all core routes | | |
| 41 | allLanguages constant up-to-date with supported locales | | |
| 42 | domain constant points to correct production URL | | |
| 43 | Sitemap output exists at dist path after build | | |
| 44 | No trailing slash on root URL <loc> in sitemap | | |
| 45 | Each sitemap URL has correct hreflang xhtml:link entries | | |
```

### Step 3 — Summarise failures and partials

After the table, print a short **Action Required** list:
- One bullet per `❌ Fail` or `⚠️ Partial` item
- Include the file and the exact change needed
- If a fix is straightforward (e.g. adding a missing `alt` attribute), apply it immediately and update the row to `✅ Pass`
- If a fix requires user input (e.g. production domain for canonical, Google Search Console submission), flag it clearly

### Step 4 — Confirm with user

After printing the table and action list, ask:
> "SEO audit complete. X items passed, Y need attention (listed above). Shall I fix the auto-fixable items now, or would you like to review first?"

Wait for the user's response before applying any fixes.

---
## Phase 6 — Done
Print the following message to the user:
```
✅ Implementation complete.
You are ready to run the project:
  npm start          # dev server → http://localhost:4200
  npm run serve      # build dev + run SSR node server
Before going to production, check the TODO checklist in CLAUDE.md:
  - Swap testnet/devnet contract addresses to mainnet
  - Update robots meta to 'index, follow'
  - Switch Wert endpoints from sandbox to live
  - Switch Solana RPC from devnet to mainnet
If any images were not yet provided, replace placeholder references in the
affected component templates before running the build.
```
---
## Ground rules (always active)
- Never guess at Figma values — only use what is returned by the Figma MCP fetch.
- Never modify files outside the scope of the current phase.
- If the Figma data is ambiguous or a component has no counterpart in the design, tell the user and ask how to proceed — do not invent a design.
- If a required image is missing, use a clearly named placeholder comment in the template (`<!-- TODO: replace with hero-bg.png -->`).
- All CLAUDE.md rules apply to every line of code written in this session.