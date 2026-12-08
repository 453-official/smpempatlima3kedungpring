import { BookMarked, Flame, HeartPulse, ShieldCheck, Smile, Sparkles, Trophy, Users } from "lucide-react";
import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { EditorialCategoryCards } from "@/components/school/editorial-category-cards";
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
        <EditorialCategoryCards items={SUBPAGES.map((s) => ({ href: s.href, label: s.label, description: s.desc, icon: s.icon }))} />
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><Flame className="h-4 w-4 text-orange-soft" aria-hidden /> Seluruh program merupakan kegiatan resmi sekolah.</div>
      </Container>
    </>
  );
}
