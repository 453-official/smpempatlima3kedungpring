"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/site";
import { MOCK_ACHIEVEMENTS } from "@/lib/data/content";
import { achievementAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Achievement } from "@/types";

const EMPTY: Achievement = {
  id: "", slug: "", title: "", category: ACHIEVEMENT_CATEGORIES[0], studentName: "", level: "",
  date: "", description: "", photo: "", academicYear: "", featured: false, status: "draft", createdAt: "", updatedAt: "",
};

export default function Page() {
  return (<><AdminPageHeader title="Prestasi" description="Kelola prestasi siswa & sekolah. Tersimpan ke Supabase." />
    <AdminCrud<Achievement & Record<string, unknown>> config={{ storageKey: "admin.prestasi", seed: MOCK_ACHIEVEMENTS as (Achievement & Record<string, unknown>)[], titleField: "title", addLabel: "Prestasi", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "studentName", "category"],
      adapter: isSupabaseConfigured() ? (achievementAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<Achievement & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Prestasi" }, { key: "studentName", label: "Nama siswa/tim" }, { key: "category", label: "Kategori" }, { key: "level", label: "Tingkat" }, { key: "academicYear", label: "Tahun pelajaran" }],
      fields: [
        { key: "title", label: "Nama kegiatan/prestasi", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: ACHIEVEMENT_CATEGORIES },
        { key: "studentName", label: "Nama siswa/tim", required: true }, { key: "level", label: "Tingkat perlombaan" }, { key: "date", label: "Tanggal", type: "date" }, { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "photo", label: "Foto (URL)", type: "url" }, { key: "description", label: "Keterangan", type: "textarea" }, { key: "featured", label: "Unggulan", type: "checkbox" },
      ] }} /></>);
}
