"use client";

import { useEffect, useState } from "react";
import { RefCrud, type RefField } from "@/components/admin/ref-crud";
import { createClient } from "@/lib/supabase/client";

export default function Page() {
  const [classOptions, setClassOptions] = useState<{ value: string; label: string }[]>([]);
  const [yearOptions, setYearOptions] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      if (!sb) return;
      const [{ data: classes }, { data: years }] = await Promise.all([
        sb.from("classes").select("id,name").order("name", { ascending: true }),
        sb.from("academic_years").select("id,label").order("label", { ascending: false }),
      ]);
      setClassOptions(((classes ?? []) as { id: string; name: string }[]).map((c) => ({ value: c.id, label: c.name })));
      setYearOptions(((years ?? []) as { id: string; label: string }[]).map((y) => ({ value: y.id, label: y.label })));
    })();
  }, []);

  const fields: RefField[] = [
    { key: "name", label: "Nama siswa" },
    { key: "nis", label: "NIS" },
    { key: "nisn", label: "NISN" },
    { key: "gender", label: "Jenis kelamin", type: "select", options: [{ value: "Laki-laki", label: "Laki-laki" }, { value: "Perempuan", label: "Perempuan" }] },
    { key: "class_id", label: "Kelas", type: "select", options: classOptions },
    { key: "academic_year_id", label: "Tahun ajaran", type: "select", options: yearOptions },
    { key: "photo_url", label: "Foto (URL)" },
    { key: "student_status", label: "Status siswa", type: "select", options: [{ value: "aktif", label: "Aktif" }, { value: "alumni", label: "Alumni" }, { value: "nonaktif", label: "Nonaktif" }] },
    { key: "active", label: "Siswa aktif", type: "checkbox" },
  ];

  return (
    <RefCrud
      table="students"
      title="Data siswa"
      description="Kelola data siswa beserta kelasnya. Siswa yang terdata langsung berstatus aktif dan riwayatnya (kehadiran, tugas, nilai) tercatat atas namanya — sekalipun akun loginnya belum dibuat. Saat akunnya disetujui, riwayat itu otomatis melekat. Tersimpan ke Supabase."
      orderBy="name"
      searchKeys={["name", "nis", "nisn"]}
      defaults={{ active: true }}
      fields={fields}
    />
  );
}
