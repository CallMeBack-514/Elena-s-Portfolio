# Spec Delta

## ADDED Requirements

### Requirement: About page shows the Portrait in full

The About page SHALL show, in the page's Language, the Portrait Text block in full (its heading, every bio paragraph, the byline, and the photo with alt text when one is recorded), with the Collaborations list beside it.

#### Scenario: About page in French

- **WHEN** a Visitor opens `/fr/about/`
- **THEN** the only level-1 heading is "À propos", followed by the Portrait heading, every French bio paragraph, the byline, and the Collaborations list including CIBL

#### Scenario: About without a photo

- **GIVEN** the Portrait Text block has no photo
- **WHEN** a Visitor opens `/en/about/`
- **THEN** the text and Collaborations are shown and no broken or empty image is rendered

## MODIFIED Requirements

### Requirement: A page for every Section

Each Section SHALL have its own page at `/{lang}/{section}/`, with the paths `articles`, `radio`, `tele`, `balados`, `web`, `these`, `art` and `about` in every Language. The page's only level-1 heading is the Section name in the page's Language.

#### Scenario: Section pages exist in every Language

- **WHEN** a Visitor requests `/it/articles/`, `/it/radio/`, `/it/tele/`, `/it/balados/`, `/it/web/`, `/it/these/`, `/it/art/` and `/it/about/`
- **THEN** each is served with status 200, and its only level-1 heading is "Articoli", "Radio", "TV", "Podcast", "Web", "Tesi", "Arte" or "Chi sono" respectively

### Requirement: Empty Section says "coming soon"

A Section page with no Published Entries SHALL show its heading and a short "coming soon" note in the page's Language, and no empty list. This applies to Radio, Télé, Balados, Web and Art until they have content; it does not apply to Thèse or About, which show their Text blocks.

#### Scenario: Télé before 2b-2

- **GIVEN** the Télé Section has no Published Entries
- **WHEN** a Visitor opens `/fr/tele/`
- **THEN** they see the heading "Télé" and "En cours d'ajout.", and no list

#### Scenario: Radio and Web

- **WHEN** a Visitor opens `/en/radio/` and `/en/web/`
- **THEN** each shows its heading ("Radio", "Web") and "Coming soon.", and no list
