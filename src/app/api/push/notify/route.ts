import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { pushToUsers } from "@/lib/push";

/**
 * Pemicu notifikasi push dari aksi portal (dipanggil klien setelah aksi berhasil):
 * - kind "grade": guru/wali/admin memberi nilai -> push ke siswa pemilik nilai.
 * - kind "assignment_submitted": siswa mengumpulkan tugas -> push ke guru pembuat tugas.
 * Otorisasi diperiksa di server; payload tidak dipercaya begitu saja.
 */
export async function POST(req: Request) {
  const userSb = await createServerSupabase();
  if (!userSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: { kind?: string; studentId?: string; assignmentId?: string; subject?: string; title?: string; score?: number };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ error: "Layanan database belum dikonfigurasi." }, { status: 503 });

  const { data: profile } = await sb.from("profiles").select("role,active,student_id,name").eq("id", user.id).maybeSingle();
  const prof = (profile ?? {}) as { role?: string; active?: boolean; student_id?: string | null; name?: string };
  if (prof.active === false) return NextResponse.json({ error: "Akun nonaktif." }, { status: 403 });

  const legacyRoles = new Set<string>();
  if (prof.role) legacyRoles.add(prof.role);
  const { data: rels } = await sb.from("user_categories").select("category_id").eq("user_id", user.id).is("revoked_at", null);
  const catIds = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
  if (catIds.length > 0) {
    const { data: cats } = await sb.from("access_categories").select("legacy_role,active").in("id", catIds);
    for (const c of ((cats ?? []) as { legacy_role?: string; active?: boolean }[])) {
      if (c.active !== false && c.legacy_role) legacyRoles.add(String(c.legacy_role));
    }
  }

  if (body.kind === "grade") {
    if (!["administrator", "admin_pengelola", "guru", "wali_kelas", "kepala_sekolah"].some((r) => legacyRoles.has(r))) {
      return NextResponse.json({ error: "Hanya guru/wali/admin yang dapat mengirim notifikasi nilai." }, { status: 403 });
    }
    const studentId = String(body.studentId ?? "");
    if (!studentId) return NextResponse.json({ error: "studentId wajib diisi." }, { status: 400 });
    const { data: target } = await sb.from("profiles").select("id").eq("student_id", studentId).maybeSingle();
    const targetId = (target as { id?: string } | null)?.id ?? null;
    if (!targetId) return NextResponse.json({ ok: true, sent: 0 });
    const subject = String(body.subject ?? "-");
    const title = String(body.title ?? "Tugas");
    const score = typeof body.score === "number" ? body.score : null;
    const sent = await pushToUsers(sb, [targetId], {
      title: "Nilai baru masuk",
      body: score != null ? `${title} (${subject}): ${score}` : `${title} (${subject}) telah dinilai.`,
      url: "/siswa/nilai",
      tag: `grade-${studentId}`,
    });
    return NextResponse.json({ ok: true, sent });
  }

  if (body.kind === "assignment_submitted") {
    if (!prof.student_id) return NextResponse.json({ error: "Akun ini bukan siswa terdaftar." }, { status: 403 });
    const assignmentId = String(body.assignmentId ?? "");
    if (!assignmentId) return NextResponse.json({ error: "assignmentId wajib diisi." }, { status: 400 });
    const { data: asg } = await sb.from("assignments").select("title,created_by").eq("id", assignmentId).maybeSingle();
    const creator = (asg as { created_by?: string | null } | null)?.created_by ?? null;
    if (!creator) return NextResponse.json({ ok: true, sent: 0 });
    const sent = await pushToUsers(sb, [creator], {
      title: "Tugas baru terkumpul",
      body: `${prof.name || "Siswa"} mengumpulkan "${String((asg as { title?: string } | null)?.title ?? "tugas")}".`,
      url: "/guru/nilai",
      tag: `submission-${assignmentId}`,
    });
    return NextResponse.json({ ok: true, sent });
  }

  return NextResponse.json({ error: "kind tidak dikenal." }, { status: 400 });
}
