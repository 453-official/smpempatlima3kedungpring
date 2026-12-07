import type { SupabaseClient } from "@supabase/supabase-js";

export interface UploadedDoc {
  name: string;
  url: string;
  path: string;
}

export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export function validateAttachmentFiles(files: File[]): string | null {
  if (files.length > MAX_ATTACHMENTS) return `Maksimal ${MAX_ATTACHMENTS} berkas.`;
  for (const f of files) {
    if (f.size > MAX_ATTACHMENT_BYTES) return `Berkas "${f.name}" melebihi 5 MB.`;
    if (!ALLOWED_TYPES.includes(f.type)) return `Berkas "${f.name}" harus berupa PDF atau gambar (JPG/PNG/WebP).`;
  }
  return null;
}

/** Unggah berkas lampiran ke bucket media (service-role di server). */
export async function uploadAttachments(
  sb: SupabaseClient,
  files: File[],
  folder: string
): Promise<UploadedDoc[]> {
  const docs: UploadedDoc[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const path = `${folder}/${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const up = await sb.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (up.error) throw new Error(`Gagal mengunggah berkas "${file.name}".`);
    const { data: pub } = sb.storage.from("media").getPublicUrl(path);
    docs.push({ name: file.name, url: pub.publicUrl, path });
  }
  return docs;
}
