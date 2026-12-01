# Spec Delta

## ADDED Requirements

### Requirement: Home icon leads to the Main page

The nav SHALL start with a home icon linking to the Main page in the page's Language. Its accessible name is "Accueil", "Home" or "Home" in the page's Language. It shows a light accent pill behind it on hover, on keyboard focus, and on the Main page, where it is marked as the current page.

#### Scenario: Home from a Section page

- **GIVEN** a Visitor on `/en/these/`
- **WHEN** they activate the nav's "Home" icon
- **THEN** they land on `/en/`

#### Scenario: Home icon is current on the Main page

- **WHEN** a Visitor is on `/fr/`
- **THEN** the "Accueil" icon is marked as the current page for assistive technology, shows the pill, and no other nav link is marked current

### Requirement: Masthead name is plain text

The masthead name SHALL NOT be a link on any page. On the Main page it is the only level-1 heading; on every other page it is plain text, not a heading.

#### Scenario: Masthead on a Section page

- **WHEN** a Visitor opens `/it/articles/`
- **THEN** "Elena Meyer" in the masthead is neither a link nor a heading

### Requirement: Nav has a single thin rule

The nav SHALL be separated from the page by one thin rule under it, with no rule above it and no doubled line.

#### Scenario: One rule

- **WHEN** a Visitor opens `/fr/` on a wide screen
- **THEN** the nav bar has a bottom border and no top border or inset double line

## MODIFIED Requirements

### Requirement: Section nav links to the Section pages

Every Visitor-facing page SHALL have a nav labelled for assistive technology. After the home icon, it links to `/{lang}/articles/`, `/radio/`, `/tele/`, `/balados/`, `/web/`, `/these/`, `/art/` and `/about/` in that order, in the page's Language, and uses the accent colour. On a Section page that Section's link is marked as the current page; on one of its Outlet filter pages it is marked as the current location instead. The current link shows the light accent pill and no underline; hover and focus show the accent underline.

#### Scenario: Every nav link reaches its page (invariant)

- **WHEN** a Visitor follows each nav link on `/it/`
- **THEN** each lands on its Italian page with status 200

#### Scenario: Current Section is marked

- **WHEN** a Visitor is on `/fr/articles/`
- **THEN** the "Articles" nav link is marked as the current page for assistive technology and shows the pill, and no other nav link is marked current

#### Scenario: Outlet filter page marks the location

- **WHEN** a Visitor is on `/fr/articles/le-devoir/`
- **THEN** the "Articles" nav link is marked as the current location, not the current page, and no other nav link is marked current

#### Scenario: Nav order

- **WHEN** a Visitor views the nav on `/en/`
- **THEN** its links read Home, Articles, Radio, TV, Podcasts, Web, Thesis, Art, About in that order

## REMOVED Requirements

### Requirement: Masthead links to the Main page

**Reason**: The home icon in the nav replaces the masthead link home.
**Migration**: Use the nav's home icon (see "Home icon leads to the Main page").
