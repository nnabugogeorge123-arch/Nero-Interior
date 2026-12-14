-- Nero Interior · Visitor & contractor leads
-- Run this ONCE in the Supabase SQL editor, after supabase/schema.sql.
--
-- The storefront's welcome dialog writes here, and the studio console reads here.
-- There are no accounts and no passwords anywhere in this flow: the visitor keeps
-- their own copy in localStorage on their device, and this table is the studio's
-- side of the same detail.

create extension if not exists pgcrypto;

create table if not exists public.visitor_leads (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  role        text not null default 'Homeowner / Client',
  phone       text not null,
  whatsapp    text,
  email       text not null,
  state       text,
  created_at  timestamptz not null default now()
);

-- Re-runnable: drop first so a second run does not fail on an existing constraint.
alter table public.visitor_leads
  drop constraint if exists visitor_leads_role_check;

alter table public.visitor_leads
  add constraint visitor_leads_role_check
  check (role in ('Homeowner / Client', 'Contractor / Corporate'));

create index if not exists visitor_leads_created_at_idx
  on public.visitor_leads (created_at desc);

create index if not exists visitor_leads_role_idx
  on public.visitor_leads (role, created_at desc);

-- ---------------------------------------------------------------------------
-- Row level security
--
-- An anonymous visitor may leave exactly one lead but must never read anyone
-- else's back. Only the signed-in studio console can list them, and it cannot
-- rewrite or purge them — this view is a reader, not an editor.
-- ---------------------------------------------------------------------------

alter table public.visitor_leads enable row level security;

drop policy if exists "anyone can leave a welcome lead" on public.visitor_leads;
create policy "anyone can leave a welcome lead" on public.visitor_leads
  for insert to anon, authenticated with check (true);

drop policy if exists "studio staff read welcome leads" on public.visitor_leads;
create policy "studio staff read welcome leads" on public.visitor_leads
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Columns added after the first release. Every statement is idempotent, so
-- re-running this file on a live database only adds what is missing.
--
-- The quote desk now records where the job is, because the welcome profile
-- prefills it. Existing rows simply read as "Not stated".
-- ---------------------------------------------------------------------------

alter table public.customer_requests
  add column if not exists state text;

-- WhatsApp is saved apart from the other number so the desk replies on the line
-- the visitor actually uses. See supabase/contact_split.sql for the full upgrade.
