-- Fase 2/3 (koreksi live): tabel data akademik belum memiliki kebijakan RLS di
-- database live sehingga halaman admin membaca 0 baris. Pasang kebijakan baca/tulis
-- sesuai migrasi 0002/0010/0011 dengan dukungan kategori akses (is_admin/is_full_admin
-- versi kategori-aware). Idempoten: drop-if-exists lalu create.

create or replace function public.is_content_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select public.auth_role() in ('administrator','admin_pengelola')
  or exists (
    select 1 from public.user_categories uc
    join public.access_categories ac on ac.id = uc.category_id
    where uc.user_id = auth.uid()
      and uc.revoked_at is null
      and ac.active
      and ac.legacy_role::text in ('administrator','admin_pengelola')
  )
$$;

grant execute on function public.is_content_admin() to authenticated, anon;

/** True bila peran profil ATAU salah satu kategori akses aktif pengguna termasuk daftar peran. */
create or replace function public.has_role_in(_roles text[])
returns boolean language sql stable security definer set search_path = public
as $$
  select coalesce(public.auth_role()::text = any(_roles), false)
  or exists (
    select 1 from public.user_categories uc
    join public.access_categories ac on ac.id = uc.category_id
    where uc.user_id = auth.uid()
      and uc.revoked_at is null
      and ac.active
      and ac.legacy_role::text = any(_roles)
  )
$$;

grant execute on function public.has_role_in(text[]) to authenticated, anon;

-- ===== Siswa =====
alter table public.students enable row level security;

drop policy if exists "student self" on public.students;
create policy "student self" on public.students
  for select using (
    id = (select student_id from public.profiles where id = auth.uid())
    or id = (select master_ref_id from public.profiles where id = auth.uid() and master_ref_type in ('student','alumni'))
  );

drop policy if exists "teacher/wali read class students" on public.students;
create policy "teacher/wali read class students" on public.students
  for select using (
    public.is_admin()
    or public.auth_role() in ('guru','wali_kelas')
  );

drop policy if exists "admins insert students" on public.students;
create policy "admins insert students" on public.students
  for insert with check (public.is_content_admin());

drop policy if exists "admins update students" on public.students;
create policy "admins update students" on public.students
  for update using (public.is_content_admin()) with check (public.is_content_admin());

drop policy if exists "admins delete students" on public.students;
create policy "admins delete students" on public.students
  for delete using (public.is_content_admin());

-- ===== Kelas & rombel =====
alter table public.classes enable row level security;

drop policy if exists "staff read classes" on public.classes;
create policy "staff read classes" on public.classes
  for select using (
    public.is_admin()
    or public.auth_role() in ('guru','wali_kelas')
  );

drop policy if exists "admins manage classes" on public.classes;
create policy "admins manage classes" on public.classes
  for all using (public.is_content_admin()) with check (public.is_content_admin());

-- ===== Tahun ajaran =====
alter table public.academic_years enable row level security;

drop policy if exists "staff read academic years" on public.academic_years;
create policy "staff read academic years" on public.academic_years
  for select using (
    public.is_admin()
    or public.auth_role() in ('guru','wali_kelas')
  );

drop policy if exists "admins manage academic years" on public.academic_years;
create policy "admins manage academic years" on public.academic_years
  for all using (public.is_content_admin()) with check (public.is_content_admin());
