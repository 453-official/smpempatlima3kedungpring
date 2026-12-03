"use client";
import { useCallback, useEffect, useState } from "react";
import type { KepalaData } from "@/types/kepala-sekolah";
import { fetchKepalaData } from "@/lib/services/kepala-sekolah-service";
export function useKepalaData() { const [data, setData] = useState<KepalaData | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState<string | null>(null); const reload = useCallback(async () => { setLoading(true); setError(null); try { setData(await fetchKepalaData()); } catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat"); } finally { setLoading(false); } }, []); useEffect(() => { reload(); }, [reload]); return { data, loading, error, reload }; }
