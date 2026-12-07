-- Sistem registrasi terverifikasi + multi-kategori (aditif, non-destruktif).
-- Gunakan tabel existing: profiles, teachers (data induk guru/tendik), students (data induk peserta didik/alumni).

-- Peran alumni pada enum existing.
alter type public.user_role add value if not exists 'alumni';

-- Data induk guru/tendik: NUPTK (satu identitas satu akun).
alter table public.teachers add column if not exists nuptk text;
create unique index if not exists teachers_nuptk_unique on public.teachers (nuptk) where nuptk is not null and nuptk <> '';

-- Data induk peserta didik: status aktif/alumni + tahun lulus.
alter table public.students add column if not exists student_status text default 'aktif';
alter table public.students add column if not exists graduation_year text;
create unique index if not exists students_nisn_unique on public.students (nisn) where nisn is not null and nisn <> '';

-- Profil: hasil registrasi mandiri & verifikasi/persetujuan.
alter table public.profiles add column if not exists whatsapp text;
alter table public.profiles add column if not exists verification_status text default 'disetujui';
alter table public.profiles add column if not exists approval_note text;
alter table public.profiles add column if not exists master_ref_type text;
alter table public.profiles add column if not exists master_ref_id uuid;
alter table public.profiles add column if not exists identity_masked text;
alter table public.profiles add column if not exists registered_group text;
create unique index if not exists profiles_master_unique
  on public.profiles (master_ref_type, master_ref_id)
  where master_ref_type is not null and master_ref_id is not null;

-- Daftar kategori akses yang dapat diberikan administrator.
create table if not exists public.access_categories (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  label text not null,
  description text,
  dashboard_path text not null default '/akun',
  legacy_role text not null default 'viewer',
  sort_order int default 0,
  active boolean default true,
  created_at timestamptz default now()
);

insert into public.access_categories (code, label, description, dashboard_path, legacy_role, sort_order) values
  ('GURU', 'Guru', 'Dashboard guru dan tugas mengajar', '/guru/dashboard', 'guru', 10),
  ('KEPALA_SEKOLAH', 'Kepala Sekolah', 'Dashboard kepala sekolah', '/kepala-sekolah/dashboard', 'kepala_sekolah', 20),
  ('WALI_KELAS', 'Wali Kelas', 'Dashboard wali kelas', '/wali-kelas/dashboard', 'wali_kelas', 30),
  ('WAKASEK', 'Wakil Kepala Sekolah', 'Dashboard wakil kepala sekolah (portal guru)', '/guru/dashboard', 'guru', 40),
  ('KEPALA_TU', 'Kepala Tata Usaha', 'Portal tata usaha (portal guru)', '/guru/dashboard', 'guru', 50),
  ('KEPALA_LAB_KOMPUTER', 'Kepala Laboratorium Komputer', 'Portal laboratorium komputer (portal guru)', '/guru/dashboard', 'guru', 60),
  ('KEPALA_PERPUSTAKAAN', 'Kepala Perpustakaan', 'Portal perpustakaan (portal guru)', '/guru/dashboard', 'guru', 70),
  ('OPERATOR', 'Operator Sekolah', 'Portal operator sekolah (portal guru)', '/guru/dashboard', 'guru', 80),
  ('TENAGA_KEPENDIDIKAN', 'Tenaga Kependidikan', 'Portal tenaga kependidikan (portal guru)', '/guru/dashboard', 'guru', 90),
  ('SISWA', 'Peserta Didik', 'Dashboard peserta didik aktif', '/siswa/dashboard', 'siswa', 100),
  ('ALUMNI', 'Alumni', 'Halaman akun alumni', '/akun', 'alumni', 110)
on conflict (code) do nothing;

-- Relasi satu akun dengan banyak kategori.
create table if not exists public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.access_categories(id) on delete cascade,
  is_primary boolean default false,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz default now(),
  revoked_at timestamptz,
  created_at timestamptz default now()
);
create unique index if not exists user_categories_active_unique
  on public.user_categories (user_id, category_id) where revoked_at is null;

-- Riwayat verifikasi/persetujuan & perubahan kategori (audit).
create table if not exists public.user_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  status_before text,
  status_after text,
  note text,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- RLS: aktifkan dan beri kebijakan dasar (operasi server-admin memakai service role).
alter table public.access_categories enable row level security;
alter table public.user_categories enable row level security;
alter table public.user_verifications enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "categories public read" on public.access_categories;
create policy "categories public read" on public.access_categories
  for select using (active = true);

drop policy if exists "own categories read" on public.user_categories;
create policy "own categories read" on public.user_categories
  for select using (user_id = auth.uid() or public.auth_role() = 'administrator');

drop policy if exists "verifications admin read" on public.user_verifications;
create policy "verifications admin read" on public.user_verifications
  for select using (user_id = auth.uid() or public.auth_role() = 'administrator');

drop policy if exists "audit admin read" on public.audit_logs;
create policy "audit admin read" on public.audit_logs
  for select using (public.auth_role() = 'administrator');
