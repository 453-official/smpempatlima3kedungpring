"use client";
import { Megaphone } from "lucide-react";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { WaliLoading, WaliEmpty, WaliTitle } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
export default function Page() { return <WaliShellRoute><Inner /></WaliShellRoute>; }
function Inner() { const { data, loading } = useWali(); if (loading) return <WaliLoading />; const ann = data?.announcements ?? [];
  return (<div className="mx-auto max-w-3xl space-y-4"><WaliTitle title="Pengumuman / Informasi Kelas" />{ann.length === 0 ? <WaliEmpty title="Belum ada pengumuman kelas" /> : <Card className="border bg-white p-4"><ul className="grid gap-3">{ann.map((a) => <li key={a.id} className="flex gap-3 border-b pb-3 last:border-0"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-royal" /><span><span className="block font-semibold text-navy-deep">{a.title}</span><span className="block text-sm text-muted-foreground">{a.body}</span><span className="text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString("id-ID")}</span></span></li>)}</ul></Card>}</div>);
}
