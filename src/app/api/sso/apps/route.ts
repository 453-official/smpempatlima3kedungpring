import { NextResponse } from "next/server";
import { appClientId, appRedirectUris, loadAllSsoApps } from "@/lib/sso-app";

/** Daftar aplikasi Portal SSO untuk hub /sso (tanpa kredensial apa pun). */
export async function GET() {
  const apps = await loadAllSsoApps();
  return NextResponse.json({
    apps: apps.map((a) => ({
      id: a.id,
      client_id: appClientId(a),
      name: a.name ?? "Aplikasi",
      kind: a.kind ?? "web",
      status: a.status ?? "segera",
      description: a.config?.description ?? "",
      redirect_uris: appRedirectUris(a),
    })),
  });
}
