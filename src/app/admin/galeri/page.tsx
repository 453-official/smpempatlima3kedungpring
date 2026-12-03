import { AdminPageHeader } from "@/components/admin/admin-kit";
import { PhotoManager } from "@/components/admin/photo-manager";
export default function Page() {
  return (<><AdminPageHeader title="Galeri foto" description="Upload banyak, pratinjau, crop/rasio, kompresi, caption, kategori, tanggal, album, unggulan, urutan, status publikasi, edit & hapus." /><PhotoManager /></>);
}
