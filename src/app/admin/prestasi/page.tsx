import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/site";
import { MOCK_ACHIEVEMENTS } from "@/lib/data/content";
import type { Achievement } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Prestasi" description="Kelola prestasi siswa & sekolah." />
    <AdminCrud<Achievement & Record<string, unknown>> config={{ storageKey: "admin.prestasi", seed: MOCK_ACHIEVEMENTS as (Achievement & Record<string, unknown>)[], titleField: "title", addLabel: "Prestasi", hasStatus: true, searchKeys: ["title", "studentName", "category"],
      columns: [{ key: "title", label: "Prestasi" }, { key: "studentName", label: "Nama siswa/tim" }, { key: "category", label: "Kategori" }, { key: "level", label: "Tingkat" }, { key: "academicYear", label: "Tahun pelajaran" }],
      fields: [
        { key: "title", label: "Nama kegiatan/prestasi", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: ACHIEVEMENT_CATEGORIES },
        { key: "studentName", label: "Nama siswa/tim", required: true }, { key: "level", label: "Tingkat perlombaan" }, { key: "date", label: "Tanggal", type: "date" }, { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "photo", label: "Foto (URL)", type: "url" }, { key: "description", label: "Keterangan", type: "textarea" }, { key: "featured", label: "Unggulan", type: "checkbox" },
      ] }} /></>);
}
