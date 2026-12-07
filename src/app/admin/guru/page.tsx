"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_TEACHERS } from "@/lib/data/content";
import { teacherAdapter } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Teacher } from "@/types";

const EMPTY: Teacher = { id: "", name: "", role: "", subject: "", photo: "", nip: "", email: "" };

export default function Page() {
  return (<><AdminPageHeader title="Data guru" description="Kelola guru & tenaga kependidikan. Tersimpan ke Supabase." />
    <AdminCrud<Teacher & Record<string, unknown>> config={{ storageKey: "admin.guru", seed: MOCK_TEACHERS as (Teacher & Record<string, unknown>)[], titleField: "name", addLabel: "Guru/Staf", newItem: () => ({ ...EMPTY }), searchKeys: ["name", "role", "subject"],
      adapter: isSupabaseConfigured() ? (teacherAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<Teacher & Record<string, unknown>>) : undefined,
      columns: [{ key: "name", label: "Nama" }, { key: "role", label: "Jabatan" }, { key: "subject", label: "Bidang" }],
      fields: [
        { key: "name", label: "Nama", required: true }, { key: "role", label: "Jabatan", required: true }, { key: "subject", label: "Bidang studi" }, { key: "nip", label: "NIP" }, { key: "nuptk", label: "NUPTK (verifikasi registrasi akun)" }, { key: "email", label: "Email", type: "url" }, { key: "photo", label: "Foto (URL)", type: "url" },
      ] }} /></>);
}
