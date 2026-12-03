"use client";
import { use, } from "react";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { WaliLoading, WaliEmpty, WaliError } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
export default function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = use(params); return <WaliShellRoute><Inner id={id} /></WaliShellRoute>; }
function Inner({ id }: { id: string }) {
  const { data, loading, error, reload } = useWali();
  if (loading) return <WaliLoading />; if (error) return <WaliError message={error} onRetry={reload} />;
  const s = data?.students.find((x) => x.id === id);
  if (!s) return <WaliEmpty title="Siswa tidak ditemukan" description="Detail profil & rapor akan tampil setelah disinkronkan." />;
  return <div className="mx-auto max-w-3xl"><Card className="border bg-white p-5"><h1 className="text-xl font-bold text-navy-deep">{s.name}</h1><p className="text-sm text-muted-foreground">NIS {s.nis} · NISN {s.nisn}</p></Card></div>;
}
