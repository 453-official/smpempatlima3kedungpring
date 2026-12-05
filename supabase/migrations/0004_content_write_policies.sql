-- Kebijakan tulis konten untuk dashboard (idempotent).
-- Jalankan di Supabase SQL Editor setelah RLS dasar. Aman diulang.

create or replace function public.auth_role() returns user_role language sql stable as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_admin() returns boolean language sql stable as $$
  select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah')
$$;
create or replace function public.is_full_admin() returns boolean language sql stable as $$
  select public.auth_role() = 'administrator'
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'news','gallery_albums','gallery_photos','gallery_videos','achievements','announcements',
    'programs','teachers','school_stats','calendar_events','navigation_items','media'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'editors manage ' || t, t);
    execute format('create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())', 'editors manage ' || t, t);
  end loop;
end $$;

-- Profil sekolah & pengaturan situs: administrator penuh.
do $$
declare t text;
begin
  foreach t in array array['school_profile','site_settings','homepage_settings','seo_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'full admin ' || t, t);
    execute format('create policy %I on public.%I for all using (public.is_full_admin()) with check (public.is_full_admin())', 'full admin ' || t, t);
  end loop;
end $$;

-- Baca publik untuk konten yang tampil di situs.
drop policy if exists "public read published news" on public.news;
create policy "public read published news" on public.news for select using (status = 'published');

drop policy if exists "public read teachers" on public.teachers;
create policy "public read teachers" on public.teachers for select using (true);

drop policy if exists "public read stats" on public.school_stats;
create policy "public read stats" on public.school_stats for select using (true);

drop policy if exists "public read events" on public.calendar_events;
create policy "public read events" on public.calendar_events for select using (true);

drop policy if exists "public read nav" on public.navigation_items;
create policy "public read nav" on public.navigation_items for select using (enabled = true);

drop policy if exists "public read school" on public.school_profile;
create policy "public read school" on public.school_profile for select using (true);
