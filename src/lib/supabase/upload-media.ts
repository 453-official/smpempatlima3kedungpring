import { createClient } from "./client";

/** Kompresi gambar sisi klien: perkecil dimensi maks 1920px, JPEG kualitas 0.82. */
export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 800 * 1024) { bmp.close(); return file; }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) { bmp.close(); return file; }
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } catch { return file; }
}

export interface UploadedMedia {
  url: string;
  simulated: boolean;
}

/**
 * Unggah media dari perangkat ke bucket Supabase Storage `media`.
 * Bila Supabase belum dikonfigurasi, kembalikan object URL lokal (simulasi pratinjau).
 */
export async function uploadMediaFile(file: File, folder: string): Promise<UploadedMedia> {
  const isVideo = file.type.startsWith("video/");
  if (isVideo && file.size > 25 * 1024 * 1024) throw new Error(`Video "${file.name}" melebihi 25 MB.`);
  if (!isVideo && file.size > 10 * 1024 * 1024) throw new Error(`Gambar "${file.name}" melebihi 10 MB.`);

  const sb = createClient();
  if (!sb) return { url: URL.createObjectURL(file), simulated: true };

  const uploadFile = isVideo ? file : await compressImage(file);
  const ext = (uploadFile.name.split(".").pop() || (isVideo ? "mp4" : "jpg")).toLowerCase();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const up = await sb.storage.from("media").upload(path, uploadFile, { cacheControl: "3600", upsert: false });
  if (up.error) throw new Error(up.error.message.includes("Bucket not found") ? "Bucket media belum tersedia di Supabase Storage." : `Gagal mengunggah: ${up.error.message}`);
  const { data: pub } = sb.storage.from("media").getPublicUrl(path);
  return { url: pub.publicUrl, simulated: false };
}
