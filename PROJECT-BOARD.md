# Project Board — Valoric

> Phased task breakdown derived from SPEC.md §9.
> Each task is independently grabbable. Order within a phase is a recommendation, not a hard dependency.

---

## Phase 2: Generate & Charge (Current Sprint)

### Auth & User

- [ ] Set up Supabase project and configure GitHub OAuth
- [ ] Implement auth middleware (protect /dashboard, /editor, /api routes)
- [ ] Create session management ( Supabase SSR cookies)
- [ ] Build onboarding flow (first login → create project)

### Compiler Integration

- [ ] Wire existing 12 pipelines to UI (replace demo data)
- [ ] Build Source input UI (text editor with schema validation)
- [ ] Implement build preview panel (syntax-highlighted output)
- [ ] Add ZIP download for builds
- [ ] Add copy-to-clipboard for individual files

### AI Generation

- [ ] Integrate Cerebras API (chat/completions endpoint)
- [ ] Build prompt template system (per-output-type prompts)
- [ ] Implement generation with validation + retry (3 attempts)
- [ ] Build Generation UI (prompt input → streaming output → preview)
- [ ] Add credit tracking (database table, middleware to check balance)

### Billing & Monetization

- [ ] Replace Stripe placeholder with real products (Free, Pro, Team)
- [ ] Implement Stripe Checkout (subscriptions + one-time)
- [ ] Build Stripe webhook handler (subscription lifecycle events)
- [ ] Implement credit system (grant on subscription, deduct on generation)
- [ ] Build billing page (invoices, payment method, usage)
- [ ] Add upgrade prompts (credit exhaustion, feature gates)

### Dashboard (Real Data)

- [ ] Replace mock data with real user data (projects, builds, usage)
- [ ] Build usage analytics (generations this month, credits remaining)
- [ ] Add project management (create, rename, delete, archive)
- [ ] Add build history (list of all generations per project)

### Landing Page

- [ ] Record/generate demo generation video (schema → code)
- [ ] Build hero section with live demo
- [ ] Add testimonials section (placeholder for now)
- [ ] Add comparison table (Valoric vs manual coding vs competitors)

---

## Phase 3: Team & Scale

### Organizations

- [ ] Organization CRUD (create, settings, members)
- [ ] Invite system (email invites, accept/decline flow)
- [ ] Role-based access control (owner, admin, member, viewer)
- [ ] Organization-level project listing
- [ ] Seat management (add/remove seats, billing impact)

### Collaboration

- [ ] Shared projects (org-wide visibility)
- [ ] Project-level permissions (who can generate, who can view)
- [ ] Activity feed (who generated what, when)
- [ ] Comments/notes on builds

### API & Integrations

- [ ] REST API for generation (POST /api/generate)
- [ ] API key management (create, revoke, rate limits)
- [ ] GitHub App (auto-generate on schema file change)
- [ ] Webhook system (build.completed, generation.failed)
- [ ] API documentation (OpenAPI spec + interactive docs)

### VS Code Extension

- [ ] Extension scaffold (TypeScript, VS Code Extension API)
- [ ] Generate from selection (highlight SQL → generate types)
- [ ] Sidebar view (project list, build history)
- [ ] Publish to VS Code Marketplace

---

## Phase 4: Marketplace & Enterprise

### Marketplace

- [ ] Pipeline submission system (creator uploads pipeline)
- [ ] Pipeline review workflow (quality gate before publish)
- [ ] Store browsing and search (category, popularity, rating)
- [ ] Purchase flow (one-time license, instant access)
- [ ] Revenue sharing (80/20 split, monthly payouts)
- [ ] Creator analytics (sales, usage, ratings)

### Enterprise

- [ ] White-label portal (custom domain, logo, colors)
- [ ] Client workspace management (agency creates client orgs)
- [ ] SAML SSO integration
- [ ] SLA monitoring and reporting
- [ ] Dedicated support channel (Intercom/Slack Connect)
- [ ] Self-hosted option (Docker image, license key)

---

## Phase 5: Platform

### Performance

- [ ] Compile engine to WebAssembly
- [ ] Benchmark and optimize pipeline execution
- [ ] Add caching layer for repeated compilations

### Multi-Framework

- [ ] Remix export target
- [ ] SvelteKit export target
- [ ] Nuxt export target
- [ ] Framework selection UI

### Plugin System

- [ ] Define node plugin API (input, process, output)
- [ ] Plugin registry (discover, install, configure)
- [ ] Plugin sandboxing (safe execution of user-contributed nodes)

### CLI

- [ ] CLI scaffold (Node.js, Commander.js)
- [ ] `valoric init` (create config file)
- [ ] `valoric generate <schema>` (run pipeline)
- [ ] `valoric login` (authenticate, store API key)
- [ ] `valoric deploy` (deploy build to Vercel)

---

## Cross-Cutting Concerns

### Quality & Testing

- [ ] E2E test suite (Playwright: auth → generate → download)
- [ ] Visual regression tests for generated output
- [ ] Load testing for generation endpoints
- [ ] Accessibility audit (WCAG 2.1 AA compliance)

### Observability

- [ ] Structured logging (JSON logs, correlation IDs)
- [ ] Error tracking (Sentry integration)
- [ ] Usage analytics (generation volume, latency, errors)
- [ ] Business analytics (MRR, conversion, churn)

### Security

- [ ] Input sanitization (prevent injection in schemas/prompts)
- [ ] Rate limiting (per-user, per-organization, per-IP)
- [ ] Content Security Policy headers
- [ ] Dependency audit (automated, CI-integrated)
- [ ] Secrets rotation (API keys, DB credentials)
