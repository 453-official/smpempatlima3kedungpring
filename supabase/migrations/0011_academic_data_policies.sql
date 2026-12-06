-- Kebijakan pengelolaan data akademik: tahun ajaran, kelas, siswa (idempotent).
-- Penulisan hanya administrator & admin pengelola; guru/wali/kepala tetap
-- dapat membaca lewat policy 0010.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

grant execute on function public.auth_role() to authenticated, anon;

-- Tahun ajaran: kelola oleh admin editor
alter table public.academic_years enable row level security;
drop policy if exists "admins manage academic years" on public.academic_years;
create policy "admins manage academic years" on public.academic_years
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Kelas: kelola oleh admin editor (ditegaskan ulang dari 0010)
alter table public.classes enable row level security;
drop policy if exists "admins manage classes" on public.classes;
create policy "admins manage classes" on public.classes
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Siswa: tulis oleh admin editor
alter table public.students enable row level security;
drop policy if exists "admins insert students" on public.students;
create policy "admins insert students" on public.students
  for insert with check (public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "admins update students" on public.students;
create policy "admins update students" on public.students
  for update using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "admins delete students" on public.students;
create policy "admins delete students" on public.students
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));
