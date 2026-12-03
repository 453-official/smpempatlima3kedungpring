import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container, PageHero, SectionHeading, SimulatedBadge } from "@/components/school/common";
import { Gallery } from "@/components/school/gallery";
import { Card } from "@/components/ui/card";
import { MOCK_ALBUMS, MOCK_PHOTOS, MOCK_VIDEOS } from "@/lib/data/content";
import { Button } from "@/components/ui/button";
export const metadata: Metadata = { title: "Galeri Kegiatan", description: "Galeri foto profesional SMP Empat Lima 3 Kedungpring dengan filter kategori, tahun pelajaran, lightbox, slideshow, dan album." };
export default function Page() {
  return (
    <>
      <PageHero kicker="Galeri Kegiatan" title="Galeri Kegiatan" description="Dokumentasi kegiatan sekolah. Foto contoh pengembangan; galeri resmi dikelola administrator." crumbs={[{ label: "Galeri" }]} image="/images/gallery.svg" />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Foto contoh — dikelola administrator" /></div>
        <Gallery photos={MOCK_PHOTOS} />

        {/* Album */}
        <section className="mt-14" aria-label="Album Kegiatan">
          <SectionHeading kicker="Album" title="Album Kegiatan" className="mb-6" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MOCK_ALBUMS.map((a) => (
              <Card key={a.id} className="group overflow-hidden border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
                <Link href={`/galeri/${a.slug}`} className="block">
                  <div className="relative aspect-[4/3] bg-muted"><Image src={a.cover} alt="" fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                  <div className="p-4"><p className="font-bold text-navy-deep group-hover:text-royal">{a.title}</p><p className="mt-1 text-xs text-muted-foreground">{a.category} · {a.academicYear}</p></div>
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* Video */}
        <section className="mt-14" aria-label="Galeri Video">
          <SectionHeading kicker="Video" title="Galeri Video" className="mb-6" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_VIDEOS.map((v) => (
              <Card key={v.id} className="overflow-hidden border bg-card p-0">
                <div className="relative aspect-video bg-muted"><Image src={v.thumbnail} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /></div>
                <div className="p-4"><p className="font-bold text-navy-deep">{v.title}</p><p className="mt-1 text-sm text-muted-foreground">{v.description}</p><p className="mt-2 text-xs text-muted-foreground">{v.category} · {v.academicYear}</p></div>
              </Card>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Video contoh; sumber video resmi (YouTube/TikTok/embed) diisi administrator.</p>
        </section>

        <div className="mt-10 text-center"><Button asChild variant="outline"><Link href="/media-sosial">Media Sosial Sekolah</Link></Button></div>
      </Container>
    </>
  );
}
