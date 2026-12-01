# Spec Delta

## MODIFIED Requirements

### Requirement: Card content

Each Card SHALL show, in this order: a 3:2 image area, a kicker, the Entry's Work title, its Description in the page's Language, and its Outlet and date. When the Entry records a duration, the duration in minutes is shown after the date, in the page's Language. The kicker shows the Entry's own kicker in the page's Language when one is recorded, and the Section name otherwise.

#### Scenario: Article Card on the French Articles page

- **GIVEN** a Published Article from Le Devoir dated 2026-03-12 with no kicker recorded
- **WHEN** a Visitor opens `/fr/articles/`
- **THEN** its Card shows the image, the kicker "Articles", the Work title, the French Description, and "Le Devoir" with the date written in French

#### Scenario: Clip Card shows its duration

- **GIVEN** a Published Clip dated 2026-03-12 with a duration of 3 minutes
- **WHEN** its Card is shown on `/en/tele/`
- **THEN** its meta line reads the Outlet, the date written in English, and "3 min"

#### Scenario: Entry without a duration shows none

- **GIVEN** a Published Article with no duration recorded
- **WHEN** its Card is shown
- **THEN** its meta line shows the Outlet and date, with no duration
