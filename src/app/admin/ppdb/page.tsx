"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SimulatedBadge } from "@/components/school/common";
export default function Page() {
  const [f, setF] = useState({ academicYear: "2026/2027", quotaNote: "", registrationUrl: "", contactNote: "" }); const [saved, setSaved] = useState(false);
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));
  return (<><AdminPageHeader title="PPDB" description="Kelola informasi pendaftaran, kuota, jadwal, tautan pendaftaran." action={<SimulatedBadge label="Konten contoh" />} />
    <Card className="max-w-3xl border bg-white p-5"><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
      <label className="grid gap-1 text-sm"><span className="font-medium">Tahun ajaran PPDB</span><input value={f.academicYear} onChange={(e)=>set("academicYear",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Catatan kuota</span><textarea value={f.quotaNote} onChange={(e)=>set("quotaNote",e.target.value)} rows={2} className="rounded-lg border px-3 py-2" placeholder="Kuota resmi diisi administrator" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Tautan pendaftaran resmi</span><input value={f.registrationUrl} onChange={(e)=>set("registrationUrl",e.target.value)} className="rounded-lg border px-3 py-2" placeholder="https://…" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Catatan kontak PPDB</span><textarea value={f.contactNote} onChange={(e)=>set("contactNote",e.target.value)} rows={2} className="rounded-lg border px-3 py-2" /></label>
      <p className="text-xs text-muted-foreground">Jadwal, persyaratan, alur, FAQ, dan data pendaftaran (struktur formulir) dikelola di sini; pengiriman formulir terhubung backend pada Fase 2.</p>
      <div className="flex items-center gap-3"><Button type="submit">Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </form></Card></>);
}
