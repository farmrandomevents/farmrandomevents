begin;

create table if not exists public.farm_sync_test_tractors (
    id uuid primary key,
    owner_id uuid not null references auth.users(id) on delete cascade,
    name text not null check (char_length(btrim(name)) between 1 and 80),
    revision integer not null default 1 check (revision > 0),
    created_at timestamptz not null default now()
);

create index if not exists farm_sync_test_tractors_owner_idx
    on public.farm_sync_test_tractors (owner_id, created_at);

alter table public.farm_sync_test_tractors enable row level security;
revoke all on public.farm_sync_test_tractors from public, anon, authenticated;
grant select on public.farm_sync_test_tractors to authenticated;
grant insert (id, owner_id, name), update (name, revision)
    on public.farm_sync_test_tractors to authenticated;

drop policy if exists "Read own test tractors" on public.farm_sync_test_tractors;
create policy "Read own test tractors" on public.farm_sync_test_tractors
    for select to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists "Add own test tractors" on public.farm_sync_test_tractors;
create policy "Add own test tractors" on public.farm_sync_test_tractors
    for insert to authenticated with check ((select auth.uid()) = owner_id);

drop policy if exists "Edit own test tractors" on public.farm_sync_test_tractors;
create policy "Edit own test tractors" on public.farm_sync_test_tractors
    for update to authenticated using ((select auth.uid()) = owner_id)
    with check ((select auth.uid()) = owner_id);

commit;
