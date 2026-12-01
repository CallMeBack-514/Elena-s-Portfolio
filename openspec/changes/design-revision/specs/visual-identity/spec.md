# Spec Delta

## Purpose

Gives every page one consistent look (accent colour, typefaces and their roles, rounded preview images, the block-label marker), so new Sections inherit it instead of restyling.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## ADDED Requirements

### Requirement: Accent colour

The accent colour SHALL be `#1f66ba` in the light theme and `#6ba3e8` in the dark theme. It is used for kickers, nav links, the Card title underline, block labels and the "Tout voir →" / "Read more →" links.

#### Scenario: Accent in each theme

- **WHEN** a Visitor opens `/fr/` in the light theme and then in the dark theme
- **THEN** the nav links and Card kickers are drawn in `#1f66ba` and then in `#6ba3e8` respectively

#### Scenario: Accent stays readable (invariant)

- **GIVEN** every Visitor-facing page in each theme
- **WHEN** the automated accessibility check runs
- **THEN** it reports no colour-contrast violation

### Requirement: Typefaces and their roles

Body text SHALL be set in Newsreader, and so SHALL the masthead name. Card titles, block and Section headings, the About heading, the chooser heading at the bare address and the Card placeholder monogram are set in Work Sans. Kickers, nav, labels and other interface text are set in Libre Franklin. No other typeface is loaded.

#### Scenario: Titles in Work Sans

- **WHEN** a Visitor opens `/en/`
- **THEN** a Card title and a block heading use Work Sans, the masthead name and a Card Description use Newsreader, and the nav links use Libre Franklin

#### Scenario: Libre Caslon Display is gone

- **WHEN** any Visitor-facing page is loaded
- **THEN** no Libre Caslon Display font file is requested and no style uses it

### Requirement: Rounded preview images

Every Card image area, including the placeholder, and the portrait photo SHALL have rounded corners, and the image never shows outside them, including while it scales on hover.

#### Scenario: Card image corners

- **WHEN** a Visitor hovers a Card with an image on `/fr/articles/`
- **THEN** its image area has a non-zero corner radius and clips the scaled image to it

### Requirement: Block labels carry an accent square

The Portrait and Collaborations labels and every block heading SHALL be preceded by a small square in the accent colour. The square is decorative and is not announced by assistive technology. Card kickers and nav items have no square.

#### Scenario: Square on block headings only

- **WHEN** a Visitor opens `/it/`
- **THEN** the Collaborations label and the Articles block heading each show an accent square before the text, the accessible name of each heading is its text alone, and no Card kicker or nav link shows a square
