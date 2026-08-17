# Proposal: Design System & Dark Mode

## Why

The current UI uses light-theme-only Tailwind with ad-hoc styling. World-class developer tools (Linear, Raycast, Vercel) have impeccable dark mode, consistent spacing, subtle motion, and accessible contrast ratios. Valoric's UI needs to match this standard to be taken seriously by developers and to support long coding sessions (dark mode is non-dev-negotiable for dev tools).

## What Changes

- Implement CSS custom property-based design tokens (colors, spacing, radii, typography)
- Add dark/light mode with system preference detection and manual toggle
- Create a `ThemeProvider` context with persistence to localStorage
- Add `framer-motion` for purposeful micro-interactions (page transitions, node animations, button feedback)
- Implement consistent spacing scale (4px base unit) and typography hierarchy
- Add focus-visible styles, reduced-motion support, and WCAG AA contrast compliance
- Create a `cn()` utility that merges Tailwind classes with token-based styles
- Add skeleton loaders and empty states as first-class design patterns
- Implement toast/notification system for async operation feedback

## Capabilities

### New Capabilities

- `theming` — Dark/light mode with token-based design system, system preference detection, and persistence
- `motion` — Purposeful animations and micro-interactions using framer-motion
- `feedback` — Toast notifications, skeleton loaders, and empty states

### Modified Capabilities

- `ui-primitives` — All existing UI components must consume design tokens instead of hardcoded colors

## Impact

- **Dependencies**: Add `framer-motion`, possibly `@radix-ui/react-toast` or `sonner` for toasts
- **Components**: Every component needs token migration (button, card, badge, inputs)
- **Layout**: Root layout needs ThemeProvider wrapper
- **CSS**: globals.css needs full token definition (light + dark variants)
- **Editor**: React Flow nodes need dark theme variants
- **Performance**: Motion respects `prefers-reduced-motion`; no layout shift on theme toggle
