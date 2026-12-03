import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { GALLERY_CATEGORIES } from "@/lib/site";
import { MOCK_ALBUMS } from "@/lib/data/content";
import type { GalleryAlbum } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Album kegiatan" description="Kelola album foto." />
    <AdminCrud<GalleryAlbum & Record<string, unknown>> config={{ storageKey: "admin.album", seed: MOCK_ALBUMS as (GalleryAlbum & Record<string, unknown>)[], titleField: "title", addLabel: "Album", hasStatus: true, searchKeys: ["title", "category"],
      columns: [{ key: "title", label: "Album" }, { key: "category", label: "Kategori" }, { key: "academicYear", label: "Tahun pelajaran" }, { key: "date", label: "Tanggal" }],
      fields: [
        { key: "title", label: "Judul album", required: true }, { key: "slug", label: "Slug" }, { key: "category", label: "Kategori", type: "select", options: GALLERY_CATEGORIES }, { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" },
        { key: "cover", label: "Foto sampul (URL)", type: "url" }, { key: "description", label: "Deskripsi", type: "textarea" }, { key: "date", label: "Tanggal", type: "date" }, { key: "featured", label: "Unggulan", type: "checkbox" },
      ] }} /></>);
}
