"use client";
import { useState } from "react";
import { StickyNote } from "lucide-react";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { WaliLoading, WaliEmpty, WaliTitle } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export default function Page() { return <WaliShellRoute><Inner /></WaliShellRoute>; }
function Inner() {
  const { data, loading } = useWali(); const [target, setTarget] = useState<"kelas" | "siswa">("kelas"); const [text, setText] = useState(""); const [added, setAdded] = useState<string[]>([]);
  if (loading) return <WaliLoading />;
  const notes = [...(data?.notes ?? []).map((n) => n.text), ...added];
  return (<div className="mx-auto max-w-3xl space-y-4">
    <WaliTitle title="Catatan Wali Kelas & Komunikasi" />
    <Card className="border bg-white p-5"><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { setAdded((a) => [text.trim(), ...a]); setText(""); } }}>
      <div className="flex gap-2"><select value={target} onChange={(e) => setTarget(e.target.value as typeof target)} className="rounded-lg border px-3 py-2 text-sm"><option value="kelas">Catatan kelas</option><option value="siswa">Catatan siswa</option></select></div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Tulis catatan wali kelas…" className="rounded-lg border px-3 py-2 text-sm" />
      <Button type="submit" size="sm" className="w-fit">Simpan catatan (simulasi)</Button><p className="text-xs text-muted-foreground">Simulasi frontend; penyimpanan backend Fase 2.</p>
    </form></Card>
    {notes.length === 0 ? <WaliEmpty title="Belum ada catatan" /> : <Card className="border bg-white p-4"><ul className="grid gap-2">{notes.map((n, i) => <li key={i} className="flex gap-2 text-sm"><StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-royal" />{n}</li>)}</ul></Card>}
  </div>);
}
