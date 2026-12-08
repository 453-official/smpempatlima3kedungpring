"use client";
import { useStudentData } from "@/hooks/use-student-data";
import { StudentShell } from "@/components/student/student-shell";
import { StudentProvider } from "@/components/student/student-context";
// Peralihan kategori dilakukan melalui menu profil akun; bilah pemilih kategori
// hanya tersedia di dashboard bersama guru/tenaga kependidikan.
export default function SiswaLayout({ children }: { children: React.ReactNode }) {
  const { data, loading, error, reload } = useStudentData();
  return (
    <StudentProvider value={{ data, loading, error, reload }}>
      <StudentShell student={data?.student ?? null} notifications={data?.notifications.filter((n) => !n.read).length ?? 0}>
        {children}
      </StudentShell>
    </StudentProvider>
  );
}
