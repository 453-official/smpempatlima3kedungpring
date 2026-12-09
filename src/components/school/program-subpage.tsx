import type { ReactNode } from "react";
import { type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

/**
 * Blok presentasional sub-halaman Program — kartu intro tematik dan ubin daftar
 * bernomor berikon. Murni tampilan: isi dan struktur informasi tidak berubah.
 */

export function ProgramIntro({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <Card className="theme-hero-band relative overflow-hidden border-0 p-5 text-white shadow-xl shadow-navy-deep/20 sm:p-6">
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
      <div className="relative flex gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30">
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <div className="min-w-0 text-[15px] leading-relaxed text-cyan-50/95 [&_a]:font-semibold [&_a]:text-white [&_a]:underline [&_a]:decoration-orange-soft [&_a]:underline-offset-4 [&_strong]:text-white">
          {children}
        </div>
      </div>
    </Card>
  );
}

export function ProgramTileGrid({ items, icon: Icon }: { items: string[]; icon: LucideIcon }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={item}>
          <Card className="group flex h-full items-start gap-3 border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-royal/30 hover:shadow-md">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-royal to-cyan-soft text-white shadow-sm ring-1 ring-royal/20 transition-transform duration-300 group-hover:scale-105">
              <Icon className="h-[18px] w-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-royal/70">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-0.5 block text-sm font-semibold leading-snug text-navy-deep">{item}</span>
            </span>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/** Kepala tabel tematik untuk tabel data sub-halaman program. */
export const PROGRAM_TABLE_HEAD = "bg-navy-deep text-left text-[11px] uppercase tracking-wider text-white";
export const PROGRAM_TABLE_ROW = "border-t transition-colors hover:bg-cream/70";
