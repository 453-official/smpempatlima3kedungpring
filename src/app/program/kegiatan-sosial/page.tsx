import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { ProgramTileGrid } from "@/components/school/program-subpage";
export const metadata: Metadata = { title: "Kegiatan Sosial" };
const KEG = ["Gotong Royong Lingkungan Sekolah", "Bakti Sosial Masyarakat", "Pengajian Lingkungan", "Donor & Berbagi", "Kewirausahaan Sederhana", "Penyuluhan Kesehatan & Lingkungan"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kegiatan Sosial" description="Menumbuhkan kepedulian dan jiwa sosial." crumbs={[{ label: "Program", href: "/program" }, { label: "Kegiatan Sosial" }]} />
    <Container className="max-w-4xl py-8">
      <ProgramTileGrid items={KEG} icon={HeartHandshake} />
    </Container></>);
}
