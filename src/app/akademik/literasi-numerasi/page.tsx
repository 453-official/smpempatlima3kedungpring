import type { Metadata } from "next";
import { BookOpen, Calculator } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Program Literasi dan Numerasi" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Program Literasi dan Numerasi" description="Membangun kemampuan membaca, menulis, berhitung, dan berpikir kritis." crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Literasi & Numerasi" }]} />
      <Container className="max-w-4xl py-12">
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="border bg-card p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal/10 text-royal"><BookOpen className="h-5 w-5" aria-hidden /></span>
            <h3 className="mt-4 font-bold text-navy-deep">Literasi</h3>
            <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground">
              <li>Sudut baca / pojok literasi di kelas</li><li>Kebiasaan membaca harian</li><li>Menulis cerita & ringkasan</li><li>Literasi digital</li>
            </ul>
          </Card>
          <Card className="border bg-card p-6">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal/10 text-royal"><Calculator className="h-5 w-5" aria-hidden /></span>
            <h3 className="mt-4 font-bold text-navy-deep">Numerasi</h3>
            <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground">
              <li>Pemecahan masalah kontekstual</li><li>Nalar bilangan & geometri</li><li>Statistika dasar</li><li>Latihan harian & quiz</li>
            </ul>
          </Card>
        </div>
      </Container>
    </>
  );
}
