/**
 * Jumlah peserta didik saat ini (TP 2026/2027).
 * Sumber: tabel resmi admin, dikonfirmasi angka. TP 2026/2027.
 *
 * Struktur mengikuti tabel sumber:
 *   KELAS 7 | KELAS 8 | KELAS 9 | TOTAL
 *   PEREMPUAN LAKI-LAKI per kelas + TOTAL PEREMPUAN LAKI-LAKI
 */
export interface ClassCount { perempuan: number | null; lakiLaki: number | null; }
export interface StudentStats {
  kelas7: ClassCount;
  kelas8: ClassCount;
  kelas9: ClassCount;
  total: ClassCount; // TOTAL PEREMPUAN / LAKI-LAKI
  sourceNote: string;
  academicYear: string;
  verified: boolean;
}

// Data resmi (konfirmasi admin, TP 2026/2027): total 82 siswa — 36 perempuan + 46 laki-laki.
export const STUDENT_STATS: StudentStats = {
  kelas7: { perempuan: 6, lakiLaki: 7 },   // 13
  kelas8: { perempuan: 13, lakiLaki: 21 }, // 34
  kelas9: { perempuan: 17, lakiLaki: 18 }, // 35
  total: { perempuan: 36, lakiLaki: 46 },  // 82
  sourceNote: "Konfirmasi admin TP 2026/2027. Kelas 9: 17+18=35; Kelas 8: 13+21=34; Kelas 7: 6+7=13; Total P 36 + L 46 = 82.",
  academicYear: "2026/2027",
  verified: true,
};

export function totalStudents(s: StudentStats): number | null {
  if (s.total.perempuan != null || s.total.lakiLaki != null) return (s.total.perempuan ?? 0) + (s.total.lakiLaki ?? 0);
  const sum =
    (s.kelas7.perempuan ?? 0) + (s.kelas7.lakiLaki ?? 0) +
    (s.kelas8.perempuan ?? 0) + (s.kelas8.lakiLaki ?? 0) +
    (s.kelas9.perempuan ?? 0) + (s.kelas9.lakiLaki ?? 0);
  return sum || null;
}
