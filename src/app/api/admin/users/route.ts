import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

const ROLES = ["administrator", "admin_pengelola", "kepala_sekolah", "wali_kelas", "guru", "siswa", "viewer"];

/**
 * Buat akun pengguna baru (Supabase Auth + profil).
 * Hanya administrator aktif yang boleh. Service-role hanya dipakai di server.
 */
export async function POST(req: Request) {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase belum dikonfigurasi di server." }, { status: 503 });

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sesi tidak valid. Silakan login ulang." }, { status: 401 });

  const { data: profile } = await sb.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  if (profile?.role !== "administrator" || profile?.active === false) {
    return NextResponse.json({ error: "Hanya administrator aktif yang dapat membuat akun." }, { status: 403 });
  }

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const name = String(b?.name ?? "").trim();
  const email = String(b?.email ?? "").trim().toLowerCase();
  const password = String(b?.password ?? "");
  const role = String(b?.role ?? "viewer");

  if (name.length < 2) return NextResponse.json({ error: "Nama wajib diisi (minimal 2 karakter)." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Kata sandi minimal 8 karakter." }, { status: 400 });
  if (!ROLES.includes(role)) return NextResponse.json({ error: "Peran tidak dikenal." }, { status: 400 });

  const admin = createAdminSupabase();
  if (!admin) return NextResponse.json({ error: "Kunci server (service role) belum dikonfigurasi." }, { status: 503 });

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  if (error) return NextResponse.json({ error: `Gagal membuat akun: ${error.message}` }, { status: 400 });

  const id = created.user.id;
  const { error: pErr } = await admin.from("profiles").insert({ id, name, email, role, active: true });
  if (pErr) {
    await admin.auth.admin.deleteUser(id).catch(() => undefined);
    return NextResponse.json({ error: `Akun dibuat tetapi profil gagal disimpan: ${pErr.message}` }, { status: 500 });
  }

  return NextResponse.json({ ok: true, user: { id, name, email, role } });
}
