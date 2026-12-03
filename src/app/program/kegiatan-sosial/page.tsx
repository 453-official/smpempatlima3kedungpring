import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Kegiatan Sosial" };
const KEG = ["Gotong Royong Lingkungan Sekolah", "Bakti Sosial Masyarakat", "Pengajian Lingkungan", "Donor & Berbagi", "Kewirausahaan Sederhana", "Penyuluhan Kesehatan & Lingkungan"];
export default function Page() {
  return (<><PageHero kicker="Program" title="Kegiatan Sosial" description="Menumbuhkan kepedulian dan jiwa sosial." crumbs={[{ label: "Program", href: "/program" }, { label: "Kegiatan Sosial" }]} />
    <Container className="max-w-3xl py-12"><ul className="grid gap-3">{KEG.map((k) => <li key={k}><Card className="border bg-card p-4 text-sm font-semibold text-navy-deep">{k}</Card></li>)}</ul></Container></>);
}
