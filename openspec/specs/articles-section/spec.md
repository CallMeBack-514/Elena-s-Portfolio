# articles-section Specification

## Purpose

Presents Elena's written journalism as Article Entries that link to the
Outlets that published them, and lets a Visitor narrow the list to one
Outlet without any script.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## Requirements

### Requirement: An Article is recorded with its published facts

Each Article SHALL record its Work title, Outlet, publication date, Original language (French, English or Italian), the `https` address of the Outlet's page, a Description in all three Languages, its Order and whether it is Published or Draft. An image is optional. The build SHALL fail if any required field is missing or the address is not `https`.

#### Scenario: Non-https address fails the build

- **GIVEN** an Article whose address starts with `http://` or `javascript:`
- **WHEN** the site is built
- **THEN** the build fails with an error naming the Article and the address field

#### Scenario: Two Articles share an Order

- **GIVEN** two Articles recorded with the same Order
- **WHEN** the site is built
- **THEN** the build fails with an error naming both Articles

### Requirement: An Article Card leads to the Outlet

An Article SHALL have no detail page. Its Card links to the Outlet's page for that Article and opens it in the same tab. The Card shows a ↗ mark, and its accessible name says, in the page's Language, that it leads to the Outlet's site.

#### Scenario: Following an Article Card

- **GIVEN** a Published Article from Le Devoir
- **WHEN** a Visitor on `/en/articles/` activates its Card
- **THEN** the same tab navigates to the Article's recorded Le Devoir address

#### Scenario: Accessible name names the destination

- **WHEN** a Visitor using assistive technology reaches a Le Devoir Article's Card on `/fr/articles/`
- **THEN** its accessible name contains the Work title and says in French that the link opens the Le Devoir site

#### Scenario: No Article detail pages (invariant)

- **WHEN** the built pages are listed
- **THEN** there is no page under `/{lang}/articles/` other than the Section page itself, the "all" page and the Outlet filter pages

### Requirement: The Articles page defaults to Le Devoir

When Published Articles come from at least two Outlets, `/{lang}/articles/` (the bare address) SHALL show only Le Devoir's Published Articles, in Elena's Order — not every Article. Every Published Article, across every Outlet, is shown instead at `/{lang}/articles/all/`.

#### Scenario: Landing on the Articles page

- **GIVEN** Published Articles from Le Devoir, Radio-Canada and CBC
- **WHEN** a Visitor opens `/fr/articles/`
- **THEN** only Le Devoir's Articles are listed, in Order, and the "Le Devoir" filter link is marked current

#### Scenario: Seeing every Article

- **GIVEN** Published Articles from Le Devoir, Radio-Canada and CBC
- **WHEN** a Visitor opens `/fr/articles/all/`
- **THEN** every Published Article is listed, in Order, and the "Tous"/"All" filter link is marked current

### Requirement: Outlet filter pages

When Published Articles come from at least two Outlets, each Outlet other than Le Devoir SHALL have a page at `/{lang}/articles/{outlet}/` that lists only that Outlet's Published Articles, in Elena's Order. Le Devoir has no separate `{outlet}` page: the bare address already serves it (see "The Articles page defaults to Le Devoir").

#### Scenario: Radio-Canada only

- **GIVEN** Published Articles from Le Devoir and Radio-Canada
- **WHEN** a Visitor opens `/fr/articles/radio-canada/`
- **THEN** only Radio-Canada Articles are listed, in Order, and the page title names Radio-Canada

### Requirement: Outlet path segment

An Outlet's `{outlet}` path segment SHALL be its name in lower case with accents removed, each run of characters other than `a`–`z` and `0`–`9` (spaces, apostrophes, punctuation, and letters such as ø or ß that have no unaccented form) replaced by one hyphen, and no hyphen at either end. The build SHALL fail when two differently written Outlet names give the same segment, or when a name gives an empty one.

#### Scenario: Names with spaces and punctuation

- **GIVEN** Outlets recorded as "Radio-Canada" and "L’Actualité" (neither is Le Devoir, which has no `{outlet}` page of its own)
- **WHEN** the site is built
- **THEN** their filter pages are `/{lang}/articles/radio-canada/` and `/{lang}/articles/l-actualite/`

#### Scenario: Two Outlets that would share a path

- **GIVEN** Articles from an Outlet recorded as "Écho" and another recorded as "Echo"
- **WHEN** the site is built
- **THEN** the build fails and names both Outlets

### Requirement: Outlet filter links

When Published Articles come from at least two Outlets, the Articles page and every Outlet filter page SHALL show filter links: one for all Articles (labelled in the page's Language), followed by one per Outlet in alphabetical order. The link for the current page is marked as current for assistive technology. The filter works without JavaScript.

#### Scenario: Filtering by link

- **GIVEN** a Visitor on `/en/articles/` (Le Devoir, the default) with JavaScript disabled
- **WHEN** they follow the "Radio-Canada" filter link
- **THEN** they land on `/en/articles/radio-canada/`, where that link is marked current and the "Le Devoir" link leads back to `/en/articles/`

#### Scenario: Single Outlet

- **GIVEN** every Published Article comes from one Outlet
- **WHEN** the site is built and a Visitor opens `/fr/articles/`
- **THEN** no filter links are shown, and no `/{lang}/articles/{outlet}/` page exists
