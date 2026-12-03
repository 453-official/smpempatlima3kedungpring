# Inventaris Kebutuhan Backend — Fase 2

> Fase 1 (UI-First) selesai. Dokumen ini menyiapkan inventaris backend.
> **Tidak ada kredensial, token, atau API key yang diminta atau dibuat pada Fase 1.**
> Tidak ada data resmi sekolah yang diarang; semua kontak/akun/statistik adalah placeholder.

Target backend (sesuai spesifikasi): **Supabase** (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security). Deployment: **Vercel** atau platform cloud setara.

---

## 1. Tabel Database (PostgreSQL)

| Tabel | Kolom utama | Relasi |
|---|---|---|
| `profiles` | id, user_id→auth.users, name, email, role, active, avatar_url, created_at | 1–1 auth.users |
| `school_profile` | id, name, short_name, tagline, foundation, principal_name, npsn, accreditation, address, kota, provinsi, visi, misi[], phone, whatsapp, email, map_embed_url, logo_url | singleton |
| `principal_greeting` | id, content_html, author_name, photo_url, updated_at | — |
| `news` | id, slug(unique), title, category, author_id→profiles, published_at, summary, content_html(sanitized), thumbnail_url, status(draft/published/scheduled/archived), scheduled_at, seo jsonb, tags[], academic_year, views | N–M `news_tags`, related `news_related`, `news_images` |
| `news_images` | id, news_id→news, url, caption, alt, order | N–1 news |
| `gallery_albums` | id, slug(unique), title, category, academic_year, cover_url, description, date, featured, status | 1–N gallery_photos |
| `gallery_photos` | id, album_id→albums(nullable), url, caption, category, academic_year, date, featured, order, status, original_name, crop_ratio, compressed, width, height, storage_path | N–1 albums |
| `gallery_videos` | id, title, description, category, academic_year, type(youtube/tiktok/file/facebook), url, thumbnail_url, date, duration, order, status | — |
| `achievements` | id, slug(unique), title, category, student_name, level, date, description, photo_url, academic_year, featured, status | — |
| `announcements` | id, title, type, content, priority, starts_at, ends_at, published_at, status | — |
| `programs` | id, slug(unique), title, category, summary, content, icon, schedule, photo_url, status | — |
| `teachers` | id, name, role, subject, nip, email, photo_url, order | — |
| `facilities` | id, name, description, category, photo_url | — |
| `calendar_events` | id, title, date, end_date, category, description, color | — |
| `school_stats` | id, label, value, suffix, prefix, note, is_official, category, order | — |
| `social_accounts` | id, platform, label, url, username, enabled, order, show_feed, connection_status | 1–N social_posts |
| `social_posts` | id, account_id→social_accounts, platform, author, caption, thumbnail_url, url, published_at, type(image/video), likes, comments, is_simulation | N–1 social_accounts |
| `navigation_items` | id, label, href, parent_id→navigation_items, order, enabled, target | self-ref tree |
| `homepage_settings` | id, hero_title, hero_subtitle, hero_image, cta_*, show_* sections | singleton |
| `seo_settings` | id, scope, title, description, keywords[], og_image, canonical_base, robots, sitemap_url | per-page/default |
| `site_settings` | id, site_name, tagline, address, email, whatsapp, map_embed_url, logo_url, maintenance_mode | singleton |
| `ppdb_settings` | id, academic_year, quota_note, requirements[], schedule jsonb, flow jsonb, faq jsonb, registration_url, contact_note | singleton |
| `ppdb_submissions` | id, full_name, nisn, birth_place, birth_date, gender, address, parent_name, parent_phone, previous_school, documents[], status, created_at | backend form PPDB |
| `contact_messages` | id, name, email, phone, subject, message, created_at, handled | backend formulir kontak |
| `media` | id, bucket, storage_path, url, mime_type, size, alt, caption, uploaded_by→profiles, created_at | referensi storage |

Enum `content_status`: `draft | published | scheduled | archived`.
Enum `user_role`: `super_admin | admin | editor | viewer`.
Enum `social_platform`: `facebook | instagram | youtube | tiktok | whatsapp | lainnya`.
Enum `social_connection_status`: `belum_dikonfigurasi | menunggu_autentikasi | terhubung | gagal_terhubung | perlu_pembaruan_token`.

## 2. Relasi Database
- `news.author_id → profiles.id`
- `news_images.news_id → news.id` (cascade delete)
- `gallery_photos.album_id → gallery_albums.id` (set null)
- `social_posts.account_id → social_accounts.id` (cascade delete)
- `navigation_items.parent_id → navigation_items.id` (tree)
- `news_related(news_id, related_id → news.id)` N–M
- `news_tags(news_id, tag_id)` N–M (+ `tags` table)
- `ppdb_submissions`/`contact_messages` standalone

## 3. Struktur Autentikasi
- Supabase Auth (email+password; OAuth opsional admin). Tabel `profiles` tertaut `auth.users`.
- Sesi via cookie `@supabase/ssr`; proteksi middleware untuk `/admin`.
- Reset password, invite user, email verification.
- **Semua tindakan admin memerlukan autentikasi** (Fase 1 hanya simulasi UI).

## 4. Role Pengguna & Hak Akses (RBAC)
| Role | Hak |
|---|---|
| `super_admin` | semua, termasuk pengguna, pengaturan, keamanan |
| `admin` | kelola semua konten, PPDB, media, pengaturan sekolah |
| `editor` | kelola konten (berita/galeri/prestasi/dll), draft→publish sesuai izin |
| `viewer` | baca dashboard, tanpa edit |

Implementasi: RLS policies + `auth.uid()` + cek `profiles.role`.

## 5. Row Level Security (RLS)
- Public read hanya untuk konten `status='published'` & dalam masa berlaku.
- Tulis (insert/update/delete) hanya `role in (super_admin, admin, editor)`; hapus/pengguna hanya `super_admin/admin`.
- `ppdb_submissions`/`contact_messages`: insert publik (dengan rate limit & validasi), baca hanya admin.
- `profiles`: user melihat/edit dirinya; admin kelola.
- Storage policies mengikuti role.

## 6. Supabase Storage (buckets)
- `media` (publik read) — foto galeri, berita, profil.
- `avatars`, `documents` (privat) — berkas PPDB/pengguna.
- Upload banyak, preview, **kompresi**, **crop rasio** (server/worker), optimasi (Next/Image + transforms), pembatasan tipe & ukuran, **validasi ekstensi + magic bytes**, anti-virus (opsional).

## 7. API (Route Handlers / RPC / Edge)
- CRUD per entitas di atas; `GET /api/public/*` read; `POST/PATCH/DELETE /api/admin/*` terlindungi.
- `POST /api/ppdb` (validasi server + sanitasi + anti-spam + notifikasi).
- `POST /api/contact`.
- Global search `GET /api/search?q=`.
- **Media sosial sinkronisasi terjadwal** (Vercel Cron): `POST /api/cron/social-sync`.
- Revalidate on publish (`revalidatePath`/`revalidateTag`), scheduled publishing (cron status scheduled→published).

## 8. Integrasi Media Sosial
- Facebook Graph API, Instagram Graph API, YouTube Data API v3, TikTok API, WhatsApp Business/Click-to-Chat.
- API resmi / embed resmi; **tanpa scraping**; token disimpan aman (env/secrets, `social_accounts` token di tabel terpisah + RLS), refresh token.
- Sinkronisasi terjadwal, cache, status koneksi (`social_connection_status`), pengaturan akun di dashboard.
- **Tidak ada akun/token yang diarang.** Hanya embed resmi & tautan diisi admin.

## 9. Konfigurasi Domain & Environment Variables
Env (tidak dibuat pada Fase 1):
```
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY        # server-only
DATABASE_URL                     # postgres
# opsional sosial (Fase 2):
FACEBOOK_APP_ID / FACEBOOK_APP_SECRET / FACEBOOK_PAGE_TOKEN
INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET / INSTAGRAM_ACCESS_TOKEN
YOUTUBE_API_KEY / YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET
TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET / TIKTOK_ACCESS_TOKEN
WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID
# email/notifikasi:
RESEND_API_KEY / SMTP_*
CRON_SECRET
```
- Vercel env per environment; **jangan commit secret**; `.env.local` hanya pengembangan.

## 10. Deployment
- Vercel (Next.js) + Supabase project; domain kustom + DNS; HTTPS; `NEXT_PUBLIC_SITE_URL`.
- Migrasi SQL + seeding; backup; monitoring; revalidation; storage CORS; edge caching; rate limiting; WAF.

---

## Tindakan Manual yang Harus Dilakukan Administrator (Fase 2+)
- [ ] Buat akun **Supabase**, project, dan **Vercel**.
- [ ] Set **kredensial** (anon key, service role key, DB URL) — jangan dibagikan di chat.
- [ ] Jalankan **migrasi DB** + seed + **RLS**.
- [ ] **OAuth** media sosial: buat app Facebook/Instagram/YouTube/TikTok, minta **persetujuan akses API**, set **token akses**.
- [ ] Konfirmasi **akun media sosial resmi** (URL/username) — saat ini placeholder kosong.
- [ ] Sediakan **informasi kontak resmi** (WhatsApp, telepon, email) & **alamat lengkap** & **NPSN/akreditasi**.
- [ ] Sediakan **data resmi**: peserta didik, GTK, rombel, prestasi, fasilitas, statistik (saat ini data contoh/simulasi).
- [ ] Isi **konten resmi** & foto asli (saat ini placeholder SVG ilustrasi).
- [ ] **Domain** + **DNS** + verifikasi; set env `NEXT_PUBLIC_SITE_URL`.
- [ ] Buat akun **admin** pertama & kelola **RBAC**.
- [ ] Konfigurasi **email** notifikasi (PPDB/kontak).
- [ ] Review **kebijakan privasi** & persetujuan data pribadi siswa.

## Rekomendasi Tahapan Integrasi Berikutnya
1. **Fase 2a — Fondasi data:** Supabase + schema + RLS + auth + admin real. Ganti `src/lib/services/mock-store.ts` dengan service Supabase **tanpa mengubah komponen** (antarmuka `MockCollection` dipertahankan).
2. **Fase 2b — Konten publik:** render dari DB, ISR/revalidate, pencarian DB, sitemap dinamis.
3. **Fase 2c — CMS admin:** CRUD penuh, upload storage, jadwal publikasi, scheduled cron.
4. **Fase 2d — PPDB & Kontak:** form backend, notifikasi, status pendaftaran.
5. **Fase 2e — Media sosial:** OAuth + sinkronisasi terjadwal + token.
6. **Fase 2f — Hardening:** sanitasi server, rate limit, audit log, backup, monitoring, aksesibilitas, performa.
7. **Fase 2g — Deploy:** domain, Vercel, staging→production.
