import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/** Callback OAuth/SSO/magic-link Supabase: tukar code → sesi cookie. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/login";
  if (!code) return NextResponse.redirect(new URL("/login?error=callback", url.origin));

  const sb = await createServerSupabase();
  if (!sb) return NextResponse.redirect(new URL("/login?error=unconfigured", url.origin));

  const { error } = await sb.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/login?error=callback", url.origin));
  return NextResponse.redirect(new URL(next, url.origin));
}
