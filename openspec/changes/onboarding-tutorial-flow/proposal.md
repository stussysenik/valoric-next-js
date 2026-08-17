# Proposal: Onboarding & Tutorial Flow

## Why

New users land on the editor and face a blank canvas with no guidance. World-class tools (Linear, Notion, Figma) have delightful onboarding that gets users to their first "aha moment" in under 60 seconds. Valoric's current experience assumes users understand node-graph compilers — a huge barrier to adoption.

## What Changes

- Add a first-run onboarding modal with 3-step interactive tutorial
- Step 1: "Paste a schema" — pre-loaded sample SQL that users can compile immediately
- Step 2: "Choose your output" — show language selector with preview of each
- Step 3: "Export or copy" — demonstrate the export/copy workflow
- Add a "Try a Sample" dropdown with 5+ curated schemas (Blog API, E-commerce, Auth System, etc.)
- Add keyboard shortcut overlay (triggered by `?` key) showing all available shortcuts
- Add progressive disclosure: advanced features (custom nodes, process passes) hidden behind "Show Advanced" toggle
- Add tooltip system for explaining compiler concepts (nodes, edges, stages)
- Track onboarding completion in user profile (skip if already completed)

## Capabilities

### New Capabilities

- `onboarding` — First-run interactive tutorial with progressive disclosure
- `samples` — Curated sample schemas for instant exploration
  - `shortcuts` — Keyboard shortcut overlay and discoverability

### Modified Capabilities

- `editor-toolbar` — Toolbar gains "Try Sample" and "Help" buttons

## Impact

- **Components**: New `OnboardingModal`, `SampleSelector`, `ShortcutOverlay`, `Tooltip` components
- **State**: Onboarding completion tracked in user profile (requires auth or localStorage fallback)
- **UX**: Dramatically reduces time-to-value for new users
- **Analytics**: Track onboarding completion rate and drop-off points
