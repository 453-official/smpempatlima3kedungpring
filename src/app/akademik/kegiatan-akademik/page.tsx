import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { MOCK_EVENTS } from "@/lib/data/content";
export const metadata: Metadata = { title: "Kegiatan Akademik" };
export default function Page() {
  const events = MOCK_EVENTS.filter((e) => e.category === "Akademik");
  return (
    <>
      <PageHero kicker="Akademik" title="Kegiatan Akademik" crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Kegiatan Akademik" }]} />
      <Container className="max-w-3xl py-12">
        {events.length === 0 ? <Card className="border bg-card p-6 text-sm text-muted-foreground">Belum ada kegiatan akademik. Konten contoh dapat ditambahkan via dashboard.</Card> : (
          <ul className="grid gap-3">{events.map((e) => <li key={e.id}><Card className="border bg-card p-4"><p className="font-semibold text-navy-deep">{e.title}</p><p className="text-sm text-muted-foreground">{new Date(e.date).toLocaleDateString("id-ID")}</p></Card></li>)}</ul>
        )}
      </Container>
    </>
  );
}
