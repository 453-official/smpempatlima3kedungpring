/** Guru data service (Fase 1 simulasi; filter guru + kelas/mapel diampu; Fase 2 Supabase+RLS). */
import type { Guru, GuruSummary } from "@/types/guru";
const KEY = "smp453.guru.session";
export const SAMPLE_GURU: Guru = { id: "guru-sim-001", name: "[Nama Guru — sesi aktif]", photoUrl: null, username: "guru", subjects: [], classes: [], academicYear: "2026/2027", isSimulation: true };
export function getCurrentGuru(): Guru { if (typeof window !== "undefined") { try { const r = window.localStorage.getItem(KEY); if (r) return JSON.parse(r) as Guru; } catch {} } return SAMPLE_GURU; }
export async function fetchGuruSummary(): Promise<GuruSummary> { await new Promise((r) => setTimeout(r, 600)); return { totalClasses: 0, totalStudents: 0, totalSubjects: 0, attendance: { hadir: 0, sakit: 0, izin: 0, alpa: 0 }, assignmentsToGrade: 0, scheduleToday: [], syncConnected: false, lastSyncedAt: null }; }
export async function changeGuruPasswordSimulated(_c: string, _n: string): Promise<{ ok: boolean; message: string }> { await new Promise((r) => setTimeout(r, 700)); return { ok: true, message: "Simulasi: kata sandi akan diubah pada backend Fase 2." }; }
