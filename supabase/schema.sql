-- KeyNest public inventory foundation
-- Run this file in Supabase SQL Editor. Never expose a service_role key in the website.

create extension if not exists pgcrypto;

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  purpose text not null check (purpose in ('buy','rent')),
  property_type text not null,
  locality text not null,
  city text not null default 'Vadodara',
  price numeric(14,2),
  rent_period text default 'month',
  bedrooms integer,
  area_sqft numeric(12,2),
  cover_image_url text,
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  locality text not null,
  city text not null default 'Vadodara',
  starting_price numeric(14,2),
  project_status text,
  cover_image_url text,
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.properties enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Public can view approved active properties" on public.properties;
create policy "Public can view approved active properties"
  on public.properties for select to anon, authenticated
  using (approval_status = 'approved' and is_active = true);

drop policy if exists "Public can view approved active projects" on public.projects;
create policy "Public can view approved active projects"
  on public.projects for select to anon, authenticated
  using (approval_status = 'approved' and is_active = true);

create index if not exists properties_public_filter_idx
  on public.properties (purpose, locality, property_type)
  where approval_status = 'approved' and is_active = true;
create index if not exists projects_public_locality_idx
  on public.projects (locality)
  where approval_status = 'approved' and is_active = true;
