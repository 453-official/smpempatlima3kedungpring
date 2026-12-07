"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_PROGRAMS } from "@/lib/data/content";
import { programAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { PROGRAM_EXECUTION_STATUSES, PROGRAM_FIELDS } from "@/lib/site";
import type { SchoolProgram } from "@/types";

const CATS = ["Intrakurikuler","Kokurikuler","Ekstrakurikuler","Kegiatan Keagamaan","Pembinaan Karakter","Kegiatan Sosial","Program Kesehatan Sekolah"];

const EMPTY: SchoolProgram = {
  id: "", slug: "", title: "", category: CATS[0], summary: "", content: "", schedule: "", photo: "",
  field: PROGRAM_FIELDS[0], executionStatus: "Direncanakan", academicYear: "2025/2026",
  status: "draft", createdAt: "", updatedAt: "",
};

export default function Page() {
  return (<><AdminPageHeader title="Program sekolah" description="Kelola program beserta bidang pelaksana, penanggung jawab, sasaran, target, indikator, anggaran, dokumentasi, evaluasi, dan tindak lanjut. Tersimpan ke Supabase." />
    <AdminCrud<SchoolProgram & Record<string, unknown>> config={{ storageKey: "admin.program", seed: MOCK_PROGRAMS as (SchoolProgram & Record<string, unknown>)[], titleField: "title", addLabel: "Program", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "category", "field", "pic", "academicYear"],
      adapter: isSupabaseConfigured() ? (programAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<SchoolProgram & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Program" }, { key: "category", label: "Kategori" }, { key: "field", label: "Bidang" }, { key: "executionStatus", label: "Status pelaksanaan" }, { key: "academicYear", label: "Tahun pelajaran" }, { key: "schedule", label: "Jadwal" }],
      fields: [
        { key: "title", label: "Nama program", required: true }, { key: "slug", label: "Slug" },
        { key: "category", label: "Kategori (halaman publik)", type: "select", options: CATS },
        { key: "field", label: "Bidang pelaksana", type: "select", options: PROGRAM_FIELDS },
        { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "executionStatus", label: "Status pelaksanaan", type: "select", options: PROGRAM_EXECUTION_STATUSES },
        { key: "summary", label: "Deskripsi singkat", type: "textarea" }, { key: "content", label: "Deskripsi lengkap", type: "textarea" },
        { key: "goal", label: "Tujuan program", type: "textarea" },
        { key: "pic", label: "Penanggung jawab" }, { key: "targetAudience", label: "Sasaran kegiatan" },
        { key: "schedule", label: "Jadwal" }, { key: "target", label: "Target" },
        { key: "indicator", label: "Indikator keberhasilan", type: "textarea" },
        { key: "budget", label: "Anggaran (opsional)" },
        { key: "outcome", label: "Realisasi / hasil kegiatan", type: "textarea" },
        { key: "constraints", label: "Kendala", type: "textarea" },
        { key: "evaluation", label: "Evaluasi", type: "textarea" },
        { key: "followUp", label: "Tindak lanjut", type: "textarea" },
        { key: "documentationUrl", label: "Dokumentasi (tautan album/geleri)", type: "url" },
        { key: "photo", label: "Foto (URL)", type: "url" },
      ] }} /></>);
}
