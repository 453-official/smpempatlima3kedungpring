"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { accessCategoryAdapter, type AccessCategoryRow } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Row = AccessCategoryRow & Record<string, unknown>;

const EMPTY: AccessCategoryRow = { id: "", code: "", label: "", legacyRole: "viewer", sortOrder: 0, active: true };

const LEGACY_ROLES = ["administrator", "admin_pengelola", "kepala_sekolah", "wali_kelas", "guru", "siswa", "alumni", "viewer"];

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="Kategori akun"
        description="Master kategori akses yang ditetapkan administrator pada akun pengguna (Admin → Verifikasi akun). Kode dipakai sesi login multi-kategori — mengubah kode dapat membuat pilihan kategori tersimpan tidak berlaku lagi. Tersimpan ke Supabase."
      />
      <AdminCrud<Row>
        config={{
          storageKey: "admin.kategori-akun",
          seed: [],
          titleField: "label",
          addLabel: "Kategori",
          newItem: () => ({ ...EMPTY }),
          searchKeys: ["label", "code", "legacyRole"],
          hasStatus: false,
          adapter: isSupabaseConfigured() ? (accessCategoryAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<Row>) : undefined,
          columns: [
            { key: "label", label: "Kategori" },
            { key: "code", label: "Kode" },
            { key: "legacyRole", label: "Peran profil" },
            { key: "dashboardPath", label: "Dashboard" },
            { key: "sortOrder", label: "Urutan" },
            { key: "active", label: "Status", render: (v) => (v === false ? "Nonaktif" : "Aktif") },
          ],
          fields: [
            { key: "code", label: "Kode (huruf besar, tanpa spasi)", required: true, placeholder: "Mis. GURU" },
            { key: "label", label: "Label tampil", required: true, placeholder: "Mis. Guru" },
            { key: "description", label: "Deskripsi", type: "textarea", placeholder: "Keterangan kategori ini" },
            { key: "dashboardPath", label: "Path dashboard", placeholder: "Mis. /guru/dashboard" },
            { key: "legacyRole", label: "Peran profil (legacy_role)", type: "select", options: LEGACY_ROLES, required: true },
            { key: "sortOrder", label: "Urutan", type: "number", placeholder: "10, 20, …" },
            { key: "active", label: "Aktif (dapat dipilih)", type: "checkbox" },
          ],
        }}
      />
    </>
  );
}
