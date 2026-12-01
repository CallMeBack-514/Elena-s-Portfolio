# Tasks

**Test levels for this change:**

- **Unit:** the #19 error paths, the Collaborations `placeholder` flag, the launch
  check finding CIBL, and the `SECTIONS`/`PAGES` order.
- **E2E (Playwright):** the visible behaviour: nav, home icon, Main, About, Radio and
  Web, the new tab, the loader, and visual tokens checked through computed styles.
- **Invariants:** the durable properties marked in the specs.
- **Security:** no dedicated suite, because this is the Normal track with no sensitive
  area. The one security-relevant property, `noopener` on every new-tab link, is
  promoted as an invariant (8.2).

## 0. Docs

- [x] 0.1 Update the docs as described in design.md › Docs:
  - `GLOSSARY.md`: the Section list adds Radio, Web and About; About and Thèse hold Text
    blocks; Preview covers the Portrait; Radio and Web Entry kinds are to be defined.
  - `specs/mission.md`: the Sections list, the About line and the build-order line.
  - `specs/tech-stack.md`: the Fonts line.

  Verify: `grep -n "Radio\|Web\|About" GLOSSARY.md specs/mission.md` shows the new
  wording, and no "Libre Caslon" remains in `specs/`.

## 1. Data, types and strings

- [x] 1.1 In `src/lib/languages.ts`:
  - `SECTIONS` becomes `["articles", "radio", "tele", "balados", "web", "these", "art"]`;
  - add `PAGES` (`SECTIONS` plus `"about"`) and the `PageId` type.

  Update `tests/unit/languages.test.ts` for the order. Verify: `npm run test:unit`
  passes.

- [x] 1.2 In `src/i18n/ui.ts`, in all three Languages:
  - add `section.radio`, `section.web` and `section.about` (À propos / About / Chi sono)
    with their `.description` keys;
  - add `nav.home` (Accueil / Home / Home);
  - reword `card.externalSite` to include the new tab.

  Make `sectionName()` and `sectionDescription()` accept `PageId`. Verify:
  `npm run typecheck` passes.

- [x] 1.3 Add `placeholder: z.boolean().default(false)` to the Collaborations item in
      `src/lib/text-blocks.ts`. Append the CIBL item to `collaborations.json` (role "Radio",
      with EN and IT `reviewed: false`, `placeholder: true`, no years). Then:
  - add a case to `tests/unit/text-blocks.test.ts` (or wherever the schema is tested)
    for the flag;
  - add a case to `tests/unit/launch-readiness.test.ts` asserting that
    `collaborations.items.5` is reported as a placeholder.

  Verify: `npm run test:unit` passes, and `npm run check:launch` lists the CIBL
  placeholder.

- [x] 1.4 Issue #19: in `src/lib/entries.ts`, preprocess an absent `description` to
      `{}`, so that the fr, en and it paths are each reported. Extend the "Description
      absent" case in `tests/invariants/content-languages.test.ts` to assert all three
      Languages are named. Verify: `npm run test:invariants` (Vitest part) passes.

## 2. Typography

- [x] 2.1 Add Work Sans:
  - download weights 500, 600 and 700 (woff2, the same subset and source as the
    existing files) to `src/assets/fonts/work-sans-<w>-normal.woff2`, with
    `LICENSE-work-sans.txt`;
  - declare `--font-display` in `astro.config.mjs`.

  Remove Libre Caslon Display: its woff2 file, its licence, its config entry and every
  `--font-mast` `<Font>` tag in `BaseLayout.astro` and `src/pages/index.astro`. Preload
  Work Sans 600. Verify: `npm run build` passes, and
  `grep -rn "Caslon\|font-mast" src astro.config.mjs` returns nothing.

- [x] 2.2 In `global.css`:
  - `--mast` becomes `var(--serif)` and `--display` becomes `var(--font-display)`;
  - apply `--display` to `.card-title`, `.seghead h1` and `h2`, `.front h2`,
    `.chooser h1` and `.card-placeholder`;
  - enlarge the masthead and recalibrate the title sizes and tracking by eye (light and
    dark, 360 px and 1280 px).

  Verify: screenshots of `/fr/` and `/fr/articles/` at both widths are attached to the
  PR.

## 3. Colour, radius and marker

- [x] 3.1 Set `--accent` to `#1f66ba` and `#6ba3e8` in all three token blocks. Add
      `--accent-soft` for both themes, so that accent text on it stays ≥ 4.5:1 (record the
      ratio here). Verify: `npm run test:invariants` (axe, both themes) passes.
      **Recorded:** `--accent-soft` is `#e8f0fa` (light, accent text 4.98:1) and `#1d2a3b`
      (dark, 5.55:1). The axe invariant passes in both themes.
- [x] 3.2 Add `--radius-media` (12–16 px, tuned) to `.card-media` and `.portrait-photo`.
      The portrait photo keeps its natural ratio. Add the 7 px accent-square `::before` to
      `.seghead h1`, `.seghead h2`, `.front .label` and the Collaborations heading only.
      Verify: by eye at `/fr/` and `/fr/articles/`.

## 4. Navigation

- [x] 4.1 `SiteNav.astro`:
  - iterate over `PAGES`, with a first `<li>` holding the home link: the inline house
    SVG with `aria-hidden` and `aria-label={t(lang, "nav.home")}`;
  - add the props `current?: PageId | "home"` and `currentKind?: "page" | "location"`;
  - the Outlet filter page passes `currentKind="location"` (#20) and the Main page
    passes `current="home"`.

  Verify: `npm run typecheck` passes.

- [x] 4.2 `global.css`:
  - remove the nav's top border, box-shadow and the open-menu override for it, keeping
    one `border-bottom: 1px solid var(--line)`;
  - remove the active underline rules;
  - add the `--accent-soft` pill for `[aria-current]`, and for the home link on hover
    and `:focus-visible`;
  - make sure the home link and the pill work in the full-screen mobile menu.

  Verify: by eye, both themes, at 360 px with the menu open and at 1280 px.

- [x] 4.3 `BaseLayout.astro`: the masthead is `<h1>` on Main and `<p class="mast-name">`
      with no link elsewhere. Remove `.mast-name a`. Verify: `npm run build` passes.
- [x] 4.4 Measure the nav at 821, 900, 1024 and 1100 px. If it wraps, either shrink the
      gap or raise the hamburger breakpoint (up to 1024 px) in both the CSS and the
      `matchMedia` in `SiteNav.astro`. Record the choice here. Verify: no wrap, or the
      chosen breakpoint is recorded, with screenshots in the PR.
      **Recorded:** no wrap. With a 14 px gap plus the 12 px pill padding on each link, the
      nav uses 755 of 789 px (FR), 727 (EN) and 726 (IT) at 821 px, on one line at 821, 900,
      1024 and 1100 px in every Language. The 820 px hamburger breakpoint stays.
- [x] 4.5 Update `tests/e2e/navigation.spec.ts`:
  - replace the masthead-link test: "Home" on `/en/these/` lands on `/en/`, and the
    masthead has no link and no heading on `/it/articles/`;
  - "Accueil" has `aria-current="page"` on `/fr/` and is the only one;
  - "Articles" has `page` on `/fr/articles/` and `location` on
    `/fr/articles/le-devoir/`;
  - the EN nav order is Home, Articles, Radio, TV, Podcasts, Web, Thesis, Art, About;
  - the current link has a non-transparent background and `text-decoration-line: none`;
  - `.nav .wrap > div` has a bottom border and no top border.

  Verify: `npm run test:e2e` passes.

## 5. Pages

- [x] 5.1 Add the `radio` and `web` Sections to the empty list in `[section].astro`. Make
      `SectionPage` accept `PageId`. Verify: the build lists `/{fr,en,it}/{radio,web}/`.
- [x] 5.2 Extract `PortraitBlock.astro` (`full` prop) from `[lang]/index.astro`. Add
      `src/pages/[lang]/about.astro` with `full`. On Main, use `full={false}` plus the
      "Read more →" link to `/{lang}/about/`. Verify: `npm run build` passes, and
      `/fr/about/` is present in `dist/`.
- [x] 5.3 Update `tests/e2e/main-page.spec.ts`:
  - the Portrait shows the first paragraph and a "Lire la suite" link to `/fr/about/`,
    and no byline on Main;
  - Collaborations ends with CIBL;
  - the `#radio` and `#web` blocks show coming soon and links, in nav order.

  Update `tests/e2e/section-pages.spec.ts`:
  - all eight `/it/` paths with their `<h1>`;
  - `/en/radio/` and `/en/web/` coming soon;
  - `/fr/about/` shows "À propos", every bio paragraph, the byline and CIBL;
  - no `<img>` while no photo is recorded;
  - 360 px with no overflow on `/fr/about/`.

  Verify: `npm run test:e2e` passes.

## 6. Article Cards in a new tab

- [x] 6.1 Add `newTab` to `CardView`, set to true in `articleCard`. `EntryCard` renders
      `target="_blank" rel="noopener"` when it is set. Update `tests/e2e/cards.spec.ts` and
      `tests/e2e/articles.spec.ts`:
  - activating a Card opens a new page (`context.waitForEvent("page")`, with the
    destination intercepted by `context.route`, so no outside request is made);
  - the original page stays on its URL;
  - the accessible name contains "nouvel onglet" on `/fr/`.

  Verify: `npm run test:e2e` passes.

## 7. Bare address loader

- [x] 7.1 In `src/pages/index.astro`:
  - an `is:inline` head script adds `js-loading` to `<html>` and removes it after 3 s;
  - add the `.loader` markup (the name plus three dots);
  - add CSS that hides `.chooser` and the footer under `.js-loading` and shows the
    loader, with static dots under reduced motion;
  - the bundled redirect stays as it is.

  Verify: by eye in `npm run preview` (no flash), and with JS disabled (the list as
  today).

- [x] 7.2 Add to `tests/e2e/languages.spec.ts`:
  - with the bundled script aborted (`page.route` on its URL): the loader is visible and
    the list hidden at first, then after 3 s the list is visible and a link works;
  - with JS disabled: the list is visible and the loader hidden.

  The existing redirect scenarios stay. Verify: `npm run test:e2e` passes.

  **Deviation:** Astro inlines the small redirect module into the page, so there is no
  script URL to abort. The test serves `/` with its `<script type="module">` removed
  instead, which is the same failure from the Visitor's side.

## 8. Visual identity checks and invariants

- [x] 8.1 Add `tests/e2e/visual-identity.spec.ts`:
  - the computed `color` of a nav link and a block label is `rgb(31, 102, 186)` in
    light and `rgb(107, 163, 232)` in dark;
  - the `font-family` of a Card title, a block heading and `.chooser h1` starts with
    "Work Sans"; the masthead and a Card Description use "Newsreader"; nav links use
    "Libre Franklin";
  - no response URL contains "caslon";
  - `.card-media` and, if present, `.portrait-photo` have a non-zero
    `border-top-left-radius`;
  - the `::before` of `.seghead h2` has the accent background, and `.kicker::before`
    and `.nav a::before` do not;
  - Newsreader, Libre Franklin and Work Sans font files load from the site's origin.

  Verify: `npm run test:e2e` passes.

- [x] 8.2 Promote the invariants marked in the specs:
  - `tests/invariants/navigation.spec.ts`: the "every nav link reaches its page" loop
    now covers the home link and About;
  - `tests/invariants/languages.spec.ts`: the no-flash check (with JS on and the
    redirect target intercepted, `.chooser` is never visible: assert it is hidden on
    `domcontentloaded`, before navigation);
  - new `tests/invariants/new-tab-links.test.ts` (Vitest over `dist/`): every
    `target="_blank"` link has `rel` containing `noopener`;
  - the accessibility invariant already covers contrast in both themes on every page,
    including Radio, Web and About; confirm its page count grows.

  Update "What's here now" in `tests/invariants/README.md`. Verify:
  `npm run test:invariants` passes, and the new-tab invariant fails if `rel` is removed
  from `EntryCard` (check once by hand, then restore).

  **Deviation:** the new-tab invariant is `tests/invariants/new-tab-links.spec.ts`
  (Playwright reading `dist/`, no browser), not a Vitest `.test.ts`: `test:invariants`
  runs Vitest before Playwright builds the site, so a Vitest test over `dist/` would read
  a missing or stale build. Checked by hand: it fails when `rel` is removed from
  `EntryCard`. The no-flash invariant checks every painted frame and the end of parsing,
  and fails 10/10 when the inline `js-loading` mark is removed. Accessibility now covers
  34 pages (was 25).

## 9. Integration check

- [x] 9.1 Run the full local gate: `format:check`, `lint`, `typecheck`, `test:unit`,
      `build`, `test:e2e` and `test:invariants`. Check by hand in `npm run preview`:
  - all three Languages, both themes;
  - 360 px with the menu open;
  - keyboard only (home icon focus pill, Card focus);
  - the `/` loader, with and without JS.

  Record the nav-width decision, the `--accent-soft` value and its ratio, the final
  radius, and the Work Sans file sizes, for the PR description. Verify: everything is
  green and the numbers are written down.

  **Recorded:** nav: no wrap at 821–1100 px, breakpoint stays at 820 px (see 4.4).
  `--accent-soft`: `#e8f0fa` (4.98:1) and `#1d2a3b` (5.55:1). `--radius-media`: 14 px.
  Work Sans woff2 (latin): 500 = 20.8 kB, 600 = 21.0 kB, 700 = 20.8 kB (62.6 kB in all;
  Libre Caslon Display's 24.2 kB is gone). The gate found the bare-address loading screen
  had no `<main>` or visible `<h1>` (axe); fixed by putting the loader and the chooser in
  one `<main>`, each with its own `<h1>`, only one shown at a time. The accessibility
  invariant now also audits the bare address as served without scripts (the
  no-JavaScript chooser), which the loading screen had displaced.

## Workflow follow-up

- `/sdd-check`: open the PR (closing #19 and #20), run CI, then Gate 2 and Gate 3.
- `/sdd-ship`: manual test, verify invariant promotion, merge, archive this change.
- Next: `/sdd-start` for 2b-2 (Télé, Balados and Art, and their detail pages), which
  folds in issue #13.
- Launch stays blocked: there is one more blocker (CIBL), plus the existing review
  items (`npm run check:launch`).
