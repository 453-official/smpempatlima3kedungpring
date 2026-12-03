import type { Metadata } from "next";
import Image from "next/image";
import { Container, PageHero } from "@/components/school/common";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Sambutan Kepala Sekolah" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Sambutan Kepala Sekolah" crumbs={[{ label: "Profil", href: "/profil" }, { label: "Sambutan Kepala Sekolah" }]} />
      <Container className="max-w-4xl py-12">
        <div className="grid items-start gap-8 sm:grid-cols-[200px_1fr]">
          <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-2xl border bg-muted sm:w-full">
            <Image src="/images/profile.svg" alt={SITE.principal} fill sizes="200px" className="object-cover" />
          </div>
          <div className="prose prose-slate max-w-none">
            <p className="font-semibold not-italic">Assalamu&apos;alaikum warahmatullahi wabarakatuh.</p>
            <p>Selamat datang di website resmi <strong>{SITE.name}</strong>, sekolah di bawah naungan <strong>{SITE.foundation}</strong>.</p>
            <p>
              Sebagai Kepala Sekolah, saya mengundang seluruh siswa, orang tua, guru, tenaga kependidikan, dan masyarakat untuk
              mengenal lebih dekat sekolah kami. Kami menjunjung visi <em>“{SITE.visi}”</em>
            </p>
            <p>
              Kami berkomitmen mencetak generasi yang berakhlak mulia, berprestasi dalam akademik maupun nonakademik, disiplin,
              kreatif, dan siap bersaing di era yang terus berkembang. Website ini hadir sebagai pusat informasi dan dokumentasi
              kegiatan secara terbuka dan transparan.
            </p>
            <p>Wassalamu&apos;alaikum warahmatullahi wabarakatuh.</p>
            <p className="font-bold not-italic">{SITE.principal}<br /><span className="text-sm font-normal text-muted-foreground">{SITE.principalTitle}</span></p>
          </div>
        </div>
      </Container>
    </>
  );
}
