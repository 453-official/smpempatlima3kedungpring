"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import type { AdminUser } from "@/types";
const SEED: AdminUser[] = [
  { id: "u-1", name: "Admin Sekolah", email: "admin@example.invalid", role: "super_admin", active: true },
  { id: "u-2", name: "Operator Sekolah", email: "operator@example.invalid", role: "editor", active: true },
  { id: "u-3", name: "Viewer", email: "viewer@example.invalid", role: "viewer", active: false },
];
export default function Page() {
  return (<><AdminPageHeader title="Manajemen pengguna" description="Kelola pengguna & peran (RBAC disiapkan; autentikasi Fase 2). Email contoh bukan akun resmi." />
    <AdminCrud<AdminUser & Record<string, unknown>> config={{ storageKey: "admin.pengguna", seed: SEED as (AdminUser & Record<string, unknown>)[], titleField: "name", addLabel: "Pengguna", searchKeys: ["name", "email", "role"],
      columns: [{ key: "name", label: "Nama" }, { key: "email", label: "Email" }, { key: "role", label: "Peran" }, { key: "active", label: "Aktif", render: (v) => (v ? "Ya" : "Tidak") }],
      fields: [
        { key: "name", label: "Nama", required: true }, { key: "email", label: "Email", required: true }, { key: "role", label: "Peran", type: "select", options: ["super_admin", "admin", "editor", "viewer"] }, { key: "active", label: "Aktif", type: "checkbox" },
      ] }} />
    <p className="mt-3 text-xs text-muted-foreground">Peran: super_admin / admin / editor / viewer. Hak akses RBAC & autentikasi Supabase dikerjakan Fase 2.</p></>);
}
