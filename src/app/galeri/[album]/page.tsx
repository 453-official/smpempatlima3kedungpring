import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHero } from "@/components/school/common";
import { Gallery } from "@/components/school/gallery";
import { MOCK_ALBUMS, MOCK_PHOTOS } from "@/lib/data/content";

export function generateStaticParams() { return MOCK_ALBUMS.map((a) => ({ album: a.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const { album } = await params;
  const a = MOCK_ALBUMS.find((x) => x.slug === album);
  return a ? { title: a.title } : { title: "Album tidak ditemukan" };
}

export default async function Page({ params }: { params: Promise<{ album: string }> }) {
  const { album } = await params;
  const a = MOCK_ALBUMS.find((x) => x.slug === album);
  if (!a) notFound();
  const photos = MOCK_PHOTOS.filter((p) => p.albumId === a.id || p.category === a.category);
  return (
    <>
      <PageHero kicker={a.category} title={a.title} description={a.description} crumbs={[{ label: "Galeri", href: "/galeri" }, { label: a.title }]} image={a.cover} />
      <Container className="py-12"><Gallery photos={photos.length ? photos : MOCK_PHOTOS.filter((p) => p.category === a.category)} /></Container>
    </>
  );
}
