-- Kebijakan inbox admin: pesan kontak & pendaftar PPDB (idempotent).
-- Admin (administrator/admin_pengelola/kepala_sekolah) dapat membaca,
-- menandai selesai, mengubah status, dan menghapus. Publik tetap hanya
-- bisa mengirim (insert), tidak bisa membaca data orang lain.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

alter table public.contact_messages enable row level security;
drop policy if exists "admin read contact" on public.contact_messages;
drop policy if exists "admins manage contact" on public.contact_messages;
create policy "admins manage contact" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.ppdb_submissions enable row level security;
drop policy if exists "admin read ppdb" on public.ppdb_submissions;
drop policy if exists "admins manage ppdb submissions" on public.ppdb_submissions;
create policy "admins manage ppdb submissions" on public.ppdb_submissions
  for all using (public.is_admin()) with check (public.is_admin());
