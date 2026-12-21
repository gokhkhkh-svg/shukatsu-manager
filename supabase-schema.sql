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


-- Always assign a timestamp even when a client explicitly sends NULL.
alter table public.applications alter column updated_at set default now();
update public.applications set updated_at = now() where updated_at is null;
create or replace function public.set_applications_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.applications'::regclass
      and tgname = 'applications_set_updated_at'
      and not tgisinternal
  ) then
    create trigger applications_set_updated_at
      before insert or update on public.applications
      for each row execute function public.set_applications_updated_at();
  end if;
end;
$$;
