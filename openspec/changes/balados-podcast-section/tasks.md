# Tasks

**Test levels for this change:**

> **Mid-build deviations** (see `design.md` › "Deviation history from Gate 1"): Gate 1 approved a
> Show-level click-to-load toggle. The Maintainer changed direction twice more — direct embed,
> then the site's own Episode list with per-Episode click-to-load. This file describes what was
> actually built and verified at each completed task; earlier, now-superseded task text is not
> preserved inline (see git history / this change's conversation for the full sequence) —
> `design.md` carries the record of what changed and why.

- **Unit:** `showSchema` validation (Spotify id shape for both Show and Episode, required
  fields, Episode list non-empty), `assertUniqueOrder` reused correctly, the
  absent-Description-becomes-`{}` behaviour mirrored from Articles.
- **E2E (Playwright):** every Show's Episode list on the Section page and the Main page, in
  Elena's Order and newest-Episode-first; opening/closing an Episode; keyboard operability; each
  opened Episode's iframe pointing at the right `spotifyEpisodeId`.
- **Invariants:** `external-resources` stays at its original empty allow-list; a new
  `balados-lazy-embed.spec.ts` asserts no Spotify request before an Episode opens, and one
  follows opening it. Accessibility (axe) covers the Balados pages, collapsed.
- **Security:** no dedicated suite — Normal track, no sensitive area.

## 1. Content model

- [x] 1.1 In `src/lib/entries.ts`, add `showSchema` and a nested `episodeSchema`: a Show has
      `status`, `order`, `title`, `spotifyShowId` (22-char base-62, validated so the embed
      address is always built from a known-good shape, never a stored URL), `description`
      (`entryLocalized`, absent becomes `{}`), optional `image`, and `episodes` (array of
      `{ title, date, durationMinutes, spotifyEpisodeId }`, `min(1)`). Unit tests cover both
      schemas' validation (good/malformed/missing ids, dates, durations, empty Episode list).
      Verify: `npm run test:unit` passes.

  **Note:** an entirely absent `description` key fails the build (Zod reports each Language as
  `Required`) — the preprocess-to-`{}` mechanism is for clear _error reporting_ on a missing
  Description, not a way to ship Published content with none. Each Show carries real placeholder
  text per Language instead, `reviewed: false` — present, but still a launch blocker.

- [x] 1.2 In `src/content.config.ts`, add a `balados` collection: loader
      `file(\`${ENTRIES_DIR}/balados.json\`)`, schema `({ image }) => showSchema(image())`.
Verify: `npm run typecheck` passes.
- [x] 1.3 Create `src/data/entries/balados.json` with the two real Shows and their real
      Episodes, read once from each Show's public Spotify page (no API key needed):
  - "The Sleepwalker" (`7Dx5Ohw7KHnhgQGWOVKqP7`, `order: 1`), 10 Episodes
  - "Emergence" (`6HNzwnk53rxLqcAIMeuyLA`, `order: 2`), 8 Episodes

  Both Shows `status: "published"`, draft `description` (`reviewed: false` in all three
  Languages), no `image` yet. Verify: `npm run build` passes; `npm run check:launch` lists both
  Shows' Descriptions as blockers.

- [x] 1.4 In `src/lib/content.ts`, add a `shows()` loader (mirrors `articles()`: reads the
      `balados` collection, runs `assertUniqueOrder`) and a `publishedShows()` export
      (`publishedInOrder` over `shows()` — no three-item cap, per the `main-page` delta). Verify:
      `npm run typecheck` passes.

## 2. Show block and Episode list

- [x] 2.1 Create the shared Show block component (`src/components/ShowBlock.astro`):
      cover-or-placeholder (reusing `EntryCard`'s 3:2 placeholder treatment), title, Description
      in the page's Language, then every Episode as a native `<details>`/`<summary>` (title,
      `formatDate`-formatted date, duration), collapsed by default, newest first. Styled with
      `global.css`'s existing tokens (`--accent`, `--ink`, `--muted`, `--line`), which flip with
      the site's own light/dark theme rather than a fixed-dark treatment. Verify: by eye at
      `/fr/balados/`, both themes, 360px and 1280px — matches the site, not a fixed-dark block.
- [x] 2.2 Add a script: on a `<details class="episode">`'s native `toggle` event, if now open and
      its embed container is still empty, create an `<iframe>` (`src` built from
      `spotifyEpisodeId` as `` `https://open.spotify.com/embed/episode/${id}` ``, `height="152"`,
      `loading="lazy"`, an accessible `title` naming the Episode) and append it — once; closing
      and reopening never re-fetches. Verify: by eye, opening an Episode on `/fr/balados/` shows
      its own player; closing it hides that player again.
- [x] 2.3 Add `tests/e2e/balados.spec.ts`:
  - the Section page lists every Show's Episodes, newest first, collapsed, no iframe present;
  - opening an Episode reveals an iframe with the correct `spotifyEpisodeId` and `title`; closing
    it hides that iframe;
  - an Episode is reachable and activatable by keyboard alone (native `<summary>` focus + Enter).

  Verify: `npm run test:e2e` passes.

  **Lesson, worth keeping in mind for any future toggle on this site:** an earlier version of
  this test located the control by its accessible name, which changed on activation — Playwright
  re-resolves a `getByRole(name:)` locator at assertion time, so a changing name silently
  re-targets a _different_ element after the first interaction. Locate by a stable attribute (an
  id, a `data-*`) instead, never by text the interaction itself changes.

## 3. Invariants

- [x] 3.1 Confirm `tests/invariants/external-resources.spec.ts` passes with its original empty
      `ALLOWED_ORIGINS` — no Spotify request happens on load, since every Episode is click-gated.
      Verify: `npm run test:invariants` (`external-resources.spec.ts`) passes.
- [x] 3.2 Add `tests/invariants/balados-lazy-embed.spec.ts`: for every built page that shows a
      Balados block (Section page and Main page), with the network observed — no request to
      `open.spotify.com` before any Episode opens; opening the first Episode is followed by one,
      confirmed via `page.waitForRequest` (not a fixed check immediately after the click, which
      races the browser's own async request dispatch and reads as a false pass). Recorded in
      `tests/invariants/README.md`. Verify: `npm run test:invariants` passes, and — checked by
      hand, then reverted — fails when an Episode is forced open on page load instead of by a
      Visitor (confirms both this invariant and `external-resources` catch the regression).
- [x] 3.3 Confirm the accessibility (axe) invariant covers `/fr/balados/`, `/en/balados/` and
      `/it/balados/` in both themes, collapsed. Verify: `npm run test:invariants`
      (`accessibility.spec.ts`) passes for all built pages.

## 4. Pages

- [x] 4.1 Wire the Balados Section page: `src/pages/[lang]/balados.astro` (new, dedicated route,
      removed from the generic `empty` list in `src/pages/[lang]/[section].astro`) renders every
      `publishedShows()` result as a `ShowBlock`; every other empty Section keeps "coming soon"
      unchanged. Verify: `npm run build` lists `/{fr,en,it}/balados/` with both Shows, and
      `/{fr,en,it}/tele/` / `/{fr,en,it}/art/` still show "coming soon".
- [x] 4.2 Wire the Main page's `#balados` block (`src/pages/[lang]/index.astro`) to render every
      `publishedShows()` result as a `ShowBlock` (same component as 4.1) instead of "coming soon",
      still followed by "Tout voir →" to `/{lang}/balados/`; every other Section's block (Cards,
      or "coming soon") stays as it is. Verify: `npm run build` passes; by eye, `/fr/` `#balados`
      shows both Shows' Episode lists, collapsed.
- [x] 4.3 `tests/e2e/balados.spec.ts` (2.3) already covers the Section page; the Main page block
      uses the identical `ShowBlock` component, so no separate Main-page-specific Episode-level
      assertions were added. `tests/e2e/main-page.spec.ts` and `tests/e2e/section-pages.spec.ts`
      were not asserting Balados' "coming soon" state (checked: neither named `balados`
      specifically in a content/empty-state assertion), so neither needed updating for this.

## 5. Integration check

- [x] 5.1 Local gate run: `test:unit` (65 passed), `typecheck` (0 errors), `build` (34 pages),
      `tests/e2e/balados.spec.ts` (4 passed), `tests/invariants/external-resources.spec.ts` (2
      passed), `tests/invariants/balados-lazy-embed.spec.ts` (1 passed),
      `tests/invariants/accessibility.spec.ts` (4 passed, all pages including Balados, both
      themes). `npm run check:launch` lists both Shows' Descriptions as blockers. 360px: no
      horizontal scroll on `/fr/balados/`. Both light and dark themes checked by eye (DOM/computed
      style) — the Episode list follows the site's own tokens in both.

  **Not run to completion as part of this change:** the full `npm run test:e2e` /
  `npm run test:invariants` suites (every spec, not just Balados') — this branch is shared with
  concurrent, unrelated in-progress work from another session (nav redesign, card styles,
  typography), and several of those files' tests were failing for reasons unrelated to Balados
  at various points during this build. Re-run and confirm fully green as part of `/sdd-check`'s
  own gate, once this change is no longer stacked on that concurrent work.

  **Open from design.md:** whether Spotify's per-Episode player honours light theme in practice —
  not checked by eye this session; low-stakes (one small 152px player, not a page-dominating
  block) and does not block anything above.

## Workflow follow-up

- `/sdd-check`: open the PR, run CI (including the full, not Balados-scoped, test suite), then
  Gate 2 and Gate 3.
- `/sdd-ship`: manual test, verify invariant promotion, merge, archive this change.
- Next: Télé and Art remain separate future features (deliberately split from roadmap step 2b-2 —
  see this change's `/sdd-start` output). Automatic Episode import (mission.md build step 6) will
  eventually replace `balados.json`'s hand-entered Episode data.
