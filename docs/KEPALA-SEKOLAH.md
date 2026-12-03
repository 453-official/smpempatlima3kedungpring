# Kepala Sekolah Portal — Fase 1 (Simulasi UI)

## Bagian 1 — Login Kepala Sekolah (`/kepala-sekolah/login`, `/kepala-sekolah/login/lupa-password`)
- Bersih, **berwibawa**, jelas; **identitas resmi sekolah** + **penanda peran Kepala Sekolah**.
- **Alur login standar ringkas**: **Akun/Username** + **Password** + **tampilkan/sembunyikan** + **Masuk**. **Tanpa** verifikasi rumit.
- Umpan balik: **indikator proses masuk**, **notifikasi username/password tidak sesuai** (demo `salah`), **loading**, **success**, **lupa password**, **bantuan admin**.
- Tautan satu portal `/login`, login admin `/admin/login`, dashboard admin `/admin`. Simulasi Fase 1.

## Bagian 2 — Dashboard Kepala Sekolah (`/kepala-sekolah/dashboard`, shell sendiri; sidebar lg + bottom bar mobile)
1. **Header & Navigasi**: identitas kepala + **periode/tahun ajaran aktif**, **status pembaruan data sistem**, **notifikasi**.
2. **Ringkasan Eksekutif Sekolah** (lintas kelas/tingkat): **total siswa**, **jumlah guru & wali kelas**, **rekap kehadiran harian/periode (hadir/sakit/izin/alpa)**, **capaian akademik/nilai + progres penyelesaian rapor**.
3. **Pantauan Per Kelas & Rekap Laporan** (`/kepala-sekolah/kelas`): performa tiap kelas/rombel (kehadiran, ketuntasan tugas/nilai, progres rapor, **catatan wali kelas**), **cari/filter**, **detail**, **ekspor/cetak rekap** (Fase 2).
4. **Pengumuman & Kebijakan/Catatan Pimpinan** (`/kepala-sekolah/pengumuman`): **pengumuman tingkat sekolah** + **catatan/arahan untuk guru/wali kelas**.
5. **Pengaturan Akun** (`/kepala-sekolah/pengaturan`): ganti password + dasar.

## Data & keamanan
- **Semua data sistem terhubung difilter cakupan sekolah TP aktif** (`kepala-sekolah-service`). **Loading + empty state + error**.
- Angka resmi yang diketahui: **total siswa 82**, **guru GTY 10** (TP 2026/2027); sisanya disinkronkan sistem; **tidak ada data dikarang**.
- **Fase 2**: **RBAC `kepala_sekolah`** + **RLS** + SSO + session + audit. `kepala-sekolah-service` diganti query Supabase tanpa ubah UI. Peran `kepala_sekolah` di satu portal → `/kepala-sekolah/dashboard`.
