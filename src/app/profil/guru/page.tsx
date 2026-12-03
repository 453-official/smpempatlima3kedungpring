import type { Metadata } from "next";
import Image from "next/image";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GTY_ROSTER, GTY_COUNT } from "@/lib/data/gty";
export const metadata: Metadata = { title: "Guru Tetap Yayasan (GTY)" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Guru Tetap Yayasan (GTY)" description={`Daftar Guru Tetap Yayasan. Jumlah GTY: ${GTY_COUNT}. Foto diisi administrator.`} crumbs={[{ label: "Profil", href: "/profil" }, { label: "Guru Tetap Yayasan (GTY)" }]} />
      <Container className="py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {GTY_ROSTER.map((t) => (
            <Card key={t.id} className="border bg-card p-4 text-center">
              <div className="relative mx-auto aspect-square w-28 overflow-hidden rounded-2xl border bg-muted"><Image src={t.photo} alt={t.name} fill sizes="112px" className="object-cover" /></div>
              <p className="mt-3 font-bold text-navy-deep">{t.name}</p>
              <Badge variant="outline" className="mt-1.5 border-royal/30 text-royal">{t.role}</Badge>
              {t.subject && <p className="mt-1 text-sm text-muted-foreground">{t.subject}</p>}
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
