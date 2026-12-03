// ===== Kepala Sekolah portal types (Fase 1 simulasi; backend Fase 2) =====
import type { AttendanceRecap } from "./wali-kelas";

export interface Headmaster {
  id: string; name: string; photoUrl: string | null; username: string; title: string; academicYear: string; isSimulation: boolean;
}

export interface ClassPerformance {
  id: string;
  className: string;
  studentCount: number;
  attendance: AttendanceRecap; // periode
  tasksSubmitted: number; tasksTotal: number;
  avgScore: number | null;
  reportCompletion: number; // 0..1 progres rapor
  waliKelasName: string | null;
  homeroomNote: string | null;
}

export interface SchoolAnnouncement { id: string; title: string; body: string; date: string; audience: "sekolah" | "guru" | "wali_kelas"; }
export interface LeadershipNote { id: string; title: string; body: string; createdAt: string; target: string; }
export interface SystemSyncStatus { connected: boolean; lastSyncedAt: string | null; sourceApps: number; }

export interface KepalaData {
  headmaster: Headmaster;
  academicYear: string;
  period: string; // periode aktif
  totalStudents: number;
  guruCount: number;      // guru (GTY) 
  waliKelasCount: number; // wali kelas
  attendanceToday: AttendanceRecap;
  attendancePeriod: AttendanceRecap;
  academicAvg: number | null;     // capaian akademik school-wide
  reportCompletion: number;       // progres penyelesaian rapor school-wide
  classes: ClassPerformance[];
  sync: SystemSyncStatus;
  announcements: SchoolAnnouncement[];
  leadershipNotes: LeadershipNote[];
  notificationsCount: number;
}
