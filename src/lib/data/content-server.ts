import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "@/lib/supabase/env";
import { MOCK_ACHIEVEMENTS, MOCK_ANNOUNCEMENTS } from "@/lib/data/content";
import type { Achievement, Announcement, ContentStatus } from "@/types";

type Row = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
const bool = (v: unknown): boolean => v === true || v === "true";
const dateOnly = (v: unknown): string => (typeof v === "string" && v ? v.slice(0, 10) : "");
const statusOf = (v: unknown): ContentStatus =>
  v === "draft" || v === "scheduled" || v === "archived" || v === "published" ? v : "draft";

function anonClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

const announcementFromRow = (r: Row): Announcement => ({
  id: str(r.id),
  title: str(r.title),
  type: str(r.type) || "Pengumuman Umum",
  content: str(r.content),
  priority: bool(r.priority),
  startsAt: dateOnly(r.starts_at) || undefined,
  endsAt: dateOnly(r.ends_at) || undefined,
  publishedAt: str(r.published_at),
  status: statusOf(r.status),
  createdAt: str(r.published_at),
  updatedAt: str(r.published_at),
});

const achievementFromRow = (r: Row): Achievement => ({
  id: str(r.id),
  slug: str(r.slug),
  title: str(r.title),
  category: str(r.category),
  studentName: str(r.student_name),
  level: str(r.level),
  date: dateOnly(r.date),
  description: str(r.description),
  photo: str(r.photo_url) || "/images/achievement.svg",
  academicYear: str(r.academic_year),
  featured: bool(r.featured),
  status: statusOf(r.status),
  createdAt: dateOnly(r.date),
  updatedAt: dateOnly(r.date),
});

export interface ContentResult<T> {
  items: T[];
  source: "supabase" | "mock";
}

export async function getPublishedAnnouncements(): Promise<ContentResult<Announcement>> {
  const sb = anonClient();
  if (!sb) return { items: [...MOCK_ANNOUNCEMENTS], source: "mock" };
  const { data, error } = await sb
    .from("announcements")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) return { items: [...MOCK_ANNOUNCEMENTS], source: "mock" };
  return { items: ((data ?? []) as Row[]).map(announcementFromRow), source: "supabase" };
}

export async function getPublishedAchievements(): Promise<ContentResult<Achievement>> {
  const sb = anonClient();
  if (!sb) return { items: [...MOCK_ACHIEVEMENTS], source: "mock" };
  const { data, error } = await sb
    .from("achievements")
    .select("*")
    .eq("status", "published")
    .order("date", { ascending: false });
  if (error) return { items: [...MOCK_ACHIEVEMENTS], source: "mock" };
  return { items: ((data ?? []) as Row[]).map(achievementFromRow), source: "supabase" };
}

export async function getAchievementBySlug(slug: string): Promise<{ item?: Achievement; source: "supabase" | "mock" }> {
  const sb = anonClient();
  if (sb) {
    const { data, error } = await sb
      .from("achievements")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (!error) {
      return data ? { item: achievementFromRow(data as Row), source: "supabase" } : { source: "supabase" };
    }
  }
  return { item: MOCK_ACHIEVEMENTS.find((a) => a.slug === slug), source: "mock" };
}

/** Untuk halaman admin (butuh sesi login; RLS tetap berlaku). */
export async function getAchievementByIdForAdmin(id: string): Promise<Achievement | undefined> {
  const sb = anonClient();
  if (!sb) return MOCK_ACHIEVEMENTS.find((a) => a.id === id);
  const { data, error } = await sb.from("achievements").select("*").eq("id", id).maybeSingle();
  if (error || !data) return undefined;
  return achievementFromRow(data as Row);
}
