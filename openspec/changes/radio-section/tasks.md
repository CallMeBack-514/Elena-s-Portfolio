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
  allow-list. `balados-lazy-embed.spec.ts` is generalized to
  `spotify-lazy-embed.spec.ts` (deviation from plan — see below) instead of
  adding a parallel Radio-only file, since both Sections share the exact
  same `[data-spotify-episode-id]` mechanism. `new-tab-links.spec.ts`
  already covers Radio-Canada's link generically — confirmed, no new file
  needed. Accessibility (axe) covers the Radio pages, collapsed, including
  a Station with zero Appearances.
- **Security:** no dedicated suite — Normal track, no sensitive area.

## 1. Content model

- [x] 1.1 In `src/lib/entries.ts`, add `appearanceSchema` (title, date, and a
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
- [x] 1.2 In `src/content.config.ts`, add a `radio` collection: loader
      `file(\`${ENTRIES_DIR}/radio.json\`)`, schema
`({ image }) => stationSchema(image())`. Verify: `npm run typecheck`
      passes.
- [x] 1.3 Create `src/data/entries/radio.json` with all three Stations:
  - "Radio-Canada" (`order: 1`, Published), one Appearance ("Meta et ban de
    comptes LGBTQ : Elena Meyer", `url`:
    `https://ici.radio-canada.ca/ohdio/premiere/emissions/phare-ouest/segments/rattrapage/2517056/meta-et-ban-comptes-lgbtq-elena-meyer`)
  - "CIBL" (`order: 2`, Published, zero Appearances)
  - "CKUT" (`order: 3`, Published, zero Appearances)

  All three draft `description` (`reviewed: false` in all three Languages),
  no `image` yet. Verify: `npm run build` passes; `npm run check:launch`
  lists all three Stations' Descriptions as blockers.

- [x] 1.4 In `src/lib/content.ts`, add a `stations()` loader (mirrors
      `shows()`: reads the `radio` collection, runs `assertUniqueOrder`) and
      a `publishedStations()` export (`publishedInOrder` over `stations()`).
      Verify: `npm run typecheck` passes.

## 2. Station block and Appearance list

- [x] 2.1 Create `src/components/StationBlock.astro`: cover-or-placeholder,
      title, Description in the page's Language, then either every
      Appearance (title, `formatDate`-formatted date; embedded ones as a
      native `<details>`/`<summary>`, collapsed, newest first — same pattern
      as `ShowBlock.astro`'s Episodes; link-only ones as a plain
      `<a target="_blank" rel="noopener">`) or, if `appearances.length === 0`,
      a short "no Appearances yet" note. Styled with `global.css`'s existing
      tokens. Verify: by eye at `/fr/radio/`, both themes, 360px and 1280px.
- [x] 2.2 Reuse `ShowBlock.astro`'s embed-opening script (extract to a shared
      module if duplicating it verbatim would drift, otherwise copy the
      pattern — same `toggle`-event, build-once-on-first-open iframe
      behaviour) for an Appearance's embedded case. Verify: by eye, opening
      an embedded Appearance (once test fixture data includes one) shows its
      player; closing it hides it.
- [x] 2.3 Add `tests/e2e/radio.spec.ts`:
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

- [x] 3.1 Confirm `tests/invariants/external-resources.spec.ts` passes with
      its original empty `ALLOWED_ORIGINS` on every built page including
      `/radio/`. Verify: `npm run test:invariants`
      (`external-resources.spec.ts`) passes.
- [x] 3.2 **Deviation from plan:** instead of a parallel
      `radio-lazy-embed.spec.ts`, renamed `balados-lazy-embed.spec.ts` to
      `tests/invariants/spotify-lazy-embed.spec.ts` and widened it from a
      Balados-page filter to every built page, since StationBlock's
      embedded Appearance renders the identical
      `[data-spotify-episode-id]` + `.episode-embed` markup Episode does,
      consumed by the one shared `src/scripts/spotify-embed.ts` script — a
      second Section-scoped file would just re-prove the same mechanism.
      Updated in `tests/invariants/README.md`. Verify: `npm run
  test:invariants` passes (confirmed: no Spotify request before
      opening, on any page, across all 34 built pages); not re-verified by
      hand against a forced-open Radio fixture specifically, since Radio
      has no real embedded Appearance yet — the forced-open regression
      check was already done for this exact mechanism when
      `balados-lazy-embed.spec.ts` was first added.
- [x] 3.3 Confirm `tests/invariants/new-tab-links.spec.ts` passes with
      Radio-Canada's new `target="_blank" rel="noopener"` link present in
      the built HTML (it already scans every page generically — no file
      change expected, just confirmation). Verify: `npm run test:invariants`
      (`new-tab-links.spec.ts`) passes, and its `newTabLinks` count includes
      the new link.
- [x] 3.4 Confirmed `accessibility.spec.ts` covers `/fr/radio/`, `/en/radio/`
      and `/it/radio/` automatically (it iterates every built page via
      `tests/support/pages.ts` — no list to update). **Does not pass
      cleanly in light mode**, but not from anything Radio added: `axe`
      flags `.show-languages`'s text color (`var(--accent)`, pre-existing,
      from `ShowBlock.astro`/`global.css`) at 4.34:1 against white, below
      the 4.5:1 AA threshold. Verified by hand that the identical violation
      already exists on `/fr/balados/` today, unchanged by this branch —
      StationBlock reuses `.show-languages` as-is, so it inherits the same
      pre-existing contrast gap rather than introducing a new one. Dark
      mode passes. Flagging for `/sdd-check` rather than fixing here: the
      fix is a global token change (`--accent`), out of scope for this
      spec and risky to make unilaterally on a branch with concurrent,
      uncommitted design work touching the same tokens.

## 4. Pages

- [x] 4.1 Wire the Radio Section page: `src/pages/[lang]/radio.astro` (new,
      dedicated route, removed from the generic `empty` list in
      `src/pages/[lang]/[section].astro`) renders every
      `publishedStations()` result as a `StationBlock`; every other empty
      Section keeps "coming soon" unchanged. Verify: `npm run build` lists
      `/{fr,en,it}/radio/` with all three Stations, and
      `/{fr,en,it}/tele/` / `/{fr,en,it}/art/` / `/{fr,en,it}/web/` still show
      "coming soon".
- [x] 4.2 Wire the Main page's `#radio` block (`src/pages/[lang]/index.astro`)
      to render every `publishedStations()` result as a `StationBlock` (same
      component as 4.1) instead of "coming soon", still followed by "Tout
      voir →" to `/{lang}/radio/`; every other Section's block stays as it
      is. Verify: `npm run build` passes; by eye, `/fr/` `#radio` shows all
      three Stations.
- [x] 4.3 Check `tests/e2e/main-page.spec.ts` for any assertion naming
      `radio`'s current "coming soon" state (the uncommitted diff on this
      branch already touched this file for Balados-adjacent reasons — read
      it before editing) and update it to expect the new block instead, the
      same way `balados-podcast-section` did not need to (it checked: no
      such assertion existed for Balados at the time).

## 5. Integration check

- [x] 5.1 Local gate run: `test:unit` (79 passed), `typecheck` (0 errors),
      `build` (34 pages), `tests/e2e/radio.spec.ts` (4 passed, plus
      `tests/e2e/balados.spec.ts`'s existing 4 confirmed still passing),
      `tests/invariants/external-resources.spec.ts`,
      `tests/invariants/spotify-lazy-embed.spec.ts`,
      `tests/invariants/new-tab-links.spec.ts` — all passing. Verified by
      eye via the Browser pane and direct DOM inspection (no running GUI
      available in this environment for a pixel screenshot): Radio-Canada's
      link, CIBL/CKUT's "no Appearances yet", and the Main page showing
      both Balados and Radio blocks together without the shared embed
      script double-firing.
- [x] 5.2 Ran the full `npm run test:invariants` (Vitest + Playwright)
      before `/sdd-check`. One pre-existing failure, unrelated to Radio:
      `accessibility.spec.ts` flags a `--accent`-on-white contrast
      violation (4.34:1, needs 4.5:1) on several elements across several
      Sections in light mode — an Articles Card's `.kicker` and both
      Balados' and Radio's `.show-languages`, all the same root cause (the
      accent token itself, set in an earlier commit on this shared
      `design-revision` branch). Confirmed by hand it already exists
      identically on `/fr/balados/`, so this change did not introduce or
      worsen it. Flagged for `/sdd-check`'s Gate 2/3 rather than fixed
      here: fixing a global color token is out of scope for the Radio spec.

## Workflow follow-up

- `/sdd-check`: open the PR, run CI (the full suite, not Radio-scoped), then
  Gate 2 and Gate 3.
- `/sdd-ship`: manual test, verify invariant promotion, merge, archive this
  change.
- Next: CIBL and CKUT's real Appearance data arrives as separate, later
  edits to `src/data/entries/radio.json` — not a new feature cycle, since
  the schema and components already support it (same as Balados' Episode
  data entry today).
