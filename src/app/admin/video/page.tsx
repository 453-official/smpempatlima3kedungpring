import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_VIDEOS } from "@/lib/data/content";
import type { GalleryVideo } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Galeri video" description="Kelola video (YouTube/TikTok/embed/file), thumbnail, kategori, tahun pelajaran." />
    <AdminCrud<GalleryVideo & Record<string, unknown>> config={{ storageKey: "admin.video", seed: MOCK_VIDEOS as (GalleryVideo & Record<string, unknown>)[], titleField: "title", addLabel: "Video", hasStatus: true, searchKeys: ["title", "category"],
      columns: [{ key: "title", label: "Judul" }, { key: "category", label: "Kategori" }, { key: "type", label: "Tipe" }, { key: "academicYear", label: "Tahun pelajaran" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "description", label: "Deskripsi", type: "textarea" }, { key: "category", label: "Kategori", required: true },
        { key: "academicYear", label: "Tahun pelajaran", placeholder: "2025/2026" }, { key: "type", label: "Tipe", type: "select", options: ["youtube", "tiktok", "file", "facebook"] },
        { key: "url", label: "URL video/embed", type: "url" }, { key: "thumbnail", label: "Thumbnail (URL)", type: "url" }, { key: "date", label: "Tanggal", type: "date" }, { key: "duration", label: "Durasi" },
      ] }} /></>);
}
