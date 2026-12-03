# SMP EMPAT LIMA 3 KEDUNGPRING — Website Resmi (Fase 1: Frontend)

Website resmi **SMP Empat Lima 3 Kedungpring**, Majenang, Lamongan, Jawa Timur, Indonesia.
Di bawah **Yayasan Pendidikan dan Sosial Al-Ma’arif Nurul Huda Majenang**. NPSN **20549008** · NISP **69786845**.
Kepala Sekolah: **Drs. H. SAFIUDDIN**.

Konten akademik disisipkan dari dokumen resmi **Kurikulum Operasional Satuan Pendidikan (KOSP/KSP) TP 2026/2027** (`public/docs/kosp-smp453-2026-2027.docx`).

> **Fase 1 – UI First.** Seluruh frontend diselesaikan lebih dahulu. **Tidak ada backend/database/API/auth eksternal** pada fase ini.
> Data resmi yang belum tersedia memakai **placeholder**; data contoh ditandai **"data contoh/simulasi"** dan **tidak** ditampilkan sebagai data resmi.
> **Tidak ada** nomor kontak, email, akun media sosial, token, atau kredensial yang diarang.

## Teknologi
- **Next.js App Router** (Next 16) · **TypeScript** · **Tailwind CSS v4** · **shadcn/ui** (komponen `src/components/ui`, basis @base-ui) · **Lucide Icons**
- Font **Inter** + **Plus Jakarta Sans**
- Local state + **mock service** (`src/lib/services/mock-store.ts`, localStorage) untuk simulasi CRUD
- Desain **modern futuristic**: Deep Navy + Royal Blue + Soft Cyan + Orange/Gold, glassmorphism, infografis, dark hero, mobile-first

## Struktur Kode (modular & scalable)
```
src/
  app/                 # App Router: halaman publik + /admin (dashboard) + sitemap/robots/not-found/error
  components/
    layout/            # Header, Footer, GlobalSearch, mobile nav
    ui/                # shadcn/ui + Button kompatibel asChild
    school/            # komponen sekolah: Hero bits, Charts, Calendar, Gallery, Social, PPDB, Contact, states
    admin/             # AdminShell, AdminCrud, RichTextEditor, PhotoManager, NewsEditor
  lib/
    site.ts            # identitas sekolah, navigasi, kategori, placeholder
    data/              # mock data realistis (berita, galeri, prestasi, program, guru, profil, sosial, kalender, statistik)
    services/          # mock-store (Fase 1) — ganti dengan Supabase service Fase 2
    sanitize.ts        # sanitasi HTML konten
    admin-nav.ts       # 20 menu dashboard
  types/               # tipe domain
  hooks/               # (siap diisi)
```

## Jalankan
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```
Tidak perlu konfigurasi database untuk melihat seluruh halaman.

## Halaman Publik
Beranda · Profil (8 sub) · Akademik (6 sub) · Program (7 sub) · Berita + artikel · Galeri + album · Prestasi + detail · Pengumuman · PPDB · Kontak · Media Sosial · 404 · SEO (sitemap/robots).

## Dashboard Admin (`/admin`, simulasi)
20 menu: Dashboard, Profil, Sambutan, Berita, Galeri foto, Galeri video, Album, Prestasi, Pengumuman, Program, Data guru, Statistik, Kalender, PPDB, Media sosial, Menu navigasi, Homepage, SEO, Pengaturan website, Manajemen pengguna (+ login simulasi + status demo).
CRUD simulasi: tambah/lihat/edit/hapus/duplikasi, draft→publikasi→jadwal→arsip, upload banyak + preview + crop rasio + kompresi, editor rich text, pengaturan media sosial & status koneksi.

## Keamanan (disiapkan; aktif penuh Fase 2)
Validasi input, sanitasi konten, simulasi autentikasi, struktur RBAC, keamanan upload, proteksi data pribadi, manajemen sesi, SEO, optimasi gambar, lazy loading, aksesibilitas, penanganan error, loading/empty/success/error states. Lihat `docs/BACKEND-REQUIREMENTS.md`.

## Fase 2
Setelah Fase 1 diuji, lihat **`docs/BACKEND-REQUIREMENTS.md`** (inventaris tabel, relasi, auth, RBAC, RLS, storage, API, media sosial, domain/env, deployment, tindakan manual admin, rekomendasi tahapan).

> Catatan honesty: hero/foto sekolah memakai **foto yang disediakan admin** (`public/images/foto-sekolah*.jpg`); sebagian gambar lain memakai placeholder SVG ilustrasi. Sumber saya tidak bisa verifikasi visual; ganti melalui dashboard. Konten demo ditandai.
