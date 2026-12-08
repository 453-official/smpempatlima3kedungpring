import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { KeyRound, Mail, MessageCircle, RefreshCw, Wrench } from "lucide-react";
import { SITE } from "@/lib/site";
import { getMaintenanceMode, getSchoolProfile } from "@/lib/data/site-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pemeliharaan Website",
  description: `Website ${SITE.name} sedang dalam pemeliharaan. Silakan kembali lagi nanti.`,
  robots: { index: false, follow: false },
};

export default async function MaintenancePage() {
  // Bila mode pemeliharaan sudah dimatikan, kembalikan pengunjung ke beranda.
  if (!(await getMaintenanceMode())) redirect("/");

  const { profile } = await getSchoolProfile().catch(() => ({ profile: null }));
  const whatsapp = profile?.whatsapp?.trim() ?? "";
  const email = profile?.email?.trim() ?? "";

  return (
    <section className="relative overflow-hidden bg-navy-deep text-white">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(135deg,#0a1533_0%,#101e46_45%,#1e4fd6_100%)]" />
      <div aria-hidden className="absolute inset-0 grid-pattern opacity-30" />
      <div aria-hidden className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-royal/40 blur-3xl" />
      <div aria-hidden className="absolute -bottom-28 -right-16 h-96 w-96 rounded-full bg-cyan-soft/20 blur-3xl" />
      <div aria-hidden className="absolute right-[18%] top-16 h-40 w-40 rounded-full bg-orange-soft/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[88vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <span className="grid h-24 w-24 place-items-center overflow-hidden rounded-[1.75rem] bg-white p-2 shadow-2xl shadow-royal/40 ring-1 ring-white/40">
          <Image src="/images/logo-sekolah.png" alt={`Logo ${SITE.name}`} width={80} height={80} className="h-full w-full object-contain" priority />
        </span>

        <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-orange-soft/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-soft ring-1 ring-orange-soft/40">
          <Wrench className="h-3.5 w-3.5 animate-pulse" aria-hidden /> Pemeliharaan Website
        </span>

        <h1 className="mt-5 text-balance text-3xl font-extrabold leading-tight [font-family:var(--font-heading)] sm:text-5xl">
          Website Sedang Dalam Pemeliharaan
        </h1>
        <p className="mt-4 max-w-xl text-balance leading-relaxed text-slate-300 sm:text-lg">
          Kami sedang memperbarui dan meningkatkan website <strong className="text-white">{SITE.name}</strong>.
          Mohon maaf atas ketidaknyamanan ini — silakan kembali lagi nanti.
        </p>

        <div aria-hidden className="mt-8 h-1 w-40 rounded-full bg-gradient-to-r from-royal via-cyan-soft to-orange-soft" />

        {(whatsapp || email) && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
            {whatsapp && (
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-cyan-soft" aria-hidden /> WhatsApp: {whatsapp}
              </span>
            )}
            {email && (
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-cyan-soft" aria-hidden /> {email}
              </span>
            )}
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-soft px-6 py-3 font-bold text-navy-deep shadow-lg shadow-orange-soft/25 transition hover:bg-orange-soft/90 active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden /> Coba Lagi
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
          >
            <KeyRound className="h-4 w-4" aria-hidden /> Masuk Admin
          </Link>
        </div>

        <p className="mt-10 text-xs text-slate-400">
          Terima kasih atas kesabaran Anda. — {SITE.name}
        </p>
      </div>
    </section>
  );
}
