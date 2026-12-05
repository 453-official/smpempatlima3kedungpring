"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_PROGRAMS } from "@/lib/data/content";
import { programAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { SchoolProgram } from "@/types";

const CATS = ["Intrakurikuler","Kokurikuler","Ekstrakurikuler","Kegiatan Keagamaan","Pembinaan Karakter","Kegiatan Sosial","Program Kesehatan Sekolah"];

const EMPTY: SchoolProgram = {
  id: "", slug: "", title: "", category: CATS[0], summary: "", content: "", schedule: "", photo: "",
  status: "draft", createdAt: "", updatedAt: "",
};

export default function Page() {
  return (<><AdminPageHeader title="Program sekolah" description="Kelola program intrakurikuler, kokurikuler, ekstrakurikuler, keagamaan, karakter, sosial, kesehatan. Tersimpan ke Supabase." />
    <AdminCrud<SchoolProgram & Record<string, unknown>> config={{ storageKey: "admin.program", seed: MOCK_PROGRAMS as (SchoolProgram & Record<string, unknown>)[], titleField: "title", addLabel: "Program", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "category"],
      adapter: isSupabaseConfigured() ? (programAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<SchoolProgram & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Program" }, { key: "category", label: "Kategori" }, { key: "schedule", label: "Jadwal" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: CATS }, { key: "summary", label: "Ringkasan", type: "textarea" }, { key: "content", label: "Isi", type: "textarea" }, { key: "schedule", label: "Jadwal" }, { key: "photo", label: "Foto (URL)", type: "url" },
      ] }} /></>);
}
