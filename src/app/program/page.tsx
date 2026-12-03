import Link from "next/link";
import { ArrowRight, BookMarked, Flame, HeartPulse, ShieldCheck, Smile, Sparkles, Trophy, Users } from "lucide-react";
import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Program Sekolah" };
const SUBPAGES = [
  { label: "Intrakurikuler", href: "/program/intrakurikuler", icon: BookMarked, desc: "Pembelajaran inti seluruh mata pelajaran." },
  { label: "Kokurikuler", href: "/program/kokurikuler", icon: Sparkles, desc: "Projek P5 & penguatan karakter." },
  { label: "Ekstrakurikuler", href: "/program/ekstrakurikuler", icon: Trophy, desc: "Pramuka, olahraga, seni, bahasa." },
  { label: "Kegiatan Keagamaan", href: "/program/keagamaan", icon: Smile, desc: "Sholat berjamaah, Yasin & Tahlil." },
  { label: "Pembinaan Karakter", href: "/program/pembinaan-karakter", icon: ShieldCheck, desc: "Disiplin, akhlak & nilai religius." },
  { label: "Kegiatan Sosial", href: "/program/kegiatan-sosial", icon: Users, desc: "Pengabdian & kepedulian sosial." },
  { label: "Program Kesehatan Sekolah", href: "/program/kesehatan-sekolah", icon: HeartPulse, desc: "UKS & lingkungan sehat." },
];
export default function Page() {
  return (
    <>
      <PageHero kicker="Program" title="Program Sekolah" description="Intrakurikuler, kokurikuler, ekstrakurikuler, keagamaan, karakter, sosial, dan kesehatan." crumbs={[{ label: "Program" }]} image="/images/students.svg" />
      <Container className="py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SUBPAGES.map((s) => (
            <Card key={s.href} className="group border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
              <Link href={s.href} className="flex h-full flex-col p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-soft/15 text-orange-700"><s.icon className="h-5 w-5" aria-hidden /></span>
                <h2 className="mt-4 font-bold text-navy-deep group-hover:text-royal">{s.label}</h2>
                <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">Buka <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </Card>
          ))}
        </div>
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><Flame className="h-4 w-4 text-orange-soft" aria-hidden /> Seluruh program dapat dikelola melalui dashboard administrator.</div>
      </Container>
    </>
  );
}
