# Design: Design System & Dark Mode

## Architecture

```
layout.tsx
└─ <ThemeProvider>           — Context + inline script for no-flash
   └─ <body className={theme}>
      └─ components use CSS vars via Tailwind @theme inline
```

## Key Decisions

### 1. CSS Custom Properties + Tailwind v4

Tailwind v4 supports `@theme inline` to map CSS vars to Tailwind utilities. This gives us `bg-background`, `text-foreground`, etc. that automatically adapt to theme.

### 2. No-Flash Inline Script

A small script in `<head>` runs before React:

```javascript
(function () {
  const stored = localStorage.getItem("valoric-theme");
  const prefers = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  document.documentElement.classList.add(stored || prefers);
})();
```

### 3. Token Structure

Single source of truth in `globals.css`:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222 47% 11%;
  --primary: 221 83% 53%;
  /* ... */
}
.dark {
  --background: 222 47% 7%;
  --foreground: 210 40% 98%;
  --primary: 217 91% 60%;
  /* ... */
}
```

### 4. Motion with framer-motion

- Page transitions: `AnimatePresence` + `motion.div`
- Node animations: subtle scale on hover, position transitions
- Reduced motion: `useReducedMotion()` hook disables animations

### 5. Toast System

Use `sonner` (lightweight, accessible, theme-aware). Placed inside ThemeProvider so toasts inherit theme.

## New Files

```
src/
├── app/globals.css          — Full token definitions (modified)
├── app/layout.tsx           — ThemeProvider wrapper (modified)
├── components/
│   ├── theme-provider.tsx   — Context + script
│   ├── theme-toggle.tsx     — Sun/moon toggle button
│   └── ui/
│       ├── skeleton.tsx     — Skeleton loader
│       └── toast.tsx        — Sonner wrapper (or use directly)
└── lib/
    └── hooks/
        └── use-theme.ts     — Theme state hook
```

## Migration Strategy

1. Define tokens in globals.css (light + dark)
2. Add ThemeProvider to layout
3. Migrate components one-by-one: replace `bg-white` → `bg-background`, `text-gray-900` → `text-foreground`
4. Add motion to page transitions and interactive elements
5. Add toast for async operations (save, compile, export)
