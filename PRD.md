# Product Requirements Document — Proposal Generator SaaS

**Version:** 1.0
**Date:** 2026-03-08
**Status:** Draft

---

## 1. Product Overview

A streamlined SaaS platform that enables freelancers, agencies, and consultants to generate, send, and close client proposals in minutes. Unlike PandaDoc, there is no template builder — the system uses a single, high-performing, opinionated proposal template. Users fill a structured form, and the platform auto-generates a hosted, shareable proposal page with digital signature and Stripe payment support built in.

---

## 2. Goals

- Let users generate a professional client proposal in under 5 minutes
- Host proposals as public, secure, shareable pages
- Support digital signature collection from clients
- Accept payment directly from the proposal page via Stripe
- Track proposal lifecycle from creation to payment

## Non-Goals

- No drag-and-drop template builder
- No custom branding per proposal (initial release)
- No multi-user team/org accounts (initial release)
- No PDF export (initial release)
- No email delivery system (user copies and shares the link)

---

## 3. User Personas

| Persona | Description |
|---|---|
| Freelancer | Solo developer, designer, or copywriter sending proposals to clients |
| Agency Owner | Small agency sending project proposals regularly |
| Consultant | B2B consultant closing project-based or retainer work |

All personas share the same need: close deals faster with less admin overhead.

---

## 4. Core Features & Acceptance Criteria

### 4.1 Authentication

**Stack:** Supabase Auth (email/password + magic link)

| Requirement | Acceptance Criteria |
|---|---|
| Sign up | User can register with email + password |
| Log in | User can log in and is redirected to dashboard |
| Session persistence | Auth session persists across page reloads |
| Protected routes | Unauthenticated users are redirected to login |

---

### 4.2 User Dashboard

After login, users land on `/dashboard`.

| Requirement | Acceptance Criteria |
|---|---|
| Proposal list | Shows all proposals with title, client name, status, and date |
| Status badges | Draft / Sent / Viewed / Signed / Paid / Completed clearly labelled |
| Create button | Navigates to proposal creation form |
| Proposal link | Each row links to the proposal detail/edit view |
| Empty state | Helpful CTA shown when no proposals exist |

---

### 4.3 Proposal Generator Form

Route: `/dashboard/proposals/new`

Users fill a structured form with the following fields:

| Field | Type | Required |
|---|---|---|
| Client name | Text | Yes |
| Client company | Text | Yes |
| Client email | Email | Yes |
| Project title | Text | Yes |
| Project description | Textarea | Yes |
| Scope of work | Textarea (bullet-friendly) | Yes |
| Deliverables | Textarea (bullet-friendly) | Yes |
| Timeline | Text (e.g. "6 weeks") | Yes |
| Total price | Number (currency) | Yes |
| Payment terms | Select (50% upfront, 100% upfront, milestone-based) | Yes |
| Notes / Terms | Textarea | No |

**Acceptance Criteria:**
- All required fields validated before submission
- On submit: proposal saved to DB with status `draft`, user redirected to proposal preview
- Slug auto-generated (nanoid, 8 chars)

---

### 4.4 Proposal Page (Public)

Route: `/proposal/[slug]`

Publicly accessible page rendered from proposal data.

**Sections:**
1. Header — sender branding (name), proposal title, date
2. Project Overview — description
3. Scope of Work — formatted bullet list
4. Deliverables — formatted bullet list
5. Timeline — displayed clearly
6. Pricing — total amount, payment terms
7. Notes / Terms (if provided)
8. Acceptance Section — signature block + "Accept & Sign" button
9. Payment Section — appears after signing; "Pay Now" button (Stripe)

**Acceptance Criteria:**
- Page is publicly accessible without login
- Viewing the page triggers a `viewed_at` timestamp update and status → `Viewed` (if currently `Sent`)
- Page reflects current status (e.g., shows "Signed" state after signing)
- Signature and payment sections are conditionally shown based on proposal status

---

### 4.5 Digital Signature

Triggered from the proposal page acceptance section.

| Requirement | Acceptance Criteria |
|---|---|
| Client types their name to sign | Name input acts as legal signature |
| Signature is recorded | `signatures` table updated with name, timestamp, IP |
| Proposal status updates | Status changes from `Viewed` → `Signed` |
| Signature confirmation shown | Page updates to show "Signed by [name] on [date]" |
| Cannot re-sign | Sign button hidden/disabled if already signed |

---

### 4.6 Payment Integration (Stripe)

Triggered from the proposal page after signing.

| Requirement | Acceptance Criteria |
|---|---|
| Pay Now button | Initiates Stripe Checkout session |
| Amount pre-filled | Proposal price passed to Stripe automatically |
| Successful payment | Stripe webhook updates proposal status → `Paid` |
| Payment confirmation | Proposal page shows payment confirmation state |
| Idempotency | Duplicate webhook events handled safely |

---

## 5. Proposal Lifecycle State Machine

```
Draft → Sent → Viewed → Signed → Paid → Completed
```

| Status | Trigger |
|---|---|
| `draft` | Proposal created |
| `sent` | User marks as sent (copies link) |
| `viewed` | Client opens the proposal URL |
| `signed` | Client submits digital signature |
| `paid` | Stripe payment succeeds (via webhook) |
| `completed` | Manual or auto after paid (future: deliverables marked done) |

---

## 6. Database Schema

### `users`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
email       text UNIQUE NOT NULL
full_name   text
created_at  timestamptz DEFAULT now()
```
> Managed by Supabase Auth. Mirror auth.users via trigger or use auth.users directly.

### `clients`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid REFERENCES users(id) ON DELETE CASCADE
name        text NOT NULL
company     text NOT NULL
email       text NOT NULL
created_at  timestamptz DEFAULT now()
```

### `proposals`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid REFERENCES users(id) ON DELETE CASCADE
client_id   uuid REFERENCES clients(id)
slug        text UNIQUE NOT NULL          -- 8-char nanoid
title       text NOT NULL
status      text NOT NULL DEFAULT 'draft' -- draft|sent|viewed|signed|paid|completed
created_at  timestamptz DEFAULT now()
sent_at     timestamptz
viewed_at   timestamptz
```

### `proposal_content`
```sql
id                  uuid PRIMARY KEY DEFAULT gen_random_uuid()
proposal_id         uuid UNIQUE REFERENCES proposals(id) ON DELETE CASCADE
project_description text NOT NULL
scope               text NOT NULL
deliverables        text NOT NULL
timeline            text NOT NULL
price               numeric(12,2) NOT NULL
payment_terms       text NOT NULL          -- '50_upfront' | '100_upfront' | 'milestone'
notes               text
```

### `signatures`
```sql
id              uuid PRIMARY KEY DEFAULT gen_random_uuid()
proposal_id     uuid UNIQUE REFERENCES proposals(id) ON DELETE CASCADE
signer_name     text NOT NULL
signed_at       timestamptz DEFAULT now()
ip_address      text
```

### `payments`
```sql
id                      uuid PRIMARY KEY DEFAULT gen_random_uuid()
proposal_id             uuid UNIQUE REFERENCES proposals(id) ON DELETE CASCADE
stripe_payment_intent   text UNIQUE
stripe_session_id       text UNIQUE
amount                  numeric(12,2) NOT NULL
currency                text NOT NULL DEFAULT 'usd'
status                  text NOT NULL DEFAULT 'pending'  -- pending|succeeded|failed
paid_at                 timestamptz
```

**Row Level Security:** Enabled on all tables. Users can only access their own rows.

---

## 7. API Routes

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/proposals` | Required | Create proposal + client |
| GET | `/api/proposals` | Required | List user's proposals |
| GET | `/api/proposals/[slug]` | Public | Fetch proposal for public page |
| PATCH | `/api/proposals/[slug]/status` | Required | Update status (e.g., mark as sent) |
| POST | `/api/proposals/[slug]/sign` | Public | Record digital signature |
| POST | `/api/proposals/[slug]/pay` | Public | Create Stripe Checkout session |
| POST | `/api/webhooks/stripe` | Stripe sig | Handle payment_intent.succeeded |

---

## 8. Static Proposal Page Strategy

- Proposal pages rendered server-side using Next.js **Server Components**
- Data fetched directly from Supabase on each request (no ISR needed for MVP)
- `viewed_at` updated via a lightweight API call on page load (client component)
- Slug-based routing: `/proposal/[slug]` — no sensitive ID exposed

---

## 9. Stripe Payment Flow

1. Client clicks "Pay Now" on proposal page
2. Frontend calls `POST /api/proposals/[slug]/pay`
3. Server creates a Stripe Checkout Session with:
   - `amount` from proposal
   - `success_url` and `cancel_url` pointing back to proposal page
   - `metadata: { proposal_slug }`
4. Client redirected to Stripe hosted checkout
5. On payment success, Stripe sends `checkout.session.completed` webhook
6. `POST /api/webhooks/stripe` verifies signature, reads `metadata.proposal_slug`
7. Server updates `payments` table and sets `proposals.status = 'paid'`
8. Client returns to proposal page and sees payment confirmation

---

## 10. Success Metrics

| Metric | Target (90 days) |
|---|---|
| Proposals created | 500+ |
| Proposals sent | 70% of created |
| Proposals signed | 40% of sent |
| Proposals paid | 30% of signed |
| Time to create proposal | < 5 minutes |

---

## 11. Future Features (Post-MVP)

- AI-assisted proposal writing (Claude API to expand project description into scope/deliverables)
- Proposal analytics dashboard (views, time-on-page, link clicks)
- CRM integrations (HubSpot, Pipedrive)
- Proposal versioning
- Client portal (client can view all proposals sent to them)
- PDF export
- Custom branding (logo, colors per user account)
- Email delivery via Resend

---

## 12. Implementation Plan

| Step | Task |
|---|---|
| 1 | Supabase project setup — auth, database, RLS policies |
| 2 | Next.js project scaffold — App Router, TypeScript, Tailwind |
| 3 | Auth flow — login, signup, middleware-protected routes |
| 4 | Database schema migration |
| 5 | Proposal creation form + API route |
| 6 | Dashboard — proposal list with status |
| 7 | Public proposal page rendering |
| 8 | Digital signature flow |
| 9 | Stripe Checkout + webhook handler |
| 10 | Status update triggers and UI states |
| 11 | Deploy to Vercel, configure environment variables |
