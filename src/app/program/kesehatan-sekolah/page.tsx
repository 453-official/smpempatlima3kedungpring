import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Program Kesehatan Sekolah" };
const KEG = ["Unit Kesehatan Sekolah (UKS)", "Pembersihan Kelas & Lingkungan", "Penyehatan Lingkungan Sekolah", "Gizi & Konsumsi Sehat", "Pemeriksaan Kesehatan Siswa", "Pendidikan Hidup Bersih", "Cuci Tangan & Kebersihan Diri", "Olahraga & Istirahat Teratur"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Program Kesehatan Sekolah" description="Membudayakan hidup sehat dan lingkungan sekolah yang sehat." crumbs={[{ label: "Program", href: "/program" }, { label: "Kesehatan Sekolah" }]} />
    <Container className="max-w-3xl py-12"><ul className="grid gap-3">{KEG.map((k) => <li key={k}><Card className="border bg-card p-4 text-sm font-semibold text-navy-deep">{k}</Card></li>)}</ul></Container></>);
}
