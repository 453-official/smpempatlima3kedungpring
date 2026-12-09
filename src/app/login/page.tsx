import type { Metadata } from "next";
import { PortalLogin } from "@/components/school/portal-login";
import { SITE } from "@/lib/site";
import { isSsoEnabled, loadAllSsoApps } from "@/lib/sso-app";
export const metadata: Metadata = { title: "Masuk — Portal Akun Terpadu", description: "Masuk ke akun portal SMP Empat Lima 3 Kedungpring.", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const [ssoEnabled, dbApps] = await Promise.all([
    isSsoEnabled().catch(() => true),
    loadAllSsoApps().catch(() => []),
  ]);
  const apps = [
    { name: `${SITE.shortName} — Website & CMS`, description: "Situs resmi & dashboard sekolah", status: "terhubung" as const },
    ...dbApps.map((a) => ({
      name: a.name ?? "Aplikasi sekolah",
      description: a.config?.description || a.kind || "Aplikasi sekolah terhubung",
      status: (a.status === "terhubung" ? "terhubung" : "segera") as "terhubung" | "segera",
    })),
  ];
  return <PortalLogin apps={apps} ssoEnabled={ssoEnabled} />;
}
