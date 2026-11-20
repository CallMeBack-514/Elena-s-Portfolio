# Spec Delta

## Purpose

Gives each of Elena's podcast Shows a full-width block that plays its
Episodes through Spotify's own embedded player, loaded only once a Visitor
asks for it, so a Visitor can browse and listen without the site building or
hosting an audio player of its own.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## ADDED Requirements

### Requirement: A Show is a Balados Entry with a Spotify show

A Show SHALL be an Entry in the Balados Section, holding a title, a localized
Description, an optional cover image, and the Spotify show it embeds.

#### Scenario: A Show's fields

- **GIVEN** the Published Show "The Sleepwalker"
- **WHEN** its Entry is read
- **THEN** it has a title, a Description in each of the three Languages (each
  recording whether Elena has reviewed it) and a Spotify show it embeds

### Requirement: A Show's block starts collapsed

Wherever a Published Show is shown — its Section page or its Main page block —
it SHALL render as a full-width block showing its cover or a placeholder, its
title and its Description in the page's Language, collapsed: with no audio
player and no Episode list visible.

#### Scenario: Show block on first load

- **WHEN** a Visitor opens `/fr/balados/`
- **THEN** each Published Show's cover-or-placeholder, title and Description
  are visible, and no audio player or Episode list is shown for either

### Requirement: A labelled control reveals a Show's Episodes

Each Show's block SHALL include a button, labelled in the page's Language, that
reveals its Episodes. The button's accessible name SHALL state whether
activating it opens or closes the Episodes, and SHALL be reachable and
activatable from the keyboard alone.

#### Scenario: Opening and closing by keyboard

- **GIVEN** a Visitor opens `/en/balados/` and reaches a Show's button by
  keyboard
- **WHEN** they activate it with Enter or Space
- **THEN** `aria-expanded` becomes `"true"`, the button's accessible name
  changes to say it closes the Episodes, and activating it again returns
  `aria-expanded` to `"false"` and restores the original name

### Requirement: Episodes play through Spotify's embedded player

Activating a Show's button SHALL insert an iframe whose source is Spotify's
embed address for that Show's Spotify show, at the size that shows its
Episode list. The site builds no audio player of its own and does not
reproduce or restyle Spotify's Episode list.

#### Scenario: Opening "The Sleepwalker"

- **GIVEN** a Visitor opens `/fr/balados/`
- **WHEN** they activate "The Sleepwalker"'s button
- **THEN** an iframe whose source embeds that Show's Spotify show becomes
  visible inside its block, sized to show a scrollable Episode list

### Requirement: Nothing is requested from Spotify before activation (invariant)

No request to Spotify SHALL be made, and no iframe addressing Spotify SHALL
exist in the page, before a Visitor activates a Show's button.

#### Scenario: No Spotify request on load

- **WHEN** every built page that shows a Balados block is loaded, in every
  Language and both themes, with the network observed
- **THEN** no request reaches a Spotify origin, and no iframe in the page
  addresses one

#### Scenario: Spotify is requested only after activation

- **GIVEN** a Visitor opens `/it/balados/`
- **WHEN** they activate a Show's button
- **THEN** a request to a Spotify origin follows, and none did before that
  activation

### Requirement: Every Published Show gets its own block

The Balados Section page and the Main page's Balados block SHALL show every
Published Show as its own full-width block, in Elena's Order, with no fixed
limit on how many Shows there are.

#### Scenario: Two Shows, in Order

- **GIVEN** the Published Shows "The Sleepwalker" (Order 1) and "Emergence"
  (Order 2)
- **WHEN** a Visitor opens `/fr/balados/`
- **THEN** "The Sleepwalker"'s block appears above "Emergence"'s, and both are
  collapsed
