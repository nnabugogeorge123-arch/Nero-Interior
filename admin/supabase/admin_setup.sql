-- Nero Interior · Studio console setup
-- Run this ONCE in the Supabase SQL editor, after supabase/schema.sql from the storefront repo.
-- It adds the lead pipeline column, grants the signed-in studio role what it needs to manage
-- content and read submissions, and creates the Storage bucket the console uploads photos into.

-- ---------------------------------------------------------------------------
-- 1) Lead pipeline
-- ---------------------------------------------------------------------------

alter table public.customer_requests
  add column if not exists status text not null default 'New Lead';

alter table public.customer_requests
  drop constraint if exists customer_requests_status_check;

alter table public.customer_requests
  add constraint customer_requests_status_check
  check (status in ('New Lead', 'Quoted', 'In Production', 'Completed'));

create index if not exists customer_requests_status_idx
  on public.customer_requests (status, created_at desc);

-- ---------------------------------------------------------------------------
-- 2) Row level security for the signed-in studio role
--
--    The storefront keeps its anonymous rights exactly as they were:
--    read the catalogue, file a request, never read anyone else's request.
--    Everything below only applies after a successful email + password login.
-- ---------------------------------------------------------------------------

drop policy if exists "studio staff read leads" on public.customer_requests;
create policy "studio staff read leads" on public.customer_requests
  for select to authenticated using (true);

drop policy if exists "studio staff move leads" on public.customer_requests;
create policy "studio staff move leads" on public.customer_requests
  for update to authenticated using (true) with check (true);

drop policy if exists "studio staff purge leads" on public.customer_requests;
create policy "studio staff purge leads" on public.customer_requests
  for delete to authenticated using (true);

drop policy if exists "studio staff write hero slides" on public.hero_slides;
create policy "studio staff write hero slides" on public.hero_slides
  for all to authenticated using (true) with check (true);

drop policy if exists "studio staff write services" on public.services;
create policy "studio staff write services" on public.services
  for all to authenticated using (true) with check (true);

drop policy if exists "studio staff write products" on public.products;
create policy "studio staff write products" on public.products
  for all to authenticated using (true) with check (true);

drop policy if exists "studio staff write site media" on public.site_media;
create policy "studio staff write site media" on public.site_media
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- 3) Storage bucket for uploaded photography
--
--    Public read is required: the storefront renders these URLs to shoppers.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('nero-catalogue', 'nero-catalogue', true)
on conflict (id) do nothing;

drop policy if exists "nero catalogue public read" on storage.objects;
create policy "nero catalogue public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'nero-catalogue');

drop policy if exists "studio staff upload" on storage.objects;
create policy "studio staff upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'nero-catalogue');

drop policy if exists "studio staff swap" on storage.objects;
create policy "studio staff swap" on storage.objects
  for update to authenticated using (bucket_id = 'nero-catalogue') with check (bucket_id = 'nero-catalogue');

drop policy if exists "studio staff remove file" on storage.objects;
create policy "studio staff remove file" on storage.objects
  for delete to authenticated using (bucket_id = 'nero-catalogue');

-- ---------------------------------------------------------------------------
-- 4) Seed the pipeline column for rows that already exist
-- ---------------------------------------------------------------------------

update public.customer_requests set status = 'New Lead' where status is null;

-- ---------------------------------------------------------------------------
-- Done. Two manual steps remain:
--
--   a) Supabase → Authentication → Users → "Add user": create the studio login
--      with email + password and tick "Auto Confirm User" (or confirm the email,
--      otherwise sign-in fails with "Email not confirmed").
--
--   b) Supabase → Authentication → Providers → Email: with "Confirm email" on,
--      every console login must click the confirmation link first. Turning it off
--      is normal for a private, invite-only console.
-- ---------------------------------------------------------------------------
