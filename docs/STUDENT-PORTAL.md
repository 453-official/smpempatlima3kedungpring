# Akun Siswa / Student Portal — Fase 1 (Simulasi UI)

Route `/siswa` → `/siswa/dashboard`. Shell sendiri (header profil + sidebar lg + bottom bar mobile). Public header/footer disembunyikan.

## Konsep utama
- **Semua data dinamis & difilter khusus siswa sesi aktif.** `student-service.fetchStudentData(studentId)` mengambil sesi (`getCurrentStudent()`, localStorage `smp453.student.session`, default sample) dan memfilter dataset per `student.id`.
- **Fase 1 simulasi**: tidak ada data siswa sungguhan; contoh ditandai. **Tidak ada password nyata** yang disimpan. Backend Fase 2.
- **Loading**, **empty state**, **error** selalu ditangani (`StudentLoading/StudentEmpty/StudentError`).

## Struktur
- `/siswa/dashboard` **Ringkasan** (+ profil singkat + notifikasi + semua seksi ringkas)
- `/siswa/jadwal` **Jadwal pelajaran**
- `/siswa/mata-pelajaran` **Mata pelajaran** + akses cepat materi/tugas+tenggat/kuis-ujian
- `/siswa/tugas` **Tugas** + deadline + status pengumpulan
- `/siswa/nilai` **Nilai pribadi** + rapor/capaian + **catatan wali kelas**
- `/siswa/kehadiran` **Kehadiran pribadi** (hadir/sakit/izin/alpa)
- `/siswa/pengumuman` **Papan pengumuman sekolah** + notifikasi
- `/siswa/pengaturan` **Pengaturan akun**: ganti password + data dasar yang diizinkan

## Pemetaan ke section permintaan
1. Header profil singkat (nama, foto, NIS/NISN, kelas, TP aktif) + ikon notifikasi → `StudentShell` + header dashboard.
2. Ringkasan cepat: jadwal hari ini + rekap kehadiran (hadir/sakit/izin/alpa) + tugas belum dikumpulkan → dashboard.
3. Mata pelajaran + materi + tugas tenggat + status + kuis/ujian → `/siswa/mata-pelajaran`, `/siswa/tugas`.
4. Nilai pribadi + rapor/capaian + catatan wali kelas + papan pengumuman → `/siswa/nilai`, `/siswa/pengumuman`.
5. Pengaturan akun: ganti password + data dasar diizinkan → `/siswa/pengaturan`.
- Navigasi **sidebar layar lebar + bottom bar mobile**.

## Keamanan (Fase 2)
- Auth via **portal SSO/OIDC** (`/login`); **session**; **RBAC** peran `student`.
- **RLS**: siswa hanya bisa baca data `student_id = auth.uid()`; tidak bisa lihat siswa lain; tulis password hanya untuk diri; kolom identitas (NIS/NISN/kelas) read-only kecuali diizinkan.
- Sanitasi, rate limit, audit log, HTTPS. Lihat `docs/PORTAL-SSO.md` & `docs/BACKEND-REQUIREMENTS.md`.

## Backend (Fase 2)
Tabel: `students`, `classes`, `academic_years`, `subjects`, `schedules`, `attendance`, `assignments`, `submissions`, `grades`, `reports`, `announcements`, `notifications`, `student_profile_prefs`. Filter semua query `student_id`. Swap `student-service` tanpa ubah UI.
