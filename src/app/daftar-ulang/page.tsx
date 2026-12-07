import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck, FileText, Send } from "lucide-react";
import { Container, PageHero, SectionHeading } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DaftarUlangForm } from "@/components/school/daftar-ulang-form";

export const metadata: Metadata = {
  title: "Daftar Ulang Siswa Aktif",
  description: "Formulir daftar ulang siswa aktif SMP Empat Lima 3 Kedungpring: isi data siswa, unggah berkas pendukung bila ada, lalu kirim untuk diverifikasi panitia.",
};

const STEPS = [
  { title: "Isi Formulir", description: "Lengkapi data siswa aktif dan orang tua/wali dengan benar." },
  { title: "Unggah Berkas (Opsional)", description: "Lampirkan berkas pendukung bila diminta panitia (PDF/gambar, maks. 5 MB per berkas)." },
  { title: "Kirim & Simpan Bukti", description: "Kirim formulir dan simpan tangkapan layar bukti pengiriman." },
  { title: "Verifikasi Panitia", description: "Data Anda akan diverifikasi sekolah; status dapat berubah setelah diperiksa." },
];

export default function Page() {
  return (
    <>
      <PageHero
        kicker="Daftar Ulang"
        title="Daftar Ulang Siswa Aktif"
        description="Khusus siswa aktif SMP Empat Lima 3 Kedungpring yang melanjutkan ke tahun pelajaran berikutnya."
        crumbs={[{ label: "Daftar Ulang" }]}
      />
      <Container className="py-12">
        <section aria-label="Alur daftar ulang">
          <SectionHeading kicker="Alur" title="Alur Daftar Ulang" className="mb-6" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Card className="h-full border bg-card p-5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-royal text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="mt-3 font-bold text-navy-deep">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12" aria-label="Formulir daftar ulang" id="form">
          <SectionHeading kicker="Formulir Daftar Ulang" title="Formulir Daftar Ulang Siswa Aktif" description="Isi dengan data siswa aktif yang sebenarnya. Berkas pendukung bersifat opsional." className="mb-5" />
          <Card className="mb-8 flex flex-col items-center gap-4 border-royal/20 bg-royal/5 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-royal/10 text-royal"><FileText className="h-5 w-5" aria-hidden /></span>
              <div>
                <h3 className="font-bold text-navy-deep">Calon peserta didik baru?</h3>
                <p className="text-sm text-muted-foreground">Pendaftar baru menggunakan formulir PPDB, bukan formulir ini.</p>
              </div>
            </div>
            <Button asChild variant="outline"><Link href="/ppdb"><ClipboardCheck className="h-4 w-4" aria-hidden /> Ke Formulir PPDB</Link></Button>
          </Card>
          <Card className="border bg-card p-5 sm:p-6"><DaftarUlangForm /></Card>
        </section>

        <Card className="mt-8 flex flex-wrap items-center gap-3 border bg-cream p-5 text-sm">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
          <span className="inline-flex items-center gap-1.5"><Send className="h-4 w-4 text-royal" aria-hidden /> Setelah menekan kirim, data Anda tersimpan dan menunggu verifikasi panitia. Kendala pengisian dapat disampaikan melalui <Link className="font-semibold text-royal underline" href="/kontak">halaman Kontak</Link>.</span>
        </Card>
      </Container>
    </>
  );
}
