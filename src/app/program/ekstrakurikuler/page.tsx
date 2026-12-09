import type { Metadata } from "next";
import { Info, Trophy } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgramIntro, PROGRAM_TABLE_HEAD, PROGRAM_TABLE_ROW } from "@/components/school/program-subpage";
import { EKSTRAKURIKULER, KOSP } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Ekstrakurikuler" };
export default function Page() {
  return (<><PageHero kicker="Program" title="Ekstrakurikuler" description="Ekstrakurikuler wajib & pilihan. Sumber KOSP TP 2026/2027." crumbs={[{ label: "Program", href: "/program" }, { label: "Ekstrakurikuler" }]} />
    <Container className="py-8">
      <ProgramIntro icon={Info}>
        <p>Ekstrakurikuler <strong>wajib</strong> wajib diikuti semua siswa (utamanya VII &amp; VIII). <strong>Pilihan</strong>: minimal satu, maksimal dua (jadwal tidak bentrok). Pembina ditetapkan SK Kepala Sekolah; monitoring &amp; evaluasi via <strong>Ekstra Jumat</strong>. Setiap kegiatan menyisipkan pembelajaran interaktif &amp; dimensi <strong>Bernalar Kritis</strong>.</p>
      </ProgramIntro>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white shadow-sm">
        <table className="w-full min-w-[620px] text-sm">
          <thead className={PROGRAM_TABLE_HEAD}>
            <tr><th className="px-4 py-3 text-left">No</th><th className="px-4 py-3 text-left">Nama</th><th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">Dimensi Profil Pelajar Pancasila</th><th className="px-4 py-3 text-left">Koordinator / Guru Pembina</th></tr>
          </thead>
          <tbody>
            {EKSTRAKURIKULER.map((e) => (
              <tr key={e.no} className={PROGRAM_TABLE_ROW}>
                <td className="px-4 py-3 text-muted-foreground">{e.no}</td>
                <td className="px-4 py-3 font-semibold text-navy-deep">
                  <span className="inline-flex items-center gap-2"><Trophy className="h-4 w-4 shrink-0 text-orange-soft" aria-hidden />{e.nama}</span>
                </td>
                <td className="px-4 py-3"><Badge className={e.status === "Wajib" ? "border-0 bg-royal text-white" : "border-orange-soft/50 bg-orange-soft/10 text-orange-700"} variant={e.status === "Wajib" ? "default" : "outline"}>{e.status}</Badge></td>
                <td className="px-4 py-3 text-muted-foreground">{e.dimensi}</td>
                <td className="px-4 py-3 text-muted-foreground">{e.koordinator}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="mt-4 border bg-cream/70 px-4 py-3 text-xs text-muted-foreground">Sumber: {KOSP.title} TP {KOSP.academicYear}.</Card>
    </Container></>);
}
