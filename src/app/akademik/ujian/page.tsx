import type { Metadata } from "next";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";
export const metadata: Metadata = { title: "Informasi Ujian" };
const JENIS = ["Ujian Tengah Semester (UTS)", "Ujian Akhir Semester (UAS)", "Ujian Sekolah", "Asesmen Kompetensi Minimum (AKM)", "Survei Karakter", "Try Out"];
export default function Page() {
  return (
    <>
      <PageHero kicker="Akademik" title="Informasi Ujian" description="Jadwal, jenis, dan panduan ujian. Rincian resmi dikelola administrator." crumbs={[{ label: "Akademik", href: "/akademik" }, { label: "Informasi Ujian" }]} />
      <Container className="max-w-4xl py-12">
        <Card className="border bg-card p-6">
          <h3 className="font-bold text-navy-deep">Jenis Ujian</h3>
          <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground">{JENIS.map((j) => <li key={j}>{j}</li>)}</ul>
        </Card>
        <Card className="mt-5 border bg-card p-6">
          <h3 className="font-bold text-navy-deep">Panduan Peserta</h3>
          <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground">
            <li>Hadir tepat waktu dengan kartu identitas & perlengkapan.</li><li>Kerjakan sesuai waktu yang ditentukan.</li><li>Jujur dan patuhi aturan ruang ujian.</li>
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Jadwal ujian resmi ditampilkan melalui Pengumuman & Kalender setelah diisi administrator.</p>
        </Card>
      </Container>
    </>
  );
}
