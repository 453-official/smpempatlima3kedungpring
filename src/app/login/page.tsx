import type { Metadata } from "next";
import { PortalLogin } from "@/components/school/portal-login";
export const metadata: Metadata = { title: "Masuk — Portal Akun Terpadu", description: "Masuk ke akun portal SMP Empat Lima 3 Kedungpring.", robots: { index: false, follow: false } };
export default function Page() { return <PortalLogin />; }
