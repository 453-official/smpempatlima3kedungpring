import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck, FileText, Send } from "lucide-react";
import { Container, PageHero, SectionHeading } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DaftarUlangForm } from "@/components/school/daftar-ulang-form";

export const metadata: Metadata = {
  title: "Daftar Ulang Siswa Aktif",
  description: "Formulir daftar ulang siswa aktif SMP Empat Lima 3 Kedungpring: isi data siswa, unggah minimal 1 berkas pendukung, lalu kirim untuk diverifikasi panitia.",
};

const STEPS = [
  { title: "Isi Formulir", description: "Lengkapi data siswa aktif dan orang tua/wali dengan benar." },
  { title: "Unggah Berkas", description: "Minimal 1 berkas pendukung (PDF/gambar; foto besar otomatis dikompresi oleh web)." },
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
        {/* Alur: rute langkah horizontal ringkas (geser di HP, 4 kolom di desktop) — sama seperti alur PPDB */}
        <section aria-label="Alur daftar ulang">
          <SectionHeading kicker="Alur" title="Alur Daftar Ulang" className="mb-5" />
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
            <ol className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative min-w-[172px] snap-start lg:min-w-0">
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="absolute left-10 top-4 h-0.5 w-[calc(100%-2.25rem)] bg-gradient-to-r from-royal via-cyan-soft to-orange-soft" />
                  )}
                  <div className="relative z-10 flex items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-royal to-cyan-soft text-sm font-black text-white shadow-md shadow-royal/25 ring-4 ring-cream">{i + 1}</span>
                  </div>
                  <Card className="mt-3 h-[calc(100%-2.75rem)] border bg-card p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-royal/30 hover:shadow-md">
                    <h4 className="text-[15px] font-bold leading-snug text-navy-deep">{s.title}</h4>
                    <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{s.description}</p>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-1 text-xs text-muted-foreground lg:hidden">Geser untuk melihat langkah berikutnya.</p>
        </section>

        <section className="mt-12" aria-label="Formulir daftar ulang" id="form">
          <SectionHeading kicker="Formulir Daftar Ulang" title="Formulir Daftar Ulang Siswa Aktif" description="Isi dengan data siswa aktif yang sebenarnya. Minimal 1 berkas pendukung wajib diunggah." className="mb-5" />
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
