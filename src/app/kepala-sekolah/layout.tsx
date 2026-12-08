import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Kepala Sekolah", template: "%s | Kepala Sekolah" }, robots: { index: false } };
// Peralihan kategori dari portal ini dilakukan melalui menu profil akun;
// bilah pemilih kategori hanya tersedia di dashboard bersama guru/tenaga kependidikan.
export default function L({ children }: { children: React.ReactNode }) { return <>{children}</>; }
