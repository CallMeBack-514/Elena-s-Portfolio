# Proposal

## Why

The Main page still says "coming soon" for Télé, and an editor judging Elena's
range finds no video work at all. Elena has 5 real Published video Clips on
her Radio-Canada profile. This change gives Télé its own real content,
following Articles, Radio and Balados in build step 2b-2.

Direct inspection of a real Radio-Canada video page (no `og:video` meta, no
`oEmbed` link, no documented embed API — only ad-tracker iframes) confirms
what Radio's own Appearance code already assumed: Radio-Canada's player
cannot be embedded. Since all 5 Clips are Radio-Canada and no other platform
is planned, the "cover + click-to-reveal player + Detail page" design the
constitution still describes for Télé does not apply to any real content
Elena has. This proposal corrects that text at the same time as it ships
the Section, rather than leaving the constitution wrong for a second cycle.

## What Changes

- Télé Clips are recorded with their published facts (work title, Outlet,
  date, Original language, address, Description, Order, Published/Draft),
  an optional image, and a required duration in minutes.
- A Clip's kicker is populated from Radio-Canada's own category label
  (e.g. "Société", "Histoire"), not left to default to the Section name.
- A Clip's Card has no Detail page: it links straight to the Clip on
  Radio-Canada, opening in a new tab (`rel="noopener"`), the same shape
  Articles already use — not the "cover + click-to-reveal player" design
  the constitution currently describes, which assumed an embeddable player.
- Because every Clip is Radio-Canada today, the Télé Section page never
  shows an Outlet filter (the single-Outlet case Articles already handles).
- **Constitution fix, bundled in this change**: `specs/mission.md`'s Télé
  bullet, `specs/tech-stack.md`'s Video section, and `GLOSSARY.md`'s
  Detail page/Card entries are reworded to drop the embeddable-player
  design and name Clips as the second exception to "every Entry has a
  Detail page", alongside Articles.

## Capabilities

### New Capabilities

- `tele-section`: Télé Clips — what facts a Clip records, how its Card
  links out to Radio-Canada in a new tab with no Detail page, and why the
  Section never shows an Outlet filter.

### Modified Capabilities

- `entry-cards`: the Card content requirement gains an optional duration,
  shown after the date when an Entry records one (Clips are the first
  Entry kind to use it; the field stays generic, not Télé-specific).

**Deliberately not modified**: `section-pages`'s "Empty Section says coming
soon" requirement illustrates itself with a Télé example that this change
makes stale (Télé stops being empty). `openspec validate` refuses to let a
MODIFIED delta silently drop that scenario, and keeping it verbatim would
assert something newly false in the same change that falsifies it. Left
alone instead, matching this repo's own existing precedent: the synced
`articles-section` spec already describes Articles opening in the same tab,
which shipped code has since changed to a new tab, and nobody has corrected
it yet — both are corrected whenever a future change finally syncs the spec
that's actually behind.

## Impact

- New: `src/data/entries/tele.json`, `src/assets/entries/tele/*.jpg` (5
  downloaded cover images, ADR-0010), a `clipSchema` in `src/lib/entries.ts`,
  a `clipCard()` builder in `src/lib/cards.ts`, a collection registration in
  `src/content.config.ts`, a dedicated Télé page (mirrors the Articles page's
  single-Outlet case — no filter routing needed).
- Modified: `src/pages/[lang]/[section].astro` (drop `tele` from the empty
  fallback list), `src/components/EntryCard.astro` and `global.css` (optional
  duration in the Card meta line), `specs/mission.md`, `specs/tech-stack.md`,
  `GLOSSARY.md`.
- Tests: unit (`clipSchema`, `clipCard`), integration (`/tele/` page,
  home block Preview), E2E (visit, open a Clip, new tab lands on the real
  Radio-Canada address), and two existing invariants — the new-tab/noopener
  check and the no-hotlinked-image check — extended to cover `tele`, not
  duplicated.
