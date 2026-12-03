"use client";
import { createContext, useContext } from "react";
import type { StudentData } from "@/types/student";

interface Ctx { data: StudentData | null; loading: boolean; error: string | null; reload: () => void; }
const StudentContext = createContext<Ctx>({ data: null, loading: true, error: null, reload: () => {} });
export const StudentProvider = StudentContext.Provider;
export function useStudent() { return useContext(StudentContext); }
