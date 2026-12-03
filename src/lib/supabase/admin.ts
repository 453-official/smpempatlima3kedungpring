import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, isSupabaseAdminConfigured } from "./env";
/** Admin client service-role (SERVER ONLY; bypass RLS untuk job sinkron/admin). Jangan panggil dari client. */
export function createAdminSupabase() { if (!isSupabaseAdminConfigured()) return null; return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } }); }
