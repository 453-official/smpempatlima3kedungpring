# Ping Otomatis (`ping-smp45-3kdp`)

Cloudflare Worker terpisah yang **mem-ping otomatis setiap 5 menit** (cron `*/5 * * * *`)
ke target berikut, agar layanan tetap aktif dan ada jejak log berkala:

1. Website resmi — https://smp45-3kdp.web.id/
2. E-PRESENSI — https://lordboymobile-design.github.io/E-PRESENSI/
3. Supabase portal — `https://kcckbicnvfoznynkttjd.supabase.co/auth/v1/health`
4. Supabase E-PRESENSI — `https://murcpzbqsoptjnbkuzky.supabase.co/auth/v1/health`

Worker ini **terpisah** dari Worker website utama (`website-453-official`) dan
tidak mengubah perilaku website sama sekali.

## Uji manual

Buka URL Worker ini — akan langsung mem-ping semua target dan menjawab JSON berisi statusnya:

- https://ping-smp45-3kdp.mjg-kdp.workers.dev/
- https://ping-smp45-3kdp.mjg-kdp.workers.dev/ping

## Melihat log

Cloudflare Dashboard → Workers & Pages → `ping-smp45-3kdp` → Logs/Observability.
Setiap 5 menit ada baris `[ping-otomatis:cron ...] <url> -> <status> (<ms>ms)`.

## Deploy ulang

```bash
cd ping-otomatis
npx wrangler deploy -c wrangler.jsonc
```

## Mematikan

- Berhenti terjadwal saja: hapus `triggers.crons` di `wrangler.jsonc` lalu deploy ulang.
- Hapus total: `npx wrangler delete -c wrangler.jsonc`
