import { BookOpen, CalendarDays, ClipboardList, FileText, GraduationCap, PencilRuler } from "lucide-react";
import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { EditorialCategoryCards } from "@/components/school/editorial-category-cards";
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
        <EditorialCategoryCards kicker="Akademik" items={SUBPAGES.map((s) => ({ href: s.href, label: s.label, description: s.desc, icon: s.icon }))} />
      </Container>
    </>
  );
}
