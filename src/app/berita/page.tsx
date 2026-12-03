import type { Metadata } from "next";
import { Container, PageHero, SimulatedBadge } from "@/components/school/common";
import { NewsBrowser } from "@/components/school/news-browser";
import { PUBLISHED_NEWS } from "@/lib/data/news";
export const metadata: Metadata = { title: "Berita & Artikel", description: "Portal berita SMP Empat Lima 3 Kedungpring: kategori, pencarian, dan pagination." };
export default function Page() {
  const articles = [...PUBLISHED_NEWS].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  return (
    <>
      <PageHero kicker="Berita & Artikel" title="Berita & Artikel" description="Portal berita sekolah. Konten contoh pengembangan; berita resmi dikelola melalui dashboard." crumbs={[{ label: "Berita" }]} image="/images/gallery.svg" />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Konten contoh — bukan berita resmi" /></div>
        <NewsBrowser articles={articles} />
      </Container>
    </>
  );
}
