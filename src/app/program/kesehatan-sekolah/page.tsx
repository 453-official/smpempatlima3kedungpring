import type { Metadata } from "next";
import { HeartPulse } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { ProgramTileGrid } from "@/components/school/program-subpage";
export const metadata: Metadata = { title: "Program Kesehatan Sekolah" };
const KEG = ["Unit Kesehatan Sekolah (UKS)", "Pembersihan Kelas & Lingkungan", "Penyehatan Lingkungan Sekolah", "Gizi & Konsumsi Sehat", "Pemeriksaan Kesehatan Siswa", "Pendidikan Hidup Bersih", "Cuci Tangan & Kebersihan Diri", "Olahraga & Istirahat Teratur"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Program Kesehatan Sekolah" description="Membudayakan hidup sehat dan lingkungan sekolah yang sehat." crumbs={[{ label: "Program", href: "/program" }, { label: "Kesehatan Sekolah" }]} />
    <Container className="max-w-4xl py-8">
      <ProgramTileGrid items={KEG} icon={HeartPulse} />
    </Container></>);
}
