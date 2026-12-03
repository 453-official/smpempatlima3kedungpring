import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Portal Guru", template: "%s | Portal Guru" }, robots: { index: false } };
export default function L({ children }: { children: React.ReactNode }) { return children; }
