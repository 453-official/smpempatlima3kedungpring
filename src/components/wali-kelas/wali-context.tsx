"use client";
import { createContext, useContext } from "react";
import type { WaliKelasData } from "@/types/wali-kelas";
interface Ctx { data: WaliKelasData | null; loading: boolean; error: string | null; reload: () => void; }
const WaliContext = createContext<Ctx>({ data: null, loading: true, error: null, reload: () => {} });
export const WaliProvider = WaliContext.Provider;
export function useWali() { return useContext(WaliContext); }
