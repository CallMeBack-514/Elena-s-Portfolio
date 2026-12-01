# Spec Delta

## Purpose

Gives each of Elena's podcast Shows a full-width block listing its Episodes,
each playable through Spotify's own embedded player, loaded only once a
Visitor opens it, so a Visitor can browse and listen without the site
building or hosting an audio player of its own.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## ADDED Requirements

### Requirement: A Show is a Balados Entry holding its Episodes

A Show SHALL be an Entry in the Balados Section, holding a title, a localized
Description, an optional cover image, the Spotify show it belongs to, and at
least one Episode. An Episode SHALL hold a title, a date, a duration and the
Spotify episode it embeds; it is not an Entry of its own.

#### Scenario: A Show's fields

- **GIVEN** the Published Show "The Sleepwalker"
- **WHEN** its Entry is read
- **THEN** it has a title, a Description in each of the three Languages (each
  recording whether Elena has reviewed it), the Spotify show it belongs to,
  and a non-empty list of Episodes

### Requirement: A Show's block lists its Episodes, collapsed

Wherever a Published Show is shown — its Section page or its Main page block —
it SHALL render as a full-width block showing its cover or a placeholder, its
title, its Description in the page's Language, and every one of its
Episodes, newest first, each collapsed: its title, date and duration visible,
with no audio player shown yet.

#### Scenario: Show block on load

- **WHEN** a Visitor opens `/fr/balados/`
- **THEN** each Published Show's cover-or-placeholder, title, Description and
  every Episode's title, date and duration are visible, and no audio player
  is shown anywhere on the page

### Requirement: Opening an Episode reveals its own Spotify player

Each Episode SHALL have a control, operable with the keyboard alone, that
reveals it. Activating it SHALL insert an iframe whose source is Spotify's
embed address for that Episode. The site builds no audio player of its own
and does not reproduce or restyle Spotify's player.

#### Scenario: Opening an Episode

- **GIVEN** a Visitor opens `/fr/balados/`
- **WHEN** they activate "The Sleepwalker"'s newest Episode
- **THEN** an iframe whose source embeds that Episode's Spotify episode
  becomes visible under it, and no other Episode's player appears

#### Scenario: Closing an Episode hides its player again

- **GIVEN** a Visitor has opened an Episode
- **WHEN** they activate it again
- **THEN** its player is no longer visible

### Requirement: Nothing is requested from Spotify before an Episode is opened (invariant)

No request to Spotify SHALL be made, and no iframe addressing Spotify SHALL
exist in the page, before a Visitor opens an Episode.

#### Scenario: No Spotify request on load

- **WHEN** every built page that shows a Balados block is loaded, in every
  Language and both themes, with the network observed
- **THEN** no request reaches a Spotify origin, and no iframe in the page
  addresses one

#### Scenario: Spotify is requested only after an Episode opens

- **GIVEN** a Visitor opens a page showing a Balados block
- **WHEN** they open one Episode
- **THEN** a request to a Spotify origin follows, and none did before it

### Requirement: Every Published Show gets its own block

The Balados Section page and the Main page's Balados block SHALL show every
Published Show as its own full-width block, in Elena's Order, with no fixed
limit on how many Shows there are.

#### Scenario: Two Shows, in Order

- **GIVEN** the Published Shows "The Sleepwalker" (Order 1) and "Emergence"
  (Order 2)
- **WHEN** a Visitor opens `/fr/balados/`
- **THEN** "The Sleepwalker"'s block appears above "Emergence"'s, both with
  their Episodes collapsed
