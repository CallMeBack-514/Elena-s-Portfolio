# Spec Delta

## Purpose

Presents Elena's video work as Clip Entries that link straight to the
platform hosting them, since no platform Elena currently publishes on
embeds its player on another site.

## ADDED Requirements

### Requirement: A Clip is recorded with its published facts

Each Clip SHALL record its Work title, Outlet, publication date, Original language (French, English or Italian), the `https` address of the video, a Description in all three Languages, its Order, whether it is Published or Draft, and its duration in whole minutes. An image is optional. The build SHALL fail if any required field is missing, the address is not `https`, or the duration is not a positive whole number.

#### Scenario: Non-https address fails the build

- **GIVEN** a Clip whose address starts with `http://` or `javascript:`
- **WHEN** the site is built
- **THEN** the build fails with an error naming the Clip and the address field

#### Scenario: Zero or fractional duration fails the build

- **GIVEN** a Clip recorded with a duration of `0` or `3.5`
- **WHEN** the site is built
- **THEN** the build fails with an error naming the Clip and the duration field

### Requirement: A Clip's kicker names its own category

A Clip's kicker SHALL be its recorded category in the page's Language, not the Section name.

#### Scenario: Category kicker on the French Télé page

- **GIVEN** a Published Clip whose kicker is recorded as "Société" in French
- **WHEN** a Visitor opens `/fr/tele/`
- **THEN** its Card's kicker reads "Société", not "Télé"

### Requirement: A Clip Card leads to the platform hosting it

A Clip SHALL have no detail page. Its Card links to the video's recorded address and opens it in a new tab with `rel="noopener"`. The Card shows a ↗ mark, and its accessible name says, in the page's Language, that it leads to the Outlet's site.

#### Scenario: Following a Clip Card

- **GIVEN** a Published Clip from Radio-Canada
- **WHEN** a Visitor on `/en/tele/` activates its Card
- **THEN** a new tab opens at the Clip's recorded address, and the opening page keeps no reference to the new tab's `window` object

#### Scenario: No Clip detail pages (invariant)

- **WHEN** the built pages are listed
- **THEN** there is no page under `/{lang}/tele/` other than the Section page itself

### Requirement: No Outlet filter while every Clip shares one Outlet

The Télé Section page SHALL NOT show an Outlet filter, or build any `/{lang}/tele/{outlet}/` page, while every Published Clip comes from the same Outlet.

#### Scenario: Every Clip from Radio-Canada

- **GIVEN** every Published Clip is recorded with Outlet "Radio-Canada"
- **WHEN** the site is built and a Visitor opens `/fr/tele/`
- **THEN** no filter links are shown, and no `/fr/tele/radio-canada/` page exists
