import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Intrakurikuler" };
export default function Page() {
  return (<><PageHero kicker="Program" title="Intrakurikuler" description="Pembelajaran inti sesuai Kurikulum Merdeka." crumbs={[{ label: "Program", href: "/program" }, { label: "Intrakurikuler" }]} />
    <Container className="max-w-3xl py-12"><Card className="border bg-card p-6"><p className="leading-relaxed text-muted-foreground">Pembelajaran intrakurikuler mencakup seluruh mata pelajaran wajib dan peminatan pada kelas VII–IX dengan pendekatan aktif, kontekstual, dan terintegrasi. Lihat rincian <a className="text-royal underline" href="/akademik/kurikulum">Kurikulum</a>.</p></Card></Container></>);
}
