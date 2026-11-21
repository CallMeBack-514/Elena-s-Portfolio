# Tasks

**Test levels for this change:**

- **Unit:** `clipSchema` validation (required duration as a positive whole
  number, `https`-only address, missing fields), `clipCard()` producing the
  right `CardView` including the duration-aware meta text and the
  category kicker.
- **Integration:** `/tele/` Section page renders Clips as Cards from
  `publishedClips()`, in Elena's Order; the Main page's Télé block does the
  same, capped at three, with "Tout voir →".
- **E2E (Playwright):** visit `/fr/tele/`, see the 5 Clips; activate one and
  confirm a new tab opens at its real Radio-Canada address; duration and
  category kicker are visible on the Card.
- **Invariants:** `new-tab-links.spec.ts` and `external-resources.spec.ts`
  already scan every built page generically (confirmed by reading both) —
  neither needs modification, only confirmation that both still pass once
  `/tele/` exists. No new invariant file.
- **Security:** no dedicated suite — Normal track, no sensitive area.

## 1. Content model

- [x] 1.1 In `src/lib/entries.ts`, add `clipSchema` (mirrors `articleSchema`:
      `status`, `order`, `workTitle`, `originalLanguage`, `outlet`, `url`
      restricted to `https`, `date`, `description` defaulting absent to `{}`,
      optional `image`, optional `kicker`) plus a required
      `durationMinutes: z.number().int().positive()`. Unit tests cover
      good/malformed/missing fields and reject `0`, negative and fractional
      durations. Verify: `npm run test:unit` passes.
- [x] 1.2 In `src/content.config.ts`, add a `tele` collection: loader
      `file(\`${ENTRIES_DIR}/tele.json\`)`, schema `({ image }) =>
      clipSchema(image())`. Verify: `npm run typecheck` passes.
- [x] 1.3 Create `src/data/entries/tele.json` with the 5 real Clips (all
      Outlet "Radio-Canada", Published, Order 1–5, each with its real
      category as a localized `kicker` — fr/en/it — and its real
      `workTitle`/`url`): "L'inclusivité en plein air : comment faire
      tomber les barrières" (Activités sportives), "Trottinettes
      électriques : les pédiatres tirent la sonnette d'alarme" (Accidents
      de la route), "Toronto nomme une ruelle en hommage à Foon Hay Lum"
      (Société), "Ernest Hemingway : de journaliste à Toronto à écrivain
      célèbre" (Histoire), "Canicule : affronter plus de 35 degrés sans
      vêtements" (Modes de vie). `description` drafted in all three
      Languages, `reviewed: false` (matches the convention every other
      Entry uses). **Deviation from plan**: `durationMinutes` and `date`
      are the real values read from each video's own structured data
      (exact upload timestamp and duration), not the rounded "3 MIN" label
      from the listing page — more precise than the placeholder the plan
      expected. Only the image is still pending, until task 4 fetches the
      real covers. Verify:
      `npm run build` passes; `npm run check:launch` lists the 5
      Descriptions as blockers, same as any other unreviewed content.
- [x] 1.4 In `src/lib/content.ts`, add `clips()` (mirrors `articles()`:
      reads the `tele` collection, runs `assertUniqueOrder` and
      `assertDistinctOutletSlugs`) and `publishedClips()` (mirrors
      `publishedShows`/`publishedStations`: `publishedInOrder(await
  clips())`). Verify: `npm run typecheck` passes.

## 2. Card support

- [x] 2.1 In `src/lib/cards.ts`, add `clipCard(clip, lang)` mirroring
      `articleCard()`, plus a `duration: { minutes, text }` field on
      `CardView` (optional, populated here, absent for Articles).
      **Deviation from plan**: `cards.ts` imports `inLang` from
      `./content`, which imports `astro:content` — confirmed this makes
      the module unimportable under plain Vitest (`articleCard` itself
      has never had a unit test for the same reason). Kicker-fallback and
      duration-text correctness are verified in task 3.4's E2E test
      against the real built page instead. Verify: `npm run typecheck`
      passes; `npm run test:e2e` (task 3.4) confirms the rendered output.
- [x] 2.2 In `src/components/EntryCard.astro`, show the duration after the
      date in the meta line when `card.duration` is set (`entry-cards`
      spec: "Card content"). Same Vitest constraint as 2.1 — verified in
      task 3.4's E2E instead of a component snapshot. Verify: `npm run
  typecheck` passes; task 3.4 confirms an Article's Card meta is
      unchanged and a Clip's Card meta reads "{outlet} · {date} ·
      {duration} min".

## 3. Section routing

- [x] 3.1 In `src/pages/[lang]/[section].astro`, remove `"tele"` from the
      `empty` fallback array (now `["web", "art"]`). Verify: `npm run
  build` no longer serves `/fr/tele/` from this fallback (task 3.2's
      own page takes over the route).
- [x] 3.2 Create `src/pages/[lang]/tele/[...outlet].astro`, structurally
      identical to `src/pages/[lang]/articles/[...outlet].astro` (same
      Outlet-filter guard at `outlets.length >= 2`, same single-page
      fallback when there's only one), built on `publishedClips()` and
      `clipCard()`. Verify: `npm run build`; `/fr/tele/` renders the 5
      Clips in Order, no filter links or `/fr/tele/radio-canada/` page
      exist (single Outlet today).
- [x] 3.3 In `src/pages/[lang]/index.astro`, fetch `clips =
  await publishedClips()` alongside `these`/`shows`/`stations`, and add
      a `section === "tele"` branch (next to the existing `these` /
      `balados` / `radio` branches) that renders `clips` as Cards via
      `clipCard()`, capped by `previewOf` same as other Sections. Verify:
      `/fr/` shows a Télé block with up to 3 Clips and "Tout voir →" to
      `/fr/tele/`.
- [x] 3.4 E2E: visit `/fr/tele/`, confirm all 5 Clips are shown with their
      duration and category kicker; activate one and confirm a new tab
      opens at its real `ici.radio-canada.ca/videos/...` address. Verify:
      `npm run test:e2e` passes. **Found while verifying**: two existing
      tests (`main-page.spec.ts`, `section-pages.spec.ts`) hard-coded Télé
      as their "empty Section" example; fixed to use Art instead (still
      genuinely empty), matching the proposal's "Deliberately not
      modified" note about the openspec text — the executable tests still
      needed the same update, since the point they illustrate didn't
      change. Confirmed against a clean pre-tele-section baseline build
      that no other regression was introduced; one pre-existing failure
      (`articles.spec.ts`'s Outlet filter count, broken by the earlier
      CBC Article addition, outside this change's diff) is unrelated and
      left alone.

## 4. Cover images

- [x] 4.1 For each of the 5 Clips, fetch a cover image from its real
      Radio-Canada video page (same method used for the CBC Article this
      session: real `og:image`, downloaded and committed, never
      hotlinked — ADR-0010) into `src/assets/entries/tele/`, and set each
      Clip's `image` field in `tele.json`. **Deviation from plan**: the
      downloaded files are JPEG despite the source URL's `.png` extension
      (Cloudinary-style `q_auto` re-encodes on the fly) — saved with a
      `.jpg` extension to match the real content, not the URL. Verify:
      `npm run build`; each Card on `/fr/tele/` shows its real cover, not
      the typographic placeholder (confirmed: 5 cards, 0 placeholders, 5
      `<img>`).

## 5. Constitution fix

- [x] 5.1 In `specs/mission.md`'s Build order section, change "Every Entry
      except an Article has its own Detail page" to name Clips as a second
      exception, and rewrite the Télé bullet to drop "Video plays behind
      our own cover that loads the platform's player only on click" in
      favor of: Clips link directly to their video, same as Articles link
      to their Outlet.
- [x] 5.2 In `specs/tech-stack.md`'s Media section, rewrite the "Video
      (Télé Clips)" entry: remove the cover-image/click-to-load-player
      design and the Detail-page fallback; state plainly that Radio-Canada
      (Elena's only video Outlet) has no embeddable player, confirmed by
      inspection, so Clips link out like Articles.
- [x] 5.3 In `GLOSSARY.md`, reword the **Detail page** entry ("Every Entry
      has one except an Article, whose text stays with its Outlet") to
      "...except an Article or a Clip (Télé), whose content stays with its
      Outlet", and the **Card** entry's matching clause the same way.
      Verify: a reviewer reading these three files alongside the shipped
      behavior finds no contradiction.

## 6. Final verification

- [x] 6.1 Run `npm run test:invariants`: confirm `new-tab-links.spec.ts`
      and `external-resources.spec.ts` pass unmodified with `/tele/` and
      its 5 Clips in the built site. `accessibility.spec.ts` shows one
      failure (a `.kicker`/`.more` color-contrast violation from the
      `--accent` token at 86% alpha, 4.34:1 against the required 4.5:1) —
      confirmed pre-existing against a clean pre-tele-section build, not
      introduced here; out of this change's scope (design-revision's own
      token). `spotify-lazy-embed.spec.ts` is flaky under parallel
      workers (passes reliably alone) — a resource-contention artifact of
      this shared environment, not a code issue.
- [x] 6.2 Ran the full suite (`npm run lint && npm run typecheck && npm run
      test:unit && npm run build && npm run test:e2e && npm run
      test:invariants`). All green except the two pre-existing items above
      and one pre-existing E2E failure noted in 3.4 (Articles' Outlet
      filter count, broken by the earlier CBC addition outside this
      change's diff).

## Workflow follow-up

- Confirm each Description's translation (drafted by us, unreviewed) with
  Elena before `check:launch` is expected to pass. Dates and durations are
  already the real values from Radio-Canada's own structured data.
- Archive this change after Gate 2/Gate 3 review, syncing `tele-section`
  and the `entry-cards` delta into `openspec/specs/`.
