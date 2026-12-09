import { createAdminSupabase } from "@/lib/supabase/admin";

/** Baris aplikasi terhubung (connected_apps) untuk Portal SSO. */
export interface SsoAppConfig {
  client_id?: string;
  url?: string;
  description?: string;
  redirect_uris?: string[];
}

export type SsoAppRow = { id: string; name: string | null; kind: string | null; status: string | null; config: SsoAppConfig | null };

export function appClientId(app: SsoAppRow): string {
  return String(app.config?.client_id ?? app.id);
}

export function appRedirectUris(app: SsoAppRow): string[] {
  const fromConfig = Array.isArray(app.config?.redirect_uris) ? app.config!.redirect_uris! : [];
  const url = app.config?.url ? [String(app.config.url)] : [];
  return [...new Set([...fromConfig, ...url].map((u) => String(u).trim()).filter(Boolean))];
}

export async function loadSsoApp(clientId: string): Promise<SsoAppRow | null> {
  const sb = createAdminSupabase();
  if (!sb) return null;
  const { data } = await sb.from("connected_apps").select("id,name,kind,status,config");
  for (const row of ((data ?? []) as unknown as SsoAppRow[])) {
    if (appClientId(row) === clientId || row.id === clientId) return row;
  }
  return null;
}

export async function loadAllSsoApps(): Promise<SsoAppRow[]> {
  const sb = createAdminSupabase();
  if (!sb) return [];
  const { data } = await sb.from("connected_apps").select("id,name,kind,status,config").order("name", { ascending: true });
  return ((data ?? []) as unknown as SsoAppRow[]);
}
