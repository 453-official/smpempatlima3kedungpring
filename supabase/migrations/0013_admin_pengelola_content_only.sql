-- Admin Pengelola hanya untuk perubahan postingan/konten.
-- Pengaturan akun media sosial dan inbox (pesan kontak, pendaftar PPDB)
-- bukan konten publik → hanya administrator (dan kepala sekolah untuk membaca inbox).

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_full_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() = 'administrator' $$;

grant execute on function public.auth_role(), public.is_full_admin() to authenticated, anon;

-- Akun media sosial = pengaturan, bukan postingan
alter table public.social_accounts enable row level security;
drop policy if exists "admins manage social" on public.social_accounts;
drop policy if exists "full admin social" on public.social_accounts;
create policy "full admin social" on public.social_accounts
  for all using (public.is_full_admin()) with check (public.is_full_admin());

-- Inbox pesan kontak: baca/kelola administrator & kepala sekolah
alter table public.contact_messages enable row level security;
drop policy if exists "admins manage contact" on public.contact_messages;
drop policy if exists "inbox manage contact" on public.contact_messages;
create policy "inbox manage contact" on public.contact_messages
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));

-- Inbox PPDB: baca/kelola administrator & kepala sekolah
alter table public.ppdb_submissions enable row level security;
drop policy if exists "admins manage ppdb submissions" on public.ppdb_submissions;
drop policy if exists "inbox manage ppdb" on public.ppdb_submissions;
create policy "inbox manage ppdb" on public.ppdb_submissions
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));
