# CLAUDE.md — Proposal Generator SaaS

## Project Overview

A **Proposal Generation SaaS** that lets freelancers and agencies create, send, and close client proposals. Clients receive a shareable proposal page, sign digitally, and pay via Stripe.

This is **NOT**:
- A template builder (no drag-and-drop, no custom templates)
- A document editor
- A PDF generator (MVP)

The system uses one fixed, opinionated proposal template. Users fill a form; the system renders the proposal.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Backend | Supabase (Edge Functions if needed) |
| Database | PostgreSQL via Supabase |
| Auth | Supabase Auth |
| Payments | Stripe (Checkout + Webhooks) |
| Deployment | Vercel |

---

## Architecture Rules

1. **App Router only** — never use the Pages Router (`/pages` directory)
2. **Server Components by default** — only add `"use client"` when you need browser APIs, event handlers, or React hooks
3. **Supabase SSR client for auth** — use `@supabase/ssr` for server-side session handling; never use the browser client for protected server operations
4. **No template builder** — the proposal UI template is fixed in code; never build an editor for it
5. **RLS everywhere** — every Supabase table must have Row Level Security enabled; never disable RLS to fix a bug
6. **API routes in `/app/api`** — all backend logic lives in Next.js route handlers, not client components

---

## Directory Structure

```
/
├── app/
│   ├── (auth)/              # Login, signup pages (unauthenticated layout)
│   ├── dashboard/           # Protected dashboard routes
│   │   ├── page.tsx         # Proposal list
│   │   └── proposals/
│   │       └── new/         # Proposal creation form
│   ├── proposal/
│   │   └── [slug]/          # Public proposal page
│   └── api/
│       ├── proposals/       # Proposal CRUD routes
│       └── webhooks/
│           └── stripe/      # Stripe webhook handler
├── components/
│   ├── ui/                  # Primitive UI components (buttons, inputs, badges)
│   ├── proposal/            # Proposal page template components
│   └── dashboard/           # Dashboard-specific components
├── lib/
│   ├── supabase/
│   │   ├── client.ts        # Browser Supabase client
│   │   ├── server.ts        # Server Supabase client (SSR)
│   │   └── middleware.ts    # Auth middleware helper
│   └── stripe/
│       └── index.ts         # Stripe client + helpers
├── types/
│   └── index.ts             # Shared TypeScript types (Proposal, Client, etc.)
├── middleware.ts             # Next.js middleware for auth route protection
└── supabase/
    └── migrations/          # SQL migration files
```

---

## Key Commands

```bash
# Development
npm run dev

# Build
npm run build

# Lint
npm run lint

# Supabase local dev
npx supabase start
npx supabase db push          # Apply migrations to remote
npx supabase gen types typescript --local > types/supabase.ts

# Stripe webhook (local testing)
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # Server-only, never expose to client

# Stripe
STRIPE_SECRET_KEY=              # Server-only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=          # From `stripe listen` or dashboard
```

---

## Database Tables

| Table | Purpose |
|---|---|
| `users` | Mirrors Supabase auth.users |
| `clients` | Client contact records (owned by user) |
| `proposals` | Proposal metadata + status + slug |
| `proposal_content` | Proposal form data (1:1 with proposals) |
| `signatures` | Digital signature records (1:1 with proposals) |
| `payments` | Stripe payment records (1:1 with proposals) |

See [PRD.md](./PRD.md) for full schema.

---

## Proposal Lifecycle

```
draft → sent → viewed → signed → paid → completed
```

- Status lives in `proposals.status`
- `viewed_at` set on first public page load
- `signed_at` set when signature submitted
- `paid_at` set by Stripe webhook

---

## Coding Conventions

- **TypeScript strict:** no `any`, no `ts-ignore` without comment
- **Tailwind only:** no inline `style` props, no CSS modules
- **Named exports** for components, default export only for page files
- **Async Server Components** for data fetching — use `await` directly, no `useEffect` for data
- **Error handling:** API routes return `{ error: string }` with appropriate HTTP status codes
- **Zod validation** on all API route inputs
- **Slug generation:** use `nanoid(8)` for proposal slugs

---

## Do NOT

- Build a template editor or any UI for customizing the proposal layout
- Use the Pages Router
- Use client-side data fetching (fetch/useEffect) where a Server Component suffices
- Disable RLS on any table
- Expose `SUPABASE_SERVICE_ROLE_KEY` or `STRIPE_SECRET_KEY` to the client
- Store sensitive data in localStorage
- Use `any` type without a comment explaining why
- Skip Stripe webhook signature verification

---

## Stripe Integration Notes

- Use **Stripe Checkout** (hosted page) — do not build a custom payment form (MVP)
- Always verify webhook signature with `stripe.webhooks.constructEvent`
- Handle `checkout.session.completed` event to mark proposals as paid
- Pass `metadata: { proposal_slug }` when creating the Checkout session so the webhook can identify the proposal

---

## Supabase Auth Notes

- Use `@supabase/ssr` package — not the legacy `@supabase/auth-helpers-nextjs`
- Middleware at `middleware.ts` refreshes session and protects `/dashboard` routes
- Use `createServerClient` (from `@supabase/ssr`) in Server Components and Route Handlers
- Use `createBrowserClient` (from `@supabase/ssr`) in Client Components

---

## Reference

- Full PRD: [PRD.md](./PRD.md)
- Original prompt: [proposal_generator_prompt.md](./proposal_generator_prompt.md)
