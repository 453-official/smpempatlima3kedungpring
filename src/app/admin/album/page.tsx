"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { useEffect, useState } from "react";
import { GALLERY_MAIN_CATEGORIES, GALLERY_TAXONOMY, getGallerySubCategories, normalizeGalleryCategory, type GalleryTaxonomyEntry } from "@/lib/site";
import { createClient } from "@/lib/supabase/client";
import { MOCK_ALBUMS } from "@/lib/data/content";
import { albumAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { GalleryAlbum } from "@/types";

const EMPTY: GalleryAlbum = { id: "", slug: "", title: "", category: getGallerySubCategories(GALLERY_MAIN_CATEGORIES[0])[0] ?? "", parentCategory: GALLERY_MAIN_CATEGORIES[0], academicYear: "2025/2026", cover: "", description: "", date: "", featured: false, status: "draft", createdAt: "", updatedAt: "" };

const SEEDED_ALBUMS = MOCK_ALBUMS.map((a) => { const n = normalizeGalleryCategory(a); return { ...a, category: n.sub || a.category, parentCategory: n.main }; });

export default function Page() {
  const [taxonomy, setTaxonomy] = useState<GalleryTaxonomyEntry[]>(GALLERY_TAXONOMY);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sb = createClient();
      if (!sb) return;
      const { data } = await sb.from("gallery_category_settings").select("data").eq("scope", "global").limit(1);
      const raw = (data?.[0] as Record<string, unknown> | undefined)?.data as Record<string, unknown> | undefined;
      if (!cancelled && Array.isArray(raw?.taxonomy) && (raw.taxonomy as unknown[]).length) {
        const parsed: GalleryTaxonomyEntry[] = [];
        for (const item of raw.taxonomy as Record<string, unknown>[]) {
          const main = String(item?.main ?? "").trim();
          const subs = Array.isArray(item?.subs) ? (item.subs as unknown[]).map((x) => String(x).trim()).filter(Boolean) : [];
          if (main) parsed.push({ main, subs: Array.from(new Set(subs)) });
        }
        if (parsed.length) setTaxonomy(parsed);
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return (<><AdminPageHeader title="Album kegiatan" description="Kelola album foto. Tersimpan ke Supabase." />
    <AdminCrud<GalleryAlbum & Record<string, unknown>> config={{ storageKey: "admin.album", seed: SEEDED_ALBUMS as (GalleryAlbum & Record<string, unknown>)[], titleField: "title", addLabel: "Album", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "category", "parentCategory"],
      adapter: isSupabaseConfigured() ? (albumAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<GalleryAlbum & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Album" }, { key: "parentCategory", label: "Kategori Utama" }, { key: "category", label: "Sub-kategori" }, { key: "academicYear", label: "Tahun pelajaran" }, { key: "date", label: "Tanggal" }],
      fields: [
        { key: "title", label: "Judul album", required: true }, { key: "slug", label: "Slug" },
        { key: "parentCategory", label: "Kategori Utama", type: "select", options: taxonomy.map((t) => t.main) },
        { key: "category", label: "Sub-kategori", type: "select", dependsOn: "parentCategory", optionsFor: (form) => { const subs = getGallerySubCategories(String(form.parentCategory ?? ""), taxonomy); const cur = String(form.category ?? ""); return !cur || subs.includes(cur) ? subs : [cur, ...subs]; } },
        { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "cover", label: "Foto sampul (URL)", type: "url" }, { key: "description", label: "Deskripsi", type: "textarea" }, { key: "date", label: "Tanggal kegiatan", type: "date" },
        { key: "location", label: "Lokasi kegiatan" }, { key: "pic", label: "Penanggung jawab dokumentasi" }, { key: "videoUrl", label: "Tautan video (YouTube/dll.)", type: "url" }, { key: "tags", label: "Tag (pisahkan koma)" },
        { key: "featured", label: "Unggulan", type: "checkbox" },
      ] }} /></>);
}
