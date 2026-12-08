import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Portal Guru", template: "%s | Portal Guru" }, robots: { index: false } };
// Pengalih kategori kini berupa tombol ringkas di header/sidebar portal
// (CategorySwitchButton) — bilah kategori penuh di atas layar dihapus agar tidak mengganggu.
export default function L({ children }: { children: React.ReactNode }) { return <>{children}</>; }
