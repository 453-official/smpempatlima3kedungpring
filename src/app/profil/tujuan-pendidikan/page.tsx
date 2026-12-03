import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { TUJUAN_KOSP, KOSP } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Tujuan Pendidikan" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Tujuan Pendidikan" description={`Tujuan SMP Empat Lima 3 Kedungpring sebagai bentuk dampak nyata bagi murid. Sumber KOSP TP ${KOSP.academicYear}.`} crumbs={[{ label: "Profil", href: "/profil" }, { label: "Tujuan Pendidikan" }]} />
      <Container className="max-w-3xl py-12">
        <Card className="border bg-card p-6">
          <ul className="grid gap-3">
            {TUJUAN_KOSP.map((t) => (
              <li key={t.label} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden /><span className="leading-relaxed"><strong className="text-navy-deep">{t.label}:</strong> {t.text}</span></li>
            ))}
          </ul>
        </Card>
        <p className="mt-4 text-xs text-muted-foreground">Sumber: {KOSP.title} TP {KOSP.academicYear}. Keterkaitan logis: Karakteristik → Visi → Misi → Tujuan → Program Pembelajaran.</p>
      </Container>
    </>
  );
}
