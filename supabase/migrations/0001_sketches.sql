-- Checkpoint 2: the sketches table.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.sketches (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  storage_path    text,                          -- photo in the private bucket (Checkpoint 4)
  thumbnail_path  text,                          -- small version for the grid (Checkpoint 5)
  drawing_date    date not null default (now() at time zone 'America/Los_Angeles')::date,
  practice_type   text,                          -- gesture, portrait, free, ...
  tags            text[] not null default '{}',  -- subject tags: hands, portrait, ...
  minutes_spent   integer check (minutes_spent is null or minutes_spent >= 0),
  note            text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists sketches_user_date_idx
  on public.sketches (user_id, drawing_date desc);

-- Keep updated_at current on every edit.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sketches_set_updated_at on public.sketches;
create trigger sketches_set_updated_at
  before update on public.sketches
  for each row execute function public.set_updated_at();

-- Row Level Security: nobody can read or write rows unless they own them.
alter table public.sketches enable row level security;

drop policy if exists "Owner can read sketches" on public.sketches;
create policy "Owner can read sketches"
  on public.sketches for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Owner can add sketches" on public.sketches;
create policy "Owner can add sketches"
  on public.sketches for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Owner can edit sketches" on public.sketches;
create policy "Owner can edit sketches"
  on public.sketches for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Owner can delete sketches" on public.sketches;
create policy "Owner can delete sketches"
  on public.sketches for delete
  to authenticated
  using (user_id = (select auth.uid()));
