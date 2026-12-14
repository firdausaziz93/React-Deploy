-- Replace OWNER_AUTH_USER_UID with the owner's Supabase Auth user UUID first.
-- Run only when public.resume does not already exist.
begin;

create table public.resume (
  id integer primary key default 1 check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object')
);

alter table public.resume enable row level security;

revoke all on public.resume from anon, authenticated;
grant select on public.resume to anon, authenticated;
grant insert, update on public.resume to authenticated;

create policy "Public can read resume"
on public.resume for select
to anon, authenticated
using (true);

create policy "Owner can insert resume"
on public.resume for insert
to authenticated
with check ((select auth.uid()) = '7190bb6f-341d-47cb-9a15-1353d337c2ab'::uuid);

create policy "Owner can update resume"
on public.resume for update
to authenticated
using ((select auth.uid()) = '7190bb6f-341d-47cb-9a15-1353d337c2ab'::uuid)
with check ((select auth.uid()) = '7190bb6f-341d-47cb-9a15-1353d337c2ab'::uuid);

commit;
