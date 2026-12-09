import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { uploadAttachments, validateAttachmentFiles, type UploadedDoc } from "@/lib/supabase/upload-attachments";
import { rateLimited } from "@/lib/rate-limit";
import { pushToSuperAdmins } from "@/lib/push";

type Payload = Record<string, string>;

async function parseBody(req: Request): Promise<{ body: Payload; documents: unknown[]; files: File[] }> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    const body: Payload = {};
    for (const [k, v] of fd.entries()) if (typeof v === "string") body[k] = v;
    let documents: unknown[] = [];
    try { documents = JSON.parse(String(body.documents ?? "[]")); } catch { documents = []; }
    const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    return { body, documents: Array.isArray(documents) ? documents : [], files };
  }
  const body = (await req.json()) as Payload & { documents?: unknown[] };
  return { body, documents: Array.isArray(body.documents) ? body.documents : [], files: [] };
}

export async function POST(req: Request) {
  if (rateLimited(req, "ppdb")) {
    return NextResponse.json({ error: "Terlalu banyak pengiriman. Coba lagi beberapa saat lagi." }, { status: 429 });
  }
  try {
    const { body: b, documents, files } = await parseBody(req);
    const required = ["fullName", "birthPlace", "birthDate", "gender", "address", "parentName", "parentPhone", "previousSchool"];
    for (const k of required) if (!String(b[k] ?? "").trim()) return NextResponse.json({ error: `Field ${k} wajib diisi.` }, { status: 400 });
    if (b.nisn && !/^\d{6,12}$/.test(String(b.nisn))) return NextResponse.json({ error: "NISN tidak valid." }, { status: 400 });
    if (!/^\+?[0-9]{8,15}$/.test(String(b.parentPhone).replace(/[\s-]/g, ""))) return NextResponse.json({ error: "Nomor HP orang tua tidak valid." }, { status: 400 });
    const fileError = validateAttachmentFiles(files);
    if (fileError) return NextResponse.json({ error: fileError }, { status: 400 });

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ ok: true, simulated: true, note: "Supabase belum dikonfigurasi; tidak disimpan." });

    let uploaded: UploadedDoc[] = [];
    if (files.length) {
      try { uploaded = await uploadAttachments(sb, files, "ppdb", "documents"); }
      catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Gagal mengunggah berkas." }, { status: 500 }); }
    }

    const { error } = await sb.from("ppdb_submissions").insert({
      full_name: b.fullName, nisn: b.nisn ?? null, birth_place: b.birthPlace, birth_date: b.birthDate, gender: b.gender,
      address: b.address, parent_name: b.parentName, parent_phone: b.parentPhone, previous_school: b.previousSchool,
      documents: [...documents, ...uploaded],
    });
    if (error) return NextResponse.json({ error: "Gagal menyimpan." }, { status: 500 });
    await pushToSuperAdmins(sb, {
      title: "Pendaftar PPDB baru",
      body: `${b.fullName} baru saja mengirim formulir PPDB.`,
      url: "/admin/pendaftar",
      tag: "new-ppdb",
    });
    return NextResponse.json({ ok: true, uploaded: uploaded.length });
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
