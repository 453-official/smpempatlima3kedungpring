import { NextResponse } from "next/server";
import { appClientId, appRedirectUris, isSsoEnabled, loadAllSsoApps } from "@/lib/sso-app";

/** Daftar aplikasi Portal SSO untuk hub /sso (tanpa kredensial apa pun). */
export async function GET() {
  const enabled = await isSsoEnabled();
  const apps = enabled ? await loadAllSsoApps() : [];
  return NextResponse.json({
    enabled,
    apps: apps.map((a) => ({
      id: a.id,
      client_id: appClientId(a),
      name: a.name ?? "Aplikasi",
      kind: a.kind ?? "web",
      status: a.status ?? "segera",
      description: a.config?.description ?? "",
      redirect_uris: appRedirectUris(a),
      url: a.config?.url ?? "",
    })),
  });
}
