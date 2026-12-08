import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

/**
 * EditorialCategoryCards — komponen presentasional terisolasi untuk kartu kategori.
 * CSS/SVG saja (tanpa gambar/video eksternal), memakai palet tema situs
 * (navy → royal → cyan, dengan aksen hangat oranye/emas yang digelapkan agar
 * teks putih tetap terbaca). Dapat dipakai ulang di area kategori lain.
 */
export interface EditorialCategoryItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

/** Variasi latar per posisi — semuanya turunan warna tema situs. */
const TONES = [
  "linear-gradient(140deg,#101e46 0%,#1e4fd6 100%)",
  "linear-gradient(140deg,#1e4fd6 0%,#2b8fd8 100%)",
  "linear-gradient(140deg,#0a1533 0%,#1b3a7a 100%)",
  "linear-gradient(140deg,#7c4a12 0%,#b97a1f 100%)",
] as const;

export function EditorialCategoryCards({ items }: { items: EditorialCategoryItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item, i) => {
        const Icon = item.icon;
        const number = String(i + 1).padStart(2, "0");
        return (
          <Link
            key={item.href}
            href={item.href}
            className="group relative flex h-full min-h-[190px] flex-col overflow-hidden rounded-[1.4rem] p-4 text-white shadow-md shadow-navy-deep/15 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy-deep/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 active:scale-[0.98] sm:min-h-[215px] sm:p-5"
            style={{ background: TONES[i % TONES.length] }}
            aria-label={`${item.label} — ${item.description}`}
          >
            {/* Dekorasi geometris CSS */}
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-110" />
            <span aria-hidden className="pointer-events-none absolute -bottom-14 -left-8 h-32 w-32 rounded-full border-[14px] border-white/10 transition-transform duration-500 group-hover:scale-105" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />

            <span className="relative flex items-start justify-between gap-2">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="pt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                {number} / Program
              </span>
            </span>

            <span className="relative mt-4 block text-xl font-extrabold leading-tight tracking-tight [font-family:var(--font-heading)] line-clamp-2 sm:text-2xl">
              {item.label}
            </span>
            <span className="relative mt-2 block flex-1 text-[13px] leading-relaxed text-white/85 line-clamp-3">
              {item.description}
            </span>

            <span className="relative mt-4 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">Buka halaman</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-all duration-300 group-hover:bg-white group-hover:text-navy-deep" aria-hidden>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
