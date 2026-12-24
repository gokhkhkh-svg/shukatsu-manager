-- Run this in the SQL Editor of the dedicated Supabase project.
-- Each authenticated user can only read or change rows whose user_id is their own.
create table if not exists public.applications (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.applications enable row level security;
revoke all on table public.applications from anon, authenticated;
grant select, insert, update, delete on table public.applications to authenticated;

drop policy if exists "Read own applications" on public.applications;
create policy "Read own applications" on public.applications
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Insert own applications" on public.applications;
create policy "Insert own applications" on public.applications
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Update own applications" on public.applications;
create policy "Update own applications" on public.applications
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Delete own applications" on public.applications;
create policy "Delete own applications" on public.applications
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Durable deletion markers prevent an older offline device from restoring a deleted application.
create table if not exists public.application_deletions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  deleted_at timestamptz not null default now()
);
alter table public.application_deletions enable row level security;
revoke all on table public.application_deletions from anon, authenticated;
grant select, insert on table public.application_deletions to authenticated;
drop policy if exists "Read own application deletions" on public.application_deletions;
create policy "Read own application deletions" on public.application_deletions
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Insert own application deletions" on public.application_deletions;
create policy "Insert own application deletions" on public.application_deletions
  for insert to authenticated with check ((select auth.uid()) = user_id);
-- Account-wide preferences (manual totals, stage overrides, and visual theme).
create table if not exists public.app_settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on table public.app_settings from anon, authenticated;
grant select, insert, update on table public.app_settings to authenticated;
drop policy if exists "Read own app settings" on public.app_settings;
create policy "Read own app settings" on public.app_settings
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Insert own app settings" on public.app_settings;
create policy "Insert own app settings" on public.app_settings
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own app settings" on public.app_settings;
create policy "Update own app settings" on public.app_settings
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);