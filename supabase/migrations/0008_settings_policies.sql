-- Kebijakan pengaturan situs & modul tersisa (idempotent). Jalankan di Supabase SQL Editor.
-- Prasyarat: 0005 & 0006 & 0007 sudah dijalankan.

-- Fungsi helper: security definer agar tidak terhalang RLS profiles saat dibaca policy lain.
create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

create or replace function public.is_full_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() = 'administrator' $$;

grant execute on function public.auth_role(), public.is_admin(), public.is_full_admin() to authenticated, anon;

-- Sambutan kepala sekolah disimpan di baris school_profile.
alter table public.school_profile add column if not exists sambutan text;

-- ===== Pengaturan situs: publik boleh membaca, tulis hanya administrator penuh =====
alter table public.site_settings enable row level security;
alter table public.homepage_settings enable row level security;
alter table public.seo_settings enable row level security;

drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings
  for select using (true);
drop policy if exists "full admin site_settings" on public.site_settings;
create policy "full admin site_settings" on public.site_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

drop policy if exists "public read homepage_settings" on public.homepage_settings;
create policy "public read homepage_settings" on public.homepage_settings
  for select using (true);
drop policy if exists "full admin homepage" on public.homepage_settings;
create policy "full admin homepage" on public.homepage_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

drop policy if exists "public read seo_settings" on public.seo_settings;
create policy "public read seo_settings" on public.seo_settings
  for select using (true);
drop policy if exists "full admin seo" on public.seo_settings;
create policy "full admin seo" on public.seo_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== Profil sekolah: publik membaca, administrator penuh menulis =====
alter table public.school_profile enable row level security;
drop policy if exists "public read school" on public.school_profile;
create policy "public read school" on public.school_profile
  for select using (true);
drop policy if exists "full admin school" on public.school_profile;
create policy "full admin school" on public.school_profile
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== Navigasi: publik membaca menu aktif, administrator penuh mengelola =====
alter table public.navigation_items enable row level security;
drop policy if exists "public read nav" on public.navigation_items;
create policy "public read nav" on public.navigation_items
  for select using (enabled = true);
drop policy if exists "full admin nav" on public.navigation_items;
create policy "full admin nav" on public.navigation_items
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- ===== PPDB: pengaturan publik membaca; pendaftaran & pesan kontak via API server =====
alter table public.ppdb_settings enable row level security;
drop policy if exists "public read ppdb_settings" on public.ppdb_settings;
create policy "public read ppdb_settings" on public.ppdb_settings
  for select using (true);
drop policy if exists "full admin ppdb_settings" on public.ppdb_settings;
create policy "full admin ppdb_settings" on public.ppdb_settings
  for all using (public.is_full_admin()) with check (public.is_full_admin());

alter table public.ppdb_submissions enable row level security;
drop policy if exists "public insert ppdb" on public.ppdb_submissions;
create policy "public insert ppdb" on public.ppdb_submissions
  for insert with check (true);
drop policy if exists "admin read ppdb" on public.ppdb_submissions;
create policy "admin read ppdb" on public.ppdb_submissions
  for select using (public.is_admin());

alter table public.contact_messages enable row level security;
drop policy if exists "public insert contact" on public.contact_messages;
create policy "public insert contact" on public.contact_messages
  for insert with check (true);
drop policy if exists "admin read contact" on public.contact_messages;
create policy "admin read contact" on public.contact_messages
  for select using (public.is_admin());

-- ===== Media sosial: publik membaca akun aktif & postingan =====
alter table public.social_accounts enable row level security;
drop policy if exists "public read social accounts" on public.social_accounts;
create policy "public read social accounts" on public.social_accounts
  for select using (enabled = true);
drop policy if exists "admins manage social" on public.social_accounts;
create policy "admins manage social" on public.social_accounts
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.social_posts enable row level security;
drop policy if exists "public read social posts" on public.social_posts;
create policy "public read social posts" on public.social_posts
  for select using (true);

-- ===== Profil pengguna: diri sendiri membaca; administrator penuh mengelola =====
alter table public.profiles enable row level security;
drop policy if exists "self profile" on public.profiles;
create policy "self profile" on public.profiles
  for select using (id = auth.uid());
drop policy if exists "full admin profiles" on public.profiles;
create policy "full admin profiles" on public.profiles
  for all using (public.is_full_admin()) with check (public.is_full_admin());
