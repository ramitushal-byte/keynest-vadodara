-- KeyNest buyer enquiries. Contact details are readable only by the owner of the related property.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_name text not null,
  buyer_phone text not null,
  buyer_email text,
  message text,
  enquiry_type text not null default 'general' check (enquiry_type in ('general','site_visit','callback')),
  preferred_visit_at timestamptz,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

drop policy if exists "Anyone can submit enquiry for an approved property" on public.enquiries;
create policy "Anyone can submit enquiry for an approved property"
  on public.enquiries for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.properties p
      where p.id = property_id
        and p.approval_status = 'approved'
        and p.is_active = true
    )
  );

drop policy if exists "Owners can view enquiries for their properties" on public.enquiries;
create policy "Owners can view enquiries for their properties"
  on public.enquiries for select to authenticated
  using (
    exists (
      select 1 from public.properties p
      where p.id = property_id and p.owner_id = auth.uid()
    )
  );

create index if not exists enquiries_property_created_idx
  on public.enquiries (property_id, created_at desc);
