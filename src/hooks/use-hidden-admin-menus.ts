"use client";

import { useEffect, useState } from "react";
import { getJsonSetting } from "@/lib/services/settings-store";

/**
 * Daftar menu dashboard admin yang disembunyikan Super Administrator
 * (tersimpan di site_settings.data.hiddenAdminMenus).
 * Menu tersembunyi tetap ada dan tetap terlindungi: halaman hanya dapat
 * dibuka lewat URL langsung oleh peran yang berhak (middleware + RLS).
 */
export function useHiddenAdminMenus(): string[] {
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    let cancelled = false;
    getJsonSetting<{ hiddenAdminMenus?: string[] }>("site_settings")
      .then(({ data }) => {
        if (!cancelled) setHidden(Array.isArray(data.hiddenAdminMenus) ? data.hiddenAdminMenus.filter((x): x is string => typeof x === "string") : []);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return hidden;
}

/** True bila href termasuk menu yang disembunyikan (persis atau sub-path-nya). */
export function isMenuHidden(href: string, hidden: string[]): boolean {
  return hidden.some((h) => href === h || href.startsWith(h + "/"));
}
