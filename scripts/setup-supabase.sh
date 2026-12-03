#!/usr/bin/env bash
# Fase 2 — siapkan Supabase. TIDAK mencetak secret. Kredensial via env/.env.local (gitignored).
set -euo pipefail
export NODE_OPTIONS="--max-old-space-size=4096"
cd "$(dirname "$0")/.."

echo "== Cek env (nama saja, tanpa nilai) =="
for v in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY; do
  if [ -n "${!v:-}" ] || grep -qE "^${v}=.+" .env.local 2>/dev/null; then echo "  $v: diset"; else echo "  $v: KOSONG"; fi
done

# muat .env.local bila ada (tidak diecho)
if [ -f .env.local ]; then set -a; . ./.env.local; set +a; fi

echo "== Migrasi =="
if command -v supabase >/dev/null 2>&1 || npx --no-install supabase --version >/dev/null 2>&1; then
  if [ -n "${SUPABASE_DB_URL:-}" ]; then
    npx supabase db push --db-url "$SUPABASE_DB_URL"
  elif [ -n "${SUPABASE_PROJECT_REF:-}" ]; then
    npx supabase link --project-ref "$SUPABASE_PROJECT_REF" || true
    npx supabase db push
  else
    echo "  SUPABASE_DB_URL atau SUPABASE_PROJECT_REF kosong; jalankan 'npx supabase db push' manual."
    echo "  Atau salin supabase/migrations/*.sql ke SQL Editor project."
  fi
else
  echo "  supabase CLI tidak terpasang; pakai `npx supabase@latest db push` atau salin supabase/migrations/*.sql ke SQL Editor."
fi

echo "== Build check =="
npx next build
echo "Selesai. Tidak ada secret ditampilkan."
