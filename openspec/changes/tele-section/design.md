# Design

## Context

Télé's Entry kind was left undefined in `specs/mission.md` ("video plays
behind our own cover that loads the platform's player only on click") until
real content arrived. It now has: 5 real Radio-Canada videos, confirmed (by
direct inspection of a real video page — no `og:video`, no `oEmbed` link,
only ad-tracker iframes) to have no embeddable player, the same conclusion
Radio's own build already reached for Radio-Canada audio. See proposal.md
for the business case.

## Goals / Non-Goals

**Goals:**

- Ship Elena's 5 real Clips using the Card system every other linked-out
  Entry (Articles) already uses.
- Keep the duration field generic at the Card level, not Télé-specific,
  so any future Entry kind that records one gets the same display for free.

**Non-Goals:**

- Building any embed/player mechanism — ruled out by the inspection above,
  not deferred.
- A Detail page for Clips — same reasoning as Articles.
- Fixing `articles-section`'s or `section-pages`'s own stale scenarios
  (new-tab behaviour, the Télé "coming soon" example) — out of scope for
  this change; see proposal.md's "Deliberately not modified" note.

## Decisions

### Reuse EntryCard, not a bespoke block (unlike Radio and Balados)

Radio and Balados both got their own full-width block component
(`StationBlock`/`ShowBlock`) because they have something a Card can't show:
a dérouable list of Appearances/Episodes, each potentially revealing an
embedded player. A Clip has none of that — one video, one external link,
no embed to reveal — so it has nothing a Card doesn't already render. A
bespoke `ClipBlock` was considered and rejected: it would duplicate
`EntryCard`'s image/kicker/title/meta layout for no behavioural gain.

### New `clipSchema`, not a reused `articleSchema`

A Clip's recorded shape is structurally identical to an Article's, plus a
required duration. Literally reusing `articleSchema` for Télé's data file
was considered — zero new validation code — but rejected: `mission.md`
already names this Entry kind "Clips," and a shared schema would read as
"Télé is secretly Articles," which it isn't going to stay once a Clip ever
needs something an Article doesn't (a second Outlet, a different kind of
address validation). The trade-off accepted: `clipSchema` duplicates most
of `articleSchema`'s fields today.

### Duration lives on `entry-cards`, not on a Télé-only template

The Card's meta line (`entry-cards` capability) gains an optional duration
shown after the date, rather than Télé rendering its own meta line. Clips
are the first Entry kind to populate it, but the field is generic — a
future Entry kind (e.g. a timed Web piece) gets the same display without
touching `EntryCard` again.

### Kicker is Radio-Canada's own category, recorded per Clip

Radio-Canada already labels each video with a category (Société, Histoire,
Modes de vie...). `articleSchema`'s optional per-Entry `kicker` exists
precisely for this case (entry-cards: "shows the Entry's own kicker... and
the Section name otherwise"); `clipSchema` reuses that shape rather than
inventing a second mechanism, and each of the 5 Clips records its real
Radio-Canada category, translated into the site's three Languages.

### Outlet filter: reuse the existing single-Outlet guard, add nothing new

`articles-section` already only builds Outlet filter pages and links when
`outlets.length >= 2`. Télé's Section page reuses that exact guard rather
than a Télé-specific "never show a filter" rule — today it evaluates to
"never," because every Clip is Radio-Canada, but if Elena ever adds a
second video Outlet, filtering activates with no code change, the same way
Articles' did.

### Constitution fix ships in this PR, not a separate docs-only one first

2b-1 needed a docs-only PR before building because it restructured the
constitution's own described architecture (Cards, Section pages existing
as a concept at all) ahead of a large build. This change's constitution fix
is a few sentences correcting a design that turned out not to apply to any
real content — proportionate to fix inline, in the same PR that makes it
true, per the Maintainer's call at Gate 1 questioning.

## Risks / Trade-offs

- **Schema duplication**: `clipSchema` and `articleSchema` will drift
  apart or stay accidentally identical over time → accepted; revisit only
  if a third Entry kind would also want the same shape, at which point a
  shared base is worth extracting.
- **Duration is hand-entered, no source API** → `clipSchema` validates it's
  a positive whole number at build time, same safety net as every other
  hand-entered field (Order, dates).
- **Cover images**: none are downloaded yet. Each of the 5 Clips needs a
  cover fetched and committed locally (ADR-0010) during `/sdd-build`, the
  same way the CBC Article's cover was sourced this session — a task, not
  a design question, but worth flagging since it's 5 separate fetches, not
  one.
