"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type SB = NonNullable<ReturnType<typeof createClient>>;

export interface PortalProfile {
  userId: string;
  name: string;
  email: string | null;
  role: string;
  studentId: string | null;
  classId: string | null;
}

/** Profil pengguna login saat ini (Supabase Auth). Null bila simulasi/belum login. */
export async function getPortalProfile(): Promise<PortalProfile | null> {
  if (!isSupabaseConfigured()) return null;
  const sb = createClient();
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: p } = await sb.from("profiles").select("name,role,active,student_id,class_id,master_ref_type,master_ref_id").eq("id", user.id).maybeSingle();
  if (!p || p.active === false) return null;
  // Akun lama yang belum tertaut eksplisit: pakai rujukan data induk hasil verifikasi registrasi.
  const resolvedStudentId = p.student_id ? String(p.student_id)
    : (p.master_ref_type === "student" || p.master_ref_type === "alumni") && p.master_ref_id ? String(p.master_ref_id) : null;
  return {
    userId: user.id,
    name: String(p.name ?? user.email ?? ""),
    email: user.email ?? null,
    role: String(p.role ?? ""),
    studentId: resolvedStudentId,
    classId: p.class_id ? String(p.class_id) : null,
  };
}

export interface AttendanceRecapLike { hadir: number; sakit: number; izin: number; alpa: number }

export function recapAttendance(statuses: Array<string | null | undefined>): AttendanceRecapLike {
  const r: AttendanceRecapLike = { hadir: 0, sakit: 0, izin: 0, alpa: 0 };
  for (const s of statuses) {
    if (s === "hadir") r.hadir += 1;
    else if (s === "sakit") r.sakit += 1;
    else if (s === "izin") r.izin += 1;
    else if (s === "alpa") r.alpa += 1;
  }
  return r;
}

export async function activeAcademicYear(sb: SB): Promise<string> {
  const { data } = await sb.from("academic_years").select("label").eq("is_active", true).limit(1);
  const label = (data ?? [])[0]?.label;
  return label ? String(label) : "";
}

export async function classNameOf(sb: SB, classId: string | null): Promise<string> {
  if (!classId) return "";
  const { data } = await sb.from("classes").select("name").eq("id", classId).maybeSingle();
  return data?.name ? String(data.name) : "";
}

export type { SB };

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** Nama hari ini dalam bahasa Indonesia (Senin..Sabtu). */
export function todayName(): string {
  return DAY_NAMES[new Date().getDay()] ?? "";
}

/** Ubah "HH:MM:SS" dari Postgres menjadi "HH:MM". */
export function hhmm(v: unknown): string {
  const s = typeof v === "string" ? v : "";
  return s.slice(0, 5);
}
