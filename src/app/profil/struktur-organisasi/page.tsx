import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Struktur Organisasi" };
const UNITS = ["Waka Kurikulum", "Waka Kesiswaan", "Waka Sarana dan Prasarana", "Tata Usaha", "Bidang Keagamaan", "Bidang Kokurikuler", "Bidang Olahraga", "UKS"];
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Struktur Organisasi" description="Susunan kepemimpinan dan unit kerja sekolah." crumbs={[{ label: "Profil", href: "/profil" }, { label: "Struktur Organisasi" }]} />
      <Container className="max-w-4xl py-12">
        <div className="flex flex-col items-center">
          <Card className="w-64 border-2 border-royal bg-royal p-4 text-center text-white">
            <p className="text-xs uppercase tracking-wider text-cyan-soft">Pimpinan</p>
            <p className="mt-1 font-bold">{SITE.principal}</p>
            <p className="text-sm text-slate-200">Kepala Sekolah</p>
          </Card>
          <div className="h-8 w-0.5 bg-slate-300" aria-hidden />
          <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {UNITS.map((u) => (
              <Card key={u} className="border bg-card p-4 text-center text-sm font-semibold text-navy-deep">{u}</Card>
            ))}
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Struktur kerja dapat diperbarui administrator; nama pejabat belum dilampirkan.</p>
      </Container>
    </>
  );
}
