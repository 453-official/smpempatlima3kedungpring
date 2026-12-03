"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
const SECTIONS = [["showStats","Statistik & infografis"],["showNews","Berita terbaru"],["showGallery","Galeri"],["showPrograms","Program unggulan"],["showAchievements","Prestasi"],["showAnnouncements","Pengumuman"],["showSocial","Media sosial"],["showCalendar","Kalender"],["showMap","Lokasi"]] as const;
export default function Page() {
  const [f, setF] = useState({ heroTitle: SITE.name, heroSubtitle: SITE.tagline, heroImage: "/images/hero-school.svg", ctaPrimaryLabel: "Daftar PPDB", ctaPrimaryHref: "/ppdb", ctaSecondaryLabel: "Profil Sekolah", ctaSecondaryHref: "/profil" });
  const [sections, setSections] = useState<Record<string, boolean>>(Object.fromEntries(SECTIONS.map(([k]) => [k, true]))); const [saved, setSaved] = useState(false);
  return (<><AdminPageHeader title="Pengaturan homepage" description="Kelola konten hero & tampilan seksi beranda." />
    <Card className="max-w-3xl border bg-white p-5 grid gap-4">
      <div className="grid gap-1.5 text-sm"><span className="font-medium">Judul hero</span><input value={f.heroTitle} onChange={(e)=>setF({...f,heroTitle:e.target.value})} className="rounded-lg border px-3 py-2" /></div>
      <div className="grid gap-1.5 text-sm"><span className="font-medium">Subjudul</span><input value={f.heroSubtitle} onChange={(e)=>setF({...f,heroSubtitle:e.target.value})} className="rounded-lg border px-3 py-2" /></div>
      <div className="grid gap-1.5 text-sm"><span className="font-medium">Foto hero</span><input value={f.heroImage} onChange={(e)=>setF({...f,heroImage:e.target.value})} className="rounded-lg border px-3 py-2" /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5 text-sm"><span className="font-medium">Tombol utama</span><input value={f.ctaPrimaryLabel} onChange={(e)=>setF({...f,ctaPrimaryLabel:e.target.value})} className="rounded-lg border px-3 py-2" /><input value={f.ctaPrimaryHref} onChange={(e)=>setF({...f,ctaPrimaryHref:e.target.value})} className="rounded-lg border px-3 py-2" /></div>
        <div className="grid gap-1.5 text-sm"><span className="font-medium">Tombol sekunder</span><input value={f.ctaSecondaryLabel} onChange={(e)=>setF({...f,ctaSecondaryLabel:e.target.value})} className="rounded-lg border px-3 py-2" /><input value={f.ctaSecondaryHref} onChange={(e)=>setF({...f,ctaSecondaryHref:e.target.value})} className="rounded-lg border px-3 py-2" /></div>
      </div>
      <fieldset><legend className="mb-2 text-sm font-medium">Tampilkan seksi</legend><div className="grid gap-2 sm:grid-cols-3">{SECTIONS.map(([k,label]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sections[k]} onChange={(e)=>setSections({...sections,[k]:e.target.checked})} className="h-4 w-4 accent-royal" />{label}</label>)}</div></fieldset>
      <div className="flex items-center gap-3"><Button onClick={()=>setSaved(true)}>Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </Card></>);
}
