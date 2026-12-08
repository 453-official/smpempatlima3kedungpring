import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Sinkronisasi media sosial (manual admin / cron). Tanpa scraping.
 * - Cron: Authorization Bearer CRON_SECRET.
 * - Manual: sesi admin/super-administrator.
 * Saat ini hanya akun/tautan resmi yang dikelola di DB yang disinkronkan ke
 * status tampilan; pengambilan postingan otomatis butuh kredensial API resmi
 * per platform (belum dikonfigurasi), sehingga tidak ada data fiktif dibuat.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const cronOk = !!secret && authHeader === `Bearer ${secret}`;
  if (!cronOk) {
    const userSb = await createServerSupabase();
    const { data: { user } } = (await userSb?.auth.getUser()) ?? { data: { user: null } };
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data: profile } = await (userSb ?? (undefined as never)).from("profiles").select("role,active").eq("id", user.id).maybeSingle();
    const role = String((profile as { role?: string } | null)?.role ?? "");
    if ((profile as { active?: boolean } | null)?.active === false || (role !== "administrator" && role !== "admin_pengelola")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ ok: false, error: "Supabase belum dikonfigurasi." }, { status: 503 });

  const { data: accounts, error } = await sb.from("social_accounts").select("id,platform,label,url,enabled,connection_status").order("order_idx", { ascending: true });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const list = (accounts ?? []) as { id: string; platform: string; label: string; url: string | null; enabled: boolean; connection_status: string }[];
  let configured = 0;
  for (const acc of list) {
    const hasUrl = !!acc.url && /^https?:\/\//i.test(acc.url);
    const nextStatus = hasUrl ? "terhubung" : "belum_dikonfigurasi";
    if (hasUrl) configured += 1;
    // Sinkronkan status koneksi berdasarkan ketersediaan tautan resmi yang valid.
    // (Pengambilan postingan otomatis baru aktif setelah kredensial API resmi ada.)
    if (acc.connection_status !== nextStatus || (hasUrl && acc.enabled !== true)) {
      await sb.from("social_accounts").update({ connection_status: nextStatus }).eq("id", acc.id);
    }
  }

  const message = configured === 0
    ? "Belum ada akun media sosial resmi yang diisi tautannya. Isi URL akun di atas lalu sinkronkan."
    : `${configured} akun dengan tautan resmi tersinkron. Pengambilan postingan otomatis menunggu kredensial API resmi (tanpa scraping).`;

  await sb.from("sync_logs").insert({
    source_app: "social",
    data_type: "posts",
    status: "berhasil",
    success_count: configured,
    failed_count: 0,
    message,
  });

  return NextResponse.json({ ok: true, synced: configured, total: list.length, message });
}
