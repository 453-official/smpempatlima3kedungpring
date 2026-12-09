import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Container, PageHero, SectionHeading } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { ProgramTileGrid } from "@/components/school/program-subpage";
import { PEMBIASAAN } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Pembinaan Karakter" };
const KARAKTER = ["Kedisiplinan", "Kejujuran", "Kesantunan", "Tanggung Jawab", "Kepedulian Sosial", "Kemandirian", "Semangat Kerja", "Patriotisme", "Nilai Religius", "Nalar Kritis", "Gotong Royong", "5S"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Pembinaan Karakter" description="Membentuk akhlak & karakter unggul." crumbs={[{ label: "Program", href: "/program" }, { label: "Pembinaan Karakter" }]} />
    <Container className="max-w-4xl py-8">
      <ProgramTileGrid items={KARAKTER} icon={ShieldCheck} />
      <SectionHeading kicker="Pembiasaan" title="Pembiasaan Harian & Mingguan di Sekolah" className="mb-4 mt-8" />
      <Card className="border bg-white p-5 shadow-sm">
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {PEMBIASAAN.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm leading-relaxed text-navy-deep">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{p}
            </li>
          ))}
        </ul>
      </Card>
      <p className="mt-3 text-xs text-muted-foreground">Sumber: KOSP TP 2026/2027. Pemantapan juga via Buku Kendali Ibadah &amp; pemantauan rumah.</p>
    </Container></>);
}
