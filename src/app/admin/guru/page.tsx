import { AdminPageHeader, AdminCrud } from "@/components/admin/admin-kit";
import { MOCK_TEACHERS } from "@/lib/data/content";
import type { Teacher } from "@/types";
export default function Page() {
  return (<><AdminPageHeader title="Data guru" description="Kelola guru & tenaga kependidikan." />
    <AdminCrud<Teacher & Record<string, unknown>> config={{ storageKey: "admin.guru", seed: MOCK_TEACHERS as (Teacher & Record<string, unknown>)[], titleField: "name", addLabel: "Guru/Staf", searchKeys: ["name", "role", "subject"],
      columns: [{ key: "name", label: "Nama" }, { key: "role", label: "Jabatan" }, { key: "subject", label: "Bidang" }],
      fields: [
        { key: "name", label: "Nama", required: true }, { key: "role", label: "Jabatan", required: true }, { key: "subject", label: "Bidang studi" }, { key: "nip", label: "NIP" }, { key: "email", label: "Email", type: "url" }, { key: "photo", label: "Foto (URL)", type: "url" },
      ] }} /></>);
}
