import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { PUBLISHED_NEWS } from "@/lib/data/news";
import { MOCK_ALBUMS, MOCK_ACHIEVEMENTS } from "@/lib/data/content";
import { getPublishedNews } from "@/lib/data/news-server";
import { getPublishedAchievements, getPublishedGallery } from "@/lib/data/content-server";

const STATIC = [
  "", "/profil", "/profil/sejarah", "/profil/identitas", "/profil/visi-misi", "/profil/tujuan-pendidikan", "/profil/sambutan-kepala-sekolah", "/profil/struktur-organisasi", "/profil/guru", "/profil/fasilitas",
  "/akademik", "/akademik/kurikulum", "/akademik/kegiatan-pembelajaran", "/akademik/literasi-numerasi", "/akademik/kalender-akademik", "/akademik/ujian", "/akademik/kegiatan-akademik",
  "/program", "/program/intrakurikuler", "/program/kokurikuler", "/program/ekstrakurikuler", "/program/keagamaan", "/program/pembinaan-karakter", "/program/kegiatan-sosial", "/program/kesehatan-sekolah",
  "/berita", "/galeri", "/prestasi", "/pengumuman", "/ppdb", "/kontak", "/media-sosial",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url;
  const entries: MetadataRoute.Sitemap = STATIC.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));

  // Berita: Supabase bila tersedia, fallback statis.
  try {
    const { articles } = await getPublishedNews();
    const list = articles.length ? articles : PUBLISHED_NEWS;
    for (const n of list) entries.push({ url: `${base}/berita/${n.slug}`, lastModified: n.updatedAt, changeFrequency: "monthly", priority: 0.6 });
  } catch {
    for (const n of PUBLISHED_NEWS) entries.push({ url: `${base}/berita/${n.slug}`, lastModified: n.updatedAt, changeFrequency: "monthly", priority: 0.6 });
  }

  // Album galeri: Supabase bila tersedia, fallback statis.
  try {
    const { albums } = await getPublishedGallery();
    for (const a of (albums.length ? albums : MOCK_ALBUMS)) entries.push({ url: `${base}/galeri/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  } catch {
    for (const a of MOCK_ALBUMS) entries.push({ url: `${base}/galeri/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  }

  // Prestasi: Supabase bila tersedia, fallback statis.
  try {
    const { items } = await getPublishedAchievements();
    const list = items.filter((x) => x.status === "published");
    for (const a of (list.length ? list : MOCK_ACHIEVEMENTS.filter((x) => x.status === "published"))) entries.push({ url: `${base}/prestasi/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  } catch {
    for (const a of MOCK_ACHIEVEMENTS.filter((x) => x.status === "published")) entries.push({ url: `${base}/prestasi/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  }

  return entries;
}
