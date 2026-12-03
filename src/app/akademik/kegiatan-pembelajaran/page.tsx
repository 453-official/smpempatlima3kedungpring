import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Kegiatan Pembelajaran" };
const PENDEKATAN = [
  { t: "Pembelajaran Aktif", d: "Siswa terlibat langsung melalui diskusi, eksperimen, dan presentasi." },
  { t: "Berbasis Konteks", d: "Materi dihubungkan dengan kehidupan nyata dan lingkungan sekolah." },
  { t: "Diferensiasi", d: "Pembelajaran menyesuaikan kemampuan dan gaya belajar siswa." },
  { t: "Kolaboratif", d: "Kerja kelompok dan gotong royong dalam pembelajaran." },
  { t: "Projek P5", d: "Projek Penguatan Profil Pelajar Pancasila lintas disiplin." },
  { t: "Pemanfaatan Teknologi", d: "Media digital dan literasi teknologi sebagai alat bantu." },
];
export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Kegiatan Pembelajaran" crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Kegiatan Pembelajaran" }]} />
      <Container className="max-w-4xl py-12">
        <div className="grid gap-4 sm:grid-cols-2">
          {PENDEKATAN.map((p) => (
            <Card key={p.t} className="border bg-card p-5"><h3 className="font-bold text-navy-deep">{p.t}</h3><p className="mt-1.5 text-sm text-muted-foreground">{p.d}</p></Card>
          ))}
        </div>
      </Container>
    </>
  );
}
