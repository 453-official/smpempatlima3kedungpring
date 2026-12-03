#!/usr/bin/env bash
# Deploy Cloudflare (OpenNext Workers). Kredensial via env/kartu rahasia; tidak echo secret.
set -euo pipefail
cd "$(dirname "$0")/.."

export NODE_OPTIONS="--max-old-space-size=4096"
export CI=1

# Nama saja; JANGAN isi nilai di file ini. Pakai kartu rahasia/`wrangler login`.
: "${CLOUDFLARE_ACCOUNT_ID:?Set CLOUDFLARE_ACCOUNT_ID (tidak di chat)}"
: "${CLOUDFLARE_API_TOKEN:?Set CLOUDFLARE_API_TOKEN (tidak di chat)}"

npm run build:cf
npx wrangler deploy

echo "---- verifikasi (jalankan manual) ----"
echo "npx wrangler deployments list"
echo "curl -I https://<output-url>"
echo "curl -s https://<output-url>/api/auth/session | head -c 400"
