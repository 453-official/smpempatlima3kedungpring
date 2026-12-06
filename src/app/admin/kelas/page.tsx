"use client";

import { useEffect, useState } from "react";
import { RefCrud, type RefField } from "@/components/admin/ref-crud";
import { createClient } from "@/lib/supabase/client";

export default function Page() {
  const [yearOptions, setYearOptions] = useState<{ value: string; label: string }[]>([]);
  const [teacherOptions, setTeacherOptions] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      if (!sb) return;
      const [{ data: years }, { data: teachers }] = await Promise.all([
        sb.from("academic_years").select("id,label").order("label", { ascending: false }),
        sb.from("teachers").select("id,name").order("name", { ascending: true }),
      ]);
      setYearOptions(((years ?? []) as { id: string; label: string }[]).map((y) => ({ value: y.id, label: y.label })));
      setTeacherOptions(((teachers ?? []) as { id: string; name: string }[]).map((t) => ({ value: t.id, label: t.name })));
    })();
  }, []);

  const fields: RefField[] = [
    { key: "name", label: "Nama kelas/rombel", placeholder: "VII-A" },
    { key: "grade", label: "Tingkat", placeholder: "VII" },
    { key: "academic_year_id", label: "Tahun ajaran", type: "select", options: yearOptions },
    { key: "homeroom_teacher_id", label: "Wali kelas (guru)", type: "select", options: teacherOptions },
    { key: "capacity", label: "Kapasitas", type: "number", placeholder: "32" },
  ];

  return (
    <RefCrud
      table="classes"
      title="Kelas & rombel"
      description="Kelola kelas/rombel beserta wali kelasnya. Data ini mengisi portal siswa, wali kelas, dan guru. Tersimpan ke Supabase."
      orderBy="name"
      searchKeys={["name", "grade"]}
      fields={fields}
    />
  );
}
