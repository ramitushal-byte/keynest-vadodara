-- KeyNest owner and broker submission permissions.
-- Run in Supabase SQL Editor after the base schema has been created.
-- Public users can only submit their own records as pending.
-- Public users cannot approve, publish, or edit existing listings.

drop policy if exists "Owners can submit pending properties" on public.properties;
create policy "Owners can submit pending properties"
  on public.properties for insert to authenticated
  with check (
    owner_id = auth.uid()
    and approval_status = 'pending'
    and is_active = true
  );

drop policy if exists "Owners can submit pending projects" on public.projects;
create policy "Owners can submit pending projects"
  on public.projects for insert to authenticated
  with check (
    owner_id = auth.uid()
    and approval_status = 'pending'
    and is_active = true
  );

-- Users may read their own submitted records, including pending/rejected items.
drop policy if exists "Users can view their own properties" on public.properties;
create policy "Users can view their own properties"
  on public.properties for select to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Users can view their own projects" on public.projects;
create policy "Users can view their own projects"
  on public.projects for select to authenticated
  using (owner_id = auth.uid());
