/** Kepala Sekolah data service (Fase 1 simulasi; filter cakupan sekolah TP aktif; Fase 2 Supabase+RLS). */
import type { KepalaData, Headmaster } from "@/types/kepala-sekolah";
import { STUDENT_STATS, totalStudents } from "@/lib/data/students";
import { GTY_COUNT } from "@/lib/data/gty";

const KEY = "smp453.kepala.session";
export const SAMPLE_KEPALA: Headmaster = { id: "kepala-sim-001", name: "Drs. H. SAFIUDDIN", photoUrl: null, username: "kepala.sekolah", title: "Kepala Sekolah", academicYear: "2026/2027", isSimulation: true };

export function getCurrentKepala(): Headmaster {
  if (typeof window !== "undefined") { try { const raw = window.localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Headmaster; } catch {} }
  return SAMPLE_KEPALA;
}

export async function fetchKepalaData(): Promise<KepalaData> {
  const h = getCurrentKepala();
  await new Promise((r) => setTimeout(r, 600));
  const total = totalStudents(STUDENT_STATS) ?? 0; // data resmi 82
  return {
    headmaster: h,
    academicYear: h.academicYear,
    period: "Semester 1 · TP " + h.academicYear,
    totalStudents: total,
    guruCount: GTY_COUNT, // GTY resmi 10
    waliKelasCount: 0, // jumlah wali kelas disinkronkan sistem (belum ada data)
    attendanceToday: { hadir: 0, sakit: 0, izin: 0, alpa: 0 },
    attendancePeriod: { hadir: 0, sakit: 0, izin: 0, alpa: 0 },
    academicAvg: null,
    reportCompletion: 0,
    classes: [], // kosong -> empty state
    sync: { connected: false, lastSyncedAt: null, sourceApps: 0 },
    announcements: [],
    leadershipNotes: [],
    notificationsCount: 0,
  };
}

export async function changeKepalaPasswordSimulated(_c: string, _n: string): Promise<{ ok: boolean; message: string }> { await new Promise((r) => setTimeout(r, 700)); return { ok: true, message: "Simulasi: kata sandi akan diubah pada backend Fase 2. Tidak ada data tersimpan." }; }
