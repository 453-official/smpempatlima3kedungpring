import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { ProgramIntro, ProgramTileGrid, PROGRAM_TABLE_HEAD, PROGRAM_TABLE_ROW } from "@/components/school/program-subpage";
import { P5_TEMA } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Kokurikuler" };
const PROFIL = ["Beriman & Bertakwa", "Bernalar Kritis", "Kreatif", "Mandiri", "Gotong Royong", "Berkebinekaan Global", "Bergotong Royong", "Komunikatif"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kokurikuler" description="Projek Penguatan Profil Pelajar Pancasila (P5/P5RA) TP 2026/2027." crumbs={[{ label: "Program", href: "/program" }, { label: "Kokurikuler" }]} />
    <Container className="max-w-4xl py-8">
      <ProgramIntro icon={Sparkles}>
        <p>Kokurikuler dijalankan melalui projek P5 mengacu Panduan Pengembangan P5 Kemendikbudristek. Fokus intervensi <strong>dimensi Bernalar Kritis</strong>. Tim Fasilitator Projek menyusun modul, dimensi dominan, alur berbasis inkuiri, &amp; asesmen. Alokasi <strong>216 JP (VII &amp; VIII)</strong>, <strong>192 JP (IX)</strong>/tahun; blok khusus atau terintegrasi tiap pekan.</p>
      </ProgramIntro>
      <div className="mt-5">
        <ProgramTileGrid items={PROFIL} icon={Sparkles} />
      </div>
      <h3 className="mb-3 mt-7 text-lg font-bold text-navy-deep">Tema Projek P5 TP 2026/2027</h3>
      <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
        <table className="w-full min-w-[560px] text-sm">
          <thead className={PROGRAM_TABLE_HEAD}><tr><th className="px-4 py-2.5 text-left">Kelas</th><th className="px-4 py-2.5 text-left">Tema</th><th className="px-4 py-2.5 text-left">Topik</th><th className="px-4 py-2.5 text-left">Dimensi</th><th className="px-4 py-2.5 text-left">Alokasi</th></tr></thead>
          <tbody>{P5_TEMA.map((p, i) => <tr key={i} className={PROGRAM_TABLE_ROW}><td className="px-4 py-2.5 font-semibold text-navy-deep">{p.kelas}</td><td className="px-4 py-2.5 font-semibold">{p.tema}</td><td className="px-4 py-2.5">{p.topik}</td><td className="px-4 py-2.5 text-muted-foreground">{p.dimensi}</td><td className="px-4 py-2.5">{p.alokasi}</td></tr>)}</tbody>
        </table>
      </div>
    </Container></>);
}
