-- Koreksi: Admin Pengelola BOLEH mengelola konten media sosial (akun & postingan),
-- karena itu bagian dari konten kegiatan sekolah. Pengaturan sistem lain tetap administrator.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

alter table public.social_accounts enable row level security;
drop policy if exists "full admin social" on public.social_accounts;
drop policy if exists "admins manage social" on public.social_accounts;
create policy "admins manage social" on public.social_accounts
  for all using (public.is_admin()) with check (public.is_admin());

-- Postingan media sosial: konten, boleh dikelola admin (termasuk admin_pengelola)
alter table public.social_posts enable row level security;
drop policy if exists "public read social posts" on public.social_posts;
create policy "public read social posts" on public.social_posts
  for select using (true);
drop policy if exists "admins manage social posts" on public.social_posts;
create policy "admins manage social posts" on public.social_posts
  for all using (public.is_admin()) with check (public.is_admin());
