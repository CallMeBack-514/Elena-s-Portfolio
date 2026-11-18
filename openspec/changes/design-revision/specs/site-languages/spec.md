# Spec Delta

## ADDED Requirements

### Requirement: Bare address shows a loading screen, not the language list, when JavaScript runs

When JavaScript runs, `/` SHALL never paint the language list. Until the redirect, it shows a loading screen with Elena's name and three small accent dots, which do not animate when the device asks for reduced motion. The redirect is not delayed on purpose. Without JavaScript the page is unchanged.

#### Scenario: No flash of the language list (invariant)

- **GIVEN** a browser with JavaScript enabled
- **WHEN** the Visitor opens `/`
- **THEN** the language list is never visible before they land on their Language's Main page

#### Scenario: Redirect never strands the Visitor

- **GIVEN** a browser with JavaScript enabled where the redirect script fails to load
- **WHEN** the Visitor opens `/` and waits 3 seconds
- **THEN** the loading screen is replaced by the language list, and each link works

#### Scenario: Loading screen is not shown without JavaScript

- **GIVEN** a browser with JavaScript disabled
- **WHEN** the Visitor opens `/`
- **THEN** the language list is visible and no loading screen is shown

## MODIFIED Requirements

### Requirement: Bare address picks the Visitor's Language

A request to `/` SHALL send the Visitor to the first of their browser's preferred languages that is French, English or Italian, matched on the primary language subtag, and to `/fr/` when none matches. The redirect happens as soon as the page starts, with no added delay.

#### Scenario: English browser

- **GIVEN** a browser whose preferred languages are `en-CA, fr`
- **WHEN** the Visitor opens `/`
- **THEN** they land on `/en/`

#### Scenario: Unsupported browser language

- **GIVEN** a browser whose only preferred language is `de-DE`
- **WHEN** the Visitor opens `/`
- **THEN** they land on `/fr/`

#### Scenario: No script

- **GIVEN** a browser with JavaScript disabled
- **WHEN** the Visitor opens `/`
- **THEN** the page shows a link to each of `/fr/`, `/en/` and `/it/`
