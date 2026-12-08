import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { parsePeopleCsv } from "@/lib/csv";

type ImportType = "guru" | "siswa";

interface Summary {
  added: number;
  updated: number;
  skipped: number;
  errors: { line: number; message: string }[];
}

export async function POST(req: Request) {
  // Hanya administrator dengan sesi server yang sah.
  const serverSb = await createServerSupabase();
  if (!serverSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await serverSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login sebagai administrator." }, { status: 401 });

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ error: "Layanan database belum dikonfigurasi." }, { status: 503 });
  const { data: profile } = await sb.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  if (profile?.role !== "administrator" || profile?.active === false) {
    return NextResponse.json({ error: "Hanya administrator yang dapat mengimpor data induk." }, { status: 403 });
  }

  let body: { type?: string; csv?: string; fileName?: string };
  try { body = (await req.json()) as { type?: string; csv?: string; fileName?: string }; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
  const fileName = String(body.fileName ?? "data.csv").replace(/[^\w.\- ]/g, "").slice(0, 120) || "data.csv";
  const type = body.type as ImportType;
  if (type !== "guru" && type !== "siswa") return NextResponse.json({ error: "Jenis data harus guru atau siswa." }, { status: 400 });
  if (!body.csv || body.csv.length > 2_000_000) return NextResponse.json({ error: "Berkas CSV kosong atau terlalu besar (maks 2 MB)." }, { status: 400 });

  const parsed = parsePeopleCsv(body.csv);
  const summary: Summary = { added: 0, updated: 0, skipped: 0, errors: [...parsed.errors] };
  const table = type === "guru" ? "teachers" : "students";
  const identityCol = type === "guru" ? "nuptk" : "nisn";

  // Indeks kelas (siswa): cocokkan nama kelas pada CSV.
  let classByName = new Map<string, string>();
  if (type === "siswa") {
    const { data: classes } = await sb.from("classes").select("id,name");
    classByName = new Map(((classes ?? []) as { id: string; name: string }[]).map((c) => [String(c.name).trim().toLowerCase(), c.id]));
  }

  let orderIdx = 0;
  if (type === "guru") {
    const { data: last } = await sb.from("teachers").select("order_idx").order("order_idx", { ascending: false }).limit(1);
    orderIdx = Number((last?.[0] as { order_idx?: number } | undefined)?.order_idx ?? 0);
  }

  for (const row of parsed.rows) {
    const { data: existingRaw, error: findErr } = await sb
      .from(table)
      .select(type === "guru" ? "id,name" : "id,name,student_status")
      .eq(identityCol, row.identity)
      .maybeSingle();
    const existing = existingRaw as unknown as { id: string; name: string; student_status?: string } | null;
    if (findErr) { summary.errors.push({ line: row.line, message: findErr.message }); continue; }

    if (existing) {
      if (type === "siswa" && String((existing as { student_status?: string }).student_status ?? "") === "alumni") {
        summary.skipped += 1;
        summary.errors.push({ line: row.line, message: "Dilewati: NISN tercatat sebagai alumni (impor tidak mencakup alumni)." });
        continue;
      }
      if (String(existing.name ?? "") === row.name) { summary.skipped += 1; continue; }
      const { error } = await sb.from(table).update(type === "siswa" ? { name: row.name, active: true, student_status: "aktif" } : { name: row.name }).eq("id", existing.id);
      if (error) summary.errors.push({ line: row.line, message: error.message });
      else summary.updated += 1;
      continue;
    }

    const insertRow: Record<string, unknown> =
      type === "guru"
        ? { name: row.name, nuptk: row.identity, role: "Guru", is_gty: true, order_idx: ++orderIdx }
        : {
            name: row.name,
            nisn: row.identity,
            student_status: "aktif",
            active: true,
            ...(row.className && classByName.get(row.className.toLowerCase()) ? { class_id: classByName.get(row.className.toLowerCase()) } : {}),
          };
    const { error } = await sb.from(table).insert(insertRow);
    if (error) summary.errors.push({ line: row.line, message: error.message });
    else summary.added += 1;
  }

  // Arsipkan berkas CSV asli di bucket privat `documents` agar dapat dilihat kembali
  // dari halaman Impor data (tautan signed URL), bukan hanya hasil impornya.
  let savedFile: { name: string; path: string } | null = null;
  try {
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((x) => x.toString(16).padStart(2, "0")).join("");
    const path = `master-import/${Date.now()}-${rand}.csv`;
    const up = await sb.storage.from("documents").upload(path, new Blob([body.csv], { type: "text/csv" }), { contentType: "text/csv", upsert: false });
    if (!up.error) savedFile = { name: fileName, path };
  } catch { /* impor tetap berhasil walau arsip gagal */ }

  await sb.from("audit_logs").insert({
    actor_id: user.id,
    action: `import_master_${type}`,
    entity: "master_import",
    meta: {
      fileName,
      path: savedFile?.path ?? null,
      total: parsed.rows.length,
      added: summary.added,
      updated: summary.updated,
      skipped: summary.skipped,
      errors: summary.errors.length,
    },
  }).then(() => {}, () => {});

  return NextResponse.json({ ok: true, type, total: parsed.rows.length, savedFile, ...summary });
}
