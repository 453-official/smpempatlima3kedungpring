import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { rateLimited } from "@/lib/rate-limit";

/**
 * Pengaturan dasar akun milik sendiri (semua peran):
 * nomor WhatsApp dan kata sandi baru. Nama dan email tidak diubah di sini
 * (nama terkunci dari database induk; email adalah identitas login).
 */
export async function POST(req: Request) {
  if (rateLimited(req, "akun-settings", 10)) {
    return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi beberapa saat lagi." }, { status: 429 });
  }
  const serverSb = await createServerSupabase();
  if (!serverSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await serverSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: { whatsapp?: unknown; password?: unknown; subjects?: unknown };
  try { body = (await req.json()) as { whatsapp?: unknown; password?: unknown; subjects?: unknown }; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  const hasWhatsapp = body.whatsapp !== undefined;
  const hasSubjects = body.subjects !== undefined;
  const hasPassword = typeof body.password === "string" && body.password.trim() !== "";
  if (!hasWhatsapp && !hasSubjects && !hasPassword) return NextResponse.json({ error: "Tidak ada perubahan untuk disimpan." }, { status: 400 });

  let whatsappNorm: string | null | undefined;
  if (hasWhatsapp) {
    whatsappNorm = String(body.whatsapp ?? "").trim() || null;
    if (whatsappNorm && !/^\+?[0-9\s\-()]{8,18}$/.test(whatsappNorm)) {
      return NextResponse.json({ error: "Nomor WhatsApp tidak valid. Gunakan 8–16 digit, boleh diawali +." }, { status: 400 });
    }
  }

  if (hasWhatsapp || hasSubjects) {
    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ error: "Layanan akun belum dikonfigurasi." }, { status: 503 });
    const patch: Record<string, unknown> = {};
    if (hasWhatsapp) patch.whatsapp = whatsappNorm;
    if (hasSubjects) patch.teaching_subjects = String(body.subjects ?? "").trim().slice(0, 200) || null;
    const { error } = await sb.from("profiles").update(patch).eq("id", user.id);
    if (error) return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }

  if (hasPassword) {
    const password = String(body.password);
    if (password.length < 8) return NextResponse.json({ error: "Kata sandi baru minimal 8 karakter." }, { status: 400 });
    const { error } = await serverSb.auth.updateUser({ password });
    if (error) return NextResponse.json({ error: "Gagal mengganti kata sandi. Coba lagi beberapa saat." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
