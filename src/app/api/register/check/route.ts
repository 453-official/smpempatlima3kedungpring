import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { maskIdentity, signIdentityToken, type MasterRefType } from "@/lib/supabase/identity-token";

const GENERIC = "Identitas tidak ditemukan atau tidak sesuai dengan database sekolah. Silakan periksa kembali data Anda atau hubungi pihak sekolah.";

// Rate limit sederhana per IP (in-memory per instance).
const attempts = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const cur = attempts.get(ip);
  if (!cur || cur.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  cur.count += 1;
  return cur.count > 5;
}

const digits = (s: string) => (s ?? "").replace(/\D/g, "");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: GENERIC }, { status: 429 });
  }
  try {
    const b = (await req.json()) as { group?: string; name?: string; identity?: string };
    const group = String(b.group ?? "");
    const name = String(b.name ?? "").trim();
    const identity = digits(String(b.identity ?? ""));
    // Nama hanya syarat formulir diisi; yang menjadi patokan LOGIN/registrasi
    // adalah ID terdaftar (NUPTK guru/tendik atau NISN siswa) — nama akun
    // resmi diambil dari data induk sekolah, bukan dari ketikan pendaftar.
    if (!name || identity.length < 6) return NextResponse.json({ error: GENERIC }, { status: 400 });

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ error: GENERIC }, { status: 503 });

    let found: { id: string; fullName: string; type: MasterRefType } | null = null;

    if (group === "guru") {
      const candidates = identity.length === 15 ? [identity, identity.padStart(16, "0")] : [identity];
      for (const cand of candidates) {
        const { data } = await sb.from("teachers").select("id,name,nuptk").eq("nuptk", cand).maybeSingle();
        if (data) { found = { id: String(data.id), fullName: String(data.name), type: "personnel" }; break; }
      }
    } else if (group === "siswa" || group === "alumni") {
      const candidates = identity.length === 9 ? [identity, identity.padStart(10, "0")] : [identity];
      for (const cand of candidates) {
        const { data } = await sb.from("students").select("id,name,nisn,student_status,active").eq("nisn", cand).maybeSingle();
        if (data) {
          const isAlumni = String(data.student_status ?? "") === "alumni";
          if (group === "alumni" && isAlumni) found = { id: String(data.id), fullName: String(data.name), type: "alumni" };
          if (group === "siswa" && !isAlumni) found = { id: String(data.id), fullName: String(data.name), type: "student" };
          break;
        }
      }
    } else {
      return NextResponse.json({ error: GENERIC }, { status: 400 });
    }

    if (!found) return NextResponse.json({ error: GENERIC }, { status: 404 });

    const masked = maskIdentity(identity);
    const token = signIdentityToken({ t: found.type, id: found.id, name: found.fullName, masked, group });
    return NextResponse.json({ ok: true, token, fullName: found.fullName, masked, group, masterType: found.type });
  } catch {
    return NextResponse.json({ error: GENERIC }, { status: 400 });
  }
}
