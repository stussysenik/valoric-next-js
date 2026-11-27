# valoric-next-js

Next.js 16 serves a one-page SQL-to-TypeScript compiler with a free tier and Stripe Pro.

**Reviewed 2026-11-27** · 2026-08-16 → 2026-08-20 · 7 commits

- **What it is** — App Router UI, domain model, compiler engine, Vitest suite, and semantic release
- **Focus** — Turns a schema into typed output without a sign-in wall
- **Learning outcome** — Paste SQL, inspect generated TypeScript, and export a download
- **Innovation** — The free path stays stateless while Stripe gates the Pro tier
- **Build** — 4 days, 7 commits

## Screenshots / evidence

No captured visual surface — no UI capture is committed; `public/` holds only default Next.js SVG icons

## Run

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run test
npm run test:ci
```

## Details

- Zustand, XState, Effect, and dnd-kit underpin the editor; Husky and commitlint gate commits
- The README is still the untouched create-next-app template, replaced here by the actual product scope
