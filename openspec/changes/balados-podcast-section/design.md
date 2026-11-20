# Design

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

Confirmed from Spotify's own embed documentation this session: the embed
address is `https://open.spotify.com/embed/show/{id}` (shows) and
`https://open.spotify.com/embed/episode/{id}` (single episodes, not used
here); `width="100%"` on a container at least 280px wide; `height="152"`
(compact, single item) or `height="352"` (full player, scrollable list —
what this change uses); the iframe tag supports `loading="lazy"` natively.
Only `theme=dark` is a documented query parameter; a `theme=0` light variant
is known informally but not confirmed in Spotify's own docs.

## Goals / Non-Goals

**Goals:**

- A `Show` Entry kind, content collection and seed data for Elena's two real
  podcasts, following the project's existing Entry pattern.
- A single component for a Show's collapsed/expanded block, shared by the
  Balados Section page and the Main page's Balados block, so the two never
  drift.
- The Spotify iframe is never in the DOM, and nothing is requested from
  Spotify, until a Visitor activates a Show's toggle — keeping
  `tests/invariants/external-resources.spec.ts` green with an unchanged
  `ALLOWED_ORIGINS`.

**Non-Goals:**

- No `Episode` Entry kind, no per-Episode Spotify IDs, no feed import (`specs/
  mission.md` build step 6).
- No Show Detail page.
- No attempt to restyle or control Spotify's internal Episode list — it is a
  cross-origin iframe we do not own.
- No consent banner (ADR-0009 already decided this).

## Decisions

**A `showSchema` alongside `articleSchema`, not a variant of it.** A Show has
no Outlet, no `originalLanguage`, no `workTitle` (it has its own `title`, not
a title set by an outlet) and no `url` in the Article sense — it has a
`spotifyShowId`. Trying to reuse `articleSchema` would mean making several of
its fields optional for a kind that never uses them. A sibling schema that
shares only what's actually shared (`status`, `order`, `description` via the
existing `entryLocalized`, optional `image`) is smaller and does not weaken
Article's own validation.

**`spotifyShowId` is a bare ID, not a stored URL.** The schema validates it
against the shape of a real Spotify ID (22 base-62 characters, matching
`7Dx5Ohw7KHnhgQGWOVKqP7` and `6HNzwnk53rxLqcAIMeuyLA`) and the embed `src` is
built from it in code (`` `https://open.spotify.com/embed/show/${id}` ``).
Storing a full URL and trusting it directly would let a bad or malicious value
in content data point the iframe at an arbitrary origin; validating the ID
shape and constructing the URL ourselves keeps the destination origin fixed
regardless of what's in the JSON file.

**One shared Show-block component, not two similar ones.** The Section page
and the Main page's Balados block show the same thing (per the `main-page` and
`section-pages` deltas): a Show's cover-or-placeholder, title, Description and
toggle. A single component (e.g. `ShowBlock.astro`) takes a Show and renders
identically in both places, the same way `EntryCard.astro` is shared across
every other Section's Card use.

**The iframe is inserted by a script on activation, not toggled with
`hidden`.** `hidden` (or `display: none`) still leaves the iframe in the DOM
with its `src` set, and a browser fetches an iframe's `src` as soon as it's in
the document — hiding it after the fact doesn't stop the request. The toggle
instead starts with no iframe present; activating it creates the `<iframe>`
element (setting `src`, `loading="lazy"`, `width="100%"`, `height="352"`,
an accessible `title`) and appends it, mirroring the mechanism ADR-0009
describes for Télé's click-to-load video cover — this is simply the first
place that mechanism gets built, since Télé isn't built yet.

**A real `<button>`, not a link or a `<details>`/`<summary>`.** A link implies
navigation, which this isn't. `<details>` would need its own disclosure
styling to match the site's visual language and makes "insert the iframe only
on first open, keep it mounted after, but still honour `prefers-reduced-
motion`" harder to express cleanly than a scripted `aria-expanded` button,
which also matches the existing `menu-toggle` pattern (`SiteNav.astro`) the
project already uses for the same kind of show/hide control.

**No cover image yet, same placeholder path as other Entries.** `EntryCard`
already renders a typographic 3:2 placeholder when an Entry has no image
(`entry-cards` spec). The Show block reuses that same placeholder treatment
rather than inventing a second one, so an uncovered Show looks like any other
uncovered Entry on the site.

## Risks / Trade-offs

- **[Risk]** Spotify may not honour a light theme for the embed's own chrome
  (only `theme=dark` is documented), so an expanded Show in light mode could
  show a dark iframe against a light page. → **Mitigation**: accepted per
  ADR-0009 ("third-party embeds are allowed … every third-party origin is a
  deliberate choice"); visually verify during `/sdd-build` whether the
  undocumented `theme=0` works, and if not, ship with the mismatch rather than
  block on it — it's Spotify's own chrome, not ours.
- **[Risk]** A Visitor on a slow connection who opens every Show's toggle
  loads two full Spotify iframes. → **Mitigation**: this only happens on
  explicit per-Show activation (never on page load), and `loading="lazy"`
  defers any iframe that's inserted below the fold.
- **[Risk]** The `external-resources` invariant test observes requests with
  `waitUntil: "networkidle"` on page load only; it does not exercise the
  click. A future change could silently regress to loading Spotify eagerly
  without that invariant catching it. → **Mitigation**: the new "Spotify is
  requested only after activation" scenario in `balados-section` (promoted to
  an invariant in `/sdd-build`) explicitly drives the click and checks
  requests before and after, closing that gap.

## Open Questions

- Whether `theme=0` (or another undocumented parameter) gets the embed closer
  to the site's light theme — resolved by trying it during `/sdd-build`; does
  not change the spec, the approach, or the task breakdown either way.
- Final placeholder Description copy (the actual draft sentence shown per
  Show) — content detail, not a design decision; Elena or the Maintainer can
  drop it into `balados.json` before or after this PR without touching code.
- When cover images arrive, they go through the same `image()` pipeline
  Articles already use — no new design needed when that happens.
