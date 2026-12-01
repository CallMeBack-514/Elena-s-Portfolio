# Proposal

## Why

Radio is listed as a Section but its Entry kind was never defined — the
mission deferred that until real content arrived (`specs/mission.md`:
"Radio: radio work; its Entry kind is defined when the content arrives").
It has now arrived: Elena has one real Radio-Canada segment (link only, no
embed exists for it — checked: ICI OHdio exposes no iframe or oEmbed, and
the show "Phare Ouest" is not on Spotify), plus two radio Stations, CIBL and
CKUT, whose appearances will be presented through Spotify's embedded player
once their content exists, the same way Balados already does.

## What Changes

- A new `Station` Entry kind for the Radio Section: title (the broadcaster's
  name — Radio-Canada, CIBL, CKUT), a localized Description (draft for now),
  an optional cover image, the spoken Language(s) a Visitor hears (mirrors
  `showSchema`'s `languages` subtitle), and its Appearances.
- A new `Appearance`, nested inside a Station exactly like an Episode is
  nested inside a Show — not an Entry of its own: a title, a date, and
  either a `spotifyEpisodeId` (embedded, click-to-load, same mechanism as
  Balados) or an external `url` (opened in a new tab with `rel=noopener`,
  same mechanism as an Article Card) — never both, and always at least one.
- A new `radio` content collection (`src/data/entries/radio.json`), seeded
  with all three Stations:
  - **Radio-Canada** (`order: 1`): one real Appearance, the "Meta et ban de
    comptes LGBTQ : Elena Meyer" segment — `url` only, no embed.
  - **CIBL** and **CKUT** (`order: 2`, `order: 3`): Published, with no
    Appearances yet. A Station with zero Appearances is allowed (unlike a
    Show, which requires at least one Episode) — see "Open question" below.
- The Radio Section page (`/{lang}/radio/`) and the Main page's Radio block
  no longer say "coming soon": each lists every Published Station as its own
  full-width block (cover-or-placeholder, title, Description, Appearance
  list), stacked vertically — the same non-Card layout Balados already uses,
  chosen in `/sdd-start` (option 1 of six sketched layouts) specifically to
  reuse that pattern rather than invent a new one.
- A Station with no Appearances yet (CIBL, CKUT today) shows its block with
  title, Description and a short "coming soon" line in place of an
  Appearance list — not the Section-level "coming soon" note, since
  Radio-Canada's block is real content on the same page.
- No feed-import logic, no Detail page for a Station or an Appearance — same
  exclusions as Balados, for the same reasons (mission.md build step 6 is
  out of scope; the Section page's list is the only view).
- No `hidden` flag on an Appearance (Elena has no Portal yet; data is
  hand-edited the same way Balados' Episode data is).

## Open question, flagged for Gate 1

Every other Entry kind (Article, Show) requires at least one child item
to be Published — `showSchema` enforces `episodes: z.array(episodeSchema).min(1)`.
Radio needs a Station to exist and show "coming soon" internally _before_
it has any Appearances (CIBL and CKUT today), which `min(1)` would forbid.
This proposal makes `appearances` optional (`min(0)`, defaulting to `[]`)
on `Station` only — a deliberate, named deviation from the Show/Episode
precedent, not an oversight. Flagging it here so Gate 1 can confirm it
rather than this being a silent inconsistency discovered later.

## Capabilities

### New Capabilities

- `radio-section`: the Radio Section's own behaviour — the Station Entry
  kind (with its nested, optional-at-zero Appearances), its content
  collection, and the full-width block (cover, title, Description,
  Appearance list or "coming soon") that both the Section page and the Main
  page's Radio block render. Mirrors `balados-section` closely; kept as its
  own capability rather than folded into it because an Appearance's dual
  shape (embed OR external link) is specific to Radio and not true of an
  Episode.

### Modified Capabilities

- `section-pages`: gains the same exception already carved out for Balados
  — Radio's Entries are listed as the `radio-section` block instead of
  Cards. Every other requirement stays as it is.
- `main-page`: "Sections without content say 'coming soon'" drops Radio from
  that list (it now has a Published Station, even though two of its three
  have no Appearances yet). "One block per Section with its Preview … as
  Cards" gains the same Radio exception as Balados.

## Impact

- **Code**: `src/lib/entries.ts` (new `stationSchema`, nested
  `appearanceSchema` with the embed-or-link union), `src/content.config.ts`
  (new `radio` collection), `src/data/entries/radio.json` (new),
  `src/components/StationBlock.astro` (new, mirrors `ShowBlock.astro`),
  `src/lib/content.ts` (new `stations()` / `publishedStations()`, mirrors
  `shows()` / `publishedShows()`), `src/pages/[lang]/radio.astro` (new,
  removed from the generic `empty` list in
  `src/pages/[lang]/[section].astro`), the Main page's `#radio` block in
  `src/pages/[lang]/index.astro`.
- **Tests**: `tests/invariants/external-resources.spec.ts` stays at its
  original empty allow-list. A new `tests/invariants/radio-lazy-embed.spec.ts`
  mirrors `balados-lazy-embed.spec.ts` for Appearance embeds.
  `tests/invariants/new-tab-links.spec.ts` already covers the Radio-Canada
  link's `rel=noopener` generically (reads every built page). E2E coverage
  for every Station's Appearance list in Elena's Order, the external-link
  Appearance opening correctly, and the embedded Appearance's open/close and
  iframe behaviour. `npm run check:launch` should list the Radio-Canada
  Station's Description as a blocker, same as other unreviewed content.
- **Specs**: `openspec/specs/section-pages/spec.md` and
  `openspec/specs/main-page/spec.md` each get a delta; a new
  `openspec/specs/radio-section/spec.md` is created.
- **Out of scope**: any Station or Appearance Detail page, feed/API imports,
  an Appearance `hidden` flag, CIBL/CKUT real Appearance data (ships empty,
  "coming soon" per Station, until Elena has it).
