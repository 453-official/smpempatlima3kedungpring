import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { Container, PageHero } from "@/components/school/common";
import { ProgramIntro } from "@/components/school/program-subpage";
export const metadata: Metadata = { title: "Intrakurikuler" };
export default function Page() {
  return (<><PageHero kicker="Program" title="Intrakurikuler" description="Pembelajaran inti sesuai Kurikulum Merdeka." crumbs={[{ label: "Program", href: "/program" }, { label: "Intrakurikuler" }]} />
    <Container className="max-w-3xl py-8">
      <ProgramIntro icon={BookOpen}>
        <p>Pembelajaran intrakurikuler mencakup seluruh mata pelajaran wajib dan peminatan pada kelas VII–IX dengan pendekatan aktif, kontekstual, dan terintegrasi. Lihat rincian <a href="/akademik/kurikulum">Kurikulum</a>.</p>
      </ProgramIntro>
    </Container></>);
}
