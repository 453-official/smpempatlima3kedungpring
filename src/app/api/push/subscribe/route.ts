import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { pushConfigured } from "@/lib/push";

/** Kunci publik VAPID untuk langganan push dari browser (bukan rahasia). */
export async function GET() {
  return NextResponse.json({ publicKey: process.env.VAPID_PUBLIC_KEY ?? null, configured: pushConfigured() });
}

/** Berlangganan / berhenti berlangganan push untuk pengguna yang sedang login. */
export async function POST(req: Request) {
  const userSb = await createServerSupabase();
  if (!userSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  const endpoint = String(body.endpoint ?? "");
  const p256dh = String(body.keys?.p256dh ?? "");
  const auth = String(body.keys?.auth ?? "");
  if (!endpoint.startsWith("https://") || !p256dh || !auth) {
    return NextResponse.json({ error: "Subscription tidak valid." }, { status: 400 });
  }

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ error: "Layanan database belum dikonfigurasi." }, { status: 503 });

  const { error } = await sb.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint,
      p256dh,
      auth,
      user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const userSb = await createServerSupabase();
  if (!userSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: { endpoint?: string };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
  const endpoint = String(body.endpoint ?? "");
  if (!endpoint) return NextResponse.json({ error: "Endpoint wajib diisi." }, { status: 400 });

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ error: "Layanan database belum dikonfigurasi." }, { status: 503 });
  const { error } = await sb.from("push_subscriptions").delete().eq("endpoint", endpoint).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
