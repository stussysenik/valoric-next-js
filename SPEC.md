# SPEC.md — Valoric Product Specification

> Investor-grade spec for Valoric: a platform that generates full-stack applications from schemas and specs.
> Status: `v1.0-draft` | Owner: Engineering | Updated: 2026-08-17

---

## 1. Vision

Valoric is the **application generation platform**. Developers describe what they want (schema, spec, or natural language), and Valoric produces production-ready code. Not snippets. Not boilerplate. Complete, runnable applications.

**The pitch**: "Describe your app. Get a full-stack codebase in seconds."

**The reality**: Valoric transforms structured input (SQL DDL, Prisma schemas, JSON Schema, OpenAPI specs, GraphQL schemas) into deployable application code through deterministic compiler pipelines. For unstructured input (natural language), Valoric uses LLM generation with constrained output to produce the same result.

---

## 2. Customer Segments

### Segment A: Indie Developers (B2C, $0–$50/mo)

- **Who**: Solo devs, side-project hackers, learners
- **Pain**: "I know what I want to build but boilerplate kills my momentum"
- **Willingness to pay**: Low. Needs a generous free tier.
- **Acquisition**: GitHub, Twitter, HackerNews, word-of-mouth
- **Key features**: Free pipelines, AI generations (freemium credits), ZIP download, quickstart templates

### Segment B: Development Teams (B2B, $50–$500/mo per seat)

- **Who**: Engineering teams at startups and mid-size companies
- **Pain**: "We rebuild the same CRUD/auth/boilerplate for every new service"
- **Willingness to pay**: Medium. Pays for speed and consistency.
- **Acquisition**: Team word-of-mouth, GitHub presence, technical blog
- **Key features**: Shared pipelines, team projects, private templates, API access, version history, SSO

### Segment C: Agencies (B2B, $200–$2000/mo per seat)

- **Who**: Web dev agencies, consultancies, dev shops
- **Pain**: "Every project starts from scratch. Margins are squeezed by setup time"
- **Willingness to pay**: High. Pays for margin expansion and speed-to-first-commit.
- **Acquisition**: Agency networks, direct sales, case studies
- **Key features**: White-label, client workspaces, custom pipeline branding, SLA, dedicated support, bulk pricing

### Segment D: Startups (B2B, $100–$1000/mo per seat)

- **Who**: VC-backed startups, YC companies, accelerators
- **Pain**: "We need to ship fast and iterate faster. Every hour of boilerplate is an hour not talking to users"
- **Willingness to pay**: Medium-High. Pays for velocity.
- **Acquisition**: VC networks, YC/accelerator partnerships, integrations
- **Key features**: Rapid prototyping, export-to-framework (Next.js, Remix, SvelteKit), CI/CD integration, team growth scaling

---

## 3. Value Proposition Hierarchy

| Priority | Value                                      | Delivered By                                         |
| -------- | ------------------------------------------ | ---------------------------------------------------- |
| P0       | Generate code from schema                  | Compiler engine + 12+ pipelines                      |
| P0       | Generate code from natural language        | AI generation (Cerebras LLM)                         |
| P0       | Download runnable code                     | Build export (ZIP)                                   |
| P1       | Generate full-stack apps (not just types)  | Multi-output pipelines (frontend + backend + schema) |
| P1       | One-click deploy to Vercel/Netlify/Railway | Deploy integration                                   |
| P1       | Team collaboration                         | Organizations, shared projects                       |
| P2       | Custom pipeline builder                    | Visual node editor                                   |
| P2       | Marketplace for pipelines                  | Store + licensing                                    |
| P2       | API for programmatic generation            | REST/GraphQL API                                     |
| P3       | White-label for agencies                   | Custom branding, client portals                      |
| P3       | Self-hosted option                         | Enterprise license                                   |

---

## 4. Core Product Features

### 4.1 Compiler Engine (P0)

The deterministic generation core. Takes a Source + Pipeline → produces a Build.

**Pipeline structure**:

1. **Input Stage**: Parse and validate the Source. Normalize to internal IR (intermediate representation).
2. **Process Stage**: Transform IR through type mapping, optimization, format conversion.
3. **Output Stage**: Emit code in target language/framework. Apply conventions (naming, structure, style).

**Current pipelines (12)**:

| #   | Pipeline                  | Input          | Output                   |
| --- | ------------------------- | -------------- | ------------------------ |
| 1   | SQL → TypeScript          | SQL DDL        | TS interfaces + types    |
| 2   | Prisma → Zod              | Prisma schema  | Zod validation schemas   |
| 3   | JSON Schema → TS          | JSON Schema    | TS types + guards        |
| 4   | OpenAPI → Client          | OpenAPI spec   | Typed API client         |
| 5   | GraphQL → TS              | GraphQL schema | Typed hooks + types      |
| 6   | Prisma → React Components | Prisma schema  | CRUD UI components       |
| 7   | SQL → Prisma              | SQL DDL        | Prisma schema            |
| 8   | OpenAPI → Server          | OpenAPI spec   | Server boilerplate       |
| 9   | Prisma → API Routes       | Prisma schema  | Next.js API routes       |
| 10  | JSON Schema → Forms       | JSON Schema    | React form components    |
| 11  | SQL → Drizzle             | SQL DDL        | Drizzle ORM schema       |
| 12  | Prisma → TRPC             | Prisma schema  | tRPC router + procedures |

**Pipeline extensibility**: Users can compose custom pipelines via the visual node editor. Each node is a pure function (IR → IR). The engine handles topological sorting and parallel execution where possible.

### 4.2 AI Generation (P0)

LLM-powered generation for unstructured input.

**Flow**:

1. User enters a natural-language prompt describing desired output
2. System enriches prompt with context (target framework, conventions, project history)
3. Cerebras LLM generates structured output
4. Output is validated against expected schema
5. If validation fails, retry with error feedback (up to 3 attempts)
6. On success, output is formatted as a Build

**Constraints**:

- Output must be syntactically valid code
- Output must pass linting (auto-formatted)
- Output must include all requested components
- Token budget per generation: 8K input / 16K output (adjustable by plan)

**Pricing model**: AI generations consume credits. Free tier: 50 credits/mo. Pro: 500 credits/mo. Team: 2000 credits/mo per seat.

### 4.3 Build Export (P0)

Every generation produces a Build — an immutable, downloadable artifact.

**Export formats**:

- ZIP (default): Complete project structure ready to `npm install && npm run dev`
- GitHub push: Create repo or commit to existing repo
- Vercel deploy: One-click deploy from the build

**Build contents** (for full-stack pipelines):

```
/app
  /api          # Backend routes
  /components   # UI components
  /lib          # Utilities, clients
  /pages or /app-router  # Next.js routes
/prisma or /db  # Schema files
package.json    # Dependencies resolved
tsconfig.json   # Strict TS config
README.md       # Setup instructions
```

### 4.4 Store & Marketplace (P1)

Where users discover and acquire premium pipelines and templates.

**Product types**:

- **Premium Pipelines**: $5–$50 one-time, specialized generation pipelines
- **Templates**: $20–$200 one-time, full project scaffolds (SaaS starter, e-commerce, blog)
- **Credit Packs**: $10–$100, bulk AI generation credits

**Revenue split**: 80/20 (creator/platform) for community-contributed pipelines.

### 4.5 Team & Organization (P1)

B2B features for teams.

- **Organizations**: Create/manage teams
- **Shared Projects**: Org-wide project access
- **Role-based access**: owner, admin, member, viewer
- **Audit log**: Who generated what, when
- **SSO/SAML**: Enterprise tier only

### 4.6 Visual Pipeline Editor (P2)

React Flow-based node editor for building custom pipelines.

- Drag-and-drop nodes (Input, Process, Output)
- Visual edge connections (data flow)
- Live preview of transformation at each node
- Save and share custom pipelines
- Export pipeline as JSON schema

### 4.7 API & Integrations (P2)

Programmatic access for power users and CI/CD.

- REST API for generation
- GitHub App (auto-generate on schema change)
- VS Code Extension (generate from editor)
- CLI tool (`valoric generate <schema>`)
- Webhook events (build.completed, generation.failed)

---

## 5. User Journey

### 5.1 Free Tier (Indie Dev)

1. Lands on homepage → sees demo generation
2. Clicks "Start Building" → GitHub OAuth signup
3. Lands on Dashboard → empty state with "New Project"
4. Creates Project → selects "SQL → TypeScript"
5. Pastes SQL DDL → clicks "Generate"
6. Compiler produces TypeScript interfaces
7. Downloads ZIP or copies code
8. AI generations: tries natural language → gets full-stack output
9. Hits credit limit → upgrade prompt to Pro

### 5.2 Pro Tier (Indie Dev, Power User)

1. Pays $29/mo via Stripe
2. Gets 500 AI credits/mo, unlimited deterministic builds
3. Access to premium pipelines
4. Private projects
5. API access
6. Priority generation queue

### 5.3 Team Tier (B2B)

1. Org owner creates Organization
2. Invites team members via email
3. Assigns seats (billed monthly per seat, $49/seat/mo)
4. Team shares projects and pipelines
5. Admin manages access and billing
6. Org gets 2000 AI credits/seat/mo
7. SAML SSO available

### 5.4 Agency Tier (B2B)

1. Custom pricing ($200–$2000/mo)
2. White-label portal for clients
3. Client workspaces (isolated)
4. Custom pipeline branding
5. SLA (99.9% uptime, 1hr response)
6. Dedicated support channel
7. Bulk generation pricing

---

## 6. Technical Architecture

### 6.1 Frontend

- **Framework**: Next.js 16 (App Router) + React 19
- **Styling**: Tailwind CSS + shadcn/ui components
- **State**: Zustand (client) + React Server Components (server)
- **Visual editor**: React Flow
- **Auth**: Supabase Auth (GitHub OAuth + magic link)

### 6.2 Backend

- **API**: Next.js Route Handlers
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Prisma
- **Queue**: In-memory (v1) → Upstash Redis (v2)
- **Storage**: Supabase Storage (builds, exports)
- **LLM**: Cerebras (primary) → OpenAI (fallback)

### 6.3 Compiler

- **Runtime**: Client-side (browser) for deterministic pipelines
- **Future**: WebAssembly for performance
- **Execution**: Topological sort → parallel stage execution
- **Extensibility**: Plugin system for custom nodes

### 6.4 Infrastructure

- **Hosting**: Vercel (edge functions for low-latency)
- **CI/CD**: GitHub Actions
- **Monitoring**: Vercel Analytics + Sentry
- **Logging**: Axiom or Datadog
- **Release**: semantic-release (conventional commits)

---

## 7. Billing & Monetization

### 7.1 Pricing Tiers

| Tier       | Price       | AI Credits   | Pipelines         | Team | API | Support   |
| ---------- | ----------- | ------------ | ----------------- | ---- | --- | --------- |
| Free       | $0          | 50/mo        | 3 free            | —    | —   | Community |
| Pro        | $29/mo      | 500/mo       | All premium       | —    | ✓   | Email     |
| Team       | $49/seat/mo | 2000/seat/mo | All + custom      | ✓    | ✓   | Priority  |
| Agency     | Custom      | Custom       | All + white-label | ✓    | ✓   | Dedicated |
| Enterprise | Custom      | Custom       | All + self-hosted | ✓    | ✓   | 24/7      |

### 7.2 Payment Processing

- **Stripe** for subscriptions and one-time purchases
- **Lemon Squeezy** as backup/secondary (global tax handling)
- **Invoicing** for Agency/Enterprise (Stripe Billing)

### 7.3 Credit System

- 1 AI generation = 1 credit (base)
- Complex generations (full-stack) = 5 credits
- Credits reset monthly (unused credits don't roll over)
- Credit packs available for purchase (100 credits = $10)

---

## 8. Metrics & Success Criteria

### 8.1 North Star Metric

**Weekly Active Generations (WAG)**: Number of successful builds+generations per week across all users.

### 8.2 KPIs

| Metric                    | Target (6mo) | Target (12mo) |
| ------------------------- | ------------ | ------------- |
| Registered users          | 5,000        | 25,000        |
| Weekly active users       | 1,500        | 10,000        |
| Weekly active generations | 5,000        | 40,000        |
| Paid conversions          | 250          | 2,000         |
| MRR                       | $10K         | $100K         |
| Team accounts             | 20           | 200           |
| Agency accounts           | 5            | 50            |

### 8.3 Technical SLIs

- Generation latency (deterministic): < 2s p95
- Generation latency (AI): < 15s p95
- Build success rate: > 98%
- API uptime: 99.9%
- Error rate: < 0.5%

---

## 9. Milestones & Phasing

### Phase 1: Foundation (Current)

- ✅ Compiler engine with 12 pipelines
- ✅ Visual node editor
- ✅ Storefront (placeholder)
- ✅ Stripe checkout (placeholder)
- ✅ Dashboard (mock data)
- 🔄 Semantic release + conventional commits
- 🔄 Domain model (CONTEXT.md)
- 🔄 Product spec (SPEC.md)

### Phase 2: Generate & Charge (Next)

- Wire real Stripe products (replace placeholders)
- Implement credit system
- AI generation endpoint (Cerebras integration)
- Build export (ZIP download)
- Auth (Supabase GitHub OAuth)
- Dashboard with real data
- Landing page polish

### Phase 3: Team & Scale

- Organizations and team projects
- Role-based access control
- API for programmatic generation
- GitHub App integration
- VS Code extension
- Usage analytics and metering

### Phase 4: Marketplace & Enterprise

- Pipeline marketplace (user-contributed)
- Revenue sharing for creators
- White-label for agencies
- Self-hosted enterprise option
- SSO/SAML
- SLA commitments

### Phase 5: Platform

- WebAssembly compiler runtime
- Multi-framework export (Remix, SvelteKit, Nuxt)
- Plugin system for custom nodes
- CLI tool
- Webhook events
- Advanced team analytics

---

## 10. Risks & Mitigations

| Risk                                | Likelihood | Impact | Mitigation                                                                |
| ----------------------------------- | ---------- | ------ | ------------------------------------------------------------------------- |
| LLM output quality inconsistent     | High       | High   | Constrained prompts, validation, retry logic, user feedback loop          |
| Deterministic pipelines too limited | Medium     | High   | Visual editor + plugin system for extensibility                           |
| AI generation cost exceeds revenue  | Medium     | High   | Credit system, plan limits, efficient prompting, model tiering            |
| Competitors (v0, Lovable, Replit)   | High       | Medium | Focus on schema-first generation (defensible niche), quality over breadth |
| Free tier abuse                     | Medium     | Medium | Rate limiting, CAPTCHA, credit caps, usage monitoring                     |
| B2B sales cycle too long            | Medium     | Medium | Self-serve first, product-led growth, inbound marketing                   |

---

## 11. Open Decisions

1. **Schema format**: Default to Prisma? Or support all equally? → Leaning: Prisma first-class, others equal
2. **AI provider**: Cerebras primary? Or multi-model (Cerebras + OpenAI + Anthropic)? → Leaning: Cerebras primary, OpenAI fallback
3. **Deploy targets**: Vercel first? Or multi-cloud? → Leaning: Vercel first, Railway/Netlify next
4. **Billing model**: Usage-based vs subscription vs hybrid? → Leaning: Hybrid (subscription + credits)
5. **White-label timing**: Phase 4 or earlier? → Phase 4 (enterprise revenue justifies investment)

---

## Appendix A: Glossary

See [CONTEXT.md](./CONTEXT.md) for the full domain model and ubiquitous language.

## Appendix B: Related Documents

- `CONTEXT.md` — Domain model and ubiquitous language
- `docs/adr/` — Architecture Decision Records (pending)
- `openspec/` — OpenSpec change proposals (existing)
- `README.md` — Developer setup and contribution guide
