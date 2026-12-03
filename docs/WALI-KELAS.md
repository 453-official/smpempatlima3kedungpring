# Wali Kelas Portal — Fase 1 (Simulasi UI)

## Bagian 1 — Login Wali Kelas (`/wali-kelas/login`, `/wali-kelas/login/lupa-password`)
- Bersih, ramah, jelas; **identitas sekolah** + **penanda peran Wali Kelas**.
- **Alur login standar ringkas**: **Akun/Username** + **Password** + **tampilkan/sembunyikan password** + **Masuk**. **Tanpa** verifikasi rumit (tidak ada 2FA/captcha yang tidak diminta).
- Umpan balik: **indikator proses masuk**, **error username/password tidak sesuai** (demo `salah`), **loading**, **success**, **lupa password**, **bantuan admin**.
- **Tautan satu portal**: `/login` (peran Wali Kelas → `/wali-kelas/dashboard`). Lihat `docs/PORTAL-SSO.md`.
- **Simulasi Fase 1**: autentikasi nyata Fase 2; tidak ada kredensial dibuat.

## Bagian 2 — Dashboard Wali Kelas (`/wali-kelas/dashboard`, shell sendiri; sidebar lg + bottom bar mobile)
1. **Header & Navigasi**: identitas wali + **kelas/rombel binaan + tahun ajaran aktif**, **notifikasi**, keluar.
2. **Ringkasan Kelas Binaan**: **jumlah siswa**, **rekap kehadiran harian/periode (hadir/sakit/izin/alpa)**, **status pengumpulan tugas/nilai**, **status pembaruan data dari sistem terhubung**.
3. **Daftar Siswa & Pantauan Akademik** (`/wali-kelas/siswa`, `/wali-kelas/siswa/[id]`): tabel/list siswa kelas binaan **cari/filter**, ringkasan kehadiran + progres tugas/nilai, **akses cepat profil + catatan/rapor** per siswa.
4. **Catatan Wali Kelas & Komunikasi** (`/wali-kelas/catatan`, `/wali-kelas/pengumuman`): input/kelola **catatan wali kelas** siswa/kelas + **pengumuman info kelas**.
5. **Pengaturan Akun** (`/wali-kelas/pengaturan`): ganti password + dasar.

## Data & keamanan
- Semua data **sistem terhubung difilter kelas binaan wali** (`wali-kelas-service`, `class_id = wali.class_id`, `wali_id = auth.uid()`). **Loading + empty state** + error.
- **Simulasi**: tidak ada siswa/wali sungguhan; kelas placeholder; **tidak ada data dikarang**.
- **Fase 2**: **RBAC `wali_kelas`** + kelas binaan + **RLS** + SSO + session + audit. `wali-kelas-service` diganti query Supabase tanpa ubah UI. Lihat `docs/BACKEND-REQUIREMENTS.md`, `docs/PORTAL-SSO.md`.
