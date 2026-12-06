"use client";

import { RefCrud } from "@/components/admin/ref-crud";

export default function Page() {
  return (
    <RefCrud
      table="academic_years"
      title="Tahun ajaran"
      description="Kelola tahun ajaran. Hanya satu yang aktif pada satu waktu — mengaktifkan satu akan menonaktifkan yang lain. Tersimpan ke Supabase."
      orderBy="label"
      searchKeys={["label"]}
      defaults={{ is_active: false }}
      uniqueActiveKey="is_active"
      fields={[
        { key: "label", label: "Label tahun ajaran", placeholder: "2026/2027" },
        { key: "starts_on", label: "Tanggal mulai", type: "date" },
        { key: "ends_on", label: "Tanggal selesai", type: "date" },
        { key: "is_active", label: "Tahun ajaran aktif", type: "checkbox" },
      ]}
    />
  );
}
