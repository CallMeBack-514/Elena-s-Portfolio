# Spec Delta

## Purpose

Gives each radio Station a full-width block listing its Appearances —
either an external link (Radio-Canada, which has no embed) or Spotify's own
embedded player (CIBL, CKUT, once they have content), loaded only once a
Visitor opens it, so a Visitor can see where Elena's radio work lives
without the site building a player of its own.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## ADDED Requirements

### Requirement: A Station is a Radio Entry holding its Appearances

A Station SHALL be an Entry in the Radio Section, holding a title (the
broadcaster's name), a localized Description, an optional cover image, the
spoken Language(s) a Visitor hears, and zero or more Appearances. Unlike a
Show, a Station MAY have zero Appearances — it is still Publishable.

#### Scenario: A Station's fields

- **GIVEN** the Published Station "Radio-Canada"
- **WHEN** its Entry is read
- **THEN** it has a title, a Description in each of the three Languages
  (each recording whether Elena has reviewed it), its spoken Language(s),
  and a list of Appearances (possibly empty)

### Requirement: An Appearance is an external link or an embedded Spotify player, never both

An Appearance SHALL hold a title, a date, and exactly one of: a
`spotifyEpisodeId` (rendered as a click-to-load Spotify embed, same
mechanism as a Balados Episode) or a `url` (opened in a new tab with
`rel=noopener`, same mechanism as an Article Card). An Appearance with both
or neither SHALL fail validation.

#### Scenario: Radio-Canada's link-only Appearance

- **GIVEN** the Published Station "Radio-Canada" with one Appearance holding
  only a `url`
- **WHEN** a Visitor opens `/fr/radio/` and activates that Appearance
- **THEN** it opens the Radio-Canada segment page in a new tab with
  `rel="noopener"`, and no embed is shown for it

#### Scenario: An Appearance cannot declare both an embed and a link

- **GIVEN** Appearance data with both a `spotifyEpisodeId` and a `url` set
- **WHEN** the content is validated
- **THEN** the build fails

### Requirement: A Station's block lists its Appearances, collapsed, or says it has none yet

Wherever a Published Station is shown — its Section page or its Main page
block — it SHALL render as a full-width block showing its cover or a
placeholder, its title, its Description in the page's Language, and either
every Appearance (newest first, each collapsed if embedded: title and date
visible, no player shown yet) or, if it has none, a short in-block note that
it has none yet.

#### Scenario: Station block on load

- **WHEN** a Visitor opens `/fr/radio/`
- **THEN** "Radio-Canada"'s cover-or-placeholder, title, Description and its
  one Appearance's title and date are visible, and no audio player is shown
  anywhere on the page

#### Scenario: A Station with no Appearances yet

- **GIVEN** the Published Station "CIBL" with zero Appearances
- **WHEN** a Visitor opens `/fr/radio/`
- **THEN** "CIBL"'s block shows its title and Description, and a short note
  that it has no Appearances yet — not the Section-level "coming soon" note

### Requirement: Opening an embedded Appearance reveals its own Spotify player

Each embedded Appearance SHALL have a control, operable with the keyboard
alone, that reveals it. Activating it SHALL insert an iframe whose source is
Spotify's embed address for that Appearance. The site builds no audio
player of its own.

#### Scenario: Opening an embedded Appearance

- **GIVEN** a Published Station with an embedded Appearance
- **WHEN** a Visitor activates that Appearance
- **THEN** an iframe whose source embeds that Appearance's Spotify episode
  becomes visible under it, and no other Appearance's player appears

#### Scenario: Closing an embedded Appearance hides its player again

- **GIVEN** a Visitor has opened an embedded Appearance
- **WHEN** they activate it again
- **THEN** its player is no longer visible

### Requirement: Nothing is requested from Spotify before an embedded Appearance is opened (invariant)

No request to Spotify SHALL be made, and no iframe addressing Spotify SHALL
exist in the page, before a Visitor opens an embedded Appearance.

#### Scenario: No Spotify request on load

- **WHEN** every built page that shows a Radio block is loaded, in every
  Language and both themes, with the network observed
- **THEN** no request reaches a Spotify origin, and no iframe in the page
  addresses one

#### Scenario: Spotify is requested only after an embedded Appearance opens

- **GIVEN** a Visitor opens a page showing a Radio block with an embedded
  Appearance
- **WHEN** they open it
- **THEN** a request to a Spotify origin follows, and none did before it

### Requirement: Every Published Station gets its own block

The Radio Section page and the Main page's Radio block SHALL show every
Published Station as its own full-width block, in Elena's Order, with no
fixed limit on how many Stations there are.

#### Scenario: Three Stations, in Order

- **GIVEN** the Published Stations "Radio-Canada" (Order 1), "CIBL" (Order 2)
  and "CKUT" (Order 3)
- **WHEN** a Visitor opens `/fr/radio/`
- **THEN** the blocks appear in that Order, Radio-Canada's with its
  Appearance, CIBL's and CKUT's each with their "no Appearances yet" note
