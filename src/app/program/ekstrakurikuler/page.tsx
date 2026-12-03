import type { Metadata } from "next";
import { Container, PageHero, SectionHeading } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EKSTRAKURIKULER, KOSP } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Ekstrakurikuler" };
export default function Page() {
  return (<><PageHero kicker="Program" title="Ekstrakurikuler" description="Ekstrakurikuler wajib & pilihan. Sumber KOSP TP 2026/2027." crumbs={[{ label: "Program", href: "/program" }, { label: "Ekstrakurikuler" }]} />
    <Container className="py-12">
      <Card className="mb-6 border bg-cream p-4 text-sm text-muted-foreground">Ekstrakurikuler <strong>wajib</strong> wajib diikuti semua siswa (utamanya VII & VIII). <strong>Pilihan</strong>: minimal satu, maksimal dua (jadwal tidak bentrok). Pembina ditetapkan SK Kepala Sekolah; monitoring & evaluasi via <strong>Ekstra Jumat</strong>. Setiap kegiatan menyisipkan pembelajaran interaktif & dimensi <strong>Bernalar Kritis</strong>.</Card>
      <div className="overflow-x-auto rounded-2xl border bg-card"><table className="w-full min-w-[560px] text-sm"><thead className="bg-cream"><tr><th className="px-4 py-3 text-left">No</th><th className="px-4 py-3 text-left">Nama</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Dimensi Profil Pelajar Pancasila</th><th className="px-4 py-3 text-left">Koordinator / Guru Pembina</th></tr></thead><tbody>{EKSTRAKURIKULER.map((e) => <tr key={e.no} className="border-t"><td className="px-4 py-3">{e.no}</td><td className="px-4 py-3 font-semibold text-navy-deep">{e.nama}</td><td className="px-4 py-3"><Badge variant="outline" className={e.status === "Wajib" ? "border-royal/40 text-royal" : ""}>{e.status}</Badge></td><td className="px-4 py-3 text-muted-foreground">{e.dimensi}</td><td className="px-4 py-3 text-muted-foreground">{e.koordinator}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-xs text-muted-foreground">Sumber: {KOSP.title} TP {KOSP.academicYear}. Daftar dikelola administrator.</p>
    </Container></>);
}
