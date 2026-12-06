import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHero } from "@/components/school/common";
import { Gallery } from "@/components/school/gallery";
import { getGalleryAlbumBySlug } from "@/lib/data/content-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const { album } = await params;
  const { album: a } = await getGalleryAlbumBySlug(album);
  return a ? { title: a.title, description: a.description } : { title: "Album tidak ditemukan" };
}

export default async function Page({ params }: { params: Promise<{ album: string }> }) {
  const { album } = await params;
  const { album: a, photos } = await getGalleryAlbumBySlug(album);
  if (!a) notFound();
  return (
    <>
      <PageHero kicker={a.category} title={a.title} description={a.description} crumbs={[{ label: "Galeri", href: "/galeri" }, { label: a.title }]} image={a.cover} />
      <Container className="py-12"><Gallery photos={photos} /></Container>
    </>
  );
}
