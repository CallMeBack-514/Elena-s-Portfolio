# Tasks

**Test levels for this change:**

- **Unit:** `stationSchema` / `appearanceSchema` validation (the
  embed-XOR-link rule, Spotify id shape, required fields, zero-Appearances
  allowed on a Station), `assertUniqueOrder` reused correctly, the
  absent-Description-becomes-`{}` behaviour mirrored from Articles/Balados.
- **E2E (Playwright):** every Station's block on the Section page and the
  Main page, in Elena's Order; Radio-Canada's Appearance opens its URL in a
  new tab with `rel=noopener` and shows no embed; a Station with zero
  Appearances shows its "no Appearances yet" note; (once a test fixture
  embedded Appearance exists) opening/closing it and its iframe pointing at
  the right `spotifyEpisodeId`; keyboard operability.
- **Invariants:** `external-resources` stays at its original empty
  allow-list; a new `radio-lazy-embed.spec.ts` mirrors
  `balados-lazy-embed.spec.ts`, asserting no Spotify request before an
  embedded Appearance opens. `new-tab-links.spec.ts` already covers
  Radio-Canada's link generically — confirm it still passes, no new file
  needed. Accessibility (axe) covers the Radio pages, collapsed, including
  a Station with zero Appearances.
- **Security:** no dedicated suite — Normal track, no sensitive area.

## 1. Content model

- [ ] 1.1 In `src/lib/entries.ts`, add `appearanceSchema` (title, date, and a
      refined union requiring exactly one of `spotifyEpisodeId` or `url` —
      reuse the existing `spotifyId` regex and the existing `z.url({ protocol:
      /^https$/, ... })` pattern from `articleSchema`) and `stationSchema`
      (mirrors `showSchema`: `status`, `order`, `title`, localized
      `description` defaulting absent to `{}`, optional `image`, `languages`,
      and `appearances: z.array(appearanceSchema)` with **no** `.min()` —
      zero is valid, unlike `showSchema`'s Episodes). Unit tests cover both
      schemas: good/malformed/missing ids, dates, the embed-XOR-link
      validation (neither set, both set, each alone), and a Station with an
      empty Appearance list passing. Verify: `npm run test:unit` passes.
- [ ] 1.2 In `src/content.config.ts`, add a `radio` collection: loader
      `file(\`${ENTRIES_DIR}/radio.json\`)`, schema
      `({ image }) => stationSchema(image())`. Verify: `npm run typecheck`
      passes.
- [ ] 1.3 Create `src/data/entries/radio.json` with all three Stations:
  - "Radio-Canada" (`order: 1`, Published), one Appearance ("Meta et ban de
    comptes LGBTQ : Elena Meyer", `url`:
    `https://ici.radio-canada.ca/ohdio/premiere/emissions/phare-ouest/segments/rattrapage/2517056/meta-et-ban-comptes-lgbtq-elena-meyer`)
  - "CIBL" (`order: 2`, Published, zero Appearances)
  - "CKUT" (`order: 3`, Published, zero Appearances)

  All three draft `description` (`reviewed: false` in all three Languages),
  no `image` yet. Verify: `npm run build` passes; `npm run check:launch`
  lists all three Stations' Descriptions as blockers.
- [ ] 1.4 In `src/lib/content.ts`, add a `stations()` loader (mirrors
      `shows()`: reads the `radio` collection, runs `assertUniqueOrder`) and
      a `publishedStations()` export (`publishedInOrder` over `stations()`).
      Verify: `npm run typecheck` passes.

## 2. Station block and Appearance list

- [ ] 2.1 Create `src/components/StationBlock.astro`: cover-or-placeholder,
      title, Description in the page's Language, then either every
      Appearance (title, `formatDate`-formatted date; embedded ones as a
      native `<details>`/`<summary>`, collapsed, newest first — same pattern
      as `ShowBlock.astro`'s Episodes; link-only ones as a plain
      `<a target="_blank" rel="noopener">`) or, if `appearances.length === 0`,
      a short "no Appearances yet" note. Styled with `global.css`'s existing
      tokens. Verify: by eye at `/fr/radio/`, both themes, 360px and 1280px.
- [ ] 2.2 Reuse `ShowBlock.astro`'s embed-opening script (extract to a shared
      module if duplicating it verbatim would drift, otherwise copy the
      pattern — same `toggle`-event, build-once-on-first-open iframe
      behaviour) for an Appearance's embedded case. Verify: by eye, opening
      an embedded Appearance (once test fixture data includes one) shows its
      player; closing it hides it.
- [ ] 2.3 Add `tests/e2e/radio.spec.ts`:
  - the Section page lists every Station's block in Order;
  - Radio-Canada's Appearance is a plain link, opens in a new tab, no iframe
    present anywhere on the page;
  - CIBL's and CKUT's blocks show "no Appearances yet";
  - against a test fixture Station with one embedded Appearance (added to
    `tests/fixtures/entries/` if the existing fixture dir supports per-case
    overrides, otherwise inline in the test's own content): opening it
    reveals an iframe with the correct `spotifyEpisodeId` and `title`;
    closing it hides that iframe; reachable and activatable by keyboard
    alone.

  Verify: `npm run test:e2e` passes.

## 3. Invariants

- [ ] 3.1 Confirm `tests/invariants/external-resources.spec.ts` passes with
      its original empty `ALLOWED_ORIGINS` on every built page including
      `/radio/`. Verify: `npm run test:invariants`
      (`external-resources.spec.ts`) passes.
- [ ] 3.2 Add `tests/invariants/radio-lazy-embed.spec.ts`, mirroring
      `balados-lazy-embed.spec.ts`: for every built page that shows a Radio
      block with an embedded Appearance, with the network observed — no
      request to `open.spotify.com` before it opens; opening it is followed
      by one, confirmed via `page.waitForRequest`. Recorded in
      `tests/invariants/README.md`. Verify: `npm run test:invariants`
      passes, and — checked by hand, then reverted — fails when forced open
      on load instead of by a Visitor.
- [ ] 3.3 Confirm `tests/invariants/new-tab-links.spec.ts` passes with
      Radio-Canada's new `target="_blank" rel="noopener"` link present in
      the built HTML (it already scans every page generically — no file
      change expected, just confirmation). Verify: `npm run test:invariants`
      (`new-tab-links.spec.ts`) passes, and its `newTabLinks` count includes
      the new link.
- [ ] 3.4 Confirm the accessibility (axe) invariant covers `/fr/radio/`,
      `/en/radio/` and `/it/radio/` in both themes, collapsed, including
      CIBL's and CKUT's "no Appearances yet" state. Verify:
      `npm run test:invariants` (`accessibility.spec.ts`) passes for all
      built pages.

## 4. Pages

- [ ] 4.1 Wire the Radio Section page: `src/pages/[lang]/radio.astro` (new,
      dedicated route, removed from the generic `empty` list in
      `src/pages/[lang]/[section].astro`) renders every
      `publishedStations()` result as a `StationBlock`; every other empty
      Section keeps "coming soon" unchanged. Verify: `npm run build` lists
      `/{fr,en,it}/radio/` with all three Stations, and
      `/{fr,en,it}/tele/` / `/{fr,en,it}/art/` / `/{fr,en,it}/web/` still show
      "coming soon".
- [ ] 4.2 Wire the Main page's `#radio` block (`src/pages/[lang]/index.astro`)
      to render every `publishedStations()` result as a `StationBlock` (same
      component as 4.1) instead of "coming soon", still followed by "Tout
      voir →" to `/{lang}/radio/`; every other Section's block stays as it
      is. Verify: `npm run build` passes; by eye, `/fr/` `#radio` shows all
      three Stations.
- [ ] 4.3 Check `tests/e2e/main-page.spec.ts` for any assertion naming
      `radio`'s current "coming soon" state (the uncommitted diff on this
      branch already touched this file for Balados-adjacent reasons — read
      it before editing) and update it to expect the new block instead, the
      same way `balados-podcast-section` did not need to (it checked: no
      such assertion existed for Balados at the time).

## 5. Integration check

- [ ] 5.1 Local gate run: `test:unit`, `typecheck`, `build`,
      `tests/e2e/radio.spec.ts`, `tests/invariants/external-resources.spec.ts`,
      `tests/invariants/radio-lazy-embed.spec.ts`,
      `tests/invariants/new-tab-links.spec.ts`,
      `tests/invariants/accessibility.spec.ts` — all passing.
      `npm run check:launch` lists all three Stations' Descriptions as
      blockers. 360px: no horizontal scroll on `/fr/radio/`. Both light and
      dark themes checked by eye.
- [ ] 5.2 Confirm the full `npm run test:e2e` / `npm run test:invariants`
      suites (every spec, not just Radio's) pass before `/sdd-check` — this
      branch (`design-revision`) carries other in-progress, uncommitted work
      (nav, card styles, typography); re-run fully green once this change
      isn't stacked on partially-finished edits.

## Workflow follow-up

- `/sdd-check`: open the PR, run CI (the full suite, not Radio-scoped), then
  Gate 2 and Gate 3.
- `/sdd-ship`: manual test, verify invariant promotion, merge, archive this
  change.
- Next: CIBL and CKUT's real Appearance data arrives as separate, later
  edits to `src/data/entries/radio.json` — not a new feature cycle, since
  the schema and components already support it (same as Balados' Episode
  data entry today).
