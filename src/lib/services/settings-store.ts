"use client";

import { createClient } from "@/lib/supabase/client";
import { isUuid } from "@/lib/data/news-db";

/** Helper penyimpanan pengaturan Supabase (jsonb & baris tunggal). */

type Json = object;

async function sb() {
  const c = createClient();
  if (!c) throw new Error("Supabase belum dikonfigurasi.");
  return c;
}

export async function getJsonSetting<T extends object>(
  table: "site_settings" | "homepage_settings" | "seo_settings",
  scope?: string,
): Promise<{ id: string | null; data: Partial<T>; maintenanceMode?: boolean }> {
  try {
    const c = await sb();
    let res;
    if (table === "site_settings") res = await c.from(table).select("id,data,maintenance_mode").limit(1);
    else if (table === "seo_settings" && scope) res = await c.from(table).select("id,data").eq("scope", scope).limit(1);
    else res = await c.from(table).select("id,data").limit(1);
    if (res.error) throw res.error;
    const row = (((res.data ?? [])[0] ?? null) as unknown) as Record<string, unknown> | null;
    return {
      id: row ? String(row.id) : null,
      data: (row?.data as Partial<T> | undefined) ?? {},
      maintenanceMode: Boolean(row?.maintenance_mode),
    };
  } catch {
    return { id: null, data: {} };
  }
}

export async function saveJsonSetting<T extends Json>(
  table: "site_settings" | "homepage_settings" | "seo_settings",
  data: T,
  opts?: { id?: string | null; scope?: string; maintenanceMode?: boolean },
): Promise<void> {
  const c = await sb();
  const payload: Record<string, unknown> = { data };
  if (table === "seo_settings" && opts?.scope) payload.scope = opts.scope;
  if (table === "site_settings" && opts?.maintenanceMode !== undefined) payload.maintenance_mode = opts.maintenanceMode;
  if (isUuid(opts?.id ?? "")) {
    const { error } = await c.from(table).update(payload).eq("id", opts!.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await c.from(table).insert(payload);
    if (error) throw new Error(error.message);
  }
}

export async function getFirstRow<T extends object>(table: string): Promise<{ id: string | null; row: T | null }> {
  try {
    const c = await sb();
    const { data, error } = await c.from(table).select("*").limit(1);
    if (error) throw error;
    const row = (data ?? [])[0] as T | undefined;
    return { id: row ? String((row as Record<string, unknown>).id) : null, row: row ?? null };
  } catch {
    return { id: null, row: null };
  }
}

export async function saveFirstRow(table: string, patch: Record<string, unknown>, id: string | null): Promise<void> {
  const c = await sb();
  if (isUuid(id ?? "")) {
    const { error } = await c.from(table).update(patch).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await c.from(table).insert(patch);
    if (error) throw new Error(error.message);
  }
}

export async function listRows<T extends object>(table: string, order?: { column: string; ascending?: boolean }): Promise<T[]> {
  try {
    const c = await sb();
    let q = c.from(table).select("*");
    if (order) q = q.order(order.column, { ascending: order.ascending ?? true });
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as T[];
  } catch {
    return [];
  }
}

/** Simpan daftar baris: upsert tiap baris lalu hapus yang tidak ada lagi. */
export async function saveRows(table: string, rows: Record<string, unknown>[], existingIds: string[] = []): Promise<void> {
  const c = await sb();
  const kept: string[] = [];
  for (const row of rows) {
    const id = typeof row.id === "string" ? row.id : "";
    const payload = { ...row };
    if (isUuid(id)) {
      kept.push(id);
      const { error } = await c.from(table).update(payload).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      delete payload.id;
      const { data, error } = await c.from(table).insert(payload).select("id").single();
      if (error) throw new Error(error.message);
      if (data?.id) kept.push(String(data.id));
    }
  }
  const toDelete = existingIds.filter((id) => !kept.includes(id));
  if (toDelete.length) {
    const { error } = await c.from(table).delete().in("id", toDelete);
    if (error) throw new Error(error.message);
  }
}
