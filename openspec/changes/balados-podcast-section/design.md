# Design

## Deviation history from Gate 1

Gate 1 approved a click-to-load pattern at Show level: a Show's Spotify
player loaded only once a Visitor activated a toggle. Mid-build, the
Maintainer steered this twice more:

1. **Direct embed.** The Show-level toggle was dropped — Spotify's player
   embedded immediately, no click. This widened `external-resources`'s
   allow-list (by domain suffix, since Spotify resolves to regional edge
   hosts that vary by run) and added real page weight to every page listing
   a Show.
2. **Episode-level list (final).** The direct embed was replaced with the
   site's own collapsible list of Episodes — real data (title, date,
   duration) read once from Spotify's public show pages, stored in
   `balados.json` — where opening one Episode inserts _that Episode's own_
   compact Spotify player (`embed/episode/{id}`, not `embed/show/{id}`).
   This restored the click-to-load discipline (at Episode granularity
   instead of Show granularity) and reverted `external-resources` to its
   original empty allow-list; a dedicated `balados-lazy-embed.spec.ts`
   invariant now guards it.

Everything below describes step 2, the state this change actually ships.

## Context

Balados is in `SECTIONS` (`src/lib/languages.ts`) but has no content collection
and no page content — `/{lang}/balados/` and the Main page's `#balados` block
both render the generic "coming soon" path. Every other built Section
(Articles) follows the same shape: a Zod schema in `src/lib/entries.ts`
(`articleSchema`), a `defineCollection` entry in `src/content.config.ts` backed
by a local JSON file under `src/data/entries/`, and a builder in
`src/lib/cards.ts` that turns an Entry into the shape `EntryCard.astro` reads.
ADR-0009 already decided Episodes play through Spotify's embedded player and
that we build no player of our own. See `proposal.md` for why this change
exists now and which capabilities it touches.

Confirmed from Spotify's own embed documentation and a real show page this
session: the embed address is `https://open.spotify.com/embed/show/{id}`
(a whole show) and `https://open.spotify.com/embed/episode/{id}` (one
episode — what this change uses); `width="100%"` on a container at least
280px wide; `height="152"` (compact, one item — used per Episode here) or
`height="352"` (full player, scrollable list); the iframe tag supports
`loading="lazy"` natively. Elena's two Shows' real Episode titles, dates,
durations and Spotify episode ids were read once from `open.spotify.com/show/
{id}` (a public page, no API key needed) and are stored as data, not fetched
at build or request time — so this stays Normal track, not the Critical
"server-side fetching of URLs" mission.md flags.

## Goals / Non-Goals

**Goals:**

- A `Show` Entry kind, content collection and seed data for Elena's two real
  podcasts and their real Episodes, following the project's existing Entry
  pattern.
- A single component for a Show's block, shared by the Balados Section page
  and the Main page's Balados block, so the two never drift.
- No Spotify request, and no Spotify iframe in the page, before a Visitor
  opens a specific Episode — `external-resources` stays at its original
  empty allow-list.

**Non-Goals:**

- No `Episode` Entry (it is nested data on its Show, per GLOSSARY: "part of a
  Show, not an Entry of its own"), no feed import, no live Spotify/RSS
  fetching (`specs/mission.md` build step 6 — automatic imports — stays
  future work).
- No Show or Episode Detail page.
- No attempt to restyle or control Spotify's player chrome — it is a
  cross-origin iframe we do not own.
- No consent banner (ADR-0009 already decided this).

## Decisions

**A `showSchema` alongside `articleSchema`, not a variant of it.** A Show has
no Outlet, no `originalLanguage`, no `workTitle` (it has its own `title`, not
a title set by an outlet) and no `url` in the Article sense — it has a
`spotifyShowId` and a list of Episodes. Trying to reuse `articleSchema` would
mean making several of its fields optional for a kind that never uses them. A
sibling schema that shares only what's actually shared (`status`, `order`,
`description` via the existing `entryLocalized`, optional `image`) is smaller
and does not weaken Article's own validation.

**Episodes are nested data on their Show, not their own collection.** The
GLOSSARY is explicit: an Episode is "part of a Show, not an Entry of its
own." A `balados.json` entry is one Show with an `episodes: []` array
(title, ISO date, duration in minutes, Spotify episode id) — no separate
`episodes.json`, no cross-referencing, no orphaned-Episode case to guard
against.

**Spotify ids (show and episode) are bare ids, not stored URLs.** The schema
validates the shape of a real Spotify id (22 base-62 characters) and builds
the embed `src` from it in code. Storing a full URL and trusting it directly
would let a bad or malicious value in content data point an iframe at an
arbitrary origin; validating the id shape and constructing the URL ourselves
keeps the destination fixed to `open.spotify.com` regardless of what's in the
JSON file.

**One shared Show-block component, not two similar ones.** The Section page
and the Main page's Balados block show the same thing (per the `main-page`
and `section-pages` deltas): a Show's cover-or-placeholder, title,
Description, and its Episode list. A single component (`ShowBlock.astro`)
takes a Show and renders identically in both places, the same way
`EntryCard.astro` is shared across every other Section's Card use.

**Each Episode is a native `<details>`/`<summary>`, not a custom button.**
Native disclosure semantics (keyboard-operable, correct accessible state) for
free, no `aria-expanded` bookkeeping needed, and the browser's own `toggle`
event is exactly the hook needed to insert an iframe lazily — once, on first
open, via a script that checks `details.open` and bails if the embed
container already has a child. The same mechanism ADR-0009 describes for
Télé's click-to-load video cover, just driven by a native event instead of a
hand-rolled button.

**No cover image yet, same placeholder path as other Entries.** `EntryCard`
already renders a typographic 3:2 placeholder when an Entry has no image
(`entry-cards` spec). The Show block reuses that same placeholder treatment
rather than inventing a second one, so an uncovered Show looks like any other
uncovered Entry on the site.

**The Episode list uses the site's own light/dark tokens, not a fixed dark
treatment.** An earlier direction asked for "dark," then clarified: dark only
when the site itself is in dark theme, not a permanently-dark block regardless
of the Visitor's theme. `.episode-title`/`.episode-meta` read `--ink`/
`--muted` like everything else on the page; only the per-Episode Spotify
iframe itself (once opened) carries Spotify's own fixed chrome, which the
site has no control over either way.

## Risks / Trade-offs

- **[Risk]** Spotify may not honour a light theme for an opened Episode's
  player chrome (only `theme=dark` is documented), so it could look
  mismatched against the site's own light theme. → **Mitigation**: accepted
  per ADR-0009; it is one small 152px player per opened Episode, not a
  page-dominating block, so the mismatch is minor. Recorded by hand in
  `tasks.md` task 6.1 whichever way it renders.
- **[Risk]** Episode data (title, date, duration) is read once by hand from
  Spotify's public pages and stored in `balados.json` — it goes stale if
  Elena publishes new Episodes and nobody updates the file. → **Mitigation**:
  accepted as the explicit trade-off against building live API/feed fetching
  now (a Critical-track undertaking per mission.md's "server-side fetching of
  URLs," and several roadmap steps ahead of where the project is). Automatic
  import replaces this file's role entirely when mission.md build step 6
  lands; nothing here blocks that.
- **[Risk]** A Visitor who opens many Episodes in one visit loads many small
  Spotify players, each with its own JS/CSS/font requests. → **Mitigation**:
  genuinely opt-in per Episode (never on load, per the invariant above), and
  each is the lighter 152px preset, not the heavier 352px full-show embed an
  earlier direction used.

## Open Questions

- Whether Spotify's per-Episode player renders differently in light vs. dark
  mode in practice — resolved by looking during `/sdd-build` (task 6.1); does
  not change the spec, the approach, or the task breakdown either way.
- Final placeholder Description copy (the actual draft sentence shown per
  Show) — content detail, not a design decision; Elena or the Maintainer can
  drop it into `balados.json` before or after this PR without touching code.
- When cover images arrive, or when more Episodes are published, both go
  through the same manual-JSON-edit path already in place — no new design
  needed for either.
