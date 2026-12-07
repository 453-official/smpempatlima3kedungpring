/**
 * Rate-limit sederhana berbasis memori per instance.
 * Dipakai route publik (kontak/PPDB/daftar ulang) untuk menahan spam/kirim massal.
 * Di Cloudflare Workers setiap isolat punya memorinya sendiri sehingga bukan
 * batas global yang ketat — tetap efektif sebagai rem dasar, dilengkapi validasi
 * server dan honeypot pada formulir kontak.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Kembalikan true bila kuota alamat IP ini untuk `key` sudah habis pada jendela waktu berjalan. */
export function rateLimited(req: Request, key: string, limit = 15, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const id = `${key}:${clientIp(req)}`;
  const hit = buckets.get(id);
  if (!hit || hit.resetAt <= now) {
    buckets.set(id, { count: 1, resetAt: now + windowMs });
    return false;
  }
  hit.count += 1;
  return hit.count > limit;
}
