import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { verifyIdentityToken } from "@/lib/supabase/identity-token";
import { pushToSuperAdmins } from "@/lib/push";

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as { token?: string; email?: string; whatsapp?: string; password?: string };
    const email = String(b.email ?? "").trim().toLowerCase();
    const whatsapp = String(b.whatsapp ?? "").trim() || null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Alamat email tidak valid." }, { status: 400 });
    }
    const payload = verifyIdentityToken(String(b.token ?? ""));
    if (!payload) {
      return NextResponse.json({ error: "Sesi verifikasi identitas tidak berlaku atau kedaluwarsa. Ulangi pemeriksaan identitas." }, { status: 400 });
    }

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ error: "Layanan pendaftaran belum dikonfigurasi." }, { status: 503 });

    // Tolak klaim ganda: satu identitas induk hanya untuk satu akun.
    const { data: existing } = await sb
      .from("profiles")
      .select("id")
      .eq("master_ref_type", payload.t)
      .eq("master_ref_id", payload.id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ error: "Identitas ini sudah terhubung dengan sebuah akun. Silakan login, atau hubungi pihak sekolah bila Anda belum memiliki akun." }, { status: 409 });
    }

    // Jalur Google OAuth: pengguna sudah login dengan email yang sama.
    let userId: string | null = null;
    const serverSb = await createServerSupabase();
    if (serverSb) {
      const { data: { user } } = await serverSb.auth.getUser();
      if (user && (user.email ?? "").toLowerCase() === email) userId = user.id;
    }

    if (!userId) {
      const password = String(b.password ?? "");
      if (password.length < 8) {
        return NextResponse.json({ error: "Kata sandi minimal 8 karakter." }, { status: 400 });
      }
      const { data: created, error: createErr } = await sb.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: { name: payload.name },
      });
      if (createErr) {
        const msg = /already|registered|exists/i.test(createErr.message)
          ? "Email ini sudah terdaftar. Silakan login."
          : "Gagal membuat akun. Periksa kembali email Anda atau coba lagi beberapa saat.";
        return NextResponse.json({ error: msg }, { status: 400 });
      }
      userId = created.user?.id ?? null;
    }
    if (!userId) return NextResponse.json({ error: "Gagal membuat akun." }, { status: 500 });

    const { error: profileErr } = await sb.from("profiles").upsert(
      {
        id: userId,
        user_id: userId,
        name: payload.name,
        email,
        role: "viewer",
        active: true,
        whatsapp,
        verification_status: "menunggu_verifikasi_email",
        master_ref_type: payload.t,
        master_ref_id: payload.id,
        identity_masked: payload.masked,
        registered_group: payload.group,
      },
      { onConflict: "id" }
    );
    if (profileErr) {
      return NextResponse.json({ error: "Akun dibuat, tetapi profil gagal disimpan. Hubungi pihak sekolah." }, { status: 500 });
    }

    await sb.from("user_verifications").insert({
      user_id: userId,
      action: "registrasi",
      status_before: null,
      status_after: "menunggu_verifikasi_email",
      note: `Registrasi mandiri (${payload.group})`,
    });

    await pushToSuperAdmins(sb, {
      title: "Pendaftar akun baru",
      body: `${payload.name} (${payload.group}) mendaftar dan menunggu verifikasi email & persetujuan.`,
      url: "/admin/verifikasi-akun",
      tag: "new-registration",
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }
}
