"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { ANNOUNCEMENT_TYPES } from "@/lib/site";
import { MOCK_ANNOUNCEMENTS } from "@/lib/data/content";
import { announcementAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Announcement } from "@/types";

const EMPTY: Announcement = {
  id: "", title: "", type: ANNOUNCEMENT_TYPES[0], content: "", priority: false,
  publishedAt: "", status: "draft", createdAt: "", updatedAt: "",
};

export default function Page() {
  return (<><AdminPageHeader title="Pengumuman" description="Kelola pengumuman, prioritas, masa berlaku, status. Tersimpan ke Supabase." />
    <AdminCrud<Announcement & Record<string, unknown>> config={{ storageKey: "admin.pengumuman", seed: MOCK_ANNOUNCEMENTS as (Announcement & Record<string, unknown>)[], titleField: "title", addLabel: "Pengumuman", hasStatus: true, newItem: () => ({ ...EMPTY }), searchKeys: ["title", "type"],
      adapter: isSupabaseConfigured() ? (announcementAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<Announcement & Record<string, unknown>>) : undefined,
      columns: [{ key: "title", label: "Judul" }, { key: "type", label: "Jenis" }, { key: "priority", label: "Prioritas", render: (v) => v ? "Ya" : "—" }, { key: "endsAt", label: "Berlaku s/d" }],
      fields: [
        { key: "title", label: "Judul", required: true }, { key: "type", label: "Jenis", type: "select", options: ANNOUNCEMENT_TYPES }, { key: "content", label: "Isi", type: "textarea", required: true },
        { key: "priority", label: "Pengumuman prioritas", type: "checkbox" }, { key: "startsAt", label: "Mulai berlaku", type: "date" }, { key: "endsAt", label: "Berlaku s/d", type: "date" }, { key: "publishedAt", label: "Tanggal publikasi", type: "date" },
      ] }} /></>);
}
