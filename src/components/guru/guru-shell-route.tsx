"use client";
import { GuruShell } from "./guru-shell";
import { getCurrentGuru } from "@/lib/services/guru-service";
import { useSessionProfile } from "@/hooks/use-session-profile";

export function GuruShellRoute({ children }: { children: React.ReactNode }) {
  const g = getCurrentGuru();
  const session = useSessionProfile();
  // Dashboard guru bersama: label peran mengikuti kategori aktif pengguna
  // (Guru Mapel, Waka Kurikulum, Waka Kesiswaan, Kepala TU, dst.).
  const roleLabel = session?.activeCategoryLabel ?? "Guru";
  return <GuruShell name={g.name} subtitle={`${roleLabel} · TP ${g.academicYear}`}>{children}</GuruShell>;
}
