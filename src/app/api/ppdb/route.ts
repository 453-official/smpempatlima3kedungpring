import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const required = ["fullName", "birthPlace", "birthDate", "gender", "address", "parentName", "parentPhone", "previousSchool"];
    for (const k of required) if (!String(b[k] ?? "").trim()) return NextResponse.json({ error: `Field ${k} wajib diisi.` }, { status: 400 });
    if (b.nisn && !/^\d{6,12}$/.test(String(b.nisn))) return NextResponse.json({ error: "NISN tidak valid." }, { status: 400 });
    if (!/^\+?[0-9]{8,15}$/.test(String(b.parentPhone).replace(/[\s-]/g, ""))) return NextResponse.json({ error: "Nomor HP orang tua tidak valid." }, { status: 400 });

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ ok: true, simulated: true, note: "Supabase belum dikonfigurasi; tidak disimpan." });
    const { error } = await sb.from("ppdb_submissions").insert({
      full_name: b.fullName, nisn: b.nisn ?? null, birth_place: b.birthPlace, birth_date: b.birthDate, gender: b.gender,
      address: b.address, parent_name: b.parentName, parent_phone: b.parentPhone, previous_school: b.previousSchool, documents: b.documents ?? [],
    });
    if (error) return NextResponse.json({ error: "Gagal menyimpan." }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
