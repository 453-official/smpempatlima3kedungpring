"use client";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, StudentError, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
const DAYS = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
export default function Page() {
  const { data, loading, error, reload } = useStudent();
  if (loading) return <StudentLoading />; if (error) return <StudentError message={error} onRetry={reload} />;
  const list = data?.scheduleToday ?? [];
  return (<div className="mx-auto max-w-5xl space-y-4">
    <SectionTitle title="Jadwal Pelajaran" />
    <p className="text-sm text-muted-foreground">Jadwal khusus kelas & siswa sesi aktif. {data?.student.isSimulation ? " (Simulasi; hari ini contoh.)" : ""}</p>
    {list.length === 0 ? <StudentEmpty title="Belum ada jadwal" description="Jadwal akan tampil setelah disinkronkan dari sistem." /> : (
      <Card className="overflow-x-auto border bg-white p-0"><table className="w-full min-w-[520px] text-sm"><thead className="bg-cream"><tr><th className="px-4 py-2 text-left">Hari</th><th className="px-4 py-2 text-left">Waktu</th><th className="px-4 py-2 text-left">Mata Pelajaran</th><th className="px-4 py-2 text-left">Guru</th><th className="px-4 py-2 text-left">Ruang</th></tr></thead><tbody>{list.map((x) => <tr key={x.id} className="border-t"><td className="px-4 py-2">{x.day}</td><td className="px-4 py-2">{x.startTime}–{x.endTime}</td><td className="px-4 py-2 font-semibold text-navy-deep">{x.subject}</td><td className="px-4 py-2">{x.teacher}</td><td className="px-4 py-2">{x.room}</td></tr>)}</tbody></table></Card>
    )}
    <Card className="border bg-white p-4 text-sm text-muted-foreground">Mingguan ({DAYS.join(", ")}) akan terisi dari sistem jadwal.</Card>
  </div>);
}
