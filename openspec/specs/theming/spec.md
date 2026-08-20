# Spec: Theming & Design System

> CSS custom-property design tokens, dark/light mode, purposeful motion, and accessibility. Every component consumes tokens — zero hardcoded colors. The visual surface is the product; this spec is the contract for `globals.css`, the theme provider, and all UI primitives.

## ADDED Requirements

### Requirement: Design Tokens via CSS Custom Properties

SHALL all colors, spacing, typography, and radii be defined as CSS custom properties in `globals.css`. Components SHALL reference tokens, not hardcoded values.

#### Scenario: Token structure is complete

- GIVEN `globals.css`
- WHEN inspecting the token definitions
- THEN these tokens exist: `--background`, `--foreground`, `--card`, `--card-foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--destructive-foreground`, `--border`, `--input`, `--ring`, `--radius`

#### Scenario: Zero hardcoded colors in components

- GIVEN any component in `src/components`
- WHEN searching for hex colors, `rgb(`, or `hsl(` literals (outside `globals.css`)
- THEN zero results exist (all colors come from tokens)

#### Scenario: Spacing uses a 4px base scale

- GIVEN component styles
- THEN spacing values are multiples of 4px (4, 8, 12, 16, 24, 32, 48, 64)

---

### Requirement: Dark and Light Mode

SHALL the system support both dark and light color schemes. The default SHALL follow the user's system preference (`prefers-color-scheme`). Users SHALL be able to manually override and persist their choice.

#### Scenario: System preference detected on first visit

- **WHEN** a user visits with no saved preference
- **THEN** the theme matches `prefers-color-scheme` (dark if the OS is in dark mode, light otherwise)

#### Scenario: Manual toggle switches theme

- **WHEN** the user clicks the theme toggle in the navbar
- **THEN** the theme switches (dark ↔ light) immediately

#### Scenario: Preference persists across sessions

- **WHEN** the user selects dark mode, then closes and reopens the browser
- **THEN** the theme is still dark (persisted via `localStorage` key `valoric-theme`)

---

### Requirement: No Flash on Load

SHALL the theme be applied BEFORE React hydrates to prevent a flash of the wrong theme. A small inline script in `layout.tsx` SHALL handle this.

#### Scenario: No flash on dark-mode visit

- **WHEN** a user with dark preference loads the page
- **THEN** the first painted frame is dark (no visible flash of light theme)

#### Scenario: Inline script reads persisted preference

- GIVEN the inline script in `layout.tsx`
- WHEN it executes
- THEN it reads `valoric-theme` from localStorage and applies the `data-theme` attribute before hydration

---

### Requirement: Reduced Motion

SHALL all animations respect `prefers-reduced-motion: reduce`. When set, animations SHALL be disabled or reduced to opacity transitions only.

#### Scenario: Animations disabled under reduced motion

- **WHEN** the OS sets `prefers-reduced-motion: reduce`
- **THEN** motion-based animations (transform, scale, layout transitions) are disabled

#### Scenario: Opacity transitions are preserved

- **WHEN** reduced motion is active
- **THEN** simple opacity fades (e.g., modal open/close) still work as a non-motion alternative

---

### Requirement: WCAG AA Contrast Compliance

SHALL all color combinations meet WCAG AA contrast requirements (4.5:1 for normal text, 3:1 for large text) in both themes.

#### Scenario: Body text meets 4.5:1 in light mode

- GIVEN `--foreground` on `--background` in light theme
- THEN contrast ratio ≥ 4.5:1

#### Scenario: Body text meets 4.5:1 in dark mode

- GIVEN `--foreground` on `--background` in dark theme
- THEN contrast ratio ≥ 4.5:1

#### Scenario: Muted text meets its threshold

- GIVEN `--muted-foreground` on `--muted` or `--background`
- THEN contrast ratio meets the threshold for its text size

---

### Requirement: Accessible Focus Indicators

SHALL all interactive elements have visible focus rings using the `--ring` token. Focus MUST NOT be suppressed without an accessible alternative.

#### Scenario: Focus ring visible on keyboard navigation

- **WHEN** a user tabs to a button or input
- **THEN** a visible focus ring (styled with `--ring`) appears around the element

#### Scenario: `focus-visible` is used, not `focus`

- GIVEN a component with a focus style
- THEN the style uses `:focus-visible` so mouse clicks don't show a focus ring

---

### Requirement: Toast / Notification Feedback

SHALL async operations (generate, copy, export, error) surface feedback via a toast notification system.

#### Scenario: Success toast after copy

- **WHEN** the user clicks Copy
- **THEN** a "Copied to clipboard" toast appears and auto-dismisses within 3 seconds

#### Scenario: Error toast on failure

- **WHEN** a generation fails
- **THEN** an error toast with the message appears and is dismissible

#### Scenario: Toasts respect reduced motion

- **WHEN** reduced motion is active
- **THEN** the toast enter/exit animation is an opacity fade only

---

### Requirement: Skeleton Loaders and Empty States

SHALL loading states use skeleton loaders (not spinners) for content areas, and empty states SHALL be designed — never a blank space or fake data.

#### Scenario: Skeleton during compilation

- **WHEN** the machine is in `compiling`
- **THEN** the output panel shows a skeleton loader matching the shape of code output

#### Scenario: Designed empty state

- **WHEN** a list (projects, builds, kernels) has zero items
- **THEN** a designed empty state with an illustration/icon and a call-to-action is shown (not a blank space)

---

### Requirement: `cn()` Utility for Class Composition

SHALL a `cn()` utility exist (`src/lib/utils.ts`) that merges Tailwind classes with conditional logic and resolves conflicts (via `clsx` + `tailwind-merge`).

#### Scenario: Conditional classes work

- **WHEN** `cn("base", isActive && "active", isDisabled && "disabled")` is called
- THEN it returns `"base active"` when `isActive` is true and `isDisabled` is false

#### Scenario: Conflicting Tailwind classes resolve

- **WHEN** `cn("p-4", "p-8")` is called
- THEN it returns `"p-8"` (last-wins via tailwind-merge)
