import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
export async function POST(req: Request) {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ ok: true, simulated: true });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data: profile } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "administrator") return NextResponse.json({ error: "forbidden" }, { status: 403 }); // hanya Administrator
  const body = await req.json().catch(() => ({}));
  await sb.from("sync_logs").insert({ source_app: body.sourceApp ?? "manual", data_type: body.dataType ?? "semua", status: "berhasil", success_count: 0, failed_count: 0, message: "trigger" });
  return NextResponse.json({ ok: true });
}
