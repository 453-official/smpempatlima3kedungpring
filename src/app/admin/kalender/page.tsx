import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { CalendarView } from "@/components/school/calendar-view";
import { Card } from "@/components/ui/card";
import { MOCK_EVENTS } from "@/lib/data/content";
import type { CalendarEvent } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Kalender kegiatan" description="Kelola agenda kegiatan sekolah." />
    <Card className="mb-6 border bg-white p-4"><CalendarView events={MOCK_EVENTS} /></Card>
    <AdminCrud<CalendarEvent & Record<string, unknown>> config={{ storageKey: "admin.kalender", seed: MOCK_EVENTS as (CalendarEvent & Record<string, unknown>)[], titleField: "title", addLabel: "Kegiatan", searchKeys: ["title", "category"],
      columns: [{ key: "title", label: "Kegiatan" }, { key: "date", label: "Tanggal" }, { key: "category", label: "Kategori" }],
      fields: [{ key: "title", label: "Judul", required: true }, { key: "date", label: "Tanggal", type: "date", required: true }, { key: "endDate", label: "Tanggal selesai", type: "date" }, { key: "category", label: "Kategori" }, { key: "description", label: "Deskripsi", type: "textarea" }] }} /></>);
}
