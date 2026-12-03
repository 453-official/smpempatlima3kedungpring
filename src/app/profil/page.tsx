import Link from "next/link";
import { History, IdCard, Target, ScrollText, MessageSquareQuote, Network, Users, Building2, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { Container, PageHero } from "@/components/school/common";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Profil Sekolah", description: `Profil ${SITE.name}: sejarah, identitas, visi misi, tujuan pendidikan, struktur organisasi, guru, dan fasilitas.` };

const SUBPAGES = [
  { label: "Sejarah Sekolah", href: "/profil/sejarah", icon: History, desc: "Perjalanan dan latar belakang sekolah." },
  { label: "Identitas Sekolah", href: "/profil/identitas", icon: IdCard, desc: "Data identitas dan naungan yayasan." },
  { label: "Visi dan Misi", href: "/profil/visi-misi", icon: Target, desc: "Arah dan komitmen pendidikan." },
  { label: "Tujuan Pendidikan", href: "/profil/tujuan-pendidikan", icon: ScrollText, desc: "Tujuan yang ingin dicapai." },
  { label: "Sambutan Kepala Sekolah", href: "/profil/sambutan-kepala-sekolah", icon: MessageSquareQuote, desc: `Kata sambutan ${SITE.principal}.` },
  { label: "Struktur Organisasi", href: "/profil/struktur-organisasi", icon: Network, desc: "Susunan kepemimpinan sekolah." },
  { label: "Guru Tetap Yayasan (GTY)", href: "/profil/guru", icon: Users, desc: "Daftar guru tetap yayasan." },
  { label: "Fasilitas Sekolah", href: "/profil/fasilitas", icon: Building2, desc: "Sarana dan prasarana pembelajaran." },
];

export default function ProfilPage() {
  return (
    <>
      <PageHero kicker="Profil Sekolah" title={SITE.name} description="Mengenal identitas, sejarah, visi misi, dan susunan sekolah." crumbs={[{ label: "Profil" }]} image="/images/foto-sekolah.jpg" />
      <Container className="py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUBPAGES.map((s) => (
            <Card key={s.href} className="group border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
              <Link href={s.href} className="flex h-full flex-col p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal/10 text-royal"><s.icon className="h-5 w-5" aria-hidden /></span>
                <h2 className="mt-4 font-bold text-navy-deep group-hover:text-royal">{s.label}</h2>
                <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">Buka <ArrowRight className="h-4 w-4" /></span>
              </Link>
            </Card>
          ))}
        </div>
      </Container>
    </>
  );
}
