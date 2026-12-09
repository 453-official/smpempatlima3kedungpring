-- Fase 2 (koreksi live): kebijakan portal pembelajaran (migrasi 0010) belum
-- terpasang di database live sehingga tabel tugas/pengumpulan/nilai/kehadiran/
-- rapor/catatan wali tidak dapat dibaca-ditulis sesi portal. Pasang ulang secara
-- idempoten memakai has_role_in() (sadar kategori) dari migrasi 0026.

-- Kehadiran
alter table public.attendance enable row level security;
drop policy if exists "kepala/admin read all attendance" on public.attendance;
create policy "kepala/admin read all attendance" on public.attendance
  for select using (
    public.is_admin()
    or public.has_role_in(array['guru','wali_kelas'])
    or student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
  );
drop policy if exists "staff write attendance" on public.attendance;
create policy "staff write attendance" on public.attendance
  for insert with check (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "staff update attendance" on public.attendance;
create policy "staff update attendance" on public.attendance
  for update using (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  ) with check (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "staff delete attendance" on public.attendance;
create policy "staff delete attendance" on public.attendance
  for delete using (public.is_content_admin());

-- Tugas
alter table public.assignments enable row level security;
drop policy if exists "read assignments" on public.assignments;
create policy "read assignments" on public.assignments
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    or created_by = auth.uid()
    or public.is_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "create assignments" on public.assignments;
create policy "create assignments" on public.assignments
  for insert with check (
    created_by = auth.uid()
    and (public.is_content_admin() or public.has_role_in(array['guru','wali_kelas']))
  );
drop policy if exists "update own assignments" on public.assignments;
create policy "update own assignments" on public.assignments
  for update using (created_by = auth.uid() or public.is_content_admin())
  with check (created_by = auth.uid() or public.is_content_admin());
drop policy if exists "delete assignments" on public.assignments;
create policy "delete assignments" on public.assignments
  for delete using (created_by = auth.uid() or public.is_content_admin());

-- Pengumpulan tugas
alter table public.submissions enable row level security;
drop policy if exists "read submissions" on public.submissions;
create policy "read submissions" on public.submissions
  for select using (
    student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
    or public.is_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "student insert submission" on public.submissions;
create policy "student insert submission" on public.submissions
  for insert with check (
    student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
  );
drop policy if exists "update submissions" on public.submissions;
create policy "update submissions" on public.submissions
  for update using (
    student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
    or public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  ) with check (
    student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
    or public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );

-- Nilai
alter table public.grades enable row level security;
drop policy if exists "staff read grades" on public.grades;
create policy "staff read grades" on public.grades
  for select using (
    public.is_admin()
    or public.has_role_in(array['guru','wali_kelas'])
    or student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
  );
drop policy if exists "staff write grades" on public.grades;
create policy "staff write grades" on public.grades
  for insert with check (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "staff update grades" on public.grades;
create policy "staff update grades" on public.grades
  for update using (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  ) with check (
    public.is_content_admin()
    or public.has_role_in(array['guru','wali_kelas'])
  );
drop policy if exists "admin delete grades" on public.grades;
create policy "admin delete grades" on public.grades
  for delete using (public.is_content_admin());

-- Rapor
alter table public.reports enable row level security;
drop policy if exists "read reports" on public.reports;
create policy "read reports" on public.reports
  for select using (
    public.is_admin()
    or public.has_role_in(array['guru','wali_kelas'])
    or student_id = coalesce((select student_id from public.profiles where id = auth.uid()), (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni')))
  );
drop policy if exists "wali write reports" on public.reports;
create policy "wali write reports" on public.reports
  for insert with check (
    public.is_content_admin()
    or public.has_role_in(array['wali_kelas'])
  );
drop policy if exists "wali update reports" on public.reports;
create policy "wali update reports" on public.reports
  for update using (
    public.is_content_admin()
    or public.has_role_in(array['wali_kelas'])
  ) with check (
    public.is_content_admin()
    or public.has_role_in(array['wali_kelas'])
  );

-- Catatan wali kelas
alter table public.homeroom_notes enable row level security;
drop policy if exists "read homeroom notes" on public.homeroom_notes;
create policy "read homeroom notes" on public.homeroom_notes
  for select using (
    author_id = auth.uid()
    or class_id = (select class_id from public.profiles where id = auth.uid())
    or public.is_admin()
    or public.has_role_in(array['wali_kelas'])
  );
drop policy if exists "create homeroom notes" on public.homeroom_notes;
create policy "create homeroom notes" on public.homeroom_notes
  for insert with check (
    author_id = auth.uid()
    and (public.is_content_admin() or public.has_role_in(array['wali_kelas']))
  );
drop policy if exists "update own homeroom notes" on public.homeroom_notes;
create policy "update own homeroom notes" on public.homeroom_notes
  for update using (author_id = auth.uid() or public.is_content_admin())
  with check (author_id = auth.uid() or public.is_content_admin());
drop policy if exists "delete homeroom notes" on public.homeroom_notes;
create policy "delete homeroom notes" on public.homeroom_notes
  for delete using (author_id = auth.uid() or public.is_content_admin());
