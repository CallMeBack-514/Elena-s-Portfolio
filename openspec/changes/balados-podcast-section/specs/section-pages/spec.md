# Spec Delta

## MODIFIED Requirements

### Requirement: Entries are listed as Cards in Elena's Order

A Section page SHALL list every Published Entry of that Section as a Card, in
Elena's Order, with no limit on the count — except the Balados Section, whose
Published Shows are listed as the `balados-section` full-width block instead
of Cards (see `balados-section`).

#### Scenario: Order is respected

- **GIVEN** three Published Articles with Orders 1, 2 and 3, and dates that run
  in the opposite direction
- **WHEN** a Visitor opens `/en/articles/`
- **THEN** their Cards appear in Order 1, 2, 3, regardless of date

#### Scenario: Balados is the exception

- **GIVEN** the Published Shows "The Sleepwalker" and "Emergence"
- **WHEN** a Visitor opens `/fr/balados/`
- **THEN** neither appears as a Card; each is its own full-width block listing
  its Episodes
