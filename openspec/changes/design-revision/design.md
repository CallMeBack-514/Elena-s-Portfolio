# Design

## Context

After 2b-1 (see `openspec/specs/`):

- `src/styles/global.css` holds every token (`--accent`, `--paper`, `--rule` …) and
  three font variables: `--mast` (Libre Caslon Display), `--serif` (Newsreader) and
  `--sans` (Libre Franklin). Fonts are committed woff2 files declared in
  `astro.config.mjs` through `fontProviders.local()`.
- `SECTIONS` in `src/lib/languages.ts` drives the nav (`SiteNav.astro`), the Main page
  blocks and the "coming soon" route `[section].astro` (whose list of empty Sections is
  hard-coded inside `getStaticPaths`). `these.astro` is a dedicated page on the
  `SectionPage` layout.
- `BaseLayout.astro` renders the masthead as `<h1>` on Main and as a home link
  elsewhere.
- `EntryCard.astro` renders a `CardView` (`src/lib/cards.ts`). External Cards carry
  `externalOutlet`, a ↗ and the hidden "(site Le Devoir)" text.
- `src/pages/index.astro` renders the chooser, then a bundled module script calls
  `pickLanguage` and `location.replace`. Module scripts run after parsing, so the list
  paints first. That is the flash.
- `launch-readiness.ts` walks the raw JSON, so any `"placeholder": true` anywhere in a
  Text block file becomes a blocker. The zod schema of a Collaborations item, however,
  has no `placeholder` field.
- The invariants iterate over `dist/**/index.html`, so the new pages (Radio, Web,
  About) get the accessibility, Language-completeness, external-resources and noindex
  checks with no extra work.

Constraints: the site stays static, with no new dependencies. Every font is
self-hosted and OFL (tech-stack.md). Accessibility is checked with axe in both themes.

## Goals / Non-Goals

**Goals:**

- One visual system (tokens, type roles, radius, label marker) that 2b-2 inherits.
- About and the new Sections reuse the existing patterns: `SectionPage`, the Thèse-style
  Preview and `[section].astro`.
- The bare address never flashes and never strands a Visitor.

**Non-Goals:**

- Entry kinds, data or detail pages for Radio and Web.
- A variable Newsreader with the optical-size axis (see Risks).
- Translated URL slugs (`/fr/a-propos/`).
- Any change to Contact, the Outlet filter or the mobile menu's behaviour.

## Decisions

### Nav model: `SECTIONS` stays the content Sections, `NAV_ITEMS` adds About

```ts
export const SECTIONS = ["articles", "radio", "tele", "balados", "web", "these", "art"] as const;
export const PAGES = [...SECTIONS, "about"] as const; // everything with a Section page
export type PageId = (typeof PAGES)[number];
```

- Following the grilling answer, About is a Section in the glossary but not in code.
  The Main page blocks and `[section].astro` keep iterating over `SECTIONS`, so neither
  needs an About exception.
- The nav, `SectionPage` and `sectionName()` take a `PageId`, and `ui.ts` gains
  `section.about`, `section.radio`, `section.web` and their `.description` keys, in all
  three Languages.
- `SiteNav` gets `current?: PageId | "home"` and `currentKind?: "page" | "location"`.
  The Outlet filter page passes `"location"` (#20). The Main page passes `"home"`.
- The empty-Section list in `[section].astro` becomes
  `["radio", "tele", "balados", "web", "art"]`.
- Alternative rejected: putting About in `SECTIONS`. Every loop over Sections would then
  need to skip it.

### Home icon

- The home icon is the nav's first `<li>`: an inline SVG house (`aria-hidden`), inside a
  link with `aria-label` = `t(lang, "nav.home")` ("Accueil", "Home", "Home"). The
  accessible name comes from the label because the icon has no text.
- A new token, `--accent-soft`, gives the pill its light-blue background, defined for
  both themes. On hover, `:focus-visible` and `[aria-current]`, the link gets
  `--accent-soft` with `border-radius: 999px` and padding.
- The current Section link gets the same pill (grilling: "same pill as the home icon").
- `--accent-soft` is chosen so that accent text on it stays ≥ 4.5:1. The axe invariant
  enforces it.
- The masthead stays `<h1>` on Main. Elsewhere it is `<p class="mast-name">` with no
  `<a>`. The `.mast-name a` rule goes.

### Nav frame

- `.nav .wrap > div` loses `border-top` and the inset `box-shadow`, and keeps only
  `border-bottom: 1px solid var(--line)`. The thin `--line` colour is used, not the
  heavy `--rule`.
- The `[data-menu="open"]` overrides that reset the box-shadow go too.
- The active-link underline rules (`text-decoration-thickness: 2px`, and
  `[aria-current]` in the underline selector) are removed. Hover and `:focus-visible`
  keep the underline.

### Nav width: decided at build time

- The nav now has 9 items. During the build it is measured at 821, 900, 1024 and
  1100 px.
- If it no longer fits on one line, either the gap shrinks (34 → ~24 px) or the
  hamburger breakpoint rises (820 → up to 1024 px). The choice is whichever looks right,
  recorded in tasks.md.
- The existing `flex-wrap: wrap` means it never overflows meanwhile.

### Accent and marker

- `--accent` becomes `#1f66ba` and `#6ba3e8` in all three places: `:root`, the
  `prefers-color-scheme` block and `[data-theme="dark"]`.
- Contrast checked: 4.93–5.73 on light grounds, 6.22–7.16 on dark ones.
- The marker is a `::before` on `.seghead h1`, `.seghead h2`, `.front .label` and the
  Collaborations heading: an `inline-block` of 7 × 7 px, `background: var(--accent)`,
  with a small right margin and `content: ""`.
- An empty `content` is not announced, so the headings' accessible names stay
  unchanged.
- Card `.kicker` and `.nav a` are not matched.

### Rounded images

- `--radius-media: 14px` (tuned in the build, 12–16 px).
- It applies to `.card-media`, which already has `overflow: hidden` and so also clips
  the 1.04 hover scale and the placeholder, and to `.portrait-photo`.
- The portrait photo loses any forced aspect ratio and keeps its natural proportions.

### Typography

- **Font variables:**
  - `--font-mast` is removed.
  - `--font-display` (Work Sans) is added.
  - `--mast` now resolves to `var(--serif)`.
- **Work Sans:**
  - weights 500, 600 and 700, normal style only;
  - committed as woff2 under `src/assets/fonts/work-sans-<w>-normal.woff2` with
    `LICENSE-work-sans.txt`;
  - the same subset as the existing files, from the same source (Fontsource);
  - fallbacks: `"Helvetica Neue", Arial, sans-serif`.
- **Who uses `--display`:** `.card-title`, `.seghead h1` and `h2`, `.front h2`,
  `.chooser h1` and `.card-placeholder`. Sizes and tracking are recalibrated by eye in
  the build, because a grotesque at serif sizes looks too large. Expect slightly
  smaller sizes and tighter tracking.
- **Masthead:** Newsreader 500–600 at a larger clamp than today (about
  `clamp(3.4rem, 11vw, 7rem)`), tuned in the build.
- **Preloads:**
  - the Libre Caslon Display preload in `BaseLayout` and `index.astro` goes;
  - Newsreader 400 stays preloaded;
  - Work Sans 600 is preloaded too, because Card titles are above the fold.
- **Removed files:** `libre-caslon-display-400-normal.woff2`, its licence and its
  config entry.

### About page and the Portrait Preview

- `src/pages/[lang]/about.astro` sits on `SectionPage` with `section="about"` and
  `path="about/"`.
- It reuses the `.front` grid: the full Portrait (label, heading, every bio paragraph,
  byline and photo) on the left, Collaborations as the `<aside>` on the right.
- The markup is shared through a small `PortraitBlock.astro` with a `full: boolean`
  prop, so Main and About cannot drift.
- On Main, `full=false` renders only the first paragraph, the photo, Collaborations and
  a `.more` link: "Lire la suite" / "Read more" / "Continua a leggere", with a hidden
  "(À propos)" and →. This reuses the `readMore` key and the Thèse pattern.
- Today the bio has one paragraph, so Main and About show the same text until Elena
  writes more. That is accepted (grilling).

### CIBL

- A new last item in `collaborations.json`:
  `{ "outlet": "CIBL", "role": { fr: "Radio", en: "Radio" (reviewed: false), it: "Radio" (reviewed: false) }, "placeholder": true }`.
- The zod item gains `placeholder: z.boolean().default(false)`, so the flag is
  documented and typed, not silently stripped.
- The launch check already reports it, as `collaborations.items.5: placeholder to
confirm`.

### Article Cards in a new tab

- `CardView` gains `newTab: boolean`. `articleCard` sets it to true.
- `EntryCard` adds `target="_blank" rel="noopener"` when `newTab` is true.
- The hidden text becomes `t(lang, "card.externalSite")`, now worded "(site Le Devoir,
  nouvel onglet)" / "(Le Devoir website, opens in a new tab)" / "(sito Le Devoir, nuova
  scheda)". One string per Language keeps word order natural.
- Detail-page Cards in 2b-2 set `newTab: false`.

### Bare address: inline class, bundled redirect, timed fallback

- An inline, unbundled `<script is:inline>` in `<head>` runs before first paint. It:
  1. adds `class="js-loading"` to `<html>`;
  2. sets a 3 s timeout that removes it.
- CSS hides `.chooser` and the footer under `.js-loading` and shows `.loader`: the name
  in the masthead style plus three accent dots that pulse, and stay static under
  `prefers-reduced-motion`. `.loader` is hidden by default.
- The existing bundled module script still does the redirect with `pickLanguage`, so the
  matching logic stays in one tested place and is not copied into an inline script.
- No artificial delay is added. The loader is visible only for the milliseconds before
  `location.replace`.
- If the module fails to load, the timeout restores the list after 3 s. This is the
  "never strands" scenario.
- Without JavaScript, nothing changes.
- Alternative rejected: an inline redirect in `<head>`. It is faster, but it duplicates
  `pickLanguage` in untested inline code.

### Issue #19

- In `src/lib/entries.ts`, `description` is wrapped in a `z.preprocess` that turns
  `undefined` into `{}`.
- The per-Language object then reports `description.fr`, `description.en` and
  `description.it` as missing, each with its own path.
- The invariant in `tests/invariants/content-languages.test.ts` ("Description absent")
  asserts all three Languages are named.

### Docs

- `GLOSSARY.md`:
  - **Section**: lists Articles, Radio, Télé, Balados, Web, Thèse, Art and About. Adds
    that About and Thèse hold Text blocks rather than Entries.
  - **Preview**: adds the Portrait's Preview linking to About.
  - **Text block**: the portrait/bio and Collaborations are "the About Section".
  - Radio and Web Entry kinds are noted as "to be defined when their content arrives".
- `specs/mission.md`:
  - the Sections list adds Radio, Web and About;
  - the "About part" line points to the About Section;
  - the build order inserts this design revision between 2b-1 and 2b-2.
- `specs/tech-stack.md`: the Fonts line names Newsreader, Libre Franklin and Work Sans.

## Risks / Trade-offs

- **Newsreader at display size uses static instances.** The committed files are not the
  variable font with the optical-size axis, so the masthead uses the text cut, enlarged.
  If it looks too heavy or loose in the build, swapping in the variable Newsreader is
  one file change. It is not in scope unless the Maintainer asks at Gate 3.
- **Nine nav items on mid-width screens.** This is mitigated by the build-time
  measurement above. In the worst case the hamburger shows up to 1024 px.
- **Same Portrait text on Main and About** until Elena writes a longer bio. This is
  accepted, and the About page earns its place when the content grows.
- **Work Sans adds about 60–90 kB of font files** (3 weights). Preloading only the 600
  weight keeps first paint unaffected.
- **A Visitor whose redirect script fails waits 3 s.** That is rare (the same origin
  serves the page and the script), and better than a blank or stuck page.
- **Opening Articles in a new tab** goes against some accessibility advice. It is
  mitigated by the announced "(opens in a new tab)" and the ↗, as Contact already does.
