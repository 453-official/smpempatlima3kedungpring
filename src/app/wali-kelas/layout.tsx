import { PortalCategoryBar } from "@/components/school/category-switcher";
import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Wali Kelas", template: "%s | Wali Kelas" }, robots: { index: false } };
export default function WaliLayout({ children }: { children: React.ReactNode }) { return (<><PortalCategoryBar />{children}</>); }
