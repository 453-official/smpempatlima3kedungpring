import type { Metadata } from "next";
import { Container, PageHero, SimulatedBadge } from "@/components/school/common";
import { CalendarView } from "@/components/school/calendar-view";
import { MOCK_EVENTS } from "@/lib/data/content";
export const metadata: Metadata = { title: "Kalender Akademik" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Kalender Akademik" description="Jadwal kegiatan tahun ajaran. Konten contoh; dikelola melalui dashboard kalender." crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Kalender Akademik" }]} />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Konten contoh — jadwal resmi dikelola administrator" /></div>
        <CalendarView events={MOCK_EVENTS} />
      </Container>
    </>
  );
}
