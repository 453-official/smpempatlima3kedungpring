import type { Metadata } from "next";
import Image from "next/image";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { MOCK_FACILITIES } from "@/lib/data/content";
export const metadata: Metadata = { title: "Fasilitas Sekolah" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Fasilitas Sekolah" description="Sarana dan prasarana pembelajaran." crumbs={[{ label: "Profil", href: "/profil" }, { label: "Fasilitas Sekolah" }]} />
      <Container className="py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MOCK_FACILITIES.map((f) => (
            <Card key={f.id} className="overflow-hidden border bg-card p-0">
              <div className="relative aspect-[4/3] bg-muted"><Image src={f.photo} alt={f.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" /></div>
              <div className="p-4"><p className="font-bold text-navy-deep">{f.name}</p><p className="mt-1 text-sm text-muted-foreground">{f.description}</p></div>
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
