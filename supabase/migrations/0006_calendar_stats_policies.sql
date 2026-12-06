-- Kebijakan tulis + baca publik untuk Kalender dan Statistik sekolah.
-- Idempotent: aman dijalankan berulang di Supabase SQL Editor.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

-- ============================= Kalender =============================
alter table public.calendar_events enable row level security;
drop policy if exists "editors manage calendar_events" on public.calendar_events;
create policy "editors manage calendar_events" on public.calendar_events
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read calendar_events" on public.calendar_events;
create policy "public read calendar_events" on public.calendar_events
  for select using (true);

-- ============================= Statistik ============================
alter table public.school_stats enable row level security;
drop policy if exists "editors manage school_stats" on public.school_stats;
create policy "editors manage school_stats" on public.school_stats
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read school_stats" on public.school_stats;
create policy "public read school_stats" on public.school_stats
  for select using (true);
