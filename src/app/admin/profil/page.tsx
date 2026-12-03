"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
export default function Page() {
  const [f, setF] = useState({ name: SITE.name, shortName: SITE.shortName, tagline: SITE.tagline, foundation: SITE.foundation, principal: SITE.principal, visi: SITE.visi, address: SITE.address.street, kota: SITE.address.kota, provinsi: SITE.address.provinsi });
  const [saved, setSaved] = useState(false);
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));
  return (<><AdminPageHeader title="Profil sekolah" description="Kelola identitas sekolah (simulasi; tersimpan lokal)." />
    <Card className="max-w-3xl border bg-white p-5"><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
      {([["name","Nama sekolah"],["shortName","Nama singkat"],["tagline","Tagline"],["foundation","Nama yayasan"],["principal","Kepala sekolah"],["address","Alamat"],["kota","Kota/Kabupaten"],["provinsi","Provinsi"]] as const).map(([k,label]) => <label key={k} className="grid gap-1 text-sm"><span className="font-medium">{label}</span><input value={(f as Record<string,string>)[k]} onChange={(e)=>set(k,e.target.value)} className="rounded-lg border px-3 py-2" /></label>)}
      <label className="grid gap-1 text-sm"><span className="font-medium">Visi</span><textarea value={f.visi} onChange={(e)=>set("visi",e.target.value)} rows={3} className="rounded-lg border px-3 py-2" /></label>
      <div className="flex items-center gap-3"><Button type="submit">Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </form></Card></>);
}
