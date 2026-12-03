"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export default function Page() {
  const [f, setF] = useState({ siteName: "SMP EMPAT LIMA 3 KEDUNGPRING", tagline: "", email: "", whatsapp: "", mapEmbedUrl: "", maintenanceMode: false }); const [saved, setSaved] = useState(false);
  const set = (k: string, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  return (<><AdminPageHeader title="Pengaturan website" description="Pengaturan umum situs. Kontak resmi placeholder." />
    <Card className="max-w-3xl border bg-white p-5 grid gap-3">
      <label className="grid gap-1 text-sm"><span className="font-medium">Nama situs</span><input value={f.siteName} onChange={(e)=>set("siteName",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Email resmi</span><input value={f.email} onChange={(e)=>set("email",e.target.value)} className="rounded-lg border px-3 py-2" placeholder="[email resmi diisi administrator]" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">WhatsApp resmi</span><input value={f.whatsapp} onChange={(e)=>set("whatsapp",e.target.value)} className="rounded-lg border px-3 py-2" placeholder="62xxxxxxxxxx" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Peta (embed URL)</span><input value={f.mapEmbedUrl} onChange={(e)=>set("mapEmbedUrl",e.target.value)} className="rounded-lg border px-3 py-2" placeholder="https://www.google.com/maps?q=…&output=embed" /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.maintenanceMode} onChange={(e)=>set("maintenanceMode",e.target.checked)} className="h-4 w-4 accent-royal" />Mode pemeliharaan</label>
      <div className="flex items-center gap-3"><Button onClick={()=>setSaved(true)}>Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </Card></>);
}
