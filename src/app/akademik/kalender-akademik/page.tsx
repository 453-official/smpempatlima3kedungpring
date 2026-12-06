import type { Metadata } from "next";
import { Container, PageHero, SimulatedBadge } from "@/components/school/common";
import { CalendarView } from "@/components/school/calendar-view";
import { getCalendarEvents } from "@/lib/data/content-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kalender Akademik" };

export default async function Page() {
  const { items, source } = await getCalendarEvents();
  return (
    <>
      <PageHero kicker="Akademik" title="Kalender Akademik" description="Jadwal kegiatan tahun ajaran SMP Empat Lima 3 Kedungpring." crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Kalender Akademik" }]} />
      <Container className="py-12">
        {source === "mock" ? (
          <div className="mb-5"><SimulatedBadge label="Konten contoh — jadwal resmi dikelola administrator" /></div>
        ) : items.length === 0 ? (
          <div className="mb-5 rounded-xl border bg-card p-4 text-sm text-muted-foreground">Belum ada agenda terjadwal. Agenda resmi akan tampil setelah diisi administrator.</div>
        ) : null}
        <CalendarView events={items} />
      </Container>
    </>
  );
}
