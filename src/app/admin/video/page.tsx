"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_VIDEOS } from "@/lib/data/content";
import { videoAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { GalleryVideo } from "@/types";

const EMPTY: GalleryVideo = { id: "", title: "", description: "", category: "", academicYear: "2025/2026", type: "youtube", url: "", thumbnail: "", date: "", duration: "", order: 0, status: "draft", createdAt: "", updatedAt: "" };

export default function Page() {
  return (<><AdminPageHeader title="Galeri video" description="Kelola video (YouTube/TikTok/embed/file). Tersimpan ke Supabase." />
    <AdminCrud<GalleryVideo & Record<string, unknown>> config={{ storageKey: "admin.video", seed: MOCK_VIDEOS as (GalleryVideo & Record<string, unknown>)[], titleField: "title", addLabel: "Video", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "category"],
      adapter: isSupabaseConfigured() ? (videoAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<GalleryVideo & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Judul" }, { key: "category", label: "Kategori" }, { key: "type", label: "Tipe" }, { key: "academicYear", label: "Tahun pelajaran" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "description", label: "Deskripsi", type: "textarea" }, { key: "category", label: "Kategori", required: true },
        { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" }, { key: "type", label: "Tipe", type: "select", options: ["youtube", "tiktok", "file", "facebook"] },
        { key: "url", label: "URL video/embed", type: "url" }, { key: "thumbnail", label: "Thumbnail (URL)", type: "url" }, { key: "date", label: "Tanggal", type: "date" }, { key: "duration", label: "Durasi" },
      ] }} /></>);
}
