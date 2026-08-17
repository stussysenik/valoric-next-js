# Spec: Theming

## ADDED Requirements

### Requirement: Dark/Light Mode

The system SHALL support both dark and light color schemes with system preference detection and manual override.

#### Scenario: System preference detection

- **WHEN** a user visits for the first time with no stored preference
- **THEN** the theme matches their OS `prefers-color-scheme` setting

#### Scenario: Manual toggle

- **WHEN** the user clicks the theme toggle button
- **THEN** the theme switches between dark and light, and the choice persists

#### Scenario: Persistence across sessions

- **WHEN** the user refreshes the page or returns later
- **THEN** their theme preference is restored from localStorage

### Requirement: Design Tokens

All visual properties SHALL be defined as CSS custom properties and consumed by components.

#### Scenario: Token-based colors

- **WHEN** viewing any component in dark mode
- **THEN** all colors use `var(--token)` references, no hardcoded hex values

#### Scenario: Consistent spacing

- **WHEN** components use padding/margin
- **THEN** they use Tailwind utilities mapped to token values

### Requirement: No Flash on Load

The system SHALL apply the theme before React hydrates.

#### Scenario: Dark mode first visit

- **WHEN** a user with dark system preference visits for the first time
- **THEN** the page renders in dark mode immediately with no flash of white

#### Scenario: Stored dark preference

- **WHEN** a user with stored dark preference revisits
- **THEN** the inline script applies `.dark` class before React mounts

### Requirement: Reduced Motion

All animations SHALL respect the `prefers-reduced-motion` media query.

#### Scenario: Reduced motion enabled

- **WHEN** the user has `prefers-reduced-motion: reduce` set in their OS
- **THEN** all animations are disabled or reduced to simple opacity transitions

#### Scenario: Normal motion

- **WHEN** `prefers-reduced-motion` is not set
- **THEN** animations play at full fidelity

### Requirement: WCAG AA Compliance

All text SHALL meet WCAG AA contrast requirements in both themes.

#### Scenario: Body text contrast

- **WHEN** viewing body text in either theme
- **THEN** the contrast ratio is at least 4.5:1 against its background

#### Scenario: Large text contrast

- **WHEN** viewing headings (18px+ bold, 24px+ regular)
- **THEN** the contrast ratio is at least 3:1 against its background
