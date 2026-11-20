# Proposal

## Why

Balados is listed as a Section but has no content model and no page content: it
currently only shows "coming soon". Elena hosts two real podcasts on Spotify and
needs them presented on her site, in her own design, rather than left as a dead
link. ADR-0009 already decided that Spotify's own embedded player is the audio
player for Balados; this change is the first one to actually build that.

## What Changes

_Updated mid-build, twice: Gate 1 approved a Show-level click-to-load toggle;
the Maintainer then asked for a direct Spotify embed instead; then for the
site's own Episode list, each Episode opening its own per-Episode Spotify
player. The bullets below describe what was actually built — see
`design.md`'s "Deviation history from Gate 1" for the full reasoning._

- A new `Show` Entry kind for the Balados Section: title, Description
  (localized, draft for now), an optional cover image, the Spotify show it
  belongs to, and its Episodes (title, date, duration, Spotify episode id —
  nested data, not their own Entry kind, per GLOSSARY).
- A new `balados` content collection (`src/data/entries/balados.json`), seeded
  with Elena's two real Shows ("The Sleepwalker", 10 Episodes; "Emergence", 8
  Episodes) and their real Episode data, read once from Spotify's public show
  pages. Published, with draft Descriptions (no cover image yet).
- The Balados Section page (`/{lang}/balados/`) no longer says "coming soon": it
  lists every Published Show as its own full-page-width block (cover-or-
  placeholder, title, Description, Episode list), **not** as a Card grid like
  every other Section — an Episode list needs the full width to be usable,
  which a 3-column Card grid cannot give it.
- Each Show's block lists its Episodes newest first, collapsed (title, date,
  duration visible, no player). Opening one Episode (a native
  `<details>`/`<summary>`, keyboard-operable by default) inserts _that
  Episode's own_ compact Spotify player (`embed/episode/{id}`) — never on
  load, only on explicit open, which keeps
  `tests/invariants/external-resources.spec.ts`'s allow-list empty.
- The Main page's Balados block follows the same pattern instead of a Card
  Preview: once Balados has Published Shows, its block shows each Show's
  block (same component as the Section page, Episode list included) rather
  than "coming soon", still linked from "Tout voir →" to the full Section
  page. A Show does not carry an Outlet or a date, so it does not fit the
  existing Card shape (`entry-cards`) cleanly; reusing the same block
  component in both places avoids a mismatched, Outlet-less Card.
- No feed-import logic: Episode data is entered by hand today, the same way
  Show data is; automatic podcast imports are `specs/mission.md` build step
  6, explicitly out of scope here.
- No Show or Episode Detail page. The Section page's list is the only view
  for now.

## Capabilities

### New Capabilities

- `balados-section`: the Balados Section's own behaviour — the Show Entry kind
  (with its nested Episodes), its content collection, and the full-width block
  (cover, title, Description, collapsible Episode list) that both the Section
  page and the Main page's Balados block render. Everything specific to "how a
  Show and its Episodes are shown and played" lives here, instead of being
  folded into the general-purpose `section-pages`, `main-page` or
  `entry-cards` capabilities, which stay true for every other Section.

### Modified Capabilities

- `section-pages`: "Entries are listed as Cards in Elena's Order" gains an
  explicit exception for Balados, whose Entries are listed as the
  `balados-section` block instead of Cards. Every other requirement
  (Published-only, Elena's Order, "coming soon" when empty, phone-readable)
  stays as it is and continues to apply to Balados too.
- `main-page`: "Sections without content say 'coming soon' (in 2b-1: Télé,
  Balados and Art)" drops Balados from that list once it has Published Shows.
  "One block per Section with its Preview … as Cards" gains the same Balados
  exception as `section-pages`: its Preview is its Published Shows' blocks,
  not Cards, still reached through "Tout voir →".

## Impact

- **Code**: `src/lib/entries.ts` (new `showSchema`, nested Episode schema),
  `src/content.config.ts` (new `balados` collection),
  `src/data/entries/balados.json` (new, real Episode data included),
  `src/components/ShowBlock.astro` (cover/placeholder, title, Description,
  collapsible Episode list, shared by the Section page and the Main page),
  `src/pages/[lang]/balados.astro`, the Main page's Balados block.
- **Tests**: `tests/invariants/external-resources.spec.ts` stays at its
  original empty allow-list; a new `balados-lazy-embed.spec.ts` invariant
  guards that no Spotify request happens before an Episode opens. E2E
  coverage for every Show's Episode list in Elena's Order, each Episode's
  open/close behaviour and its iframe pointing at the right
  `spotifyEpisodeId`. `npm run check:launch` should list both Shows'
  Descriptions as blockers, the same way it already does for other
  unreviewed content.
- **Specs**: `openspec/specs/section-pages/spec.md` and
  `openspec/specs/main-page/spec.md` each get a delta; a new
  `openspec/specs/balados-section/spec.md` is created.
- **Out of scope**: Télé and Art (bundled with Balados as roadmap step 2b-2,
  but deliberately split out — see `/sdd-start` for this change), any Show
  Detail page, any Episode data or feed import.
