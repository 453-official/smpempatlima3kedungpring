import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Kepala Sekolah", template: "%s | Kepala Sekolah" }, robots: { index: false } };
export default function L({ children }: { children: React.ReactNode }) { return children; }
