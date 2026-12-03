"use client";
import { Megaphone, Bell } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, StudentError, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
export default function Page() {
  const { data, loading, error, reload } = useStudent();
  if (loading) return <StudentLoading />; if (error) return <StudentError message={error} onRetry={reload} />;
  const ann = data?.announcements ?? []; const notifs = data?.notifications ?? [];
  return (<div className="mx-auto max-w-5xl space-y-6">
    <SectionTitle title="Papan Pengumuman Sekolah" />
    {ann.length === 0 ? <StudentEmpty title="Belum ada pengumuman" /> : <Card className="border bg-white p-4"><ul className="grid gap-3">{ann.map((a) => <li key={a.id} className="flex gap-3 border-b pb-3 last:border-0"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden /><span><span className="block font-semibold text-navy-deep">{a.title}</span><span className="block text-sm text-muted-foreground">{a.body}</span><span className="text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString("id-ID")} · {a.scope}</span></span></li>)}</ul></Card>}
    <section><SectionTitle title="Notifikasi" />{notifs.length === 0 ? <StudentEmpty title="Tidak ada notifikasi" /> : <Card className="border bg-white p-4"><ul className="grid gap-2">{notifs.map((n) => <li key={n.id} className="flex gap-2 text-sm"><Bell className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden /><span><span className="block font-semibold text-navy-deep">{n.title}</span>{n.body && <span className="text-xs text-muted-foreground">{n.body}</span>}</span><span className="ml-auto text-xs text-muted-foreground">{n.time}</span></li>)}</ul></Card>}</section>
  </div>);
}
