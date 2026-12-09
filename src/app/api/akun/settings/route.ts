import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { rateLimited } from "@/lib/rate-limit";

/**
 * Pengaturan akun milik sendiri (semua peran):
 * nomor WhatsApp, email login, bidang guru, dan kata sandi baru dapat diubah.
 * Nama asli & ID pengguna (NUPTK/NISN) terkunci dari database induk sekolah.
 * Perubahan email mengikuti konfirmasi Supabase (email login berganti
 * setelah tautan konfirmasi pada email baru dibuka, bila mode aman aktif).
 */
export async function POST(req: Request) {
  if (rateLimited(req, "akun-settings", 10)) {
    return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi beberapa saat lagi." }, { status: 429 });
  }
  const serverSb = await createServerSupabase();
  if (!serverSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await serverSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: { whatsapp?: unknown; password?: unknown; subjects?: unknown; email?: unknown };
  try { body = (await req.json()) as { whatsapp?: unknown; password?: unknown; subjects?: unknown; email?: unknown }; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  const hasWhatsapp = body.whatsapp !== undefined;
  const hasSubjects = body.subjects !== undefined;
  const hasPassword = typeof body.password === "string" && body.password.trim() !== "";
  const newEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const hasEmail = newEmail !== "" && newEmail !== (user.email ?? "").toLowerCase();
  if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    return NextResponse.json({ error: "Alamat email baru tidak valid." }, { status: 400 });
  }
  if (!hasWhatsapp && !hasSubjects && !hasPassword && !hasEmail) return NextResponse.json({ error: "Tidak ada perubahan untuk disimpan." }, { status: 400 });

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

  let emailPending = false;
  if (hasEmail) {
    const sb = createAdminSupabase();
    if (sb) {
      const { data: taken } = await sb.from("profiles").select("id").eq("email", newEmail).neq("id", user.id).maybeSingle();
      if (taken) return NextResponse.json({ error: "Email tersebut sudah digunakan akun lain." }, { status: 409 });
    }
    const { data: updated, error: emailErr } = await serverSb.auth.updateUser({ email: newEmail });
    if (emailErr) return NextResponse.json({ error: "Gagal mengajukan perubahan email. Coba lagi beberapa saat." }, { status: 400 });
    emailPending = String((updated.user as { email?: string } | undefined)?.email ?? "") !== newEmail;
    if (!emailPending && sb) {
      await sb.from("profiles").update({ email: newEmail }).eq("id", user.id).then(() => {}, () => {});
    }
  }

  return NextResponse.json({ ok: true, emailPending });
}
