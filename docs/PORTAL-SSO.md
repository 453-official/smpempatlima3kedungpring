# Portal Akun Terpadu & Single Sign-On (SSO) — Fase 2

UI login (`/login`, `/login/lupa-password`) siap dan terhubung ke Supabase Auth nyata; Portal SSO terimplementasi (lihat Status di bawah).

## Tujuan
Satu akun → satu portal → mengakses **SMP Empat Lima 3 Kedungpring** + aplikasi lain sekolah. **Single portal** dengan **SSO**.

## Arsitektur yang direncanakan
```
Pengguna → Portal Login (/login)
   → Identity Provider (IdP) terpusat: Supabase Auth (atau OIDC/SAML IdP)
   → SSO / token (OIDC access+refresh, session cookie @supabase/ssr)
   → Aplikasi: Website+CMS (Next.js) + aplikasi lain (diisi admin; masing-masing relying party)
```

## Komponen
- **IdP**: Supabase Auth sebagai IdP; atau OIDC/SAML IdP eksternal. Email+password + reset.
- **SSO protokol**: **OIDC (Authorization Code + PKCE)** direkomendasikan; SAML opsional untuk aplikasi enterprise.
- **Portal hub**: daftar aplikasi (PORTAL_APPS di `portal-login.tsx`); tombol "Lanjutkan dengan Portal SSO". Nama aplikasi lain **diisi administrator**, tidak diarang.
- **Session**: `@supabase/ssr` cookie; middleware `/admin` & aplikasi; refresh token; logout global (single logout).
- **RBAC**: `profiles.role` + per-aplikasi `app_access(user_id, app_id, role)`.
- **RLS** untuk data; token scope.

## Integrasi aplikasi lain
1. Daftarkan aplikasi sebagai **OIDC client** di IdP (client_id/secret, redirect_uri).
2. Tambahkan ke `apps` table + PORTAL_APPS.
3. Aplikasi lain memverifikasi token dari IdP; tidak menyimpan kata sandi.
4. **Tidak ada kredensial/token yang diarang**; disimpan aman (secrets/env).

## Environment (Fase 2, tidak dibuat)
```
SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY
OIDC_ISSUER / OIDC_CLIENT_ID / OIDC_CLIENT_SECRET
SSO_* (per aplikasi) · SESSION_SECRET · NEXT_PUBLIC_PORTAL_URL
```

## Tindakan manual administrator
- Tentukan **IdP** & domain portal; buat **app registration** tiap aplikasi; set **redirect URI**; konfigurasi **token/claims**; kelola **role/akses**; **kebijakan sandi & 2FA/MFA**; **single logout**; email reset.

## Status Fase 1
- **Selesai (simulasi):** UI login, show/hide sandi, remember, lupa sandi, validasi, success/loading/error, SSO placeholder, daftar aplikasi placeholder, `/admin/login` → `/login`.
- **Menunggu backend:** autentikasi, SSO/OIDC, session, reset email, RBAC nyata, koneksi aplikasi lain.

## Kembali ke website utama & auto-logout (keamanan)
- **Kembali ke website utama** (`BackToSite`, `/`) tersedia di **semua halaman login** + **semua dashboard/shell akun** (Administrator, Admin Pengelola, Kepala Sekolah, Wali Kelas, Guru, Siswa).
- **Auto-logout saat tidak aktif** (`useAutoLogout` + `SessionGuard`): idle **5 menit**, **peringatan 60s** "Sesi akan berakhir" + countdown + **Tetap masuk** / **Keluar sekarang**; saat timeout **sesi dibersihkan** + redirect ke **login peran** + **perlu login kembali**. Aktivitas (mouse/keyboard/scroll/touch) mereset timer.
- **Keluar manual** membersihkan session + ke login. **Fase 1 simulasi**; **sesi nyata + server-side revocation + RBAC Fase 2**.

## Status Implementasi (Portal SSO aktif)

- IdP: Supabase Auth (email + kata sandi, CAPTCHA Turnstile, 2FA Super Administrator).
- Hub: halaman `/sso` — daftar aplikasi terhubung + aplikasi internal, tombol masuk PKCE per aplikasi.
- Authorize: `GET /api/sso/authorize?client_id&redirect_uri&state&code_challenge(S256)` — wajib sesi portal; redirect_uri harus terdaftar persis.
- Token: `POST /api/sso/token` (grant_type=authorization_code + code_verifier) → access token JWT HS256 (1 jam, klaim openid standar + role/categories).
- UserInfo: `GET /api/sso/userinfo` dengan Bearer access token.
- Aplikasi dikelola Super Administrator di Admin → Aplikasi Terhubung (Portal SSO); client_id publik, tidak ada kata sandi yang dibagikan. Rahasia penandatanganan token server: env `SSO_TOKEN_SECRET` (fallback kunci service-role).
- Daftar aplikasi pada halaman `/login` dibaca dari tabel `connected_apps`.
