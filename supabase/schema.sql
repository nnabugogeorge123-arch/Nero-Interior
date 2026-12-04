-- Nero Interior · Supabase schema
-- Run in the Supabase SQL editor. The storefront reads hero_slides, services
-- and products, and writes every quote / buy-now submission to customer_requests.

create extension if not exists pgcrypto;

create table if not exists public.hero_slides (
  id          text primary key,
  label       text not null,
  image       text not null,
  alt         text,
  caption     text,
  sort_order  integer not null default 0
);

create table if not exists public.services (
  id              text primary key,
  category        text,
  timeline        text,
  title           text not null,
  description     text,
  spec_highlight  text,
  image           text not null,
  sort_order      integer not null default 0
);

create table if not exists public.products (
  id          text primary key,
  name        text not null,
  category    text,
  dimensions  text,
  finish      text,
  price       numeric(14, 2) not null,
  tag         text,
  image       text not null,
  sort_order  integer not null default 0
);

create table if not exists public.customer_requests (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null,
  phone            text not null,
  email            text,
  project_scale    text,
  service_or_item  text,
  notes            text,
  created_at       timestamptz not null default now()
);

create index if not exists customer_requests_created_at_idx
  on public.customer_requests (created_at desc);

-- Anonymous visitors must be able to read the catalogue and file a request,
-- but never read back other people's submissions.
alter table public.hero_slides     enable row level security;
alter table public.services        enable row level security;
alter table public.products        enable row level security;
alter table public.customer_requests enable row level security;

drop policy if exists "catalogue is public" on public.hero_slides;
drop policy if exists "catalogue is public" on public.services;
drop policy if exists "catalogue is public" on public.products;
drop policy if exists "anyone can file a request" on public.customer_requests;

create policy "catalogue is public" on public.hero_slides
  for select to anon, authenticated using (true);

create policy "catalogue is public" on public.services
  for select to anon, authenticated using (true);

create policy "catalogue is public" on public.products
  for select to anon, authenticated using (true);

create policy "anyone can file a request" on public.customer_requests
  for insert to anon, authenticated with check (true);
