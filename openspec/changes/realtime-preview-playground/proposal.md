# Proposal: Realtime Preview Playground

## Why

Currently, users must click "Compile" and wait for a full generation cycle to see results. World-class tools (v0, Cursor, Copilot) show results as you type. Valoric needs a live preview mode where generated code updates instantly as the schema changes, creating a tight feedback loop that feels magical.

## What Changes

- Add a "Live Preview" mode toggle in the editor toolbar
- Implement debounced regeneration (300ms after typing stops) using the existing compile pipeline
- Add syntax-highlighted code preview using `prism-react-renderer` or `shiki`
- Implement diff view showing what changed between regenerations
- Add split-pane layout: schema input on left, live code preview on right
- Support multiple output language tabs with instant switching
- Add a "regeneration count" indicator and manual refresh button
- Cache previous results to avoid redundant generation for unchanged schemas

## Capabilities

### New Capabilities

- `live-preview` — Real-time code preview with debounced regeneration and syntax highlighting
- `diff-view` — Visual diff between current and previous generation results
- `split-pane` — Resizable split-pane layout for simultaneous schema editing and code viewing

### Modified Capabilities

- `editor-layout` — Editor page must support split-pane mode alongside the node-graph view

## Impact

- **Dependencies**: Add `prism-react-renderer` or `shiki` for syntax highlighting, possibly `react-resizable-panels`
- **Components**: New `LivePreview`, `CodePanel`, `DiffView`, `SplitPane` components
- **Performance**: Debouncing prevents excessive LLM calls; caching avoids redundant work
- **UX**: Transforms the tool from "click and wait" to "type and watch"
