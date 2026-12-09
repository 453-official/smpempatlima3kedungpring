"use client";

import { useState } from "react";
import { StickyNote } from "lucide-react";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { WaliLoading, WaliEmpty, WaliTitle } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile } from "@/lib/services/portal-session";

export default function Page() { return <WaliShellRoute><Inner /></WaliShellRoute>; }

function Inner() {
  const { data, loading, reload } = useWali();
  const [target, setTarget] = useState<"kelas" | "siswa">("kelas");
  const [studentId, setStudentId] = useState("");
  const [text, setText] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <WaliLoading />;
  const isReal = Boolean(data && !data.wali.isSimulation);
  const notes = [...(data?.notes ?? []).map((n) => n.text), ...added];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError(null);
    if (!isReal) { setAdded((a) => [text.trim(), ...a]); setText(""); return; }
    if (target === "siswa" && !studentId) { setError("Pilih siswa terlebih dahulu untuk catatan siswa."); return; }
    setBusy(true);
    try {
      const profile = await getPortalProfile();
      const sb = createClient();
      if (!profile || !sb) throw new Error("Sesi wali kelas tidak ditemukan. Silakan login ulang.");
      let classId = profile.classId;
      if (!classId) {
        const { data: tRow } = await sb.from("teachers").select("id").eq("user_id", profile.userId).maybeSingle();
        if (tRow?.id) {
          const { data: clsRows } = await sb.from("classes").select("id").eq("homeroom_teacher_id", tRow.id).limit(1);
          classId = ((clsRows ?? [])[0] as { id?: string } | undefined)?.id ?? null;
        }
      }
      if (!classId) throw new Error("Kelas binaan Anda belum ditetapkan administrator. Hubungi tata usaha.");
      const { error: err } = await sb.from("homeroom_notes").insert({
        author_id: profile.userId,
        class_id: classId,
        student_id: target === "siswa" ? studentId : null,
        target_type: target,
        text: text.trim(),
      });
      if (err) throw new Error(err.message);
      setText(""); setStudentId("");
      reload();
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan catatan."); }
    finally { setBusy(false); }
  };

  return (<div className="mx-auto max-w-3xl space-y-4">
    <WaliTitle title="Catatan Wali Kelas & Komunikasi" />
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="border bg-white p-5"><form className="grid gap-3" onSubmit={save}>
      <div className="flex flex-wrap gap-2">
        <select value={target} onChange={(e) => setTarget(e.target.value as typeof target)} className="rounded-lg border px-3 py-2 text-sm"><option value="kelas">Catatan kelas</option><option value="siswa">Catatan siswa</option></select>
        {target === "siswa" && (
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" aria-label="Pilih siswa">
            <option value="">Pilih siswa…</option>
            {(data?.students ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Tulis catatan wali kelas…" className="rounded-lg border px-3 py-2 text-sm" />
      <div><Button type="submit" size="sm" className="w-fit" disabled={busy}>{busy ? "Menyimpan…" : isReal ? "Simpan catatan" : "Simpan catatan (simulasi)"}</Button></div>
      {!isReal && <p className="text-xs text-muted-foreground">Mode simulasi: catatan hanya tampil di perangkat ini. Login dengan akun wali kelas sungguhan untuk menyimpan ke database sekolah.</p>}
    </form></Card>
    {notes.length === 0 ? <WaliEmpty title="Belum ada catatan" /> : <Card className="border bg-white p-4"><ul className="grid gap-2">{notes.map((n, i) => <li key={i} className="flex gap-2 text-sm"><StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-royal" />{n}</li>)}</ul></Card>}
  </div>);
}
