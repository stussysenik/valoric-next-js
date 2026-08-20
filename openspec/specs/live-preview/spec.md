# Spec: Live Preview

> Real-time code preview that updates as the schema changes. Debounced regeneration, split-pane layout, diff view, and result caching. Transforms the tool from "click and wait" to "type and watch." Complies with the existing XState compile machine (Generation UI spec).

## ADDED Requirements

### Requirement: Debounced Live Regeneration

SHALL a "Live Preview" mode regenerate the output automatically when the schema input stops changing, without the user clicking Generate. Regeneration is debounced.

#### Scenario: Output updates after typing stops

- **WHEN** Live Preview is on and the user edits the schema, then pauses for the debounce window
- **THEN** the output regenerates automatically

#### Scenario: Debounce window prevents excessive regen

- **WHEN** the user types continuously
- **THEN** regeneration does not fire on every keystroke — it waits until typing stops (default 300ms debounce)

#### Scenario: Debounce is configurable

- GIVEN the live-preview settings
- THEN the debounce interval is adjustable (e.g., 150ms, 300ms, 500ms)

#### Scenario: Live Preview can be toggled off

- **WHEN** the user toggles Live Preview off
- **THEN** the output only updates when they manually click Generate

---

### Requirement: Split-Pane Layout

SHALL the editor support a split-pane layout with the schema input on one side and the live code preview on the other. The pane divider is resizable.

#### Scenario: Split-pane shows input and output simultaneously

- **WHEN** the user selects split-pane mode
- **THEN** the schema editor is on the left and the code preview is on the right

#### Scenario: Divider is resizable

- **WHEN** the user drags the pane divider
- **THEN** the two panes resize proportionally

#### Scenario: Coexists with node-graph view

- **WHEN** the user is in the node-graph editor view
- **THEN** split-pane is not forced (the two modes are switchable)

---

### Requirement: Result Caching

SHALL the system cache previous generation results so that unchanged schemas do not trigger redundant regeneration.

#### Scenario: Unchanged schema uses cache

- **WHEN** the schema has not changed since the last generation
- **THEN** the cached result is shown (no re-compilation)

#### Scenario: Changed schema busts cache

- **WHEN** the schema content changes (by content hash)
- **THEN** the cache is invalidated and regeneration runs

---

### Requirement: Diff View

SHALL the system show a visual diff between the current and previous generation results, highlighting what changed.

#### Scenario: Diff shows additions and removals

- **WHEN** the schema changes and the output differs from the previous run
- **THEN** the diff view highlights added lines (green) and removed lines (red)

#### Scenario: No diff when output is identical

- **WHEN** the schema change does not affect the output
- **THEN** a "No changes" indicator is shown instead of an empty diff

---

### Requirement: Syntax-Highlighted Preview

SHALL the live preview render generated code with syntax highlighting for the target language.

#### Scenario: Target language drives highlighting

- **WHEN** the target is TypeScript
- **THEN** the preview uses TypeScript syntax highlighting

#### Scenario: Switching language updates highlighting

- **WHEN** the user changes the target language
- **THEN** the preview re-highlights in the new language immediately

---

### Requirement: Regeneration Indicator

SHALL the UI show a regeneration count and a manual refresh control alongside the live preview.

#### Scenario: Regeneration count visible

- **WHEN** Live Preview has regenerated N times
- **THEN** a "Regenerated N times" indicator is shown

#### Scenario: Manual refresh forces regeneration

- **WHEN** the user clicks the manual refresh button
- **THEN** regeneration runs immediately (bypassing debounce and cache)

---

### Requirement: Performance Guardrails

SHALL live preview respect the compiler's determinism and not degrade the typing experience.

#### Scenario: Regeneration does not block typing

- **WHEN** a debounced regeneration is running
- **THEN** the schema input remains responsive (regeneration runs async, off the input path)

#### Scenario: Deterministic preview is instant

- **WHEN** the pipeline is deterministic (not AI)
- **THEN** regeneration completes in <100ms and the preview feels instantaneous
