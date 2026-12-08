-- Fase 2 (fondasi data penghubung):
-- 1) Akun login guru ditautkan ke data induk `teachers` melalui user_id (opsional:
--    guru daftar publik/GTY tanpa akun tetap dapat tercatat).
-- 2) Penugasan mengajar per kelas (`teacher_classes`) agar ringkasan & jadwal guru
--    terbaca dari penugasan resmi sekolah, bukan hanya dari tugas yang pernah dibuat.

alter table public.teachers
  add column if not exists user_id uuid references public.profiles(id) on delete set null;

create unique index if not exists teachers_user_id_uidx
  on public.teachers(user_id) where user_id is not null;

create table if not exists public.teacher_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  subject text,
  created_at timestamptz not null default now(),
  unique (teacher_id, class_id, subject)
);

create index if not exists teacher_classes_teacher_idx on public.teacher_classes(teacher_id);
create index if not exists teacher_classes_class_idx on public.teacher_classes(class_id);

alter table public.teacher_classes enable row level security;

-- Baca: admin (termasuk kategori admin pengelola), guru pemilik penugasan, atau siswa kelas tersebut.
drop policy if exists "read teacher classes" on public.teacher_classes;
create policy "read teacher classes" on public.teacher_classes
  for select using (
    public.is_admin()
    or exists (select 1 from public.teachers t where t.id = teacher_id and t.user_id = auth.uid())
    or (select class_id from public.profiles where id = auth.uid()) = class_id
  );

-- Tulis: hanya Super Administrator (halaman penugasan berada di area administrator).
drop policy if exists "full admins manage teacher classes" on public.teacher_classes;
create policy "full admins manage teacher classes" on public.teacher_classes
  for all using (public.is_full_admin()) with check (public.is_full_admin());
