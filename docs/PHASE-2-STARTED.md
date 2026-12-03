# Fase 2 — Backend dimulai (domain menyusul)

User: "lakukan, tapi untuk domain menyusul." **Domain/DNS/env kredensial diakhir.**

## Sudah disiapkan (kode; **belum terhubung live tanpa kredensial**)
- **`@supabase/supabase-js` + `@supabase/ssr`** terpasang.
- **`src/lib/supabase/`**: `client` (browser), `server` (RSC/route), `admin` (service-role **server-only**), `env` (**graceful**: tanpa env → **mode simulasi Fase 1** tetap jalan).
- **Skema PostgreSQL** `supabase/migrations/0001_school_schema.sql` (~35 tabel + enum + relasi; sesuai inventaris `docs/BACKEND-REQUIREMENTS.md`).
- **RLS** `0002_school_rls.sql`: public read konten `published` + masa berlaku; tulis `administrator/admin_pengelola/kepala_sekolah`; **`administrator`** saja untuk sistem/pengguna; PPDB/kontak insert publik + baca admin; **siswa filter `student_id`**; wali filter kelas; **social_tokens hanya service-role**; **audit**.
- **Storage** `0003_school_storage.sql`: bucket `media/avatars/documents` + policy.
- **Service swap** `src/lib/services/supabase-store.ts` (`createSupabaseCollection`, `TABLES`) **pengganti `mock-store` tanpa ubah komponen**; **fallback mock**.
- **Auth + route guard** `src/middleware.ts`: `@supabase/ssr`, `getUser`, proteksi `/admin`,`/siswa`,`/wali-kelas`,`/kepala-sekolah`,`/guru`, **login dilepas**, **active check**, RBAC minimal + RLS. **Saat belum dikonfigurasi → lewat**.
- **API route handlers**: `/api/contact`, `/api/ppdb` (validasi server, honeypot, **service-role**, **fallback simulasi**), `/api/search`, `/api/auth/session`, `/api/social/sync` (cron `CRON_SECRET`, noop; API resmi no-scraping), `/api/admin/sync` (**hanya `administrator`**). 
- **Form PPDB & Kontak** kini **POST ke API** (menyimpan bila Supabase aktif; jika tidak, simulasi).
- **`.env.example`**; rahasia **tidak dicommit**.
- **RBAC**: `user_role`; **`administrator` vs `admin_pengelola`** (`ADMIN_SYSTEM_HREFS` + RLS `is_full_admin`); **Admin Pengelola** update informasi situs.

## Baru ditambah (Fase 2 lanjutan)
- **Supabase Auth nyata** (`@supabase/ssr`): `sign-in.ts`, `/auth/callback`, login pakai email+password, peran dari **profil server**, fallback **mode simulasi**, `clearSession`+`signOut`. 
- **Route guard diperketat**: `NEXT_PUBLIC_AUTH_ENFORCE=true`, RBAC server, blokir `admin_pengelola` rute sistem, `active`, **bukan `eyJ`**. 
- **Deploy Cloudflare** `docs/CLOUDFLARE-DEPLOY.md` + `open-next.config.ts`, `wrangler.jsonc`, `@opennextjs/cloudflare`, script `build:cf/preview:cf/deploy:cf`. (build OpenNext & dry-run OK; **belum deploy live**.)

## Belum (butuh kredensial/infrastruktur admin — **tidak diarang**)
- Project **Supabase** nyata + **migrasi** + **seed data resmi** + **RLS aktif** + **Storage**. **Domain/DNS/env (menyusul).**
- **SSO/OIDC nyata** (IdP), 2FA, captcha, reset email, session revocation server. (Struktur `docs/PORTAL-SSO.md`.)
- **Sinkronisasi aplikasi lain** nyata (token server, webhook, cron, pemetaan, idempotensi). 
- **Media sosial API** + OAuth + token. 
- Semua konten diisi admin; **data resmi belum lengkap**. **Tidak ada kredensial dibuat.**

## Kredensial (cara aman)
Saat siap, saya minta via **secret card** (`openchamber_secret`), **bukan di chat**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, token media sosial. **Domain menyusul.**

## Catatan kejujuran
Fase 1 UI tetap jalan **tanpa** kredensial. Backend scaffolding **belum diuji terhadap project Supabase live** (tidak ada kredensial & domain). **Tidak ada data resmi dikarang.**
