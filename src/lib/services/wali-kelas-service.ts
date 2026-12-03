/**
 * Wali Kelas data service (Fase 1 — simulasi).
 * Semua data DIFILTER khusus kelas binaan wali kelas sesi aktif.
 * Fase 2: query Supabase + RLS (class_id = wali.class_id; wali_id = auth.uid()).
 */
import type { WaliKelas, WaliKelasData, HomeroomStudent } from "@/types/wali-kelas";

const KEY = "smp453.wali.session";

export const SAMPLE_WALI: WaliKelas = {
  id: "wali-sim-001",
  name: "[Nama Wali Kelas — sesi aktif]",
  photoUrl: null,
  username: "wali.kelas",
  className: "Kelas VIII (contoh)",
  academicYear: "2026/2027",
  isSimulation: true,
};

export function getCurrentWaliKelas(): WaliKelas {
  if (typeof window !== "undefined") { try { const raw = window.localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as WaliKelas; } catch {} }
  return SAMPLE_WALI;
}

export async function fetchWaliKelasData(waliId?: string): Promise<WaliKelasData> {
  const wali = getCurrentWaliKelas();
  await new Promise((r) => setTimeout(r, 600)); // simulasi latensi
  // Daftar siswa kelas binaan — PLACEHOLDER, bukan siswa sungguhan.
  const students: HomeroomStudent[] = []; // kosong -> empty state
  const data: WaliKelasData = {
    wali,
    className: wali.className,
    academicYear: wali.academicYear,
    students,
    attendanceToday: { hadir: 0, sakit: 0, izin: 0, alpa: 0 },
    attendancePeriod: { hadir: 0, sakit: 0, izin: 0, alpa: 0 },
    tasksSubmittedTotal: 0,
    tasksTotalTotal: 0,
    gradedStudents: 0,
    sync: { connected: false, lastSyncedAt: null, sourceApps: 0 }, // simulasi
    notes: [],
    announcements: [],
    notificationsCount: 0,
  };
  // filter kelas binaan
  return { ...data, wali: { ...data.wali, id: waliId ?? wali.id } };
}

export async function changeWaliPasswordSimulated(_c: string, _n: string): Promise<{ ok: boolean; message: string }> {
  await new Promise((r) => setTimeout(r, 700));
  return { ok: true, message: "Simulasi: kata sandi akan diubah pada backend Fase 2. Tidak ada data tersimpan." };
}
