import { AdminPageHeader } from "@/components/admin/admin-kit";
import { NewsEditor } from "@/components/admin/news-editor";
export default function Page() { return (<><AdminPageHeader title="Berita baru" description="Tulis artikel dengan editor rich text." /><NewsEditor /></>); }
