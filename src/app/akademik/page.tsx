import Link from "next/link";
import { BookOpen, CalendarDays, ClipboardList, FileText, GraduationCap, PencilRuler, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Akademik" };
const SUBPAGES = [
  { label: "Kurikulum", href: "/akademik/kurikulum", icon: BookOpen, desc: "Kurikulum Merdeka dan mata pelajaran." },
  { label: "KOSP / KSP", href: "/akademik/kosp", icon: FileText, desc: "Kurikulum Operasional TP 2026/2027." },
  { label: "Kegiatan Pembelajaran", href: "/akademik/kegiatan-pembelajaran", icon: PencilRuler, desc: "Pendekatan dan strategi di kelas." },
  { label: "Program Literasi dan Numerasi", href: "/akademik/literasi-numerasi", icon: GraduationCap, desc: "Literasi membaca & numerasi." },
  { label: "Kalender Akademik", href: "/akademik/kalender-akademik", icon: CalendarDays, desc: "Jadwal kegiatan tahun ajaran." },
  { label: "Informasi Ujian", href: "/akademik/ujian", icon: ClipboardList, desc: "Jadwal dan panduan ujian." },
  { label: "Kegiatan Akademik", href: "/akademik/kegiatan-akademik", icon: FileText, desc: "Agenda akademik sekolah." },
];
export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Akademik" description="Kurikulum, pembelajaran, literasi numerasi, kalender akademik, dan informasi ujian." crumbs={[{ label: "Akademik" }]} image="/images/classroom.svg" />
      <Container className="py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SUBPAGES.map((s) => (
            <Card key={s.href} className="group border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
              <Link href={s.href} className="flex h-full flex-col p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal/10 text-royal"><s.icon className="h-5 w-5" aria-hidden /></span>
                <h2 className="mt-4 font-bold text-navy-deep group-hover:text-royal">{s.label}</h2>
                <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">Buka <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
