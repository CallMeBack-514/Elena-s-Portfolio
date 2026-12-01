# Spec Delta

## MODIFIED Requirements

### Requirement: Sections without content say "coming soon"

Each Section with no Published Entries (Télé and Art, as of this change)
SHALL still have its block on the Main page with its heading and anchor,
plus a short "coming soon" note in the page's Language and a link to its
Section page. Radio is no longer in this list: it has a Published Station
(Radio-Canada) even though two of its three Stations (CIBL, CKUT) have no
Appearances yet — see `radio-section`'s own "Station with no Appearances"
requirement for that per-Station state.

#### Scenario: Radio is no longer Section-level "coming soon"

- **GIVEN** the Published Station "Radio-Canada" with one Appearance
- **WHEN** a Visitor opens `/fr/` and goes to `#radio`
- **THEN** they see the heading "Radio" and every Published Station's block,
  not a Section-level "coming soon" note

### Requirement: One block per Section with its Preview

The Main page SHALL show one block per Section, in nav order, between the
portrait part and Contact. Each block has the Section's heading and anchor
id. A Section with Published Entries shows its Preview, which is its first
three Published Entries in Elena's Order, as Cards — except Balados and
Radio, whose Preview is every Published Show's / Station's own block (see
`balados-section` and `radio-section`), not Cards, with no three-item
limit. A link labelled "Tout voir →" in the page's Language leads to the
Section page.

#### Scenario: Radio Preview shows every Station

- **GIVEN** the Published Stations "Radio-Canada", "CIBL" and "CKUT"
- **WHEN** a Visitor opens `/en/` and goes to `#radio`
- **THEN** all three Stations' blocks are shown, none as a Card, followed by
  a "See all →" link to `/en/radio/`
