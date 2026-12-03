import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { KOSP } from "@/lib/data/kosp";
export const metadata: Metadata = { title: "Identitas Sekolah" };
const IDENTITAS = [
  ["Nama Sekolah", "SMP EMPAT LIMA 3 KEDUNGPRING"],
  ["Jenjang", "Sekolah Menengah Pertama (SMP)"],
  ["Nama Yayasan", "Yayasan Pendidikan dan Sosial Al-Ma’arif Nurul Huda Majenang"],
  ["Kepala Sekolah", "Drs. H. SAFIUDDIN"],
  ["NPSN", KOSP.npsn],
  ["NISP", KOSP.nisp],
  ["Akreditasi", "[diisi administrator]"],
  ["Kurikulum", "Kurikulum Merdeka (Fase D)"],
  ["Sistem Kelas", "Kelas VII–IX · Fase D"],
  ["Alamat", "Jl. Raya Waduk Gondang"],
  ["Desa/Kelurahan", "Majenang"],
  ["Kecamatan", "Kedungpring"],
  ["Kabupaten", "Lamongan"],
  ["Kode Pos", "62272"],
  ["Provinsi", "Jawa Timur"],
  ["Negara", "Indonesia"],
];
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Identitas Sekolah" crumbs={[{ label: "Profil", href: "/profil" }, { label: "Identitas Sekolah" }]} />
      <Container className="max-w-3xl py-12">
        <Card className="overflow-hidden border bg-card p-0">
          <table className="w-full text-sm">
            <tbody>{IDENTITAS.map(([label, value]) => <tr key={label} className="border-b last:border-0"><th scope="row" className="w-1/3 bg-cream px-4 py-3 text-left font-semibold text-navy-deep">{label}</th><td className="px-4 py-3">{value}</td></tr>)}</tbody>
          </table>
        </Card>
        <p className="mt-3 text-xs text-muted-foreground">NPSN {KOSP.npsn} & NISP {KOSP.nisp} sesuai dokumen KOSP TP {KOSP.academicYear}. Lokasi: Jl. Raya Waduk Gondang, Ds. Majenang, Kec. Kedungpring, Kab. Lamongan, Jawa Timur, Kode Pos 62272. Akreditasi diisi administrator.</p>
      </Container>
    </>
  );
}
