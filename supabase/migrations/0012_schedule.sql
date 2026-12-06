-- Jadwal pelajaran per kelas (idempotent). Tabel baru + RLS.

create table if not exists public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  subject text not null,
  teacher_id uuid references public.teachers(id) on delete set null,
  teacher_name text,
  day text not null,
  start_time time,
  end_time time,
  room text,
  order_idx int default 0,
  created_at timestamptz not null default now()
);

create index if not exists class_schedules_class_idx on public.class_schedules (class_id, day, start_time);

create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

grant execute on function public.auth_role() to authenticated, anon;

alter table public.class_schedules enable row level security;

-- Baca: siswa membaca jadwal kelasnya; seluruh staf membaca semua
drop policy if exists "read class schedules" on public.class_schedules;
create policy "read class schedules" on public.class_schedules
  for select using (
    class_id = (select class_id from public.profiles where id = auth.uid())
    or public.auth_role() in ('administrator','admin_pengelola','kepala_sekolah','wali_kelas','guru')
  );

-- Tulis: admin editor
drop policy if exists "admins manage class schedules" on public.class_schedules;
create policy "admins manage class schedules" on public.class_schedules
  for all using (public.auth_role() in ('administrator','admin_pengelola'))
  with check (public.auth_role() in ('administrator','admin_pengelola'));
