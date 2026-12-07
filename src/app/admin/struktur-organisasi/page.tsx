"use client";

import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { orgAdapter, type OrgPositionRow } from "@/lib/services/content-adapters";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Row = OrgPositionRow & Record<string, unknown>;

const EMPTY: OrgPositionRow = { id: "", unit: "", orderIdx: 0 };

const SEED_UNITS = [
  "Waka Kurikulum", "Waka Kesiswaan", "Waka Sarana dan Prasarana", "Tata Usaha",
  "Bidang Keagamaan", "Bidang Kokurikuler", "Bidang Olahraga", "UKS",
];
const SEED: Row[] = SEED_UNITS.map((unit, i) => ({ id: "", unit, orderIdx: i + 1 }));

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="Struktur organisasi"
        description="Kelola unit/bidang, nama pejabat, periode, dan urutannya. Nama yang diisi di sini tampil pada halaman Struktur Organisasi publik; kosongkan nama bila pejabat belum ditetapkan."
      />
      <AdminCrud<Row>
        config={{
          storageKey: "admin.struktur-organisasi",
          seed: SEED,
          titleField: "unit",
          addLabel: "Unit/Bidang",
          newItem: () => ({ ...EMPTY }),
          searchKeys: ["unit", "officerName"],
          adapter: isSupabaseConfigured() ? (orgAdapter as unknown as import("@/components/admin/admin-kit").CrudAdapter<Row>) : undefined,
          columns: [
            { key: "unit", label: "Unit / Bidang" },
            { key: "officerName", label: "Nama pejabat" },
            { key: "periodLabel", label: "Periode" },
            { key: "orderIdx", label: "Urutan" },
          ],
          fields: [
            { key: "unit", label: "Unit / Bidang", required: true, placeholder: "Mis. Waka Kurikulum" },
            { key: "officerName", label: "Nama pejabat", placeholder: "Nama pejabat saat ini (boleh kosong)" },
            { key: "periodLabel", label: "Periode kepengurusan", placeholder: "Mis. 2026/2027" },
            { key: "orderIdx", label: "Urutan", placeholder: "Angka kecil tampil lebih dulu" },
          ],
        }}
      />
    </>
  );
}
