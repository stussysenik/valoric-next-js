# Design: Auth, Database & Supabase

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Next.js App Router                    │
├─────────────────────────────────────────────────────────────┤
│  middleware.ts          — Route protection (server-side)     │
│  app/                   — Pages                              │
│  ├─ (auth)/             — Group: sign-in, sign-up pages     │
│  ├─ (app)/              — Group: protected app routes        │
│  └─ api/auth/callback   — OAuth callback handler            │
├─────────────────────────────────────────────────────────────┤
│  lib/supabase/                                               │
│  ├─ client.ts           — Browser client (Client Components) │
│  ├─ server.ts           — Server client (Server Components)  │
│  ├─ middleware.ts       — Session refresh client             │
│  └─ types.ts            — Generated DB types                 │
├─────────────────────────────────────────────────────────────┤
│  Database (Supabase)                                         │
│  ├─ profiles             — User profile + preferences        │
│  ├─ graphs               — Saved compiler graphs             │
│  ├─ generations          — Generation history + usage        │
│  └─ workspaces           — Notion-like workspace state       │
└─────────────────────────────────────────────────────────────┘
```

## Key Decisions

### 1. @supabase/ssr for App Router

Use the official `@supabase/ssr` package which handles cookie-based auth in Next.js App Router with proper server/client component separation.

### 2. Middleware for Route Protection

`src/middleware.ts` runs on every request. It refreshes the session and redirects unauthenticated users to `/sign-in` when accessing protected routes.

### 3. Row Level Security

All tables have RLS enabled. Policies ensure:

- Users can only SELECT/INSERT/UPDATE/DELETE their own graphs
- Profiles are readable by owner only
- Generations are readable by owner only

### 4. Database Schema

```sql
profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  email text,
  display_name text,
  avatar_url text,
  theme text DEFAULT 'system',
  onboarded boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
)

graphs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id),
  name text NOT NULL,
  description text,
  nodes jsonb NOT NULL,
  edges jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

generations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id),
  graph_id uuid REFERENCES graphs(id),
  input_type text,
  output_language text,
  input_text text,
  output_text text,
  tokens_input int,
  tokens_output int,
  cost_usd decimal(10,6),
  created_at timestamptz DEFAULT now()
)
```

### 5. Auth Flow

1. User visits `/sign-in` → enters email or clicks "Continue with GitHub"
2. Supabase sends magic link / OAuth redirect
3. User clicks link → `/api/auth/callback` sets session cookie
4. Middleware detects session → allows access to protected routes
5. On sign-up, a `profiles` row is created via Supabase trigger

## New Files

```
src/
├── middleware.ts                  — Route protection
├── app/
│   ├── (auth)/
│   │   ├── sign-in/page.tsx       — Sign in form
│   │   ├── sign-up/page.tsx       — Sign up form
│   │   └── layout.tsx             — Auth layout (centered card)
│   └── api/auth/callback/route.ts — OAuth callback
├── lib/supabase/
│   ├── client.ts                  — createBrowserClient
│   ├── server.ts                  — createServerClient
│   ├── middleware.ts              — createMiddlewareClient
│   └── types.ts                   — Database types
└── components/
    └── auth/
        ├── sign-in-form.tsx       — Email + OAuth buttons
        └── user-button.tsx        — Avatar + dropdown (navbar)
```

## Migration Strategy

1. Set up Supabase project + generate types
2. Create tables + RLS policies
3. Add Supabase client utilities
4. Add middleware for route protection
5. Create auth pages
6. Migrate existing stores (Notion, graphs) to use Supabase
7. Update dashboard to query real data
