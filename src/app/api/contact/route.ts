import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { pushToSuperAdmins } from "@/lib/push";
import { rateLimited } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (rateLimited(req, "contact")) {
    return NextResponse.json({ error: "Terlalu banyak pesan terkirim. Coba lagi beberapa saat lagi." }, { status: 429 });
  }
  try {
    const b = await req.json();
    // validasi server + anti-spam dasar
    const name = String(b.name ?? "").trim(); const email = String(b.email ?? "").trim(); const subject = String(b.subject ?? "").trim(); const message = String(b.message ?? "").trim();
    if (name.length < 2) return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
    if (subject.length < 3) return NextResponse.json({ error: "Subjek wajib diisi." }, { status: 400 });
    if (message.length < 10 || message.length > 5000) return NextResponse.json({ error: "Pesan 10–5000 karakter." }, { status: 400 });
    if (b.website) return NextResponse.json({ ok: true }); // honeypot anti-spam

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ ok: true, simulated: true, note: "Supabase belum dikonfigurasi; tidak disimpan." });
    const { error } = await sb.from("contact_messages").insert({ name, email, phone: b.phone ?? null, subject, message });
    if (error) return NextResponse.json({ error: "Gagal menyimpan." }, { status: 500 });
    await pushToSuperAdmins(sb, {
      title: "Pesan kontak baru",
      body: `${name} — ${subject}`,
      url: "/admin/pesan",
      tag: "new-contact",
    });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
