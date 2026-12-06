"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { GALLERY_CATEGORIES } from "@/lib/site";
import { MOCK_ALBUMS } from "@/lib/data/content";
import { albumAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { GalleryAlbum } from "@/types";

const EMPTY: GalleryAlbum = { id: "", slug: "", title: "", category: GALLERY_CATEGORIES[0], academicYear: "2025/2026", cover: "", description: "", date: "", featured: false, status: "draft", createdAt: "", updatedAt: "" };

export default function Page() {
  return (<><AdminPageHeader title="Album kegiatan" description="Kelola album foto. Tersimpan ke Supabase." />
    <AdminCrud<GalleryAlbum & Record<string, unknown>> config={{ storageKey: "admin.album", seed: MOCK_ALBUMS as (GalleryAlbum & Record<string, unknown>)[], titleField: "title", addLabel: "Album", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "category"],
      adapter: isSupabaseConfigured() ? (albumAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<GalleryAlbum & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Album" }, { key: "category", label: "Kategori" }, { key: "academicYear", label: "Tahun pelajaran" }, { key: "date", label: "Tanggal" }],
      fields: [
        { key: "title", label: "Judul album", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: GALLERY_CATEGORIES }, { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "cover", label: "Foto sampul (URL)", type: "url" }, { key: "description", label: "Deskripsi", type: "textarea" }, { key: "date", label: "Tanggal", type: "date" }, { key: "featured", label: "Unggulan", type: "checkbox" },
      ] }} /></>);
}
