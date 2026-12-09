import type { Metadata } from "next";
import { MoonStar } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { ProgramTileGrid } from "@/components/school/program-subpage";
export const metadata: Metadata = { title: "Kegiatan Keagamaan" };
const KEG = ["Sholat Dhuha & Zuhur berjamaah", "Tadarus Al-Quran (Juz 30) berjamaah jam pertama", "Pembacaan Yasin & Tahlil", "Ngaji (BTQ)", "Pembinaan Tahfidz", "Pembiasaan ibadah harian (Buku Kendali Ibadah)", "Peringatan Hari Besar Islam", "Pembinaan Akhlak & Moderasi Beragama", "Kajian Keagamaan"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kegiatan Keagamaan" description="Nilai religius Ahlussunnah wal Jama'ah sebagai landasan pendidikan." crumbs={[{ label: "Program", href: "/program" }, { label: "Kegiatan Keagamaan" }]} />
    <Container className="max-w-4xl py-8">
      <ProgramTileGrid items={KEG} icon={MoonStar} />
      <p className="mt-4 text-xs text-muted-foreground">Sumber: KOSP TP 2026/2027.</p>
    </Container></>);
}
