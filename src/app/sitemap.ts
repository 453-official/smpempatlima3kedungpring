import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { PUBLISHED_NEWS } from "@/lib/data/news";
import { MOCK_ALBUMS, MOCK_ACHIEVEMENTS } from "@/lib/data/content";

const STATIC = [
  "", "/profil", "/profil/sejarah", "/profil/identitas", "/profil/visi-misi", "/profil/tujuan-pendidikan", "/profil/sambutan-kepala-sekolah", "/profil/struktur-organisasi", "/profil/guru", "/profil/fasilitas",
  "/akademik", "/akademik/kurikulum", "/akademik/kegiatan-pembelajaran", "/akademik/literasi-numerasi", "/akademik/kalender-akademik", "/akademik/ujian", "/akademik/kegiatan-akademik",
  "/program", "/program/intrakurikuler", "/program/kokurikuler", "/program/ekstrakurikuler", "/program/keagamaan", "/program/pembinaan-karakter", "/program/kegiatan-sosial", "/program/kesehatan-sekolah",
  "/berita", "/galeri", "/prestasi", "/pengumuman", "/ppdb", "/kontak", "/media-sosial",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const entries: MetadataRoute.Sitemap = STATIC.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
  for (const n of PUBLISHED_NEWS) entries.push({ url: `${base}/berita/${n.slug}`, lastModified: n.updatedAt, changeFrequency: "monthly", priority: 0.6 });
  for (const a of MOCK_ALBUMS) entries.push({ url: `${base}/galeri/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  for (const a of MOCK_ACHIEVEMENTS.filter((x) => x.status === "published")) entries.push({ url: `${base}/prestasi/${a.slug}`, changeFrequency: "monthly", priority: 0.5 });
  return entries;
}
