import type { SupabaseClient } from "@supabase/supabase-js";

export interface UploadedDoc {
  name: string;
  url: string;
  path: string;
}

export const MAX_ATTACHMENTS = 5;
/** Batas server 10 MB. Gambar besar sudah dikompresi otomatis di browser (lihat compressAttachmentImage), jadi foto dari HP tetap lolos; PDF >10 MB yang ditolak harus diperkecil pengirim. */
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export function validateAttachmentFiles(files: File[]): string | null {
  if (files.length === 0) return "Minimal 1 berkas wajib diunggah.";
  if (files.length > MAX_ATTACHMENTS) return `Maksimal ${MAX_ATTACHMENTS} berkas.`;
  for (const f of files) {
    if (!ALLOWED_TYPES.includes(f.type)) return `Berkas "${f.name}" harus berupa PDF atau gambar (JPG/PNG/WebP).`;
    if (f.size > MAX_ATTACHMENT_BYTES) {
      return f.type === "application/pdf"
        ? `Berkas "${f.name}" adalah PDF lebih dari 10 MB. Perkecil ukuran PDF (mis. simpan dengan kualitas lebih rendah) lalu unggah kembali.`
        : `Berkas "${f.name}" lebih dari 10 MB setelah kompresi otomatis. Coba foto sekali lagi dengan pencahayaan yang lebih baik agar kompresinya lebih ringan.`;
    }
  }
  return null;
}

/**
 * Unggah berkas lampiran (service-role di server).
 * Bucket `documents` bersifat privat: URL publik tidak dibuat (disimpan kosong),
 * halaman admin membuka berkas lewat signed URL dari `path`.
 * Bucket `media` (lama) tetap menghasilkan URL publik.
 */
export async function uploadAttachments(
  sb: SupabaseClient,
  files: File[],
  folder: string,
  bucket: string = "media"
): Promise<UploadedDoc[]> {
  const docs: UploadedDoc[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    // Nama acak kriptografis yang panjang: dokumen pendaftar tidak mudah ditebak walau bucket media bersifat publik.
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(10))).map((b) => b.toString(16).padStart(2, "0")).join("");
    const path = `${folder}/${Date.now()}-${i}-${rand}.${ext}`;
    const up = await sb.storage.from(bucket).upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (up.error) throw new Error(`Gagal mengunggah berkas "${file.name}".`);
    const url = bucket === "media" ? sb.storage.from(bucket).getPublicUrl(path).data.publicUrl : "";
    docs.push({ name: file.name, url, path });
  }
  return docs;
}
