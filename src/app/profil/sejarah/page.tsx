import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
export const metadata: Metadata = { title: "Sejarah Sekolah" };
export default function Page() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title="Sejarah Sekolah" crumbs={[{ label: "Profil", href: "/profil" }, { label: "Sejarah Sekolah" }]} />
      <Container className="prose prose-slate max-w-3xl py-12">
        <div dangerouslySetInnerHTML={{ __html: `<p>SMP Empat Lima 3 Kedungpring adalah Sekolah Menengah Pertama di Majenang, Kecamatan Kedungpring, Kabupaten Lamongan, Jawa Timur. Sekolah ini berada di bawah naungan <strong>Yayasan Pendidikan dan Sosial Al-Ma'arif Nurul Huda Majenang</strong>, sebuah lembaga pendidikan yang berkomitmen memajukan pendidikan berlandaskan nilai religius.</p><p><em>Catatan: rincian historis (tahun berdiri, narasi perjalanan, dan data-data resmi) belum diisi administrator dan akan dilengkapi melalui dashboard. Kami tidak mencantumkan angka atau fakta yang belum dapat diverifikasi.</em></p>` }} />
      </Container>
    </>
  );
}
