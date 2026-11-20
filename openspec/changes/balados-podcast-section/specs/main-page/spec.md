# Spec Delta

## MODIFIED Requirements

### Requirement: Sections without content say "coming soon"

Each Section with no Published Entries (Télé and Art, as of this change) SHALL
still have its block on the Main page with its heading and anchor, plus a
short "coming soon" note in the page's Language and a link to its Section
page.

#### Scenario: Empty Section in Italian

- **WHEN** a Visitor opens `/it/` and goes to `#tele`
- **THEN** they see the heading "TV", an Italian "coming soon" note and a link
  to `/it/tele/`, and no empty list

#### Scenario: Balados is no longer empty

- **GIVEN** the Published Shows "The Sleepwalker" and "Emergence"
- **WHEN** a Visitor opens `/fr/` and goes to `#balados`
- **THEN** they see the heading "Balados" and both Shows' blocks, each listing
  its Episodes, not a "coming soon" note

### Requirement: One block per Section with its Preview

The Main page SHALL show one block per Section, in nav order, between the
portrait part and Contact. Each block has the Section's heading and anchor id.
A Section with Published Entries shows its Preview, which is its first three
Published Entries in Elena's Order, as Cards — except Balados, whose Preview
is every Published Show's `balados-section` block (see `balados-section`,
its Episode list included), not Cards, with no three-item limit. A link
labelled "Tout voir →" in the page's Language leads to the Section page.

#### Scenario: Articles Preview in French

- **GIVEN** five Published Articles with Orders 1 to 5
- **WHEN** a Visitor opens `/fr/` and goes to `#articles`
- **THEN** the Articles block shows the Cards for Orders 1, 2 and 3 only,
  followed by a "Tout voir →" link to `/fr/articles/`

#### Scenario: Fewer than three Entries

- **GIVEN** a Section with exactly one Published Entry
- **WHEN** a Visitor opens the Main page
- **THEN** that block shows one Card and its "Tout voir →" link, and no empty
  slots

#### Scenario: Balados Preview shows every Show, with its Episodes

- **GIVEN** the Published Shows "The Sleepwalker" and "Emergence"
- **WHEN** a Visitor opens `/en/` and goes to `#balados`
- **THEN** both Shows' blocks are shown listing their Episodes, neither as a
  Card, followed by a "Tout voir →" link to `/en/balados/`
