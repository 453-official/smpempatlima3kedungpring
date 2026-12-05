-- Kebijakan tulis + baca publik untuk modul CMS (Pengumuman, Prestasi, Program, Guru).
-- Idempotent: aman dijalankan berulang di Supabase SQL Editor.
-- Prasyarat: fungsi auth_role()/is_admin() sudah ada (lihat 0004 / perbaikan login).

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

-- ============================ Pengumuman ============================
alter table public.announcements enable row level security;
drop policy if exists "editors manage announcements" on public.announcements;
create policy "editors manage announcements" on public.announcements
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published announcements" on public.announcements;
create policy "public read published announcements" on public.announcements
  for select using (status = 'published');

-- ============================= Prestasi =============================
alter table public.achievements enable row level security;
drop policy if exists "editors manage achievements" on public.achievements;
create policy "editors manage achievements" on public.achievements
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published achievements" on public.achievements;
create policy "public read published achievements" on public.achievements
  for select using (status = 'published');

-- ============================== Program =============================
alter table public.programs enable row level security;
drop policy if exists "editors manage programs" on public.programs;
create policy "editors manage programs" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read published programs" on public.programs;
create policy "public read published programs" on public.programs
  for select using (status = 'published');

-- =============================== Guru ===============================
alter table public.teachers enable row level security;
drop policy if exists "editors manage teachers" on public.teachers;
create policy "editors manage teachers" on public.teachers
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read teachers" on public.teachers;
create policy "public read teachers" on public.teachers
  for select using (true);
