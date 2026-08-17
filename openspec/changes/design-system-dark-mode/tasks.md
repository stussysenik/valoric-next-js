# Tasks: Design System & Dark Mode

- [ ] Task: Define CSS custom property tokens
  - Acceptance: `globals.css` has full token set for `:root` (light) and `.dark` (dark) with all required color vars
  - Verify: Tokens accessible via `var(--background)` etc.
  - Files: `src/app/globals.css`

- [ ] Task: Create ThemeProvider component
  - Acceptance: `ThemeProvider` wraps app, detects system preference, persists choice, applies class to `<html>`
  - Verify: Toggle switches theme; persists after refresh; no flash on load
  - Files: `src/components/theme-provider.tsx`, `src/app/layout.tsx`

- [ ] Task: Add no-flash inline script to layout
  - Acceptance: Inline script in `layout.tsx` `<head>` applies theme class before React hydrates
  - Verify: No white flash when loading in dark mode (test with throttled network)
  - Files: `src/app/layout.tsx`

- [ ] Task: Create theme toggle button
  - Acceptance: Sun/moon icon button in navbar that toggles theme
  - Verify: Click toggles between dark/light; icon changes accordingly
  - Files: `src/components/theme-toggle.tsx`, `src/components/navbar.tsx`

- [ ] Task: Migrate existing components to tokens
  - All hardcoded colors replaced with token-based utilities (`bg-background`, `text-foreground`, etc.)
  - Verify: All components render correctly in both themes
  - Files: All files in `src/components/ui/`, `src/components/navbar.tsx`, `src/components/footer.tsx`

- [ ] Task: Add framer-motion animations
  - Acceptance: Page transitions use `AnimatePresence`; buttons have press scale; nodes have hover lift
  - Verify: Animations play on navigation; disabled with `prefers-reduced-motion`
  - Files: `src/app/(app)/layout.tsx`, `src/components/ui/button.tsx`, `src/components/editor/custom-nodes.tsx`

- [ ] Task: Add toast notification system
  - Acceptance: `sonner` Toaster placed in layout; toasts fired on save, compile, export actions
  - Verify: Toast appears on async success/failure; styled correctly in both themes
  - Files: `src/app/layout.tsx`, action handlers in toolbar/editor

- [ ] Task: Add skeleton loaders
  - Acceptance: `Skeleton` component exists; used in dashboard and editor loading states
  - Verify: Skeleton visible during data fetch; matches content dimensions
  - Files: `src/components/ui/skeleton.tsx`, `src/app/dashboard/page.tsx`

- [ ] Task: Verify WCAG AA contrast
  - Acceptance: All text/background combinations meet 4.5:1 ratio in both themes
  - Verify: Run axe-core or Lighthouse accessibility audit; no contrast failures
  - Files: N/A (verification task)
