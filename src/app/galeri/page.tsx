import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container, PageHero, SectionHeading, SimulatedBadge } from "@/components/school/common";
import { Gallery } from "@/components/school/gallery";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getGalleryTaxonomy, getPublishedGallery } from "@/lib/data/content-server";
import { galleryCategoryLabel } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Galeri Kegiatan", description: "Galeri foto SMP Empat Lima 3 Kedungpring: kegiatan belajar, keagamaan, pramuka, ekstrakurikuler, dan prestasi." };

export default async function Page() {
  const [{ albums, photos, videos, source }, taxonomy] = await Promise.all([getPublishedGallery(), getGalleryTaxonomy()]);
  return (
    <>
      <PageHero kicker="Galeri Kegiatan" title="Galeri Kegiatan" description="Dokumentasi kegiatan sekolah yang dikelola melalui dashboard." crumbs={[{ label: "Galeri" }]} image="/images/gallery.svg" />
      <Container className="py-12">
        {source === "mock" ? (
          <div className="mb-5"><SimulatedBadge label="Foto contoh — galeri resmi dikelola administrator" /></div>
        ) : photos.length === 0 ? (
          <div className="mb-5 rounded-xl border bg-card p-4 text-sm text-muted-foreground">Belum ada foto yang dipublikasikan. Galeri resmi akan tampil setelah diunggah administrator.</div>
        ) : null}
        <Gallery photos={photos} taxonomy={taxonomy} />

        {albums.length > 0 && (
          <section className="mt-14" aria-label="Album Kegiatan">
            <SectionHeading kicker="Album" title="Album Kegiatan" className="mb-6" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {albums.map((a) => (
                <Card key={a.id} className="group overflow-hidden border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
                  <Link href={`/galeri/${a.slug}`} className="block">
                    <div className="relative aspect-[4/3] bg-muted"><Image src={a.cover || "/images/gallery.svg"} alt="" fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                    <div className="p-4"><p className="font-bold text-navy-deep group-hover:text-royal">{a.title}</p><p className="mt-1 text-xs text-muted-foreground">{galleryCategoryLabel(a, taxonomy)} · {a.academicYear}</p></div>
                  </Link>
                </Card>
              ))}
            </div>
          </section>
        )}

        {videos.length > 0 && (
          <section className="mt-14" aria-label="Galeri Video">
            <SectionHeading kicker="Video" title="Galeri Video" className="mb-6" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => (
                <Card key={v.id} className="overflow-hidden border bg-card p-0">
                  <div className="relative aspect-video bg-muted"><Image src={v.thumbnail || "/images/gallery.svg"} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /></div>
                  <div className="p-4"><p className="font-bold text-navy-deep">{v.title}</p><p className="mt-1 text-sm text-muted-foreground">{v.description}</p><p className="mt-2 text-xs text-muted-foreground">{v.category} · {v.academicYear}</p></div>
                </Card>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 text-center"><Button asChild variant="outline"><Link href="/media-sosial">Media Sosial Sekolah</Link></Button></div>
      </Container>
    </>
  );
}
