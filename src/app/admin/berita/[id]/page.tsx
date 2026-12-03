import { AdminPageHeader } from "@/components/admin/admin-kit";
import { NewsEditor } from "@/components/admin/news-editor";
import { MOCK_NEWS } from "@/lib/data/news";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const article = MOCK_NEWS.find((n) => n.id === id);
  return (<><AdminPageHeader title="Edit berita" /><NewsEditor article={article} /></>);
}
