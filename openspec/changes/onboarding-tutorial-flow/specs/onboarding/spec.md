# Spec: Onboarding

## ADDED Requirements

### Requirement: First-Run Tutorial

The system SHALL present an interactive tutorial on first visit.

#### Scenario: First visit shows tutorial

- **WHEN** a new user visits the editor for the first time
- **THEN** a 3-step modal tutorial appears explaining paste → generate → export

#### Scenario: Skip tutorial

- **WHEN** the user clicks "Skip" on the tutorial
- **THEN** the tutorial is dismissed and marked as completed for future visits

#### Scenario: Complete tutorial

- **WHEN** the user completes all 3 tutorial steps
- **THEN** the tutorial is marked complete and a congratulatory message is shown

### Requirement: Sample Schemas

The system SHALL provide curated sample schemas for instant exploration.

#### Scenario: Load sample schema

- **WHEN** the user selects "Blog API" from the samples dropdown
- **THEN** a pre-built SQL schema is loaded into the input panel

#### Scenario: Generate from sample

- **WHEN** the user loads a sample and clicks "Generate"
- **THEN** the output shows idiomatic code for that sample

### Requirement: Keyboard Shortcut Overlay

The system SHALL display available keyboard shortcuts when the user presses `?`.

#### Scenario: Open shortcut overlay

- **WHEN** the user presses the `?` key
- **THEN** a modal appears listing all available keyboard shortcuts grouped by category

#### Scenario: Close shortcut overlay

- **WHEN** the user presses `Escape` or clicks outside the overlay
- **THEN** the shortcut overlay closes
