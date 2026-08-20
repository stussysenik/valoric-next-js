# Spec: Onboarding

> First-run experience that gets a new user to their first "aha moment" (a working build) in under 60 seconds. Interactive tutorial, curated sample schemas, keyboard shortcuts, progressive disclosure, and tooltips. Completion is tracked in the user profile.

## ADDED Requirements

### Requirement: First-Run Onboarding Modal

SHALL a first-run onboarding modal appear for users who have not completed onboarding. It provides a short interactive tutorial and can be skipped.

#### Scenario: Modal appears for new users

- **WHEN** a user for whom `onboarding_completed === false` visits the editor
- **THEN** the onboarding modal appears

#### Scenario: Modal does not reappear after completion

- **WHEN** a user with `onboarding_completed === true` visits the editor
- **THEN** the onboarding modal does not appear

#### Scenario: User can skip onboarding

- **WHEN** the user clicks "Skip" on the onboarding modal
- **THEN** the modal closes, `onboarding_completed` is set to `true`, and the editor is fully interactive

#### Scenario: Onboarding completion is persisted

- **WHEN** a user completes or skips onboarding
- **THEN** `onboarding_completed` is persisted (server-side in `profiles` for authenticated users, localStorage for anonymous)

---

### Requirement: Interactive Tutorial Steps

SHALL the onboarding tutorial walk through the core compile workflow in 3 steps, each demonstrating one action.

#### Scenario: Step 1 — Paste a schema

- **WHEN** the tutorial reaches step 1
- **THEN** a sample SQL schema is pre-loaded and the user is prompted to review it

#### Scenario: Step 2 — Choose output

- **WHEN** the tutorial reaches step 2
- **THEN** the user selects a target language and sees a preview of what each produces

#### Scenario: Step 3 — Generate and export

- **WHEN** the tutorial reaches step 3
- **THEN** the user clicks Generate, sees the output, and is shown the copy/download actions

#### Scenario: Tutorial advances on action

- **WHEN** the user completes the prompted action in a step
- **THEN** the tutorial advances to the next step automatically

---

### Requirement: Curated Sample Schemas

SHALL a "Try a Sample" control provide curated, ready-to-compile schemas so users can explore without authoring input.

#### Scenario: Sample selector exists

- **WHEN** the user opens the "Try a Sample" dropdown
- **THEN** at least 5 curated schemas are listed (e.g., Blog API, E-commerce, Auth System, Task Tracker, Social Feed)

#### Scenario: Selecting a sample loads it

- **WHEN** the user selects "Blog API"
- **THEN** the sample schema is loaded into the input panel and the user can immediately generate

#### Scenario: Samples cover multiple input types

- GIVEN the sample catalog
- THEN it includes at least one sample for SQL DDL, Prisma, JSON Schema, and OpenAPI

---

### Requirement: Keyboard Shortcut Overlay

SHALL a keyboard shortcut overlay be available, triggered by the `?` key, showing all available shortcuts.

#### Scenario: `?` opens the overlay

- **WHEN** the user presses `?` (outside a text input)
- **THEN** a shortcut overlay appears listing all keyboard shortcuts

#### Scenario: Overlay lists core shortcuts

- GIVEN the shortcut overlay
- THEN it includes at least: Generate, Copy, Toggle theme, Toggle live preview, New line, and any editor-specific shortcuts

#### Scenario: Overlay closes on Escape or `?`

- **WHEN** the overlay is open and the user presses Escape or `?` again
- **THEN** the overlay closes

---

### Requirement: Progressive Disclosure of Advanced Features

SHALL advanced features (custom nodes, process passes, kernel configuration) be hidden behind a "Show Advanced" toggle by default, so new users are not overwhelmed.

#### Scenario: Advanced features hidden by default

- **WHEN** a new user views the editor
- **THEN** custom-node and process-pass controls are hidden

#### Scenario: "Show Advanced" reveals them

- **WHEN** the user clicks "Show Advanced"
- **THEN** the advanced controls are revealed

---

### Requirement: Contextual Tooltips

SHALL tooltips explain compiler concepts (nodes, edges, stages, kernels) on hover/focus for users unfamiliar with the terminology.

#### Scenario: Kernel selector has a tooltip

- **WHEN** the user hovers the kernel selector
- **THEN** a tooltip explains "A kernel is a pre-built transformation template (SQL → TypeScript, Prisma → Zod, …)"

#### Scenario: Tooltips are accessible

- **WHEN** a user focuses the element via keyboard
- **THEN** the tooltip is shown (not just on mouse hover)
