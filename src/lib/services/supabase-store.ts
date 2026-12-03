/**
 * Service Supabase (Fase 2) — pengganti `mock-store` TANPA mengubah komponen UI.
 * Aktif bila NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY diset; jika tidak, UI memakai mock (Fase 1).
 * Semua query tunduk pada RLS. Tulis hanya untuk role admin.
 */
import { createClient } from "@/lib/supabase/client";

export interface SupabaseCollection<T extends { id: string }> {
  list: () => Promise<T[]>;
  get: (id: string) => Promise<T | undefined>;
  add: (item: Omit<T, "id"> & { id?: string }) => Promise<T>;
  update: (id: string, patch: Partial<T>) => Promise<T | undefined>;
  remove: (id: string) => Promise<boolean>;
}

const camelToSnake = (k: string) => k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());

export function createSupabaseCollection<T extends { id: string }>(table: string): SupabaseCollection<T> | null {
  const sb = createClient();
  if (!sb) return null;
  return {
    list: async () => { const { data, error } = await sb.from(table).select("*"); if (error) throw error; return (data ?? []) as T[]; },
    get: async (id) => { const { data, error } = await sb.from(table).select("*").eq("id", id).maybeSingle(); if (error) throw error; return (data ?? undefined) as T | undefined; },
    add: async (item) => { const { data, error } = await sb.from(table).insert(item).select().single(); if (error) throw error; return data as T; },
    update: async (id, patch) => { const { data, error } = await sb.from(table).update(patch as never).eq("id", id).select().maybeSingle(); if (error) throw error; return (data ?? undefined) as T | undefined; },
    remove: async (id) => { const { error } = await sb.from(table).delete().eq("id", id); if (error) throw error; return true; },
  };
}

/** Contoh pemetaan entitas → tabel. */
export const TABLES = {
  news: "news", galleryPhotos: "gallery_photos", galleryAlbums: "gallery_albums", galleryVideos: "gallery_videos",
  achievements: "achievements", announcements: "announcements", programs: "programs", teachers: "teachers", calendarEvents: "calendar_events",
  socialAccounts: "social_accounts", socialPosts: "social_posts", syncLogs: "sync_logs", connectedApps: "connected_apps", ppdbSubmissions: "ppdb_submissions", contactMessages: "contact_messages",
} as const;

export { camelToSnake };
