/**
 * Guru Tetap Yayasan (GTY) — roster resmi dari admin (TP 2026/2027).
 * Catatan: "GTY" (Guru Tetap Yayasan), bukan GTK. KOSP TP2026/2027 memakai istilah
 * "Pendidik & Tenaga Kependidikan"; status pekerjaan mengacu roster admin.
 * Foto belum tersedia → placeholder. Jumlah GTY = jumlah nama pada roster ini.
 */
import type { Teacher } from "@/types";

export const GTY_ROSTER: Teacher[] = [
  { id: "gty-1", name: "Nur Syamsiyah, S.Pd.", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-2", name: "Subandi, S.Pd.", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-3", name: "Liah Nur Azizah, S. Sn.", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-4", name: "M. Khasan Bisri, S. Kom., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-5", name: "Umi Mahmudatun Nisa, S.Pd., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-6", name: "Nur Kholifatun Nisa', S.Pd., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-7", name: "Achmad Alwi Masyhuri, S.Pd., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-8", name: "Ahmad Rofiq Wijaya, S.Pd., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-9", name: "Eva Fitria Veranda, S.Pd., Gr", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
  { id: "gty-10", name: "Dra. Hj. Nihayah Amanati", role: "Guru Tetap Yayasan", photo: "/images/profile.svg" },
];

export const GTY_COUNT = GTY_ROSTER.length; // 10 (dari roster di atas)
