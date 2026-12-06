"use client";

import { useEffect, useState } from "react";
import { RefCrud, type RefField } from "@/components/admin/ref-crud";
import { createClient } from "@/lib/supabase/client";

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function Page() {
  const [classOptions, setClassOptions] = useState<{ value: string; label: string }[]>([]);
  const [teacherOptions, setTeacherOptions] = useState<{ value: string; label: string }[]>([]);
  const [yearOptions, setYearOptions] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      if (!sb) return;
      const [{ data: classes }, { data: teachers }, { data: years }] = await Promise.all([
        sb.from("classes").select("id,name").order("name", { ascending: true }),
        sb.from("teachers").select("id,name").order("name", { ascending: true }),
        sb.from("academic_years").select("id,label").order("label", { ascending: false }),
      ]);
      setClassOptions(((classes ?? []) as { id: string; name: string }[]).map((c) => ({ value: c.id, label: c.name })));
      setTeacherOptions(((teachers ?? []) as { id: string; name: string }[]).map((t) => ({ value: t.id, label: t.name })));
      setYearOptions(((years ?? []) as { id: string; label: string }[]).map((y) => ({ value: y.id, label: y.label })));
    })();
  }, []);

  const fields: RefField[] = [
    { key: "class_id", label: "Kelas", type: "select", options: classOptions },
    { key: "subject", label: "Mata pelajaran", placeholder: "Matematika" },
    { key: "teacher_id", label: "Guru pengajar", type: "select", options: teacherOptions },
    { key: "day", label: "Hari", type: "select", options: DAYS.map((d) => ({ value: d, label: d })) },
    { key: "start_time", label: "Jam mulai (HH:MM)", placeholder: "07:30" },
    { key: "end_time", label: "Jam selesai (HH:MM)", placeholder: "09:00" },
    { key: "room", label: "Ruang", placeholder: "Ruang 7A" },
    { key: "academic_year_id", label: "Tahun ajaran", type: "select", options: yearOptions },
  ];

  return (
    <RefCrud
      table="class_schedules"
      title="Jadwal pelajaran"
      description="Kelola jadwal per kelas. Jadwal hari ini tampil di portal siswa, dan jadwal mengajar di portal guru. Tersimpan ke Supabase."
      orderBy="day"
      searchKeys={["subject", "day", "room"]}
      fields={fields}
    />
  );
}
