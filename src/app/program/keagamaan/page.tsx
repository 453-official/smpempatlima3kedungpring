import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Kegiatan Keagamaan" };
const KEG = ["Sholat Dhuha & Zuhur berjamaah", "Tadarus Al-Quran (Juz 30) berjamaah jam pertama", "Pembacaan Yasin & Tahlil", "Ngaji (BTQ)", "Pembinaan Tahfidz", "Pembiasaan ibadah harian (Buku Kendali Ibadah)", "Peringatan Hari Besar Islam", "Pembinaan Akhlak & Moderasi Beragama", "Kajian Keagamaan"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kegiatan Keagamaan" description="Nilai religius Ahlussunnah wal Jama'ah sebagai landasan pendidikan." crumbs={[{ label: "Program", href: "/program" }, { label: "Kegiatan Keagamaan" }]} />
    <Container className="max-w-3xl py-12"><ul className="grid gap-3">{KEG.map((k) => <li key={k}><Card className="border bg-card p-4 text-sm font-semibold text-navy-deep">{k}</Card></li>)}</ul><p className="mt-3 text-xs text-muted-foreground">Sumber: KOSP TP 2026/2027.</p></Container></>);
}
