import { NextResponse } from "next/server";
import { verifySsoToken } from "@/lib/sso";

/** Portal SSO — profil pengguna dari access token (Bearer). */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return NextResponse.json({ error: "Access token wajib disertakan." }, { status: 401 });
  const claims = verifySsoToken<{ sub?: string; email?: string | null; name?: string | null; role?: string | null; categories?: string[]; iss?: string; aud?: string; purpose?: string }>(token);
  if (!claims || claims.purpose !== "sso-access" || !claims.sub) {
    return NextResponse.json({ error: "Access token tidak valid atau kedaluwarsa." }, { status: 401 });
  }
  return NextResponse.json({
    sub: claims.sub,
    email: claims.email ?? null,
    name: claims.name ?? null,
    role: claims.role ?? null,
    categories: claims.categories ?? [],
    iss: claims.iss ?? null,
    aud: claims.aud ?? null,
  });
}
