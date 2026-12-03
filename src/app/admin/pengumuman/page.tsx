"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { ANNOUNCEMENT_TYPES } from "@/lib/site";
import { MOCK_ANNOUNCEMENTS } from "@/lib/data/content";
import type { Announcement } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Pengumuman" description="Kelola pengumuman, prioritas, masa berlaku, status." />
    <AdminCrud<Announcement & Record<string, unknown>> config={{ storageKey: "admin.pengumuman", seed: MOCK_ANNOUNCEMENTS as (Announcement & Record<string, unknown>)[], titleField: "title", addLabel: "Pengumuman", hasStatus: true, searchKeys: ["title", "type"],
      columns: [{ key: "title", label: "Judul" }, { key: "type", label: "Jenis" }, { key: "priority", label: "Prioritas", render: (v) => v ? "Ya" : "—" }, { key: "endsAt", label: "Berlaku s/d" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "type", label: "Jenis", type: "select", options: ANNOUNCEMENT_TYPES }, { key: "content", label: "Isi", type: "textarea", required: true },
        { key: "priority", label: "Pengumuman prioritas", type: "checkbox" }, { key: "startsAt", label: "Mulai berlaku", type: "date" }, { key: "endsAt", label: "Berlaku s/d", type: "date" }, { key: "publishedAt", label: "Tanggal publikasi", type: "date" },
      ] }} /></>);
}
