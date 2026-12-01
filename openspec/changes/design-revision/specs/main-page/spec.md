# Spec Delta

## ADDED Requirements

### Requirement: Portrait block links to the About page

The Main page's Portrait block SHALL be a Preview of the About page: the Portrait label, the Portrait heading, the first bio paragraph and the photo when one is recorded, followed by a "Read more →" link, labelled in the page's Language, to `/{lang}/about/`. Further bio paragraphs and the byline are shown only on the About page.

#### Scenario: Portrait Preview in English

- **GIVEN** the Portrait Text block has two bio paragraphs
- **WHEN** a Visitor opens `/en/`
- **THEN** the Portrait block shows the heading and the first paragraph only, followed by a "Read more →" link to `/en/about/`

## MODIFIED Requirements

### Requirement: Portrait and bio

The Main page SHALL show the portrait Text block's label, heading and first bio paragraph in the page's Language. When a portrait photo is recorded it is shown with alt text in that Language, with rounded corners and its own proportions; when none is recorded the part shows text only.

#### Scenario: No photo yet

- **GIVEN** the portrait Text block has no photo
- **WHEN** a Visitor opens `/fr/`
- **THEN** the heading and first bio paragraph are shown and no broken or empty image is rendered

#### Scenario: Photo recorded

- **GIVEN** the portrait Text block has a photo with alt text in all three Languages
- **WHEN** a Visitor opens `/it/`
- **THEN** the photo is shown with its Italian alt text

### Requirement: Collaborations

The Main page SHALL show the Collaborations Text block as a list in Elena's recorded order. Each item shows its Outlet name, her role in the page's Language and the years.

#### Scenario: Collaborations list

- **WHEN** a Visitor opens `/fr/`
- **THEN** a "Collaborations" list shows Radio-Canada, Le Devoir, ICI RDI, Festival Émergence, CHOQ Radio and CIBL in that order, each with its role, and with its years where recorded

### Requirement: Sections without content say "coming soon"

Each Section with no Published Entries (Radio, Télé, Balados, Web and Art for now) SHALL still have its block on the Main page with its heading and anchor, plus a short "coming soon" note in the page's Language and a link to its Section page. About has no block of its own: the Portrait block is its Preview.

#### Scenario: Empty Section in Italian

- **WHEN** a Visitor opens `/it/` and goes to `#tele`
- **THEN** they see the heading "TV", an Italian "coming soon" note and a link to `/it/tele/`, and no empty list

#### Scenario: Radio and Web blocks

- **WHEN** a Visitor opens `/fr/`
- **THEN** blocks with ids `radio` and `web` show the headings "Radio" and "Web", "En cours d'ajout." and links to `/fr/radio/` and `/fr/web/`, in nav order between Articles and Art
