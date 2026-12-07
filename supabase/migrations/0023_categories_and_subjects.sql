-- Kategori akses tambahan (Admin, Waka Kurikulum, Waka Kesiswaan) dan
-- kolom mapel/bidang yang diampu pada profil akun guru/tenaga kependidikan.
-- Kategori hanya dapat ditetapkan administrator; guru mengisi mapel sendiri
-- di Pengaturan Dasar akun.

alter table public.profiles
  add column if not exists teaching_subjects text;

-- Tambah kategori baru hanya bila kodenya belum ada (aman dijalankan berulang):
insert into public.access_categories (code, label, description, dashboard_path, legacy_role, sort_order, active)
select v.code, v.label, v.description, v.dashboard_path, v.legacy_role, v.sort_order, true
from (values
  ('ADMIN_PENGELOLA', 'Admin', 'Admin konten situs (bukan Super Administrator)', '/admin', 'admin_pengelola', 15),
  ('WAKA_KURIKULUM', 'Waka Kurikulum', 'Wakil kepala sekolah bidang kurikulum', '/guru/dashboard', 'guru', 33),
  ('WAKA_KESISWAAN', 'Waka Kesiswaan', 'Wakil kepala sekolah bidang kesiswaan', '/guru/dashboard', 'guru', 34)
) as v(code, label, description, dashboard_path, legacy_role, sort_order)
where not exists (select 1 from public.access_categories ac where ac.code = v.code);
