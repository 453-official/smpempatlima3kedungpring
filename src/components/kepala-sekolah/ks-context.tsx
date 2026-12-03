"use client";
import { createContext, useContext } from "react";
import type { KepalaData } from "@/types/kepala-sekolah";
interface Ctx { data: KepalaData | null; loading: boolean; error: string | null; reload: () => void; }
const C = createContext<Ctx>({ data: null, loading: true, error: null, reload: () => {} });
export const KsProvider = C.Provider; export function useKs() { return useContext(C); }
