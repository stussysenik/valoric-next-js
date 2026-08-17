# Proposal: Auth, Database & Supabase

## Why

The app uses localStorage for Notion clone state and an in-memory Map for graph persistence. This means users lose work on refresh, can't share, and can't access from multiple devices. World-class SaaS requires real auth and persistence. The `.env.example` already has Supabase vars but no client code exists.

## What Changes

- Implement Supabase client with TypeScript types generated from schema
- Add authentication flows: sign up, sign in, sign out (email + OAuth via GitHub/Google)
- Add protected routes middleware (dashboard, editor require auth)
- Replace localStorage Notion store with Supabase-backed persistence
- Replace in-memory graph CRUD with Supabase `graphs` table
- Add Row Level Security (RLS) so users only access their own data
- Add user profiles table with avatar, display name, and preferences
- Migrate dashboard from mock data to real usage statistics

## Capabilities

### New Capabilities

- `authentication` — Sign up/in/out with email and OAuth providers
- `database-persistence` — Supabase-backed storage for graphs, projects, and workspace state
- `authorization` — Row Level Security and route protection middleware

### Modified Capabilities

- `dashboard` — Dashboard must query real usage data instead of hardcoded mock values

## Impact

- **Dependencies**: Add `@supabase/supabase-js`, `@supabase/ssr` (for Next.js App Router)
- **Database**: New migrations for `graphs`, `profiles`, `generations` tables
- **Auth UI**: New sign-in, sign-up, and password-reset pages
- **Middleware**: `src/middleware.ts` for route protection
- **Environment**: Requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Breaking**: Anonymous usage is no longer possible; all users must authenticate
