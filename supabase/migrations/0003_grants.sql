-- Table permissions for logged-in users.
-- Newer Supabase projects don't grant these automatically. Row Level Security
-- (in 0001 and 0002) still decides WHICH rows each user can touch.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to re-run.

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.sketches to authenticated;
grant select, insert, update, delete on public.reference_favorites to authenticated;
grant select, insert, update, delete on public.tutorial_favorites to authenticated;

-- Visitors who aren't logged in get nothing.
revoke all on public.sketches from anon;
revoke all on public.reference_favorites from anon;
revoke all on public.tutorial_favorites from anon;

notify pgrst, 'reload schema';
