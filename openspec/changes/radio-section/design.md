# Design

## Context

Radio's Entry kind was left undefined in `specs/mission.md` until real
content arrived. It now has: one real Radio-Canada segment (link only), and
two Stations (CIBL, CKUT) with no content yet but a known shape (Spotify
embeds, same as Balados).

## Decisions

### Layout: full-width Station blocks, not Cards (mirrors Balados)

At `/sdd-start`, six layout directions were sketched for discussion: stacked
full-width blocks, tabs, an accordion, a banner-plus-columns split, a merged
chronological feed, and station-identity blocks. The Maintainer picked the
first — direct reuse of the Balados pattern (`ShowBlock.astro` → full-width,
stacked, newest-first). Rejected directions, briefly:

- **Tabs / accordion**: hide content by default, which cuts against "an
  editor skimming on a phone finds the site fast" (`mission.md`, Success)
  when only one of three Stations has real content today.
- **Banner + columns**: reflects the real asymmetry (Radio-Canada is thin,
  CIBL/CKUT will be richer) but breaks the uniform vertical stacking every
  other Section uses, for no benefit confirmed necessary yet.
- **Chronological feed**: treats Station as a tag rather than an identity,
  furthest from the Station → Appearances model actually chosen.

### Data model: Station → Appearance, mirroring Show → Episode

Naming, decided with the Maintainer: **Station** (the broadcaster) and
**Appearance** (one segment where Elena appears), added to `GLOSSARY.md`.
Also decided:

- A Station carries `languages` (the spoken Language(s), same field and
  purpose as `showSchema`'s — CKUT broadcasts largely in English, which the
  site's own fr/en/it Languages don't capture).
- A Station carries an optional cover `image`, same as a Show.
- No `hidden` flag on an Appearance. Balados doesn't build this mechanism
  either yet (mission.md's Episode-hiding behaviour is Portal-era, build
  step 3+); Radio follows the same current state, not a new gap.

### An Appearance is either an embed or a link, never both

Unlike an Episode (always `spotifyEpisodeId`), an Appearance's two real
cases differ structurally: Radio-Canada exposes no embed of any kind
(verified: no iframe/oEmbed markup on the segment page; "Phare Ouest" has no
Spotify presence), while CIBL/CKUT content — once it exists — will embed
like Balados does. Modelling this as `spotifyEpisodeId` XOR `url` (a Zod
discriminated shape, validated so exactly one is present) keeps both real
cases representable without inventing a third, speculative case (e.g. a
generic `embedKind` enum) that nothing currently needs. If a future
Appearance needs a different embed origin (YouTube, a different radio
platform), the schema extends then — this was a pressure-tested call at
`/sdd-start`, not an oversight.

### Deviation: a Station allows zero Appearances; a Show does not

`showSchema` requires `episodes: z.array(episodeSchema).min(1)` — a Show
with no Episodes would have nothing to play, so it can't exist in a
publishable state. Radio needs the opposite: CIBL and CKUT must exist as
Published Stations today (so the Section isn't just Radio-Canada alone, and
so adding their first real Appearance later doesn't require also flipping a
Station from Draft to Published) even though they have zero Appearances.
`stationSchema` therefore allows `appearances: z.array(appearanceSchema)`
with no `.min()`, defaulting to `[]`. Flagged explicitly in `proposal.md`
for Gate 1 — this is the one place Radio's schema can't just copy Balados'.

A Station with zero Appearances renders its block (cover, title,
Description) with a short in-block "coming soon" line instead of an
Appearance list. This is distinct from the Section-level "coming soon" note
`[section].astro` shows for an empty Section — Radio as a whole is not
empty once Radio-Canada has a real Appearance.

## Risks / trade-offs

- **Outlet name collision**: "Radio-Canada" already exists as an Outlet
  value in Articles, and "CIBL" already appears in the Collaborations Text
  block. Station is a distinct mechanism (Radio-specific grouping, not the
  Outlet filter), so this is the same real-world name reused in two
  unrelated contexts, not a structural conflict — noted here so it isn't
  mistaken for one later.
- **Asymmetric Stations ship together**: CIBL and CKUT ship with no real
  content, which is a small amount of visible "coming soon" clutter inside
  an otherwise real Section. Accepted per `/sdd-start`'s scope decision (all
  three Stations now, rather than Radio-Canada alone) — avoids rebuilding
  the Section again when CIBL/CKUT content exists.
