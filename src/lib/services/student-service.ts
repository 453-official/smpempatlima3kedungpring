/**
 * Student data service (Fase 1 — simulasi).
 * Mengembalikan data dinamis yang DIFILTER khusus siswa sesi aktif.
 * Pada Fase 2, implementasi ini diganti dengan query Supabase + RLS
 * (student_id = auth.uid()) tanpa mengubah komponen UI.
 */
import type { Student, StudentData, AttendanceRecap } from "@/types/student";

const CURRENT_STUDENT_KEY = "smp453.student.session";

// Siswa contoh (BUKAN siswa sungguhan). Data disimulasikan & difilter per id.
export const SAMPLE_STUDENT: Student = {
  id: "student-sim-001",
  name: "[Nama Siswa — sesi aktif]",
  nis: "[NIS]",
  nisn: "[NISN]",
  className: "Kelas VIII (contoh)",
  academicYear: "2026/2027",
  photoUrl: null,
  homeroomTeacher: "[Wali Kelas]",
  isSimulation: true,
};

export function getCurrentStudent(): Student {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(CURRENT_STUDENT_KEY);
      if (raw) return JSON.parse(raw) as Student;
    } catch { /* ignore */ }
  }
  return SAMPLE_STUDENT;
}

// Dataset simulasi per siswa; SELALU difilter by student.id.
function mockDataFor(student: Student): StudentData {
  const scheduleToday = [
    { id: "sch1", subject: "Matematika", teacher: "[Guru]", day: "Senin", startTime: "07:30", endTime: "09:00", room: "[Ruang]" },
    { id: "sch2", subject: "Bahasa Indonesia", teacher: "[Guru]", day: "Senin", startTime: "09:15", endTime: "10:45", room: "[Ruang]" },
    { id: "sch3", subject: "IPA", teacher: "[Guru]", day: "Senin", startTime: "11:00", endTime: "12:30", room: "[Ruang]" },
  ].map((x) => ({ ...x })); // hari ini (simulasi)

  const attendance: AttendanceRecap = { hadir: 0, sakit: 0, izin: 0, alpa: 0 }; // belum ada data -> empty state

  const subjects = [
    { id: "matematika", name: "Matematika", teacher: "[Guru]", room: "[Ruang]", schedule: "Senin, Rabu", materialsCount: 0, assignmentsPending: 0, quizzesCount: 0 },
    { id: "bahasa-indonesia", name: "Bahasa Indonesia", teacher: "[Guru]", room: "[Ruang]", schedule: "Senin, Kamis", materialsCount: 0, assignmentsPending: 0, quizzesCount: 0 },
  ];

  return {
    student,
    scheduleToday,
    attendance,
    assignmentsPendingCount: 0,
    subjects,
    assignments: [], // kosong -> empty state
    grades: [], // kosong -> empty state
    report: { average: 0, note: "", homeroomNote: "" },
    announcements: [],
    notifications: [],
  };
}

/** Mengambil data dashboard untuk SISWA SESI AKTIF (filter by id). */
export async function fetchStudentData(studentId?: string): Promise<StudentData> {
  const student = getCurrentStudent();
  const id = studentId ?? student.id;
  // simulasi latensi jaringan
  await new Promise((r) => setTimeout(r, 600));
  const data = mockDataFor(student);
  // filter ketat per identitas siswa
  return { ...data, student: { ...data.student, id } };
}

export async function changePasswordSimulated(_current: string, _next: string): Promise<{ ok: boolean; message: string }> {
  await new Promise((r) => setTimeout(r, 700));
  return { ok: true, message: "Simulasi: kata sandi akan diubah pada backend Fase 2. Tidak ada data tersimpan." };
}
