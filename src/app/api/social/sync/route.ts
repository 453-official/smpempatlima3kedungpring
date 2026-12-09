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

const USER_AGENT = "Mozilla/5.0 (compatible; SMP45-SchoolSite/1.0; +https://smp45-3kdp.web.id)";

function decodeXmlText(raw: string): string {
  return raw
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");
}

/**
 * Deteksi video YouTube terbaru lewat RSS resmi kanal (tanpa kunci API).
 * Bila video terbaru (<=72 jam) belum tercatat, simpan sebagai postingan
 * agar badge "Postingan Baru" menyala di thumbnail akun YouTube.
 * Mengembalikan catatan singkat, atau null bila tidak ada yang baru/gagal.
 */
async function detectYouTubeNewVideo(
  sb: NonNullable<ReturnType<typeof createAdminSupabase>>,
  acc: { id: string; label: string; url: string | null; username?: string | null },
): Promise<string | null> {
  const pageUrl = String(acc.url ?? "");
  if (!pageUrl.includes("youtube.com")) return null;
  try {
    let channelId = pageUrl.match(/channel\/(UC[\w-]{20,})/)?.[1] ?? "";
    if (!channelId) {
      const res = await fetch(pageUrl, { headers: { "User-Agent": USER_AGENT, "Accept-Language": "id,en" }, redirect: "follow" });
      if (!res.ok) return null;
      const html = await res.text();
      channelId = html.match(/"channelId":"(UC[\w-]{20,})"/)?.[1] ?? html.match(/channel\/(UC[\w-]{20,})/)?.[1] ?? "";
    }
    if (!channelId) return null;
    const feedRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, { headers: { "User-Agent": USER_AGENT } });
    if (!feedRes.ok) return null;
    const xml = await feedRes.text();
    const entry = xml.match(/<entry>([\s\S]*?)<\/entry>/)?.[1] ?? "";
    const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "";
    const title = decodeXmlText(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").trim();
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "";
    if (!videoId || !title || !published) return null;
    const publishedMs = Date.parse(published);
    if (Number.isNaN(publishedMs) || Date.now() - publishedMs > 72 * 60 * 60 * 1000) return null;
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const { data: existing } = await sb.from("social_posts").select("id").eq("url", videoUrl).maybeSingle();
    if (existing) return null;
    const thumb = entry.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1] ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    const { error } = await sb.from("social_posts").insert({
      account_id: acc.id,
      platform: "youtube",
      author: acc.username ? `@${acc.username}` : acc.label,
      caption: title,
      thumbnail_url: thumb,
      url: videoUrl,
      published_at: new Date(publishedMs).toISOString(),
      type: "video",
      is_simulation: false,
    });
    if (error) return null;
    return `Video YouTube terbaru terdeteksi: "${title.slice(0, 80)}"`;
  } catch {
    return null;
  }
}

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

  const { data: accounts, error } = await sb.from("social_accounts").select("id,platform,label,url,username,enabled,connection_status").order("order_idx", { ascending: true });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const list = (accounts ?? []) as { id: string; platform: string; label: string; url: string | null; username?: string | null; enabled: boolean; connection_status: string }[];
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

  // Deteksi resmi YouTube (RSS kanal) — platform lain menunggu kredensial API resmi.
  const detectionNotes: string[] = [];
  for (const acc of list) {
    if (acc.platform !== "youtube" || !acc.enabled) continue;
    const note = await detectYouTubeNewVideo(sb, acc);
    if (note) detectionNotes.push(note);
  }

  const baseMessage = configured === 0
    ? "Belum ada akun media sosial resmi yang diisi tautannya. Isi URL akun di atas lalu sinkronkan."
    : `${configured} akun dengan tautan resmi tersinkron.`;
  const message = [baseMessage, ...detectionNotes].join(" ");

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
