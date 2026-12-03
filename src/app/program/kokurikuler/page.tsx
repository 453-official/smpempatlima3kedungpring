import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { P5_TEMA } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Kokurikuler" };
const PROFIL = ["Beriman & Bertakwa", "Bernalar Kritis", "Kreatif", "Mandiri", "Gotong Royong", "Berkebinekaan Global", "Bergotong Royong", "Komunikatif"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kokurikuler" description="Projek Penguatan Profil Pelajar Pancasila (P5/P5RA) TP 2026/2027." crumbs={[{ label: "Program", href: "/program" }, { label: "Kokurikuler" }]} />
    <Container className="max-w-4xl py-12">
      <Card className="border bg-card p-6"><p className="leading-relaxed text-muted-foreground">Kokurikuler dijalankan melalui projek P5 mengacu Panduan Pengembangan P5 Kemendikbudristek. Fokus intervensi <strong className="text-navy-deep">dimensi Bernalar Kritis</strong>. Tim Fasilitator Projek menyusun modul, dimensi dominan, alur berbasis inkuiri, & asesmen. Alokasi <strong className="text-navy-deep">216 JP (VII & VIII)</strong>, <strong className="text-navy-deep">192 JP (IX)</strong>/tahun; blok khusus atau terintegrasi tiap pekan.</p></Card>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{PROFIL.map((p) => <Card key={p} className="border bg-card p-4 text-sm font-semibold text-navy-deep">{p}</Card>)}</div>
      <h3 className="mb-3 mt-6 font-bold text-navy-deep">Tema Projek P5 TP 2026/2027</h3>
      <div className="overflow-x-auto rounded-2xl border bg-card"><table className="w-full min-w-[520px] text-sm"><thead className="bg-cream"><tr><th className="px-4 py-2 text-left">Kelas</th><th className="px-4 py-2 text-left">Tema</th><th className="px-4 py-2 text-left">Topik</th><th className="px-4 py-2 text-left">Dimensi</th><th className="px-4 py-2 text-left">Alokasi</th></tr></thead><tbody>{P5_TEMA.map((p, i) => <tr key={i} className="border-t"><td className="px-4 py-2">{p.kelas}</td><td className="px-4 py-2 font-semibold">{p.tema}</td><td className="px-4 py-2">{p.topik}</td><td className="px-4 py-2">{p.dimensi}</td><td className="px-4 py-2">{p.alokasi}</td></tr>)}</tbody></table></div>
    </Container></>);
}
