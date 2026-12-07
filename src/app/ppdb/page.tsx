import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, ClipboardCheck, ClipboardList, FileText, HelpCircle, MessageCircle, Users } from "lucide-react";
import { Container, PageHero, SectionHeading, SimulatedBadge } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PpdbForm } from "@/components/school/ppdb-form";
import { SITE } from "@/lib/site";
import { getPpdbSettings, getSchoolProfile } from "@/lib/data/site-server";
export const metadata: Metadata = { title: "PPDB", description: "Penerimaan Peserta Didik Baru SMP Empat Lima 3 Kedungpring: informasi, persyaratan, jadwal, alur, kuota, FAQ, dan formulir pendaftaran." };

const REQUIREMENTS = ["Kartu Keluarga", "Akta Kelahiran", "Rapor semester sebelumnya", "Ijazah/SKHUN (jika ada)", "Pas foto", "KTP orang tua/wali", "Surat keterangan sehat (jika ada)"];
const FLOW = [
  { title: "Cek Informasi & Jadwal", description: "Pelajari syarat, jadwal, dan kuota PPDB." },
  { title: "Siapkan Berkas", description: "Lengkapi dokumen persyaratan." },
  { title: "Daftar", description: "Isi formulir / daftar online setelah fitur diaktifkan." },
  { title: "Verifikasi Berkas", description: "Sekolah memverifikasi kelengkapan." },
  { title: "Tes & Wawancara", description: "Mengikuti seleksi sesuai ketentuan." },
  { title: "Pengumuman", description: "Hasil seleksi diumumkan." },
  { title: "Daftar Ulang", description: "Siswa diterima melakukan daftar ulang." },
];
const FAQ = [
  { q: "Apakah PPDB online sudah aktif?", a: "Formulir di halaman ini adalah simulasi frontend. PPDB online akan diaktifkan setelah backend (Fase 2). Tautan resmi dan jadwal diisi administrator." },
  { q: "Berapa kuota penerimaan?", a: "Informasi kuota resmi akan diumumkan melalui halaman ini dan Pengumuman. Kami tidak mencantumkan angka yang belum dikonfirmasi." },
  { q: "Apakah ada jalur khusus?", a: "Rincian jalur dan ketentuan akan diperbarui administrator sesuai kebijakan sekolah." },
  { q: "Dokumen apa yang harus disiapkan?", a: "Lihat daftar persyaratan di atas. Kelengkapan final dikonfirmasi saat verifikasi." },
];

export const dynamic = "force-dynamic";

export default async function Page() {
  const [{ settings }, { profile }] = await Promise.all([getPpdbSettings(), getSchoolProfile()]);
  const requirements = settings?.requirements?.length ? settings.requirements : REQUIREMENTS;
  const flow = settings?.flow?.length ? settings.flow : FLOW;
  const faq = settings?.faq?.length ? settings.faq : FAQ;
  return (
    <>
      <PageHero kicker="PPDB" title="Penerimaan Peserta Didik Baru (PPDB)" description={`Informasi pendaftaran ${SITE.name}. Konten dan jadwal dikelola administrator.`} crumbs={[{ label: "PPDB" }]} image="/images/students.svg" />
      <Container className="py-12">
        {!settings && <div className="mb-6"><SimulatedBadge label="Informasi contoh — jadwal & kuota resmi diisi administrator" /></div>}

        <div className="grid gap-5 md:grid-cols-3">
          <Card className="border bg-card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-royal/10 text-royal"><CalendarDays className="h-5 w-5" aria-hidden /></span><h3 className="mt-3 font-bold text-navy-deep">Jadwal</h3><p className="mt-1.5 text-sm text-muted-foreground">Jadwal PPDB{settings?.academicYear ? ` TP ${settings.academicYear}` : ""} resmi akan diumumkan. Lihat <a className="text-royal underline" href="/pengumuman">Pengumuman</a>.</p></Card>
          <Card className="border bg-card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-royal/10 text-royal"><Users className="h-5 w-5" aria-hidden /></span><h3 className="mt-3 font-bold text-navy-deep">Kuota</h3><p className="mt-1.5 text-sm text-muted-foreground">{settings?.quotaNote || "Informasi kuota resmi diisi administrator; tidak dicantumkan angka yang belum dikonfirmasi."}</p></Card>
          <Card className="border bg-card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-royal/10 text-royal"><FileText className="h-5 w-5" aria-hidden /></span><h3 className="mt-3 font-bold text-navy-deep">Persyaratan</h3><p className="mt-1.5 text-sm text-muted-foreground">{requirements.length} dokumen. Lihat daftar lengkap di bawah.</p></Card>
        </div>

        {/* Alur */}
        <section className="mt-12" aria-label="Alur pendaftaran">
          <SectionHeading kicker="Alur" title="Alur Pendaftaran" className="mb-6" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((f, i) => (
              <li key={f.title}><Card className="border bg-card p-5 h-full"><span className="grid h-8 w-8 place-items-center rounded-full bg-royal text-sm font-bold text-white">{i + 1}</span><h4 className="mt-3 font-bold text-navy-deep">{f.title}</h4><p className="mt-1 text-sm text-muted-foreground">{f.description}</p></Card></li>
            ))}
          </ol>
        </section>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Persyaratan */}
          <section aria-label="Persyaratan pendaftaran">
            <SectionHeading kicker="Syarat" title="Persyaratan" className="mb-5" />
            <Card className="border bg-card p-5"><ul className="grid gap-2.5">{requirements.map((r) => <li key={r} className="flex items-center gap-2.5 text-sm"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{r}</li>)}</ul></Card>
          </section>
          {/* FAQ */}
          <section aria-label="FAQ PPDB">
            <SectionHeading kicker="FAQ" title="Pertanyaan Umum" className="mb-5" />
            <Accordion multiple={false} className="w-full">
              {faq.map((f, i) => <AccordionItem key={i} value={`faq-${i}`}><AccordionTrigger><span className="flex items-center gap-2 text-left"><HelpCircle className="h-4 w-4 shrink-0 text-royal" aria-hidden />{f.q}</span></AccordionTrigger><AccordionContent className="text-muted-foreground">{f.a}</AccordionContent></AccordionItem>)}
            </Accordion>
          </section>
        </div>

        {/* CTA + formulir */}
        <section className="mt-12" aria-label="Pendaftaran" id="daftar">
          <Card className="mb-8 flex flex-col items-center gap-4 border-royal/20 bg-royal/5 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div><h3 className="font-bold text-navy-deep">Tombol pendaftaran</h3><p className="text-sm text-muted-foreground">Tautan pendaftaran resmi diisi administrator. Formulir di bawah tersimpan ke basis data sekolah.</p></div>
            {settings?.registrationUrl ? (<Button asChild size="lg" className="bg-orange-soft text-navy-deep hover:bg-orange-soft/90"><a href={settings.registrationUrl} target="_blank" rel="noreferrer"><ClipboardList className="h-4 w-4" /> Daftar Sekarang</a></Button>) : (<Button size="lg" className="bg-orange-soft text-navy-deep hover:bg-orange-soft/90" disabled title="Tautan pendaftaran resmi akan diumumkan administrator"><ClipboardList className="h-4 w-4" /> Pendaftaran Segera Dibuka</Button>)}
          </Card>

          <SectionHeading kicker="Formulir PPDB" title="Struktur Formulir Pendaftaran" description="Formulir pendaftaran calon peserta didik; data tersimpan ke basis data sekolah." className="mb-5" />
          <Card className="border bg-card p-5 sm:p-6"><PpdbForm /></Card>
        </section>

        <Card className="mt-8 flex flex-wrap items-center gap-3 border bg-royal/5 p-5 text-sm">
          <ClipboardCheck className="h-5 w-5 text-royal" aria-hidden />
          <span>Siswa aktif yang akan melanjutkan ke tahun pelajaran berikutnya melakukan <a className="font-semibold text-royal underline" href="/daftar-ulang">daftar ulang di sini</a>.</span>
        </Card>

        {/* Kontak */}
        <Card className="mt-4 flex flex-wrap items-center gap-3 border bg-cream p-5 text-sm">
          <MessageCircle className="h-5 w-5 text-royal" aria-hidden />
          <span>Kontak PPDB: {settings?.contactNote || profile.whatsapp || SITE.contact.whatsapp || <em className="text-muted-foreground">[nomor WhatsApp resmi diisi administrator]</em>}. Lihat <a className="text-royal underline" href="/kontak">Kontak</a>.</span>
        </Card>
      </Container>
    </>
  );
}
