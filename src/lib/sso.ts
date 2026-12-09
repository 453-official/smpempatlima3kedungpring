import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Token SSO Portal (HMAC-SHA256) — server saja.
 * Dipakai untuk: (1) authorization code alur PKCE, (2) access token JWT
 * yang diverifikasi aplikasi lain (relying party) memakai rahasia bersama
 * SSO_TOKEN_SECRET (fallback kunci service-role Supabase di server).
 */

const b64url = (buf: Buffer): string => buf.toString("base64url");
const fromB64url = (s: string): Buffer => Buffer.from(s, "base64url");

function signingSecret(): string {
  return process.env.SSO_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "smp453-sso-dev-secret";
}

function signRaw(payloadB64: string): string {
  return b64url(createHmac("sha256", signingSecret()).update(payloadB64).digest());
}

/** Tanda tangani payload JSON menjadi token titik-tiga (header.payload.signature). */
export function signSsoToken(payload: Record<string, unknown>, ttlSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body = b64url(Buffer.from(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds })));
  const signature = signRaw(`${header}.${body}`);
  return `${header}.${body}.${signature}`;
}

/** Verifikasi token SSO; mengembalikan payload atau null bila tidak valid/kedaluwarsa. */
export function verifySsoToken<T extends Record<string, unknown> = Record<string, unknown>>(token: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = signRaw(`${header}.${body}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(fromB64url(body).toString("utf8")) as T & { exp?: number };
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
