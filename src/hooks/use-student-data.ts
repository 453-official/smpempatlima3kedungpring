"use client";
import { useCallback, useEffect, useState } from "react";
import type { StudentData } from "@/types/student";
import { fetchStudentData } from "@/lib/services/student-service";

export function useStudentData() {
  const [data, setData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await fetchStudentData()); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat data"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}
