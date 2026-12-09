import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Tidak Ada Koneksi", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <section className="relative overflow-hidden bg-navy-deep text-white">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(135deg,#0a1533_0%,#101e46_45%,#1e4fd6_100%)]" />
      <div aria-hidden className="absolute inset-0 grid-pattern opacity-30" />
      <div className="relative mx-auto flex min-h-[80vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-[1.5rem] bg-white p-1.5 shadow-2xl shadow-royal/40 ring-1 ring-white/40">
          <Image src="/images/logo-sekolah.png" alt={`Logo ${SITE.name}`} width={68} height={68} className="h-full w-full object-contain" />
        </span>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-soft/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-soft ring-1 ring-orange-soft/40">
          <WifiOff className="h-3.5 w-3.5" aria-hidden /> Offline
        </span>
        <h1 className="mt-4 text-balance text-3xl font-extrabold leading-tight [font-family:var(--font-heading)]">Tidak Ada Koneksi Internet</h1>
        <p className="mt-3 max-w-md text-balance leading-relaxed text-slate-300">
          Perangkat sedang offline sehingga halaman baru tidak dapat dimuat. Sambungkan kembali internet Anda, lalu tekan tombol di bawah — halaman yang pernah dibuka mungkin masih tersedia dari cache aplikasi.
        </p>
        <Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-soft px-6 py-3 font-bold text-navy-deep shadow-lg shadow-orange-soft/25 transition hover:bg-orange-soft/90 active:scale-[0.98]">
          Coba Muat Ulang Beranda
        </Link>
      </div>
    </section>
  );
}
