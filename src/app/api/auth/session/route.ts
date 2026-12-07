import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
export async function GET() {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ user: null, simulated: true });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ user: null });
  const { data: profile } = await sb.from("profiles").select("name,role,active").eq("id", user.id).maybeSingle();
  return NextResponse.json({ user: { id: user.id, email: user.email, emailConfirmed: Boolean(user.email_confirmed_at), name: profile?.name, role: profile?.role, active: profile?.active } });
}
