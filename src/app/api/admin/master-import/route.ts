import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { parsePeopleCsv, type CsvPersonRow } from "@/lib/csv";

type ImportType = "guru" | "siswa";

interface Summary {
  added: number;
  updated: number;
  skipped: number;
  errors: { line: number; message: string }[];
}

/** Baris per panggilan dibatasi agar tidak melampaui batas subrequest Worker. */
const MAX_ROWS_PER_REQUEST = 25;
const MAX_CSV_CHARS = 10_000_000;

function padIdentity(digits: string, type: ImportType): string {
  // NISN 10 digit yang kehilangan nol di depan (disimpan Excel sebagai angka) dipulihkan.
  if (type === "siswa" && digits.length === 9) return digits.padStart(10, "0");
  return digits;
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

  let body: { type?: string; csv?: string; fileName?: string; rows?: unknown; archive?: boolean };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
  const fileName = String(body.fileName ?? "data.csv").replace(/[^\w.\- ]/g, "").slice(0, 120) || "data.csv";
  const type = body.type as ImportType;
  if (type !== "guru" && type !== "siswa") return NextResponse.json({ error: "Jenis data harus guru atau siswa." }, { status: 400 });
  const csvText = String(body.csv ?? "");
  if (csvText.length > MAX_CSV_CHARS) return NextResponse.json({ error: "Berkas terlalu besar (maks 10 MB)." }, { status: 400 });

  // Baris dapat dikirim per batch oleh halaman impor (≤25 baris/panggilan) agar
  // jumlah subrequest Cloudflare tidak terlampaui; tanpa rows, CSV diparsing di server.
  let inputRows: CsvPersonRow[] = [];
  let parseErrors: { line: number; message: string }[] = [];
  if (Array.isArray(body.rows)) {
    if (body.rows.length > MAX_ROWS_PER_REQUEST) {
      return NextResponse.json({ error: `Batch terlalu besar (maks ${MAX_ROWS_PER_REQUEST} baris per panggilan).` }, { status: 400 });
    }
    inputRows = (body.rows as Record<string, unknown>[]).map((r, i) => ({
      line: typeof r.line === "number" ? r.line : i + 2,
      name: String(r.name ?? "").trim(),
      identity: padIdentity(String(r.identity ?? "").replace(/\D/g, ""), type),
      className: typeof r.className === "string" && r.className.trim() ? String(r.className).trim() : undefined,
    }));
  } else {
    if (!csvText) return NextResponse.json({ error: "Berkas CSV kosong." }, { status: 400 });
    const parsed = parsePeopleCsv(csvText);
    inputRows = parsed.rows.map((r) => ({ ...r, identity: padIdentity(r.identity, type) }));
    parseErrors = parsed.errors;
  }

  const summary: Summary = { added: 0, updated: 0, skipped: 0, errors: [...parseErrors] };
  const table = type === "guru" ? "teachers" : "students";
  const identityCol = type === "guru" ? "nuptk" : "nisn";

  // Satu query untuk seluruh data induk yang ada (bukan satu per baris).
  const { data: existingRows, error: existingErr } = await sb
    .from(table)
    .select(type === "guru" ? "id,name,nuptk" : "id,name,nisn,student_status")
    .limit(10000);
  if (existingErr) return NextResponse.json({ error: existingErr.message }, { status: 500 });
  const existingByIdentity = new Map<string, { id: string; name: string; student_status?: string }>();
  for (const r of ((existingRows ?? []) as unknown as Record<string, unknown>[])) {
    const key = String(r[identityCol] ?? "").replace(/\D/g, "");
    if (key) existingByIdentity.set(key, { id: String(r.id), name: String(r.name ?? ""), student_status: r.student_status ? String(r.student_status) : undefined });
  }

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

  const newRows: Record<string, unknown>[] = [];
  for (const row of inputRows) {
    if (!row.name || row.name.length < 3) { summary.errors.push({ line: row.line, message: "Nama kosong atau terlalu pendek." }); summary.skipped += 1; continue; }
    if (!row.identity || row.identity.length < 6) { summary.errors.push({ line: row.line, message: "NUPTK/NIK/NISN harus berupa angka minimal 6 digit." }); summary.skipped += 1; continue; }
    const existing = existingByIdentity.get(row.identity);
    if (existing) {
      if (type === "siswa" && existing.student_status === "alumni") {
        summary.skipped += 1;
        summary.errors.push({ line: row.line, message: "Dilewati: NISN tercatat sebagai alumni (impor tidak mencakup alumni)." });
        continue;
      }
      if (existing.name === row.name && (type === "guru" || existing.student_status === "aktif")) { summary.skipped += 1; continue; }
      const patch = type === "siswa" ? { name: row.name, active: true, student_status: "aktif" } : { name: row.name };
      const { error } = await sb.from(table).update(patch).eq("id", existing.id);
      if (error) summary.errors.push({ line: row.line, message: error.message });
      else summary.updated += 1;
      continue;
    }
    newRows.push(
      type === "guru"
        ? { name: row.name, nuptk: row.identity, role: "Guru", is_gty: true, order_idx: ++orderIdx }
        : {
            name: row.name,
            nisn: row.identity,
            student_status: "aktif",
            active: true,
            ...(row.className && classByName.get(row.className.toLowerCase()) ? { class_id: classByName.get(row.className.toLowerCase()) } : {}),
          },
    );
    // Tandai lokal agar baris ganda dalam batch yang sama tidak ter-insert dua kali.
    existingByIdentity.set(row.identity, { id: "", name: row.name, student_status: type === "siswa" ? "aktif" : undefined });
  }

  // Insert massal per chunk (1 subrequest per potongan).
  for (let i = 0; i < newRows.length; i += 100) {
    const chunk = newRows.slice(i, i + 100);
    const { error } = await sb.from(table).insert(chunk);
    if (error) {
      summary.errors.push({ line: 0, message: `Gagal menyimpan ${chunk.length} baris baru: ${error.message}` });
    } else {
      summary.added += chunk.length;
    }
  }

  // Arsipkan berkas asli hanya pada panggilan yang ditandai pengarsip (batch pertama).
  let savedFile: { name: string; path: string } | null = null;
  if (body.archive === true && csvText) {
    try {
      const rand = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((x) => x.toString(16).padStart(2, "0")).join("");
      const path = `master-import/${Date.now()}-${rand}.csv`;
      const up = await sb.storage.from("documents").upload(path, new Blob([csvText], { type: "text/csv" }), { contentType: "text/csv", upsert: false });
      if (!up.error) savedFile = { name: fileName, path };
    } catch { /* impor tetap berhasil walau arsip gagal */ }
  }

  await sb.from("audit_logs").insert({
    actor_id: user.id,
    action: `import_master_${type}`,
    entity: "master_import",
    meta: {
      fileName,
      path: savedFile?.path ?? null,
      total: inputRows.length,
      added: summary.added,
      updated: summary.updated,
      skipped: summary.skipped,
      errors: summary.errors.length,
    },
  }).then(() => {}, () => {});

  return NextResponse.json({ ok: true, type, total: inputRows.length, savedFile, ...summary });
}
