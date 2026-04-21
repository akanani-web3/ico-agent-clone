# SEO Checklist for Presale Page Generation

A structured checklist derived from the Web3Payments SEO Technical Documentation.
Use this as a reference when generating presale pages with `generate-presale`.

---

## 1. Crawlability & Indexation

### robots.txt
- [ ] `robots.txt` is accessible at the root: `domain.com/robots.txt`
- [ ] Only non-valuable pages are blocked (admin panels, staging, internal search results)
- [ ] Sitemap URL is referenced inside `robots.txt`:
  ```
  Sitemap: https://yourdomain.com/sitemap.xml
  ```

### XML Sitemap
- [ ] `sitemap.xml` is auto-generated as part of the build command (`npm run generate-sitemap`)
- [ ] Sitemap only contains canonical `200 OK` URLs
- [ ] No `noindex` or redirected pages are included in the sitemap
- [ ] Sitemap is submitted to Google Search Console
- [ ] For multilingual sites: all language variants include `<xhtml:link rel="alternate" hreflang="...">` entries

### noindex
- [ ] Non-valuable pages use `<meta name="robots" content="noindex, follow">` in `<head>`
- [ ] PDFs and non-HTML files use `X-Robots-Tag` HTTP header instead

---

## 2. URL & Navigation Structure

### URL Structure
- [ ] URLs are static, simple, and lowercase
- [ ] Hyphens (`-`) used as word separators (no underscores, spaces, or special characters)
- [ ] Example format: `/presale/token-sale` not `/presale.aspx?id=123`

### Canonicalization
- [ ] Every indexable page has a self-referencing canonical tag in `<head>`:
  ```html
  <link rel="canonical" href="https://yourdomain.com/page-url">
  ```
- [ ] Canonical points to the preferred master URL (not a filtered/parameterized variant)

### Redirects
- [ ] Moved or retired pages use `301 Permanent Redirects`
- [ ] No meta refresh or JavaScript-based redirects for permanent moves
- [ ] No redirect chains (max 1 hop)

---

## 3. Essential HTML Head Tags

### `<title>` Tag
- [ ] Present on every page
- [ ] Unique across all pages
- [ ] Length: 50–60 characters (~600px)
- [ ] Primary keyword included naturally, ideally near the start
- [ ] Example: `Token Presale – Buy [Token] at Best Price | Web3Payments`

### `<meta name="description">` Tag
- [ ] Present on every page
- [ ] Unique and descriptive per page
- [ ] Length: 150–160 characters
- [ ] Includes primary keyword(s) and a clear Call-to-Action (CTA)

### `<link rel="canonical">` Tag
- [ ] Present in `<head>` on every indexable page
- [ ] Uses a full, absolute URL

### `<meta name="robots">` Tag
- [ ] Set to `content="index, follow"` on all public-facing pages
- [ ] Set to `content="noindex, nofollow"` on admin, staging, or private pages

### `<meta name="viewport">` Tag
- [ ] Present on every page for mobile-friendliness:
  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ```

### `<link rel="alternate" hreflang>` (Multilingual)
- [ ] Implemented on all pages if the site supports multiple languages
- [ ] Self-referencing hreflang tag is included on each page
- [ ] Correct language + region codes used (e.g., `en`, `en-US`, `es-ES`)

---

## 4. On-Page Content Tags

### Headings
- [ ] Exactly **one `<h1>`** per page for the primary topic
- [ ] `<h2>` used for main sections, `<h3>`–`<h6>` for subsections
- [ ] Keywords included naturally within headings

### Images
- [ ] Every `<img>` has a descriptive `alt` attribute
- [ ] Alt text accurately describes the image content
- [ ] Relevant keywords included only where they genuinely describe the image

### Links
- [ ] Anchor text is descriptive (not "click here" or "read more")
- [ ] External links that should not pass authority use:
  - `rel="nofollow"` — general untrusted links
  - `rel="sponsored"` — paid/affiliate links
  - `rel="ugc"` — user-generated content links

### Text Emphasis
- [ ] `<strong>` used for important keywords/phrases (sparingly)
- [ ] `<em>` used for stress emphasis (sparingly)

---

## 5. Structured Data (Schema Markup)

- [ ] Relevant `Schema.org` types implemented in **JSON-LD** format
- [ ] Injected in `<head>` or before closing `</body>` tag
- [ ] Prioritized schemas for presale/ICO pages:
  - `BreadcrumbList`
  - `FAQPage` or `HowTo`
- [ ] Validated using [Google Rich Results Test](https://search.google.com/test/rich-results) before deployment

---

## 6. Technical Performance (Core Web Vitals)

- [ ] Critical content is present in the **initial HTML source** (SSR or SSG — not client-rendered only)
- [ ] Mobile layout is clean and stable (no layout shift)
- [ ] Passing Core Web Vitals (CWV) standards:
  - LCP (Largest Contentful Paint)
  - CLS (Cumulative Layout Shift)
  - INP (Interaction to Next Paint)

---

## 7. Pre-Deployment Checklist

Run through these before every deploy:

- [ ] Canonical tag is present and points to the correct URL
- [ ] Page returns a `200 OK` (unless an intentional `301/302` redirect)
- [ ] `robots.txt` does not block critical CSS, JS, or indexable content
- [ ] All internal and external links are functional
- [ ] Critical content is in the initial HTML (not loaded via JS only)
- [ ] Structured data is valid (if applicable)
- [ ] Mobile rendering is clean and CWV-compliant

---

## 8. Sitemap Generation (generate-sitemap.ts)

- [ ] `baseRoutes` array includes all core presale routes (e.g., `/`, `/staking`, `/claim`)
- [ ] `allLanguages` constants file is up-to-date with supported locales
- [ ] `domain` constant points to the correct production URL
- [ ] Sitemap is generated automatically via the build script:
  ```json
  "generate-sitemap": "tsc src/generate-sitemap.ts --outDir dist-tools && node dist-tools/generate-sitemap.js"
  ```
- [ ] Output file exists at `./dist/my-ssr-app/browser/sitemap.xml` after build
- [ ] Root URL does not have a trailing slash in `<loc>` (handled by `.replace()` in script)
- [ ] Each URL entry contains correct `<xhtml:link rel="alternate" hreflang="...">` for all supported languages

---

*Derived from Web3Payments SEO Technical Documentation. Keep in sync with updates to the source doc.*
