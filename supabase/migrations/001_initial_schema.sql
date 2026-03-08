-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
-- USERS (mirrors auth.users)
-- ─────────────────────────────────────────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text unique not null,
  full_name   text,
  created_at  timestamptz default now()
);

alter table public.users enable row level security;

create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Auto-create user row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- CLIENTS
-- ─────────────────────────────────────────────
create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  name        text not null,
  company     text not null,
  email       text not null,
  created_at  timestamptz default now()
);

alter table public.clients enable row level security;

create policy "Users manage own clients"
  on public.clients for all
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- PROPOSALS
-- ─────────────────────────────────────────────
create table if not exists public.proposals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  client_id   uuid not null references public.clients(id),
  slug        text unique not null,
  title       text not null,
  status      text not null default 'draft'
                check (status in ('draft','sent','viewed','signed','completed')),
  created_at  timestamptz default now(),
  sent_at     timestamptz,
  viewed_at   timestamptz
);

alter table public.proposals enable row level security;

create policy "Users manage own proposals"
  on public.proposals for all
  using (auth.uid() = user_id);

-- Allow public read by slug (for proposal page)
create policy "Public can view proposals by slug"
  on public.proposals for select
  using (true);

create index on public.proposals(slug);
create index on public.proposals(user_id);

-- ─────────────────────────────────────────────
-- PROPOSAL CONTENT
-- ─────────────────────────────────────────────
create table if not exists public.proposal_content (
  id                  uuid primary key default gen_random_uuid(),
  proposal_id         uuid unique not null references public.proposals(id) on delete cascade,
  project_description text not null,
  scope               text not null,
  deliverables        text not null,
  timeline            text not null,
  price               numeric(12,2) not null,
  payment_terms       text not null
                        check (payment_terms in ('50_upfront','100_upfront','milestone')),
  notes               text
);

alter table public.proposal_content enable row level security;

create policy "Owner can manage proposal content"
  on public.proposal_content for all
  using (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_id and p.user_id = auth.uid()
    )
  );

create policy "Public can view proposal content"
  on public.proposal_content for select
  using (true);

-- ─────────────────────────────────────────────
-- SIGNATURES
-- ─────────────────────────────────────────────
create table if not exists public.signatures (
  id              uuid primary key default gen_random_uuid(),
  proposal_id     uuid unique not null references public.proposals(id) on delete cascade,
  signer_name     text not null,
  signed_at       timestamptz default now(),
  ip_address      text
);

alter table public.signatures enable row level security;

create policy "Owner can view signatures"
  on public.signatures for select
  using (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_id and p.user_id = auth.uid()
    )
  );

-- Public insert (client signs)
create policy "Anyone can insert signature"
  on public.signatures for insert
  with check (true);

-- Public read (to show signed state on proposal page)
create policy "Public can view signatures"
  on public.signatures for select
  using (true);

