-- KeyNest super administrator setup.
-- Run this file in Supabase SQL Editor after replacing the email below with the
-- exact email address of the existing account you want to promote.
-- This uses Supabase app_metadata (not user-editable user_metadata).

grant update on public.properties to authenticated;
grant update on public.projects to authenticated;

drop policy if exists "Super admins can review all properties" on public.properties;
create policy "Super admins can review all properties"
  on public.properties for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

drop policy if exists "Super admins can update properties" on public.properties;
create policy "Super admins can update properties"
  on public.properties for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

drop policy if exists "Super admins can review all projects" on public.projects;
create policy "Super admins can review all projects"
  on public.projects for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

drop policy if exists "Super admins can update projects" on public.projects;
create policy "Super admins can update projects"
  on public.projects for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

drop policy if exists "Super admins can view all enquiries" on public.enquiries;
create policy "Super admins can view all enquiries"
  on public.enquiries for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

-- Promote one existing account. Replace the placeholder before running.
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"super_admin"}'::jsonb
where lower(email) = lower('REPLACE_WITH_YOUR_LOGIN_EMAIL');

-- Verify promotion. This should return exactly one row with role=super_admin.
select id, email, raw_app_meta_data ->> 'role' as assigned_role
from auth.users
where lower(email) = lower('REPLACE_WITH_YOUR_LOGIN_EMAIL');
