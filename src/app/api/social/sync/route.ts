import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
/**
 * Sinkronisasi media sosial terjadwal (cron) — hanya API resmi/embed; tanpa scraping.
 * Dipanggil Vercel Cron; proteksi CRON_SECRET. Fase 2 implementasi provider spesifik.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ ok: true, simulated: true, synced: 0 });
  // TODO Fase 2: untuk tiap social_accounts terhubung → panggil API resmi → upsert social_posts → catat sync_logs.
  await sb.from("sync_logs").insert({ source_app: "social", data_type: "posts", status: "berhasil", success_count: 0, failed_count: 0, message: "noop" });
  return NextResponse.json({ ok: true, synced: 0 });
}
