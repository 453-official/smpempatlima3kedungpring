# Deploy Cloudflare (Pages/Workers + OpenNext) — domain menyusul

Kamu punya akun **Cloudflare**. App Next.js 16 + TS. Build OpenNext **sudah diuji lokal** (`opennextjs-cloudflare build` → `.open-next/worker.js`, `wrangler deploy --dry-run` OK).

## Kredensial (JANGAN di chat; kartu rahasia)
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (scope minimal **Pages/Workers Edit + DNS**). 
- Supabase `sb_publishable_...`/`sb_secret_...`. **Bukan `eyJ`.** 
- Atau `wrangler login` (browser) — tidak ada token di file chat.

## Build & deploy
```bash
cd smpempatlima3kedungpring
npm i -D @opennextjs/cloudflare wrangler     # sudah
npm run build:cf        # = opennextjs-cloudflare build  (BUKAN hanya next build)
npm run preview:cf      # lokal via wrangler
npm run deploy:cf       # deploy (butuh kredensial CF)
npm run deploy:wrangler # atau wrangler deploy langsung (CI=1, tanpa flag --yes)
# Wrangler v4 TIDAK punya `wrangler deploy --yes`; pakai CI=1 / non-interactive.
```
**Pages Git**: build command `npm run build:cf`, output `.open-next`, root `smpempatlima3kedungpring`, repo GitHub kamu. 
**wrangler.jsonc**: `main=".open-next/worker.js"`, `assets.directory=".open-next/assets"`, `compatibility_flags=["nodejs_compat"]`, name `smpempatlima3kedungpring` (ubah bila dipakai). `compatibility_date` peringatan update menyusul.

## Env di Cloudflare (Project Settings → Environment variables)
`NEXT_PUBLIC_SITE_URL=https://<domain-atau-pages.dev>`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...`, `SUPABASE_SERVICE_ROLE_KEY=sb_secret_...` (**server-only**, secret), `NEXT_PUBLIC_AUTH_ENFORCE=true` (setelah skema+akun siap), `CRON_SECRET`, token sosial. **Secret hanya server, tidak `NEXT_PUBLIC_`.**

## Domain + DNS + SSL (menyusul)
- Mulai `*.pages.dev`; lalu domain resmi `smp453kedungpring.sch.id` / `.id` (registrar/Indonesia **PANDI**; `.sch.id` khusus sekolah perlu verifikasi; Cloudflare Registrar). 
- **Cloudflare DNS** `A`/`CNAME` sesuai petunjuk; **SSL/TLS Full**; jangan overwrite DNS tanpa konfirmasi. 
- `NEXT_PUBLIC_SITE_URL`, canonical/SEO/sitemap/OG. 
- **Supabase → Auth → URL Configuration**: Site URL + Redirect URLs `https://<domain>/auth/callback`, `/login`, `/admin/login`, SSO.

## Cron (Fase 2)
**Cloudflare Cron Triggers** → `POST /api/social/sync` + `/api/admin/sync` dengan `Authorization: Bearer $CRON_SECRET`.

## Kejujuran
Belum deploy live (butuh kredensial CF + domain + skema Supabase + kredensial tidak di chat). **Tidak ada kredensial diarang.**
