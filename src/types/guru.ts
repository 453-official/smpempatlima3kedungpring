// ===== Guru portal types (Fase 1 simulasi; backend Fase 2) =====
import type { AttendanceRecap } from "./wali-kelas";

export interface Guru {
  id: string; name: string; photoUrl: string | null; username: string; subjects: string[]; classes: string[]; academicYear: string; isSimulation: boolean;
}
export interface TeachingScheduleItem { id: string; subject: string; className: string; day: string; startTime: string; endTime: string; room: string; }
export interface GuruSummary {
  totalClasses: number; totalStudents: number; totalSubjects: number;
  attendance: AttendanceRecap; // ringkasan kehadiran siswa di kelas diampu
  assignmentsToGrade: number; // tugas pengumpulan belum dinilai
  scheduleToday: TeachingScheduleItem[];
  syncConnected: boolean; lastSyncedAt: string | null;
}
