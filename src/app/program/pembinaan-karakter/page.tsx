import type { Metadata } from "next";
import { Container, PageHero, SectionHeading } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { PEMBIASAAN } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Pembinaan Karakter" };
const KARAKTER = ["Kedisiplinan", "Kejujuran", "Kesantunan", "Tanggung Jawab", "Kepedulian Sosial", "Kemandirian", "Semangat Kerja", "Patriotisme", "Nilai Religius", "Nalar Kritis", "Gotong Royong", "5S"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Pembinaan Karakter" description="Membentuk akhlak & karakter unggul." crumbs={[{ label: "Program", href: "/program" }, { label: "Pembinaan Karakter" }]} />
    <Container className="max-w-4xl py-12">
      <div className="grid gap-3 sm:grid-cols-3">{KARAKTER.map((k) => <Card key={k} className="border bg-card p-4 text-center text-sm font-semibold text-navy-deep">{k}</Card>)}</div>
      <SectionHeading kicker="Pembiasaan" title="Pembiasaan Harian & Mingguan di Sekolah" className="mb-4 mt-8" />
      <Card className="border bg-card p-5"><ul className="grid gap-2 sm:grid-cols-2">{PEMBIASAAN.map((p) => <li key={p} className="flex gap-2 text-sm"><span className="text-royal" aria-hidden>•</span>{p}</li>)}</ul></Card>
      <p className="mt-3 text-xs text-muted-foreground">Sumber: KOSP TP 2026/2027. Pemantapan juga via Buku Kendali Ibadah & pemantauan rumah.</p>
    </Container></>);
}
