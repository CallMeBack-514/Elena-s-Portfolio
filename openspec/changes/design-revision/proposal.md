# Proposal

## Why

2b-1 shipped the Card design, but next to Elena's reference sites (Figaro,
NYT) the site still reads dark and heavy: the accent blue is close to
Figaro's navy, the nav is boxed in by a double rule, the titles share the
body serif, and the display face (Libre Caslon Display) fights the rest.
Two Sections Elena works in (Radio, Web) have no place yet, the Portrait
crowds the top of the Main page with no page of its own, and the bare
address flashes a language list before redirecting. This **design
revision** fixes all of it before 2b-2 builds Télé, Balados and Art on the
same system, so 2b-2 does not inherit styles that are about to change.

## What Changes

- **Accent colour:** `--accent` becomes `#1f66ba` (light) and `#6ba3e8`
  (dark) everywhere it is used today: kickers, nav links, the Card title
  underline, labels, `.more`, `.programme`. Both pass AA contrast on every
  background (4.9–5.7 and 6.2–7.2).
- **Rounded images:** Card image areas (`.card-media`, including the
  placeholder) and the portrait photo get rounded corners (~12–16 px, set in
  the build). This applies to every preview image, present and future.
- **Block-label marker:** a small accent square (~6–8 px) before the
  Portrait and Collaborations labels and each block heading (`.seghead`).
  Card kickers and nav items get none.
- **Nav:**
  - The double rule and box-shadow are replaced by one thin rule under the
    nav, with no top border.
  - The underline on the current link is removed. Hover and focus keep the
    accent underline.
  - The current item gets a light-blue pill background. The Section page
    keeps `aria-current="page"`. On an Outlet filter page the Articles link
    gets `aria-current="location"` instead (issue #20).
  - A **home icon** opens the nav, before Articles, with an accessible name
    (Accueil / Home / Home). It shows the pill on hover, on focus and on the
    Main page, where it is `aria-current="page"`.
  - The masthead name is no longer a link on any page. It stays the level-1
    heading on the Main page and is plain text elsewhere.
  - **Nav order:** Home · Articles · Radio · Télé · Balados · Web · Thèse ·
    Art · About.
- **New Sections, Radio and Web:** `SECTIONS` grows from 5 to 7 (articles,
  radio, tele, balados, web, these, art). Each gets a "coming soon" Section
  page in every Language and a "coming soon" block on the Main page. Their
  Entry kinds are defined when their content arrives, not now.
- **About:** a new Section page at `/{lang}/about/` (À propos / About /
  Chi sono), last in the nav. It holds the full Portrait (heading, every bio
  paragraph, byline, photo if recorded) with Collaborations beside it. On
  the Main page the Portrait becomes a **Preview** of it, like Thèse: the
  label, heading, first bio paragraph, photo if recorded, Collaborations,
  then a "Read more →" link to About.
- **CIBL:** a new Collaborations item, Outlet "CIBL", with a generic role
  marked as a placeholder, so `npm run check:launch` blocks launch until
  Elena confirms the real show name.
- **Article Cards open in a new tab** (`target="_blank" rel="noopener"`),
  keeping the ↗, and their accessible name adds "(nouvel onglet)" /
  "(opens in a new tab)" / "(nuova scheda)". Future internal detail pages
  stay in the same tab.
- **No flash at the bare address:** when JavaScript runs, `/` never paints
  the language list. It shows a short loading screen (the name and three
  subtle accent dots, static under reduced motion) and redirects at once,
  with no added delay. Without JavaScript, the language list stays exactly
  as it is.
- **Typography:**
  - Body text stays in Newsreader.
  - The masthead ("Elena Meyer") moves to Newsreader, larger.
  - Every other title moves to **Work Sans** (SIL OFL, self-hosted): Card
    titles, block and Section headings, the Portrait/About heading, the
    chooser heading at `/`, and the placeholder monogram on Cards with no
    image. Sizes and tracking are recalibrated in the build.
  - Libre Franklin stays for kickers, nav, labels and the interface.
  - **Libre Caslon Display is removed**, with its font file, its licence
    and its `astro.config.mjs` entry.
- **Issue #19:** when an Article has no Description at all, the build error
  names each missing Language.
- **Docs (in this change's PR, no separate docs PR):**
  - `GLOSSARY.md`: Section lists Radio, Web and About, and is widened to
    include About (a Section with no Entries, holding the Portrait and
    Collaborations Text blocks). Preview covers the Portrait's short form on
    Main. Radio and Web Entry kinds are noted as to be defined.
  - `specs/mission.md`: the Sections list adds Radio, Web and About. The
    "About part" line points to the About Section. The build order notes
    this revision between 2b-1 and 2b-2.
- **BREAKING (internal):** the masthead link home is gone (replaced by the
  home icon), and the Portrait's full text leaves the Main page. Nothing is
  public yet.

## Capabilities

### New Capabilities

- `visual-identity`: the site's accent colour, typefaces and their roles,
  rounded preview images and the block-label marker, so later Sections
  inherit one consistent look.

### Modified Capabilities

- `site-navigation`: the nav lists Home, seven Sections and About in the new
  order. The current item is marked with a pill, with `aria-current="page"`
  or `"location"` (#20). The home icon replaces the masthead link home. The
  nav has one thin rule under it.
- `section-pages`: Radio and Web pages ("coming soon"), and the About page
  with the full Portrait and Collaborations.
- `main-page`: the Portrait becomes a Preview linking to About.
  Collaborations includes CIBL. Radio and Web get "coming soon" blocks.
- `articles-section`: an Article Card opens the Outlet in a new tab and
  says so.
- `site-languages`: the bare address shows a loading screen instead of the
  language list when JavaScript runs.
- `external-resources`: the self-hosted font scenario names Newsreader,
  Libre Franklin and Work Sans, no longer Libre Caslon Display.

## Impact

- **Code:**
  - New: `src/pages/[lang]/about.astro`, a home-icon SVG in
    `SiteNav.astro`, Work Sans font files and licence in
    `src/assets/fonts/`.
  - Changed: `src/styles/global.css`, `src/lib/languages.ts` (`SECTIONS`),
    `src/i18n/ui.ts`, `src/components/SiteNav.astro`,
    `src/components/EntryCard.astro`, `src/lib/cards.ts`,
    `src/layouts/BaseLayout.astro`, `src/layouts/SectionPage.astro`,
    `src/pages/index.astro`, `src/pages/[lang]/index.astro`,
    `src/pages/[lang]/[section].astro`, `src/lib/text-blocks.ts`,
    `src/lib/entries.ts`, `src/data/text-blocks/collaborations.json`,
    `astro.config.mjs`.
  - Removed: `src/assets/fonts/libre-caslon-display-400-normal.woff2`,
    `LICENSE-libre-caslon-display.txt`.
- **Tests:** E2E updates for navigation, main-page, section-pages,
  languages, articles and cards. A new `visual-identity` E2E spec. The
  navigation, languages, accessibility, external-resources and
  content-languages invariants are extended (see tasks.md).
- **Dependencies:** none. Work Sans is committed as woff2 files, like the
  other fonts.
- **Content:** one more launch blocker (the CIBL placeholder), plus the new
  unreviewed EN/IT CIBL role and Section descriptions.
