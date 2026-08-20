# Spec: Generation UI

> The user-facing surface for both deterministic compilation and AI generation. Renders streaming output progressively, displays token usage and cost, supports cancel, and unifies the compile flow as an XState state machine (`idle → compiling → success | error`).

## ADDED Requirements

### Requirement: Unified Compile State Machine

SHALL the compile/generation flow be driven by an XState state machine with states `idle`, `compiling`, `success`, and `error`. This prevents double-submits and makes loading/error states explicit.

#### Scenario: Idle shows the generate button

- **WHEN** no compilation is in progress
- **THEN** the UI is in `idle` and the Generate button is enabled

#### Scenario: Submitting transitions to compiling

- **WHEN** the user clicks Generate
- **THEN** the machine transitions to `compiling`, the button is disabled, and a progress indicator is shown

#### Scenario: Double-submit is impossible

- **WHEN** the machine is in `compiling`
- **THEN** clicking Generate again has no effect (guard prevents re-entry)

#### Scenario: Success transitions with output

- **WHEN** compilation/generation completes
- **THEN** the machine transitions to `success` and the output panel shows the result

#### Scenario: Error transitions with message

- **WHEN** compilation/generation fails
- **THEN** the machine transitions to `error`, the error message is displayed, and the Generate button is re-enabled

---

### Requirement: Streaming Output Panel

SHALL the output panel render generated code progressively as tokens arrive, with syntax highlighting.

#### Scenario: Tokens appear progressively

- **WHEN** an AI generation stream is active
- **THEN** tokens are appended to the output panel as they arrive (not all at once on completion)

#### Scenario: Syntax highlighting applies

- **WHEN** code is rendered in the output panel
- **THEN** it is syntax-highlighted for the target language

#### Scenario: Partial output is preserved on cancel

- **WHEN** the user cancels mid-generation
- **THEN** the tokens rendered so far remain visible with a "Cancelled — partial result" marker

#### Scenario: Partial output is preserved on timeout

- **WHEN** the generation times out at 30s
- **THEN** the tokens rendered so far remain visible with a "Timed out — partial result" marker

---

### Requirement: Token and Cost Display

SHALL the UI display token usage and estimated cost after each generation, and show a live token counter during streaming.

#### Scenario: Final usage shown after completion

- **WHEN** generation completes
- **THEN** the panel shows input tokens, output tokens, and estimated cost in USD

#### Scenario: Live counter during streaming

- **WHEN** a stream is active
- **THEN** a live token/output counter increments as tokens arrive

#### Scenario: Cost estimate before generation (Pro)

- **WHEN** a Pro user is about to generate
- **THEN** an estimated cost is shown before they confirm

---

### Requirement: Cancel Control

SHALL the user be able to cancel an in-progress generation at any time before completion.

#### Scenario: Cancel button visible during generation

- **WHEN** the machine is in `compiling`
- **THEN** a Cancel button is visible and enabled

#### Scenario: Cancel stops the stream

- **WHEN** the user clicks Cancel
- **THEN** the SSE stream is aborted, the machine transitions to `success` (with partial output), and the Generate button is re-enabled

#### Scenario: Cancel is hidden when idle

- **WHEN** the machine is in `idle`, `success`, or `error`
- **THEN** no Cancel button is shown

---

### Requirement: Deterministic Compile Is Instant

SHALL deterministic (regex/pure-function) compilations render their output immediately without a streaming animation, since they complete in <100ms.

#### Scenario: Deterministic output appears at once

- **WHEN** the user generates via a deterministic kernel (e.g., SQL → TypeScript)
- **THEN** the full output appears in the panel immediately (no progressive token animation)

#### Scenario: AI generation streams

- **WHEN** the user generates via the AI path
- **THEN** the output streams token-by-token

---

### Requirement: Output Actions (Copy, Download, Export)

SHALL the output panel provide actions to copy to clipboard, download as a file, or export as a full project ZIP.

#### Scenario: Copy to clipboard

- **WHEN** the user clicks Copy
- **THEN** the generated code is copied to the clipboard and a "Copied" toast confirms it

#### Scenario: Download as file

- **WHEN** the user clicks Download
- **THEN** a file downloads with the correct extension for the target language

#### Scenario: Export as project ZIP

- **WHEN** the user clicks "Export Project" (full-stack pipelines)
- **THEN** a ZIP downloads containing the project scaffold (see Project Export spec)

---

### Requirement: Error Display Is Actionable

SHALL compilation/generation errors be displayed with a clear message and a recovery action, never a raw stack trace.

#### Scenario: Domain error shows friendly message

- **WHEN** compilation returns `Err({ _tag: "CycleDetected" })`
- **THEN** the UI shows "This pipeline has a circular dependency" with a "Edit pipeline" action

#### Scenario: Network error shows retry

- **WHEN** the AI generation fails due to a network error
- **THEN** the UI shows "Connection failed" with a "Retry" button

#### Scenario: Insufficient credits shows upgrade

- **WHEN** generation is rejected due to 0 credits
- **THEN** the UI shows "Out of credits" with an "Upgrade to Pro" action
