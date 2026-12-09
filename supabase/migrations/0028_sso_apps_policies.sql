-- Portal SSO: aplikasi terhubung dikelola administrator; daftarnya dapat dibaca
-- pengguna login (nama saja, tanpa kredensial), pengelolaan hanya Super Administrator.

alter table public.connected_apps enable row level security;

drop policy if exists "authenticated read connected apps" on public.connected_apps;
create policy "authenticated read connected apps" on public.connected_apps
  for select using (auth.uid() is not null);

drop policy if exists "full admins manage connected apps" on public.connected_apps;
create policy "full admins manage connected apps" on public.connected_apps
  for all using (public.is_full_admin()) with check (public.is_full_admin());
