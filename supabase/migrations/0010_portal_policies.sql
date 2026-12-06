-- Kebijakan portal per peran: siswa, wali kelas, guru, kepala sekolah (idempotent).
-- Prasyarat: 0009 sudah dijalankan.

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah') $$;

grant execute on function public.auth_role(), public.is_admin() to authenticated, anon;

-- Tahun ajaran aktif dapat dibaca semua pengguna login
alter table public.academic_years enable row level security;
drop policy if exists "authenticated read academic years" on public.academic_years;
create policy "authenticated read academic years" on public.academic_years
  for select using (auth.uid() is not null);

-- Kelas: siswa membaca kelasnya sendiri; staf membaca semua
alter table public.classes enable row level security;
drop policy if exists "own class or staff read classes" on public.classes;
create policy "own class or staff read classes" on public.classes
  for select using (
    id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );
drop policy if exists "admins manage classes" on public.classes;
create policy "admins manage classes" on public.classes
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));

-- Kehadiran: kepala sekolah & admin membaca semua; staf menulis; siswa membaca miliknya (sudah ada)
alter table public.attendance enable row level security;
drop policy if exists "kepala/admin read all attendance" on public.attendance;
create policy "kepala/admin read all attendance" on public.attendance
  for select using (public.auth_role() in ('kepala_sekolah','administrator','admin_pengelola'));
drop policy if exists "staff write attendance" on public.attendance;
create policy "staff write attendance" on public.attendance
  for insert with check (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'));
drop policy if exists "staff update attendance" on public.attendance;
create policy "staff update attendance" on public.attendance
  for update using (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'))
  with check (public.auth_role() in ('wali_kelas','guru','administrator','admin_pengelola'));
drop policy if exists "staff delete attendance" on public.attendance;
create policy "staff delete attendance" on public.attendance
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));

-- Tugas: siswa membaca tugas kelasnya; pembuat/staf mengelola
alter table public.assignments enable row level security;
drop policy if exists "read assignments" on public.assignments;
create policy "read assignments" on public.assignments
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    or created_by = auth.uid()
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );
drop policy if exists "create assignments" on public.assignments;
create policy "create assignments" on public.assignments
  for insert with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "update own assignments" on public.assignments;
create policy "update own assignments" on public.assignments
  for update using (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'))
  with check (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "delete assignments" on public.assignments;
create policy "delete assignments" on public.assignments
  for delete using (created_by = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));

-- Pengumpulan tugas: siswa menulis miliknya; guru/wali membaca tugas kelasnya
alter table public.submissions enable row level security;
drop policy if exists "read submissions" on public.submissions;
create policy "read submissions" on public.submissions
  for select using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola')
  );
drop policy if exists "student insert submission" on public.submissions;
create policy "student insert submission" on public.submissions
  for insert with check (
    student_id = (select student_id from public.profiles where id = auth.uid())
  );
drop policy if exists "update submissions" on public.submissions;
create policy "update submissions" on public.submissions
  for update using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola')
  )
  with check (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola')
  );

-- Nilai: staf membaca & menulis; siswa membaca miliknya (sudah ada)
alter table public.grades enable row level security;
drop policy if exists "staff read grades" on public.grades;
create policy "staff read grades" on public.grades
  for select using (public.auth_role() in ('guru','wali_kelas','kepala_sekolah','administrator','admin_pengelola'));
drop policy if exists "staff write grades" on public.grades;
create policy "staff write grades" on public.grades
  for insert with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "staff update grades" on public.grades;
create policy "staff update grades" on public.grades
  for update using (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'))
  with check (public.auth_role() in ('guru','wali_kelas','administrator','admin_pengelola'));
drop policy if exists "admin delete grades" on public.grades;
create policy "admin delete grades" on public.grades
  for delete using (public.auth_role() in ('administrator','admin_pengelola'));

-- Rapor: wali/staf membaca; wali/admin menulis
alter table public.reports enable row level security;
drop policy if exists "read reports" on public.reports;
create policy "read reports" on public.reports
  for select using (
    student_id = (select student_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('wali_kelas','kepala_sekolah','administrator','admin_pengelola','guru')
  );
drop policy if exists "wali write reports" on public.reports;
create policy "wali write reports" on public.reports
  for insert with check (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));
drop policy if exists "wali update reports" on public.reports;
create policy "wali update reports" on public.reports
  for update using (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'))
  with check (public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));

-- Catatan wali kelas: penulis & wali sekelas membaca; penulis mengedit
alter table public.homeroom_notes enable row level security;
drop policy if exists "read homeroom notes" on public.homeroom_notes;
create policy "read homeroom notes" on public.homeroom_notes
  for select using (
    author_id = auth.uid()
    or class_id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('kepala_sekolah','administrator','admin_pengelola')
  );
drop policy if exists "create homeroom notes" on public.homeroom_notes;
create policy "create homeroom notes" on public.homeroom_notes
  for insert with check (author_id = auth.uid() and public.auth_role() in ('wali_kelas','administrator','admin_pengelola'));
drop policy if exists "update own homeroom notes" on public.homeroom_notes;
create policy "update own homeroom notes" on public.homeroom_notes
  for update using (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'))
  with check (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));
drop policy if exists "delete homeroom notes" on public.homeroom_notes;
create policy "delete homeroom notes" on public.homeroom_notes
  for delete using (author_id = auth.uid() or public.auth_role() in ('administrator','admin_pengelola'));
