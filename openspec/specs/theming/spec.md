# Spec: Theming

## Requirements

### FR1: Dark/Light Mode

The system SHALL support both dark and light color schemes. The default SHALL follow the user's system preference (`prefers-color-scheme`). Users SHALL be able to manually override and persist their choice.

### FR2: Design Tokens

All colors, spacing, typography, and radii SHALL be defined as CSS custom properties in `globals.css`. Components SHALL reference tokens, not hardcoded values.

### FR3: Token Structure

Tokens SHALL include:

- `--background`, `--foreground` — page-level colors
- `--card`, `--card-foreground` — card surfaces
- `--primary`, `--primary-foreground` — brand/action colors
- `--secondary`, `--secondary-foreground` — supporting colors
- `--muted`, `--muted-foreground` — subtle backgrounds/text
- `--accent`, `--accent-foreground` — hover/focus states
- `--destructive`, `--destructive-foreground` — error/danger
- `--border`, `--input`, `--ring` — borders and focus rings
- `--radius` — border radius scale

### FR4: No Flash on Load

The system SHALL apply the theme BEFORE React hydrates to prevent flash of wrong theme. A small inline script in `layout.tsx` SHALL handle this.

### FR5: Theme Persistence

User theme preference SHALL persist across sessions (localStorage key: `valoric-theme`).

### FR6: Reduced Motion

All animations SHALL respect `prefers-reduced-motion: reduce`. When set, animations SHALL be disabled or reduced to opacity transitions only.

### FR7: WCAG AA Compliance

All color combinations SHALL meet WCAG AA contrast requirements (4.5:1 for normal text, 3:1 for large text) in both themes.

## Acceptance Criteria

- [ ] Toggle between dark/light mode from navbar
- [ ] Theme persists after page refresh
- [ ] No flash of wrong theme on initial load
- [ ] System preference detected on first visit
- [ ] All text meets WCAG AA contrast in both themes
- [ ] Animations disabled when `prefers-reduced-motion` is set
- [ ] All components use zero hardcoded colors (token-only)
