export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_URL ?? "";
// Key publik: sb_publishable_... (DITOLAK token legacy eyJ... per permintaan; tetap support anon).
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON ?? "";
// server-only secret: sb_secret_... (DITOLAK token legacy eyJ... per permintaan)
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? ""; // server-only, JANGAN expose
export function isSupabaseConfigured(): boolean { return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && !isLegacyJwt(SUPABASE_ANON_KEY)); }
export function isSupabaseAdminConfigured(): boolean { return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY && !isLegacyJwt(SUPABASE_SERVICE_ROLE_KEY)); }
/** Reject legacy JWT (eyJ...) tokens sesuai permintaan. */
export function isLegacyJwt(key: string): boolean { return key.startsWith("eyJ"); }