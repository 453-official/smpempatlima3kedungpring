import Link from "next/link";
import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { Button } from "@/components/ui/button";
import { MOCK_NEWS } from "@/lib/data/news";
import type { NewsArticle } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Berita & artikel" description="Kelola berita, draft, terbit, terjadwal, arsip." action={<Button asChild><Link href="/admin/berita/baru">+ Berita baru</Link></Button>} />
    <AdminCrud<NewsArticle & Record<string, unknown>> config={{ storageKey: "admin.berita", seed: MOCK_NEWS as (NewsArticle & Record<string, unknown>)[], titleField: "title", addLabel: "Berita", hasStatus: true, searchKeys: ["title", "category", "author"],
      columns: [{ key: "title", label: "Judul" }, { key: "category", label: "Kategori" }, { key: "author", label: "Penulis" }, { key: "publishedAt", label: "Tanggal" }],
      fields: [{ key: "title", label: "Judul", required: true }, { key: "category", label: "Kategori" }, { key: "author", label: "Penulis" }, { key: "summary", label: "Ringkasan", type: "textarea" }] }} /></>);
}
