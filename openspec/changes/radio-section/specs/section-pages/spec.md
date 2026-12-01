# Spec Delta

## MODIFIED Requirements

### Requirement: Entries are listed as Cards in Elena's Order

Every Section page SHALL list its Published Entries as Cards, in Elena's
Order, except Balados and Radio, whose Entries are listed as their own
full-width block (`balados-section`, `radio-section`) instead of Cards.
Every other requirement — Published-only, Elena's Order, "coming soon" when
empty, phone-readable — stays as it is and continues to apply to Radio too.

#### Scenario: Radio Section page lists Stations, not Cards

- **GIVEN** the Published Stations "Radio-Canada", "CIBL" and "CKUT"
- **WHEN** a Visitor opens `/fr/radio/`
- **THEN** each Station's block is shown and no Card grid appears on that
  page
