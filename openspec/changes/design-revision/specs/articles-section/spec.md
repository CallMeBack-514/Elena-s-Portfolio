# Spec Delta

## MODIFIED Requirements

### Requirement: An Article Card leads to the Outlet

An Article SHALL have no detail page. Its Card links to the Outlet's page for that Article and opens it in a new tab, without giving that page access to ours. The Card shows a ↗ mark, and its accessible name says, in the page's Language, that it leads to the Outlet's site and opens in a new tab.

#### Scenario: Following an Article Card

- **GIVEN** a Published Article from Le Devoir
- **WHEN** a Visitor on `/en/articles/` activates its Card
- **THEN** a new tab opens on the Article's recorded Le Devoir address, and the original tab stays on `/en/articles/`

#### Scenario: Accessible name names the destination

- **WHEN** a Visitor using assistive technology reaches a Le Devoir Article's Card on `/fr/articles/`
- **THEN** its accessible name contains the Work title and says in French that the link opens the Le Devoir site in a new tab

#### Scenario: New-tab link does not expose the opener (invariant)

- **WHEN** every built page is inspected
- **THEN** every link that opens a new tab carries `rel` with `noopener`

#### Scenario: No Article detail pages (invariant)

- **WHEN** the built pages are listed
- **THEN** there is no page under `/{lang}/articles/` other than the Section page itself and the Outlet filter pages
