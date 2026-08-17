# Spec: Live Preview

## ADDED Requirements

### Requirement: Live Preview Mode

The system SHALL provide a live preview mode where generated code updates as the schema changes.

#### Scenario: Enable live preview

- **WHEN** the user toggles "Live Preview" in the toolbar
- **THEN** the output panel updates automatically 300ms after the user stops typing

#### Scenario: Disable live preview

- **WHEN** the user toggles "Live Preview" off
- **THEN** code is only generated when they manually click "Generate"

### Requirement: Syntax Highlighting

Generated code SHALL be displayed with syntax highlighting appropriate to the target language.

#### Scenario: TypeScript highlighting

- **WHEN** the output language is TypeScript
- **THEN** keywords, types, strings, and comments are colored appropriately

#### Scenario: Language switch

- **WHEN** the user switches the target language
- **THEN** the syntax highlighting updates to match the new language

### Requirement: Split Pane Layout

The editor SHALL support a split-pane layout with schema input on the left and code preview on the right.

#### Scenario: Resize panes

- **WHEN** the user drags the divider between panes
- **THEN** both panes resize accordingly and the divider position persists during the session

#### Scenario: Toggle pane view

- **WHEN** the user clicks "Show Graph" or "Show Preview"
- **THEN** the right pane switches between node-graph view and code preview

### Requirement: Diff View

The system SHALL show a visual diff between the current and previous generation results.

#### Scenario: View diff after regeneration

- **WHEN** the schema changes and code regenerates
- **THEN** added lines are highlighted green and removed lines red

#### Scenario: Diff clears on full reset

- **WHEN** the user clears the schema and starts fresh
- **THEN** the diff view shows all lines as new (full green)
