// ===== Wali Kelas portal types (Fase 1 simulasi; backend Fase 2) =====
export interface WaliKelas {
  id: string;
  name: string;
  photoUrl: string | null;
  username: string;
  className: string;      // kelas/rombel binaan
  academicYear: string;   // tahun ajaran aktif
  isSimulation: boolean;
}

export type AttendanceKind = "hadir" | "sakit" | "izin" | "alpa";
export interface AttendanceRecap { hadir: number; sakit: number; izin: number; alpa: number; }

export interface HomeroomStudent {
  id: string;
  name: string;
  nis: string;
  nisn: string;
  photoUrl: string | null;
  attendance: AttendanceRecap;
  tasksSubmitted: number;
  tasksTotal: number;
  averageScore: number | null; // null = belum ada nilai
  notesCount: number;
}

export interface HomeroomNote { id: string; targetType: "siswa" | "kelas"; targetId?: string; targetName?: string; text: string; createdAt: string; author: string; }

export interface HomeroomAnnouncement { id: string; title: string; body: string; date: string; }

export interface SystemSyncStatus { connected: boolean; lastSyncedAt: string | null; sourceApps: number; }

export interface WaliKelasData {
  wali: WaliKelas;
  className: string;
  academicYear: string;
  students: HomeroomStudent[];
  attendanceToday: AttendanceRecap; // rekap harian kelas
  attendancePeriod: AttendanceRecap; // rekap periode kelas
  tasksSubmittedTotal: number;
  tasksTotalTotal: number;
  gradedStudents: number;
  sync: SystemSyncStatus;
  notes: HomeroomNote[];
  announcements: HomeroomAnnouncement[];
  notificationsCount: number;
}
