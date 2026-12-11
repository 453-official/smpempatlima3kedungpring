/**
 * Ping Otomatis — Cloudflare Worker (cron) untuk SMP Empat Lima 3 Kedungpring.
 *
 * Setiap 5 menit (triggers.crons di wrangler.jsonc) Worker ini mem-ping:
 *   1. Website resmi portal        https://smp45-3kdp.web.id/
 *   2. Aplikasi E-PRESENSI         https://lordboymobile-design.github.io/E-PRESENSI/
 *   3. Health Supabase portal      (project kcckbicnvfoznynkttjd)
 *   4. Health Supabase E-PRESENSI  (project murcpzbqsoptjnbkuzky)
 *
 * Tujuan: menjaga layanan tetap aktif (mis. project Supabase free-tier tidak
 * terjeda karena tidak ada aktivitas) dan memberi bukti "hidup" berkala di
 * log Cloudflare (Dashboard > Workers & Pages > ping-smp45-3kdp > Logs).
 *
 * Worker ini TERPISAH dari Worker website utama (website-453-official),
 * sehingga tidak mengubah perilaku website sama sekali.
 */

const TARGETS = [
  "https://smp45-3kdp.web.id/",
  "https://lordboymobile-design.github.io/E-PRESENSI/",
  "https://kcckbicnvfoznynkttjd.supabase.co/auth/v1/health",
  "https://murcpzbqsoptjnbkuzky.supabase.co/auth/v1/health",
];

async function pingAll(source) {
  const results = await Promise.all(
    TARGETS.map(async (target) => {
      const startedAt = Date.now();
      try {
        const url = new URL(target);
        // Parameter acak agar tidak terjebak cache CDN/browser.
        url.searchParams.set("_ping", String(startedAt));
        const response = await fetch(url.toString(), {
          method: "GET",
          redirect: "follow",
          headers: { "user-agent": "ping-otomatis-smp45-3kdp/1.0" },
        });
        // Body tidak perlu dibaca penuh; batalkan agar koneksi cepat selesai.
        try {
          await response.body?.cancel();
        } catch {
          /* abaikan */
        }
        return { url: target, status: response.status, ok: response.ok, ms: Date.now() - startedAt };
      } catch (error) {
        return {
          url: target,
          status: 0,
          ok: false,
          ms: Date.now() - startedAt,
          error: String(error?.message ?? error),
        };
      }
    })
  );

  console.log(
    `[ping-otomatis:${source}] ` +
      results.map((r) => `${r.url} -> ${r.status} (${r.ms}ms)`).join(" | ")
  );
  return results;
}

export default {
  // Dipanggil Cloudflare Cron Trigger (*/5 * * * *).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pingAll(`cron ${event?.cron ?? ""}`.trim()));
  },

  // Uji manual: buka URL Worker ini (/ atau /ping) untuk memicu ping sekarang
  // dan melihat status tiap target sebagai JSON.
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/" && url.pathname !== "/ping") {
      return Response.json({ ok: false, error: "not-found" }, { status: 404 });
    }
    const results = await pingAll("manual");
    return Response.json(
      {
        ok: true,
        service: "ping-smp45-3kdp",
        at: new Date().toISOString(),
        schedule: "cron */5 * * * * (setiap 5 menit)",
        results,
      },
      { headers: { "cache-control": "no-store" } }
    );
  },
};
