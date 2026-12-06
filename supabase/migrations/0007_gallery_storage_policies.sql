-- Kebijakan galeri + storage media (idempotent). Jalankan di Supabase SQL Editor.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

-- Tabel galeri
alter table public.gallery_albums enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.gallery_videos enable row level security;

drop policy if exists "editors manage gallery_albums" on public.gallery_albums;
create policy "editors manage gallery_albums" on public.gallery_albums
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_albums" on public.gallery_albums;
create policy "public read published gallery_albums" on public.gallery_albums
  for select using (status = 'published');

drop policy if exists "editors manage gallery_photos" on public.gallery_photos;
create policy "editors manage gallery_photos" on public.gallery_photos
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_photos" on public.gallery_photos;
create policy "public read published gallery_photos" on public.gallery_photos
  for select using (status = 'published');

drop policy if exists "editors manage gallery_videos" on public.gallery_videos;
create policy "editors manage gallery_videos" on public.gallery_videos
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published gallery_videos" on public.gallery_videos;
create policy "public read published gallery_videos" on public.gallery_videos
  for select using (status = 'published');

-- Bucket media (publik untuk baca). Aman jika sudah ada.
insert into storage.buckets (id, name, public)
values ('media','media', true)
on conflict (id) do update set public = excluded.public;

-- Storage objects policies
drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "admin insert media" on storage.objects;
create policy "admin insert media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());
