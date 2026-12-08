import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Wali Kelas", template: "%s | Wali Kelas" }, robots: { index: false } };
// Peralihan kategori dari portal ini dilakukan melalui menu profil akun;
// bilah pemilih kategori hanya tersedia di dashboard bersama guru/tenaga kependidikan.
export default function WaliLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
