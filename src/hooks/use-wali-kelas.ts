"use client";
import { useCallback, useEffect, useState } from "react";
import type { WaliKelasData } from "@/types/wali-kelas";
import { fetchWaliKelasData } from "@/lib/services/wali-kelas-service";

export function useWaliKelasData() {
  const [data, setData] = useState<WaliKelasData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => { setLoading(true); setError(null); try { setData(await fetchWaliKelasData()); } catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat"); } finally { setLoading(false); } }, []);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}
