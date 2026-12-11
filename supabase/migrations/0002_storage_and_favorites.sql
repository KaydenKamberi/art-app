-- Everything else the app needs, in one go.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.

-- 1. Private photo bucket for sketches ------------------------------------
-- Photos are stored as <your user id>/<sketch id>.jpg (+ _thumb.jpg).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sketches', 'sketches', false, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Only the owner can see, add, change or delete files in their own folder.
drop policy if exists "Owner can read sketch photos" on storage.objects;
create policy "Owner can read sketch photos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'sketches' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owner can upload sketch photos" on storage.objects;
create policy "Owner can upload sketch photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'sketches' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owner can replace sketch photos" on storage.objects;
create policy "Owner can replace sketch photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'sketches' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'sketches' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owner can delete sketch photos" on storage.objects;
create policy "Owner can delete sketch photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'sketches' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 2. Saved reference photos (Checkpoint 11) --------------------------------
create table if not exists public.reference_favorites (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  provider          text not null default 'unsplash',
  provider_photo_id text not null,
  image_url         text not null,
  thumb_url         text,
  photographer_name text,
  photographer_url  text,
  photo_page_url    text,
  category          text,
  created_at        timestamptz not null default now(),
  unique (user_id, provider, provider_photo_id)
);

alter table public.reference_favorites enable row level security;

drop policy if exists "Owner manages reference favorites" on public.reference_favorites;
create policy "Owner manages reference favorites"
  on public.reference_favorites for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 3. Pinned tutorials (Checkpoint 12) ---------------------------------------
create table if not exists public.tutorial_favorites (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  video_id    text not null,
  title       text,
  category    text,
  created_at  timestamptz not null default now(),
  unique (user_id, video_id)
);

alter table public.tutorial_favorites enable row level security;

drop policy if exists "Owner manages tutorial favorites" on public.tutorial_favorites;
create policy "Owner manages tutorial favorites"
  on public.tutorial_favorites for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
