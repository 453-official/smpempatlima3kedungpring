-- Pengaturan taksonomi galeri yang dapat diedit administrator (kategori utama + sub-kategori).
create table if not exists public.gallery_category_settings (
  scope text primary key default 'global',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

alter table public.gallery_category_settings enable row level security;

drop policy if exists "gallery categories public read" on public.gallery_category_settings;
create policy "gallery categories public read" on public.gallery_category_settings
  for select using (true);

drop policy if exists "gallery categories admin manage" on public.gallery_category_settings;
create policy "gallery categories admin manage" on public.gallery_category_settings
  for all using (public.auth_role() = 'administrator')
  with check (public.auth_role() = 'administrator');

insert into public.gallery_category_settings (scope, data) values (
  'global',
  '{"taxonomy": [
    {"main": "Kesiswaan & Kepemimpinan", "subs": ["MPLS", "LDKS", "Kegiatan OSIS", "Class Meeting & Pentas Seni"]},
    {"main": "Kegiatan Belajar Mengajar (KBM) & Akademik", "subs": ["Pembelajaran di Kelas", "Kokurikuler", "Asesmen", "Ujian & Tryout", "Praktikum & Literasi"]},
    {"main": "Keagamaan & Pembinaan Karakter", "subs": ["Kegiatan Keagamaan", "Yasin dan Tahlil", "Sholat Berjamaah", "Peringatan Hari Besar Islam (PHBI)"]},
    {"main": "Kepramukaan, Ekstrakurikuler & Kunjungan", "subs": ["Pramuka", "Orientasi Pramuka", "Ekstrakurikuler", "Study Tour & Kunjungan Edukasi"]},
    {"main": "Prestasi, Upacara & Sosial", "subs": ["Prestasi Siswa", "Peringatan Hari Besar Nasional (PHBN)", "Kegiatan Sosial"]},
    {"main": "Guru, Sarpras & Kemitraan", "subs": ["Kegiatan Guru dan Tenaga Kependidikan", "Sarana, Prasarana & Lingkungan Sekolah", "Rapat & Pertemuan Wali Murid", "Kunjungan & Sosialisasi Instansi"]}
  ]}'::jsonb
)
on conflict (scope) do nothing;
