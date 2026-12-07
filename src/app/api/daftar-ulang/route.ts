import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { uploadAttachments, validateAttachmentFiles, type UploadedDoc } from "@/lib/supabase/upload-attachments";
import { rateLimited } from "@/lib/rate-limit";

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
  if (rateLimited(req, "daftar-ulang")) {
    return NextResponse.json({ error: "Terlalu banyak pengiriman. Coba lagi beberapa saat lagi." }, { status: 429 });
  }
  try {
    const { body: b, documents, files } = await parseBody(req);
    const required = ["fullName", "currentClass", "gender", "address", "parentName", "parentPhone"];
    for (const k of required) if (!String(b[k] ?? "").trim()) return NextResponse.json({ error: `Field ${k} wajib diisi.` }, { status: 400 });
    if (!/^\+?[0-9]{8,15}$/.test(String(b.parentPhone).replace(/[\s-]/g, ""))) return NextResponse.json({ error: "Nomor HP orang tua tidak valid." }, { status: 400 });
    if (String(b.consent ?? "") !== "true") return NextResponse.json({ error: "Pernyataan kesediaan daftar ulang wajib dicentang." }, { status: 400 });
    const fileError = validateAttachmentFiles(files);
    if (fileError) return NextResponse.json({ error: fileError }, { status: 400 });

    const sb = createAdminSupabase();
    if (!sb) return NextResponse.json({ ok: true, simulated: true, note: "Supabase belum dikonfigurasi; tidak disimpan." });

    let uploaded: UploadedDoc[] = [];
    if (files.length) {
      try { uploaded = await uploadAttachments(sb, files, "daftar-ulang", "documents"); }
      catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Gagal mengunggah berkas." }, { status: 500 }); }
    }

    const { error } = await sb.from("daftar_ulang_submissions").insert({
      full_name: b.fullName, nisn: b.nisn ?? null, current_class: b.currentClass, gender: b.gender,
      birth_place: b.birthPlace ?? null, birth_date: b.birthDate ?? null,
      address: b.address, parent_name: b.parentName, parent_phone: b.parentPhone,
      academic_year: b.academicYear ?? null,
      documents: [...documents, ...uploaded],
    });
    if (error) return NextResponse.json({ error: "Gagal menyimpan." }, { status: 500 });
    return NextResponse.json({ ok: true, uploaded: uploaded.length });
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
