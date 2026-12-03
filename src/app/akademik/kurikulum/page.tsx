import type { Metadata } from "next";
import { Container, PageHero, SectionHeading, SimulatedBadge } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { KOSP, MAPEL, KURIKULUM_VII, KURIKULUM_VIII, KURIKULUM_IX, MUATAN_LOKAL, MUATAN_LOKAL_JP, P5_TEMA, type CurriculumRow } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Kurikulum" };

function CurriculumTable({ title, rows, muatanLokalJp }: { title: string; rows: CurriculumRow[]; muatanLokalJp: number }) {
  return (
    <Card className="mb-5 overflow-hidden border bg-card p-0">
      <div className="border-b bg-cream px-4 py-3"><h3 className="font-bold text-navy-deep">{title}</h3></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead><tr className="border-b"><th className="px-4 py-2 text-left font-semibold">Mata Pelajaran</th><th className="px-4 py-2 text-right font-semibold">Alokasi Intrakurikuler (JP)</th><th className="px-4 py-2 text-right font-semibold">Alokasi P5RA</th><th className="px-4 py-2 text-right font-semibold">Total JP</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.mapel} className="border-b last:border-0"><td className="px-4 py-2">{r.mapel}</td><td className="px-4 py-2 text-right tabular-nums">{r.intra ?? "-"}</td><td className="px-4 py-2 text-right tabular-nums">{r.p5 ?? "-"}</td><td className="px-4 py-2 text-right tabular-nums font-semibold">{r.total ?? "-"}</td></tr>)}
            <tr className="border-b bg-cream"><td className="px-4 py-2">Muatan Lokal: {MUATAN_LOKAL}</td><td className="px-4 py-2 text-right tabular-nums">{muatanLokalJp}</td><td className="px-4 py-2 text-right">-</td><td className="px-4 py-2 text-right tabular-nums font-semibold">{muatanLokalJp}</td></tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Kurikulum" description="Kurikulum Merdeka (Fase D) — struktur & alokasi waktu resmi." crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Kurikulum" }]} />
      <Container className="max-w-4xl py-12">
        <Card className="border bg-card p-6">
          <p className="leading-relaxed text-muted-foreground">Pada TP <strong className="text-navy-deep">{KOSP.academicYear}</strong>, Kelas VII–IX menggunakan <strong className="text-navy-deep">Kurikulum Merdeka (Fase D)</strong> sesuai regulasi terbaru Kemendikbudristek. Pembelajaran dilaksanakan <strong className="text-navy-deep">{KOSP.hariMasuk}</strong>. Muatan nasional + muatan keagamaan/ciri khas yayasan; <strong className="text-navy-deep">{MUATAN_LOKAL}</strong> muatan lokal wajib.</p>
          <p className="mt-3 text-sm text-muted-foreground">Sumber resmi: {KOSP.title} TP {KOSP.academicYear} (dokumen KOSP).</p>
        </Card>

        <div className="mt-6"><SimulatedBadge label={`Sumber resmi KOSP TP ${KOSP.academicYear}`} /></div>

        {/* Mata pelajaran */}
        <SectionHeading kicker="Mata Pelajaran" title="Struktur Mata Pelajaran" className="mb-4 mt-8" />
        <Card className="border bg-card p-5"><ul className="grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground sm:grid-cols-2">{MAPEL.map((m) => <li key={m}>{m}</li>)}</ul></Card>

        {/* Tabel per kelas */}
        <SectionHeading kicker="Alokasi Waktu" title="Struktur Kurikulum per Kelas (JP)" description="JP = Jam Pelajaran. P5RA = Projek Penguatan Profil Pelajar Pancasila." className="mb-4 mt-8" />
        <CurriculumTable title="Struktur Kurikulum Kelas VII" rows={KURIKULUM_VII} muatanLokalJp={MUATAN_LOKAL_JP.VII} />
        <CurriculumTable title="Struktur Kurikulum Kelas VIII" rows={KURIKULUM_VIII} muatanLokalJp={MUATAN_LOKAL_JP.VIII} />
        <CurriculumTable title="Struktur Kurikulum Kelas IX" rows={KURIKULUM_IX} muatanLokalJp={MUATAN_LOKAL_JP.IX} />

        {/* P5 */}
        <SectionHeading kicker="Projek Penguatan Profil Pelajar Pancasila" title={`P5 / P5RA TP ${KOSP.academicYear}`} description="Mengacu Panduan Pengembangan P5. Fokus intervensi: dimensi Bernalar Kritis. Alokasi 216 JP (VII & VIII), 192 JP (IX)." className="mb-4 mt-8" />
        <Card className="overflow-hidden border bg-card p-0"><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="border-b bg-cream"><th className="px-4 py-2 text-left">Kelas</th><th className="px-4 py-2 text-left">Tema</th><th className="px-4 py-2 text-left">Topik</th><th className="px-4 py-2 text-left">Dimensi Fokus</th><th className="px-4 py-2 text-left">Alokasi</th></tr></thead><tbody>{P5_TEMA.map((p, i) => <tr key={i} className="border-b last:border-0"><td className="px-4 py-2">{p.kelas}</td><td className="px-4 py-2 font-semibold text-navy-deep">{p.tema}</td><td className="px-4 py-2">{p.topik}</td><td className="px-4 py-2">{p.dimensi}</td><td className="px-4 py-2">{p.alokasi}</td></tr>)}</tbody></table></div></Card>

        <p className="mt-4 text-xs text-muted-foreground">Sumber: {KOSP.title} TP {KOSP.academicYear} (NISP {KOSP.nisp} / NPSN {KOSP.npsn}). Pemetaan beban belajar per minggu (JP) mengacu SK Pembagian Tugas Mengajar yang diperbarui tiap semester.</p>
      </Container>
    </>
  );
}
