"use client";
import { GuruShell } from "./guru-shell"; import { getCurrentGuru } from "@/lib/services/guru-service";
export function GuruShellRoute({ children }: { children: React.ReactNode }) { const g = getCurrentGuru(); return <GuruShell name={g.name} subtitle={`Guru · TP ${g.academicYear}`}>{children}</GuruShell>; }
