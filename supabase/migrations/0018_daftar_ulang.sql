-- Formulir daftar ulang siswa aktif (idempotent, non-destruktif).
create table if not exists public.daftar_ulang_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  nisn text,
  current_class text,
  gender text,
  birth_place text,
  birth_date date,
  address text,
  parent_name text,
  parent_phone text,
  academic_year text,
  documents jsonb default '[]'::jsonb,
  status text default 'menunggu',
  created_at timestamptz default now()
);

alter table public.daftar_ulang_submissions enable row level security;

drop policy if exists "public insert daftar ulang" on public.daftar_ulang_submissions;
create policy "public insert daftar ulang" on public.daftar_ulang_submissions
  for insert with check (true);

drop policy if exists "inbox manage daftar ulang" on public.daftar_ulang_submissions;
create policy "inbox manage daftar ulang" on public.daftar_ulang_submissions
  for all using (public.auth_role() in ('administrator','kepala_sekolah'))
  with check (public.auth_role() in ('administrator','kepala_sekolah'));
