
# Proposal Generation SaaS — Claude Build Prompt

## Objective

Design and help build a **Proposal Generation SaaS platform**.

The goal is to build a tool similar to PandaDoc, but simpler and focused only on proposal generation (no template builder).

Your tasks:
1. Design system architecture
2. Design database schema
3. Define application flow
4. Recommend tech stack
5. Provide step‑by‑step implementation plan

---

## Product Goal

Build a platform where users can quickly generate **high‑quality client proposals** using a predefined template.

Unlike PandaDoc:
- No template builder
- Users use a **default high‑performing proposal template**
- System auto‑generates proposals from structured inputs

Generated proposals should:
- Be hosted as shareable pages
- Have a secure public URL
- Support digital signatures
- Support payments directly from the proposal

---

## Core Features

### Authentication
Use **Supabase Authentication**
- Sign up
- Log in
- Account management

---

### User Dashboard

After login, users see:

- List of proposals
- Proposal status (Draft / Sent / Signed / Paid)
- Create new proposal
- View proposal analytics

---

### Proposal Generator

User fills a structured form:

- Client name
- Client company
- Project description
- Scope of work
- Deliverables
- Timeline
- Pricing
- Payment terms

System injects these into a **proposal template** and generates a proposal page.

---

### Static Proposal Page

Example:

app.com/proposal/abc123

Includes:
- Branding
- Project overview
- Pricing
- Acceptance section
- Signature block
- Payment button

---

### Digital Signature

Clients should:
- Review proposal
- Sign digitally
- Update proposal status

---

### Payment Integration

Clients should:
- Pay directly from proposal
- Use Stripe
- Automatically update proposal status

---

### Proposal Lifecycle

Draft → Sent → Viewed → Signed → Paid → Completed

---

## Tech Stack

Frontend: Next.js  
Backend: Supabase  
Database: PostgreSQL  
Auth: Supabase Auth  
Payments: Stripe  
Deployment: Vercel

---

## Deliverables Needed

### System Architecture
Explain how frontend, backend, database, and integrations work together.

### Database Schema
Suggested tables:
- Users
- Clients
- Proposals
- ProposalStatus
- Signatures
- Payments

### Proposal Rendering System
Template variables example:

{{client_name}}  
{{project_scope}}  
{{timeline}}  
{{pricing}}

### Application Flow

User signup → Dashboard → Create proposal → Generate proposal → Send link → Client signs → Client pays → Completed

### Static Page Strategy
Explain how proposal pages are generated and secured.

### Stripe Payment Flow
Explain how payment updates proposal state.

### Implementation Plan

Step 1 — Supabase setup  
Step 2 — Database schema  
Step 3 — Auth flow  
Step 4 — Proposal creation UI  
Step 5 — Proposal rendering  
Step 6 — Signature integration  
Step 7 — Stripe integration

---

## Future Features (Optional)

- Proposal analytics
- AI proposal writing
- CRM integrations
- Proposal versioning
- Client portal

---

## Important Constraint

Do **NOT** build a template builder.

Use a **fixed high‑quality proposal template**.

---

## Final Goal

Produce a clear technical architecture and implementation plan for building this SaaS.
