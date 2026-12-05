import { AdminPageHeader } from "@/components/admin/admin-kit";
import { NewsTable } from "@/components/admin/news-table";
export default function Page() {
  return (<><AdminPageHeader title="Berita & artikel" description="Kelola berita, draft, terbit, terjadwal, arsip. Tersimpan di Supabase." /><NewsTable /></>);
}
