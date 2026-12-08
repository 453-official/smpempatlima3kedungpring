-- Fase 2 lanjutan: materi ajar, kuis, berkas pengumpulan tugas, dan keunikan kehadiran.

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text,
  class_id uuid references public.classes(id) on delete set null,
  description text,
  file_url text,
  file_name text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text,
  class_id uuid references public.classes(id) on delete set null,
  questions jsonb not null default '[]',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  score numeric,
  correct_count int,
  total_count int,
  answers jsonb not null default '[]',
  submitted_at timestamptz not null default now()
);

alter table public.submissions add column if not exists file_url text;
alter table public.submissions add column if not exists file_name text;

create unique index if not exists attendance_student_date_uidx
  on public.attendance(student_id, date);

alter table public.materials enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;

-- Materi: baca admin / pemilik / siswa sekelas; tulis pemilik (guru/admin) atau admin penuh.
drop policy if exists "read materials" on public.materials;
create policy "read materials" on public.materials
  for select using (
    public.is_admin()
    or created_by = auth.uid()
    or class_id = (select class_id from public.profiles where id = auth.uid())
  );
drop policy if exists "create materials" on public.materials;
create policy "create materials" on public.materials
  for insert with check (
    created_by = auth.uid()
    and (public.is_admin() or public.auth_role() in ('guru', 'wali_kelas'))
  );
drop policy if exists "manage own materials" on public.materials;
create policy "manage own materials" on public.materials
  for update using (created_by = auth.uid() or public.is_full_admin())
  with check (created_by = auth.uid() or public.is_full_admin());
drop policy if exists "delete own materials" on public.materials;
create policy "delete own materials" on public.materials
  for delete using (created_by = auth.uid() or public.is_full_admin());

-- Kuis: pola yang sama dengan materi.
drop policy if exists "read quizzes" on public.quizzes;
create policy "read quizzes" on public.quizzes
  for select using (
    public.is_admin()
    or created_by = auth.uid()
    or class_id = (select class_id from public.profiles where id = auth.uid())
  );
drop policy if exists "create quizzes" on public.quizzes;
create policy "create quizzes" on public.quizzes
  for insert with check (
    created_by = auth.uid()
    and (public.is_admin() or public.auth_role() in ('guru', 'wali_kelas'))
  );
drop policy if exists "manage own quizzes" on public.quizzes;
create policy "manage own quizzes" on public.quizzes
  for update using (created_by = auth.uid() or public.is_full_admin())
  with check (created_by = auth.uid() or public.is_full_admin());
drop policy if exists "delete own quizzes" on public.quizzes;
create policy "delete own quizzes" on public.quizzes
  for delete using (created_by = auth.uid() or public.is_full_admin());

-- Percobaan kuis: siswa menulis percobaannya sendiri; guru pemilik kuis/admin membaca hasilnya.
drop policy if exists "read own quiz attempts" on public.quiz_attempts;
create policy "read own quiz attempts" on public.quiz_attempts
  for select using (
    public.is_admin()
    or student_id = (select student_id from public.profiles where id = auth.uid())
    or exists (select 1 from public.quizzes q where q.id = quiz_id and q.created_by = auth.uid())
  );
drop policy if exists "create own quiz attempts" on public.quiz_attempts;
create policy "create own quiz attempts" on public.quiz_attempts
  for insert with check (
    student_id = (select student_id from public.profiles where id = auth.uid())
  );
