import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { signSsoToken, verifySsoToken } from "@/lib/sso";
import { appClientId, isSsoEnabled, loadSsoApp } from "@/lib/sso-app";

/**
 * Portal SSO — langkah token: menukar authorization code (+ PKCE verifier)
 * menjadi access token JWT HS256 untuk aplikasi pemohon (relying party).
 */
export async function POST(req: Request) {
  let body: { grant_type?: string; code?: string; client_id?: string; redirect_uri?: string; code_verifier?: string };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  if (!(await isSsoEnabled())) return NextResponse.json({ error: "Login SSO saat ini dinonaktifkan oleh administrator." }, { status: 403 });

  if (body.grant_type !== "authorization_code") return NextResponse.json({ error: "grant_type harus authorization_code." }, { status: 400 });
  const code = String(body.code ?? "");
  const clientId = String(body.client_id ?? "");
  const redirectUri = String(body.redirect_uri ?? "");
  const verifier = String(body.code_verifier ?? "");
  if (!code || !clientId || !redirectUri || !verifier) {
    return NextResponse.json({ error: "code, client_id, redirect_uri, dan code_verifier wajib diisi." }, { status: 400 });
  }

  const payload = verifySsoToken<{ sub?: string; client_id?: string; redirect_uri?: string; code_challenge?: string; scope?: string; purpose?: string }>(code);
  if (!payload || payload.purpose !== "sso-code" || !payload.sub) {
    return NextResponse.json({ error: "Kode tidak valid atau kedaluwarsa." }, { status: 400 });
  }
  if (payload.client_id !== clientId) return NextResponse.json({ error: "client_id tidak cocok dengan kode." }, { status: 400 });
  if (payload.redirect_uri !== redirectUri) return NextResponse.json({ error: "redirect_uri tidak cocok dengan kode." }, { status: 400 });

  const computed = createHash("sha256").update(verifier).digest("base64url");
  if (!payload.code_challenge || computed !== payload.code_challenge) {
    return NextResponse.json({ error: "Verifikasi PKCE gagal." }, { status: 400 });
  }

  const app = await loadSsoApp(clientId);
  if (!app || String(app.status ?? "") !== "terhubung") {
    return NextResponse.json({ error: "Aplikasi tidak ditemukan atau tidak aktif." }, { status: 403 });
  }

  const sb = createAdminSupabase();
  const { data: profile } = sb
    ? await sb.from("profiles").select("name,email,role").eq("id", payload.sub).maybeSingle()
    : { data: null };
  let categories: string[] = [];
  if (sb) {
    const { data: rels } = await sb.from("user_categories").select("category_id").eq("user_id", payload.sub).is("revoked_at", null);
    const ids = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      const { data: cats } = await sb.from("access_categories").select("code").in("id", ids);
      categories = ((cats ?? []) as { code?: string }[]).map((c) => String(c.code ?? "")).filter(Boolean);
    }
  }

  const issuer = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const accessToken = signSsoToken(
    {
      sub: payload.sub,
      email: (profile as { email?: string } | null)?.email ?? null,
      name: (profile as { name?: string } | null)?.name ?? null,
      role: (profile as { role?: string } | null)?.role ?? null,
      categories,
      iss: issuer,
      aud: appClientId(app),
      purpose: "sso-access",
    },
    3600,
  );

  return NextResponse.json({ access_token: accessToken, token_type: "Bearer", expires_in: 3600, scope: payload.scope ?? "openid profile" });
}
