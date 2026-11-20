# Proposal

## Why

Balados is listed as a Section but has no content model and no page content: it
currently only shows "coming soon". Elena hosts two real podcasts on Spotify and
needs them presented on her site, in her own design, rather than left as a dead
link. ADR-0009 already decided that Spotify's own embedded player is the audio
player for Balados; this change is the first one to actually build that.

## What Changes

- A new `Show` Entry kind for the Balados Section: title, Description (localized,
  draft for now), an optional cover image, and the Spotify show ID the Entry
  embeds.
- A new `balados` content collection (`src/data/entries/balados.json`), seeded
  with Elena's two real Shows ("The Sleepwalker" and "Emergence"), Published,
  with draft Descriptions (no cover image yet).
- The Balados Section page (`/{lang}/balados/`) no longer says "coming soon": it
  lists every Published Show as its own full-page-width block (cover-or-
  placeholder, title, Description), **not** as a Card grid like every other
  Section — a Show's embedded episode list needs the full width to be usable,
  which a 3-column Card grid cannot give it.
- Each Show's block opens collapsed, with a real `<button>` (not a link,
  `aria-expanded`, i18n'd accessible name) to reveal it. Activating it inserts
  (not merely unhides) an `<iframe>` pointing at
  `https://open.spotify.com/embed/show/{spotifyShowId}` — Spotify's own episode
  list and player, which we do not rebuild and cannot restyle. The iframe does
  not exist in the DOM, and nothing is requested from Spotify, before that
  click.
- The Main page's Balados block follows the same pattern instead of a Card
  Preview: once Balados has Published Shows, its block shows each Show's
  collapsed teaser (same component as the Section page) rather than "coming
  soon", still linked from "Tout voir →" to the full Section page. A Show does
  not carry an Outlet or a date, so it does not fit the existing Card shape
  (`entry-cards`) cleanly; reusing the same collapsed-block component in both
  places avoids a mismatched, Outlet-less Card.
- No `Episode` Entry kind, no per-Episode Spotify IDs, and no feed-import logic.
  Spotify's own iframe is the episode list for this change; automatic podcast
  imports are `specs/mission.md` build step 6, explicitly out of scope here.
- No Show Detail page. The collapsed/expanded block on the Section page is the
  Show's only view for now.

## Capabilities

### New Capabilities

- `balados-section`: the Balados Section's own behaviour — the Show Entry kind,
  its content collection, and the full-width collapsed/expanded block (cover,
  title, Description, toggle, Spotify iframe) that both the Section page and the
  Main page's Balados block render. Everything specific to "how a Show is shown
  and played" lives here, instead of being folded into the general-purpose
  `section-pages`, `main-page` or `entry-cards` capabilities, which stay true
  for every other Section.

### Modified Capabilities

- `section-pages`: "Entries are listed as Cards in Elena's Order" gains an
  explicit exception for Balados, whose Entries are listed as the
  `balados-section` block instead of Cards. Every other requirement
  (Published-only, Elena's Order, "coming soon" when empty, phone-readable)
  stays as it is and continues to apply to Balados too.
- `main-page`: "Sections without content say 'coming soon' (in 2b-1: Télé,
  Balados and Art)" drops Balados from that list once it has Published Shows.
  "One block per Section with its Preview … as Cards" gains the same Balados
  exception as `section-pages`: its Preview is its Published Shows' collapsed
  blocks, not Cards, still reached through "Tout voir →".

## Impact

- **Code**: `src/lib/entries.ts` (new `showSchema`), `src/content.config.ts`
  (new `balados` collection), `src/data/entries/balados.json` (new), a new
  Balados block component (collapsed teaser + Spotify iframe toggle, shared by
  the Section page and the Main page), `src/pages/[lang]/balados.astro` (or
  equivalent Section page wiring), the Main page's Balados block.
- **Tests**: `tests/invariants/external-resources.spec.ts` must keep passing
  with **no change** to its `ALLOWED_ORIGINS` (the click-to-load discipline is
  itself the thing under test). New E2E coverage for the toggle, the iframe's
  absence before interaction, and its presence with the right `spotifyShowId`
  after. `npm run check:launch` should list both Shows' Descriptions as
  blockers, the same way it already does for other unreviewed content.
- **Specs**: `openspec/specs/section-pages/spec.md` and
  `openspec/specs/main-page/spec.md` each get a delta; a new
  `openspec/specs/balados-section/spec.md` is created.
- **Out of scope**: Télé and Art (bundled with Balados as roadmap step 2b-2,
  but deliberately split out — see `/sdd-start` for this change), any Show
  Detail page, any Episode data or feed import.
