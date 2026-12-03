import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_PROGRAMS } from "@/lib/data/content";
import type { SchoolProgram } from "@/types";
const CATS = ["Intrakurikuler","Kokurikuler","Ekstrakurikuler","Kegiatan Keagamaan","Pembinaan Karakter","Kegiatan Sosial","Program Kesehatan Sekolah"];
export default function Page() {
  return (<><AdminPageHeader title="Program sekolah" description="Kelola program intrakurikuler, kokurikuler, ekstrakurikuler, keagamaan, karakter, sosial, kesehatan." />
    <AdminCrud<SchoolProgram & Record<string, unknown>> config={{ storageKey: "admin.program", seed: MOCK_PROGRAMS as (SchoolProgram & Record<string, unknown>)[], titleField: "title", addLabel: "Program", hasStatus: true, searchKeys: ["title", "category"],
      columns: [{ key: "title", label: "Program" }, { key: "category", label: "Kategori" }, { key: "schedule", label: "Jadwal" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: CATS }, { key: "summary", label: "Ringkasan", type: "textarea" }, { key: "content", label: "Isi", type: "textarea" }, { key: "schedule", label: "Jadwal" }, { key: "photo", label: "Foto (URL)", type: "url" },
      ] }} /></>);
}
