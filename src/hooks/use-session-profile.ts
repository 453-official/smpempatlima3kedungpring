"use client";

import { useEffect, useState } from "react";

export interface SessionProfile {
  name?: string;
  role?: string;
  activeCategoryLabel?: string;
  activeCategoryCode?: string;
}

/** Profil sesi login (nama & peran asli dari server) untuk header portal. */
export function useSessionProfile(): SessionProfile | null {
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/category/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.user) setProfile({ name: d.user.name, role: d.user.role, activeCategoryLabel: d.activeCategory?.label, activeCategoryCode: d.activeCategory?.code });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return profile;
}

/** Nama tampilan akun: nama sesi asli > nama data bila bukan placeholder > label peran. */
export function accountDisplayName(sessionName: string | undefined | null, propName: string | undefined | null, fallback: string): string {
  const s = (sessionName ?? "").trim();
  if (s) return s;
  const p = (propName ?? "").trim();
  if (p && !p.startsWith("[")) return p;
  return fallback;
}
