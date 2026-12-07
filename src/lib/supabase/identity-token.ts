import { createHmac, timingSafeEqual } from "node:crypto";
import { SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY } from "./env";

export type MasterRefType = "personnel" | "student" | "alumni";

export interface IdentityTokenPayload {
  t: MasterRefType;
  id: string;
  name: string;
  masked: string;
  group: string;
  exp: number;
}

function secret(): string {
  return SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY || "smp453-dev-secret";
}

export function maskIdentity(v: string): string {
  const d = (v ?? "").replace(/\D/g, "");
  if (d.length <= 4) return "****";
  return `****${d.slice(-4)}`;
}

export function signIdentityToken(p: Omit<IdentityTokenPayload, "exp">): string {
  const payload: IdentityTokenPayload = { ...p, exp: Date.now() + 10 * 60 * 1000 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("hex");
  return `${body}.${sig}`;
}

export function verifyIdentityToken(token: string): IdentityTokenPayload | null {
  try {
    const [body, sig] = token.split(".");
    if (!body || !sig) return null;
    const expected = createHmac("sha256", secret()).update(body).digest("hex");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as IdentityTokenPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}
