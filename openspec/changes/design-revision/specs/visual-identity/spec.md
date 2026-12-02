# Spec Delta

## Purpose

Gives every page one consistent look (accent colour, typefaces and their roles, rounded preview images, the block-label marker), so new Sections inherit it instead of restyling.

Scenarios marked **(invariant)** are promoted to `tests/invariants/` during
`/sdd-build`.

## ADDED Requirements

### Requirement: Accent colour

The site is light-only (the theme toggle is gone). The accent colour SHALL be `#d2735ddb`, used for the Home nav link, Card kickers, block labels, the Card title underline and the "Tout voir →" / "Read more →" links. Other nav links stay ink-coloured text, picking up the accent only as an underline on hover or when current. `--accent-media` (`#1f66ba`) is a separate token reserved for the Main page's duotone photo tint — not reused as a text or link colour.

#### Scenario: Accent on kickers and labels

- **WHEN** a Visitor opens `/fr/`
- **THEN** the Home nav link, Card kickers and block labels are drawn in `#d2735ddb`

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
