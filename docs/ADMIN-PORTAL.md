# Administrator Portal — Fase 1 (Simulasi UI)

## Bagian 1 — Login Administrator (`/admin/login`, `/admin/login/lupa-sandi`)
- Bersih, aman, profesional; **identitas sistem website sekolah** (logo, nama, "Akses khusus administrator").
- Form khusus admin: **ID Admin / Username / Email**, **Kata sandi** + **tampilkan/sembunyikan**, keamanan tambahan **2FA (kode 6 digit)** + **captcha** (simulasi), **Masuk**.
- **Status login**, **error kredensial salah** (demo akun `salah`), **loading**, **success**, **lupa kata sandi**, **bantuan sistem**.
- **Simulasi Fase 1**: tidak ada autentikasi nyata/kredensial dibuat. Auth + **RBAC** + **2FA** + captcha nyata **Fase 2**.
- **SSO**: tombol "Masuk dengan SSO" (Fase 2 OIDC/SAML; lihat `docs/PORTAL-SSO.md`).
- `/admin/login` berdiri sendiri (tanpa shell dashboard); `/admin/login/lupa-sandi`.
- Akses admin disembunyikan dari `/admin`, `/login` (portal) tetap punya tautan Admin. (Route guard nyata Fase 2.)

## Bagian 2 — Dashboard Administrator (`/admin`)
1. **Header & Navigasi**: profil admin (nama/role), **status koneksi sistem**, **notifikasi log sistem/sinkronisasi**, **sidebar layar lebar + menu mobile** (20 menu). `AdminShell`.
2. **Ringkasan Status Sistem & Aplikasi Terhubung**: kartu per aplikasi (**status terhubung/terputus/gangguan**, **waktu sinkronisasi terakhir**, **jumlah data tersinkron**: siswa/jadwal/absensi/nilai). Aplikasi resmi diisi admin; **tidak diarang**.
3. **Pusat Kontrol Sinkronisasi Data** (`SyncCenter`):
   - **Sinkronisasi otomatis**: toggle aktif + **konfirmasi**, **interval** (per jam/harian/mingguan/kustom), **aturan pemetaan/filter data**.
   - **Pemicu manual per modul** atau **seluruh aplikasi terhubung**, **progres** (berjalan/berhasil/gagal), **batalkan**, **coba ulang**.
   - **Riwayat log sinkronisasi**: waktu, sumber, jenis data, **record berhasil/gagal**, **pesan error**. **empty state**; **loading**.
   - **Konfirmasi sebelum aksi penting** (sinkron massal / ubah mode jadwal).
4. **Manajemen Sistem Website**: **pengaturan umum**, **hak akses/pengguna (RBAC)**, **maintenance mode**, **keamanan** + 20 menu konten.

## Keamanan (Fase 2)
Auth admin, **RBAC**, **2FA**, session, audit log, rate limit, **sinkronisasi aman** (token API server-side, **tidak** di frontend), webhook terverifikasi, RLS. Lihat `docs/BACKEND-REQUIREMENTS.md`, `docs/PORTAL-SSO.md`.

## Sinkronisasi data (Fase 2)
`sync-service` simulasi → **API resmi** aplikasi terhubung / webhook / **cron**; **pemetaan/filter**; **idempotensi**; **retry**; **log**; **record berhasil/gagal**; **konfirmasi**; filter `student_id`. Aplikasi eksternal didaftarkan admin; **tidak ada token/kredensial yang dibuat**.


## Peran & Satu Portal
- **`UserRole`** (`src/types/roles.ts`): `administrator`, `admin_pengelola`, `kepala_sekolah`, `waka`, `wali_kelas`, `guru`, `siswa`, `viewer`.
- **Login administrator (dengan SSO)** `/admin/login`: administrator + **admin pengelola dasar** + kepala sekolah.
- **Administrator Website** (`administrator`): **mengelola seluruh sistem** — semua konten + **Pusat Kontrol Sinkronisasi** + **Manajemen pengguna/RBAC** + **Pengaturan website/SEO/Homepage** + **keamanan** + **maintenance**.
- **Admin Pengelola Dasar** (`admin_pengelola`): **terbatas update SELURUH INFORMASI SITUS** (semua konten/info: Profil, Sambutan, Berita, Galeri foto/video, Album, Prestasi, Pengumuman, Program, Data guru, **Statistik/infografis**, Kalender, PPDB, Media sosial, Menu navigasi, Pengaturan homepage, SEO). **Disembunyikan SISTEM** (`ADMIN_SYSTEM_HREFS`): **Manajemen pengguna**, **Pengaturan website/keamanan/maintenance**, **Pusat Kontrol Sinkronisasi**, **Manajemen sistem**. Sidebar + dashboard difilter.
- **Satu portal masuk `/login`**: **kepala sekolah, wali kelas, guru, siswa** (+ admin) **dijalur login yang sama**. SSO. Routing per peran (`USER_ROLES.landing`).
- **Kepala Sekolah**, **Waka** → admin (akses sesuai RBAC). **Wali Kelas**/**Guru** → portal sekolah (dashboard pengajar disiapkan Fase 2). **Siswa** → `/siswa/dashboard`. 
- **RBAC** nyata + **SSO/OIDC** + penyimpanan peran di backend **Fase 2**; Fase 1 role disimulasi (`localStorage smp453.admin.role`).
