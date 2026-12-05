import { AdminPageHeader } from "@/components/admin/admin-kit";
import { NewsEditor } from "@/components/admin/news-editor";
import { getNewsByIdForAdmin } from "@/lib/data/news-server";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getNewsByIdForAdmin(id);
  return (<><AdminPageHeader title="Edit berita" description="Perubahan disimpan ke Supabase dan tampil di situs setelah diterbitkan." /><NewsEditor article={article} /></>);
}
