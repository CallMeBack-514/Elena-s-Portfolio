# Tasks

**Test levels for this change:**

- **Unit:** `showSchema` validation (Spotify ID shape, required fields), `assertUniqueOrder`
  reused correctly, the absent-Description-becomes-`{}` behaviour mirrored from Articles.
- **E2E (Playwright):** the visible behaviour: Show blocks on the Section page and the Main
  page, the toggle's keyboard and `aria-expanded` behaviour, the iframe's absence before and
  presence (with the right `spotifyShowId`) after activation, Elena's Order, both themes.
- **Invariants:** `external-resources` stays green with an unchanged `ALLOWED_ORIGINS`; a new
  invariant drives the toggle itself and asserts no Spotify request happens before activation.
- **Security:** no dedicated suite — Normal track, no sensitive area. The one
  security/privacy-relevant property (no third-party request before activation) is covered as
  an invariant in task group 4, not a separate suite.

## 1. Content model

- [x] 1.1 In `src/lib/entries.ts`, add `showSchema`: `status` (`published`/`draft`), `order`
      (positive int), `title` (`text`), `description` (`entryLocalized`, preprocessed so an
      absent value becomes `{}`, same as `articleSchema`), `spotifyShowId` (string matching a
      real Spotify ID shape — 22 base-62 characters), `image` (optional, same `image()` pattern
      as `articleSchema`). Add a unit test case validating a good ID, a malformed one (wrong
      length or characters) and a missing one. Verify: `npm run test:unit` passes.
- [x] 1.2 In `src/content.config.ts`, add a `balados` collection: loader
      `file(\`${ENTRIES_DIR}/balados.json\`)`, schema `({ image }) => showSchema(image())`.
      Verify: `npm run typecheck` passes.
- [x] 1.3 Create `src/data/entries/balados.json` with the two real Shows:
  - "The Sleepwalker", Spotify show ID `7Dx5Ohw7KHnhgQGWOVKqP7`, `order: 1`
  - "Emergence", Spotify show ID `6HNzwnk53rxLqcAIMeuyLA`, `order: 2`

  Both `status: "published"`, `description` absent (each Language reported as unreviewed), no
  `image`. Verify: `npm run build` passes and lists both Shows' Descriptions under
  `npm run check:launch`.

  **Deviation:** an entirely absent `description` key fails the build (Zod reports each
  Language as `Required`, the same hard failure Articles would get) — the preprocess-to-`{}`
  mechanism is for clear *error reporting* when a Draft or mistaken Entry has no Description,
  not a way to ship Published content with none. Each Show instead carries real placeholder
  text per Language, `reviewed: false` — present, but still unreviewed and still a launch
  blocker (confirmed: `npm run check:launch` lists all six
  `balados/{the-sleepwalker,emergence}.description.{fr,en,it}` lines).
- [x] 1.4 In `src/lib/content.ts`, add a `shows()` loader (mirrors `articles()`: reads the
      `balados` collection, runs `assertUniqueOrder`) and a `publishedShows()` export
      (`publishedInOrder` over `shows()`, reused from `entries.ts` — no three-item cap, per the
      `main-page` delta). Verify: `npm run typecheck` passes.

## 2. Show block component

- [ ] 2.1 Add `src/i18n/ui.ts` keys for the toggle's two accessible-name states ("Voir les
      épisodes" / "Masquer les épisodes" and their EN/IT equivalents), in all three Languages.
      Verify: `grep -n "episodes" src/i18n/ui.ts` shows all three Languages' pairs.
- [ ] 2.2 Create the shared Show block component (e.g. `src/components/ShowBlock.astro`):
      cover-or-placeholder (reusing `EntryCard`'s existing placeholder treatment for a 3:2 area),
      title, Description in the page's Language, and a `<button>` with `aria-expanded="false"`
      and the collapsed-state accessible name. No iframe markup yet. Style it full-page-width,
      stacked, matching `global.css`'s existing type and colour tokens (`--accent`, `--display`,
      `--sans`, `--serif`). Verify: by eye at `/fr/balados/` once wired in task group 3, both
      themes, 360px and 1280px.

## 3. Toggle and Spotify embed

- [ ] 3.1 Add a client script (inline module, matching `SiteNav.astro`'s `menu-toggle` pattern)
      that, on activating a Show's button: creates an `<iframe>` (`src` built from
      `spotifyShowId` as `` `https://open.spotify.com/embed/show/${id}` ``, `width="100%"`,
      `height="352"`, `loading="lazy"`, an accessible `title` naming the Show), appends it to the
      block, flips `aria-expanded` to `"true"` and swaps the accessible name to the expanded-state
      string. Activating again sets `aria-expanded` back to `"false"` and restores the name (the
      mounted iframe may stay in the DOM once created — only its absence *before* first
      activation is required). Verify: by eye, clicking toggles the Spotify player on
      `/fr/balados/`.
- [ ] 3.2 Add `tests/e2e/balados.spec.ts`:
  - the Section page lists both Shows, collapsed, in Order;
  - each button's `aria-expanded` and accessible name before and after activation, in each
    Language;
  - keyboard operability (Tab reaches the button, Enter and Space both activate it);
  - no `<iframe>` exists in the page before activation; after activation, exactly one exists
    with `src` containing the correct `spotifyShowId`.

  Verify: `npm run test:e2e` passes.

## 4. Invariants

- [ ] 4.1 Confirm `tests/invariants/external-resources.spec.ts` passes unmodified — do not add
      anything to `ALLOWED_ORIGINS`. Verify: `npm run test:invariants` passes with a `git diff`
      on that file showing no changes.
- [ ] 4.2 Add `tests/invariants/balados-lazy-embed.spec.ts`: for each built Balados-showing page
      (Section page and Main page), in each Language, with the network observed — no request to
      a Spotify origin before any button is activated; activating one Show's button is followed
      by a request to a Spotify origin, and no such request happened before it. Record this in
      `tests/invariants/README.md`. Verify: `npm run test:invariants` passes, and fails by hand
      when the iframe-insertion script in 3.1 is changed to render the iframe unconditionally
      (check once, then restore).
- [ ] 4.3 Confirm the existing accessibility (axe) invariant covers `/fr/balados/`,
      `/en/balados/` and `/it/balados/` in both themes, collapsed. Add a second pass with one
      Show expanded on one Language/theme combination (the iframe's own content is opaque to
      axe; only our markup needs to pass). Verify: `npm run test:invariants` passes.

## 5. Pages

- [ ] 5.1 Wire the Balados Section page (`src/pages/[lang]/[section].astro` or wherever Section
      pages are generated) to render every `publishedShows()` result as a `ShowBlock`, replacing
      the generic "coming soon" path for Balados specifically; other empty Sections keep
      "coming soon" unchanged. Verify: `npm run build` lists `/{fr,en,it}/balados/` with both
      Shows, and `/{fr,en,it}/tele/` and `/{fr,en,it}/art/` still show "coming soon".
- [ ] 5.2 Wire the Main page's `#balados` block to render every `publishedShows()` result as a
      `ShowBlock` (same component as 5.1) instead of "coming soon", still followed by "Tout voir
      →" to `/{lang}/balados/`; every other Section's block (Cards, or "coming soon") stays as it
      is. Verify: `npm run build` passes; by eye, `/fr/` `#balados` shows both Shows collapsed.
- [ ] 5.3 Update `tests/e2e/main-page.spec.ts`: the Balados block shows both Shows' collapsed
      blocks (not Cards, not "coming soon") and the "Tout voir →" link, in nav order alongside
      every other block. Update `tests/e2e/section-pages.spec.ts` if it asserts Balados'
      "coming soon" state today. Verify: `npm run test:e2e` passes.

## 6. Integration check

- [ ] 6.1 Run the full local gate: `format:check`, `lint`, `typecheck`, `test:unit`, `build`,
      `test:e2e` and `test:invariants`. Check by hand in `npm run preview`:
  - both podcasts open and play in Spotify's player, in all three Languages, both themes;
  - `npm run check:launch` lists both Shows' Descriptions as blockers;
  - keyboard only: Tab reaches each toggle, Enter/Space opens and closes it;
  - 360px: both Show blocks are usable with no horizontal scroll;
  - whether Spotify's embed honours a light theme in light mode (see design.md's Open
    Questions) — record the result here either way.

  Verify: everything is green, and the theme-parity observation is written down.

## Workflow follow-up

- `/sdd-check`: open the PR, run CI, then Gate 2 and Gate 3.
- `/sdd-ship`: manual test, verify invariant promotion, merge, archive this change.
- Next: Télé and Art remain separate future features (deliberately split from roadmap step
  2b-2 — see this change's `/sdd-start` output).
