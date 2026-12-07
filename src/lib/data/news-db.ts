import type { ContentStatus, NewsArticle } from "@/types";

/** Baris tabel `public.news` di Supabase (snake_case). */
export interface NewsRow {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  author_name: string | null;
  published_at: string | null;
  summary: string | null;
  content_html: string | null;
  thumbnail_url: string | null;
  status: ContentStatus;
  tags: unknown;
  academic_year: string | null;
  views: number | null;
  created_at: string | null;
  updated_at: string | null;
  scheduled_at: string | null;
}

/** Gambar pengganti bila berita belum punya thumbnail (hindari <img> tanpa src). */
export const DEFAULT_NEWS_THUMBNAIL = "/images/gallery.svg";

export const NEWS_COLUMNS =
  "id,slug,title,category,author_name,published_at,summary,content_html,thumbnail_url,status,tags,academic_year,views,created_at,updated_at,scheduled_at";

const asTags = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === "string");
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  }
  return [];
};

const normalizeStatus = (v: string | null | undefined): ContentStatus =>
  v === "draft" || v === "scheduled" || v === "archived" || v === "published" ? v : "draft";

/** Rapikan nama penulis: spasi ganda → satu, dan koma gelar selalu diikuti spasi. */
export const normalizeAuthorName = (v: string): string =>
  v.replace(/\s+/g, " ").trim().replace(/,(?=[A-Za-z])/g, ", ");

export function rowToNews(row: NewsRow): NewsArticle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category ?? "",
    publishedAt: row.published_at ?? "",
    author: normalizeAuthorName(row.author_name ?? ""),
    summary: row.summary ?? "",
    content: row.content_html ?? "",
    thumbnail: row.thumbnail_url || DEFAULT_NEWS_THUMBNAIL,
    images: [],
    tags: asTags(row.tags),
    relatedIds: [],
    status: normalizeStatus(row.status),
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
    scheduledAt: row.scheduled_at ?? undefined,
    academicYear: row.academic_year ?? undefined,
    views: row.views ?? 0,
  };
}

/** Petakan artikel UI → baris Supabase. `id` hanya dipakai saat update/upsert. */
export function newsToRow(a: NewsArticle & { id?: string }) {
  return {
    id: a.id || undefined,
    slug: a.slug,
    title: a.title,
    category: a.category || null,
    author_name: a.author ? normalizeAuthorName(a.author) : null,
    published_at: a.publishedAt || null,
    summary: a.summary || null,
    content_html: a.content || null,
    thumbnail_url: a.thumbnail || null,
    status: a.status,
    tags: a.tags ?? [],
    academic_year: a.academicYear ?? null,
    scheduled_at: a.scheduledAt || null,
    updated_at: new Date().toISOString(),
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string | undefined | null): boolean => Boolean(v && UUID_RE.test(v));
