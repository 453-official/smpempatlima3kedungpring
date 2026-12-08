import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

/**
 * EditorialCategoryCards — komponen presentasional terisolasi untuk kartu kategori.
 * CSS/SVG saja (tanpa gambar/video eksternal), memakai palet tema situs
 * (navy → royal → cyan, dengan aksen hangat oranye/emas yang digelapkan agar
 * teks putih tetap terbaca). Dapat dipakai ulang di area kategori lain.
 *
 * Tata letak ubin Metro (terinspirasi Windows Phone/Lumia, disesuaikan ke tema):
 * ukuran kartu bervariasi (lebar penuh, setengah, dan besar) dan tersusun rapat
 * mengikuti lebar layar; ukuran huruf & ikon cairan (fluid) dengan clamp()
 * agar tetap terbaca jelas di layar sempit maupun lebar.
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

/**
 * Pola ubin Metro mengikuti jumlah item:
 * - 7 item: HP (4 kolom) 4 / 2+2 / 2+2 / 2+2; desktop (6 kolom) 4+2, 2+2+2, 3+3.
 * - 8 item: HP 4 / 2+2 / 2+2 / 2+2 / 4; desktop 3+3, 2+2+2, 2+2+2.
 * Keduanya rapat tanpa ruang kosong.
 */
function spanFor(i: number, count: number): { cls: string; wide: boolean } {
  if (count === 8) {
    if (i === 0) return { cls: "col-span-4 lg:col-span-3", wide: true };
    if (i === 1) return { cls: "col-span-2 lg:col-span-3", wide: false };
    if (i === count - 1) return { cls: "col-span-4 lg:col-span-2", wide: true };
    return { cls: "col-span-2 lg:col-span-2", wide: false };
  }
  const SPANS = [
    "col-span-4 lg:col-span-4",
    "col-span-2 lg:col-span-2",
    "col-span-2 lg:col-span-2",
    "col-span-2 lg:col-span-2",
    "col-span-2 lg:col-span-2",
    "col-span-2 lg:col-span-3",
    "col-span-2 lg:col-span-3",
  ];
  return { cls: SPANS[i % SPANS.length], wide: i === 0 || i >= 5 };
}

export function EditorialCategoryCards({ items, kicker = "Program" }: { items: EditorialCategoryItem[]; kicker?: string }) {
  return (
    <div className="grid grid-cols-4 gap-2 [grid-auto-flow:dense] sm:gap-3">
      {items.map((item, i) => {
        const Icon = item.icon;
        const number = String(i + 1).padStart(2, "0");
        const { cls: spanCls, wide: isWide } = spanFor(i, items.length);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] text-white shadow-md shadow-navy-deep/15 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy-deep/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 active:scale-[0.98] sm:rounded-[1.4rem] ${spanCls} ${isWide ? "min-h-[148px] sm:min-h-[168px]" : "min-h-[186px] sm:min-h-[208px]"}`}
            style={{ background: TONES[i % TONES.length], padding: "clamp(0.8rem,3vw,1.25rem)" }}
            aria-label={`${item.label} — ${item.description}`}
          >
            {/* Dekorasi geometris CSS */}
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-110" />
            <span aria-hidden className="pointer-events-none absolute -bottom-14 -left-8 h-32 w-32 rounded-full border-[14px] border-white/10 transition-transform duration-500 group-hover:scale-105" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />

            <span className="relative flex items-start justify-between gap-2">
              <span
                className="grid shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"
                style={{ height: "clamp(2.25rem,8vw,2.75rem)", width: "clamp(2.25rem,8vw,2.75rem)" }}
              >
                <Icon style={{ height: "clamp(1.1rem,4vw,1.35rem)", width: "clamp(1.1rem,4vw,1.35rem)" }} aria-hidden />
              </span>
              <span
                className="pt-1 font-semibold uppercase tracking-[0.18em] text-white/70"
                style={{ fontSize: "clamp(0.65rem,2.4vw,0.75rem)" }}
              >
                {number} / {kicker}
              </span>
            </span>

            <span
              className="relative mt-[0.9em] block font-extrabold leading-[1.08] tracking-tight [font-family:var(--font-heading)] line-clamp-2"
              style={{ fontSize: "clamp(1.15rem,5vw,1.75rem)" }}
            >
              {item.label}
            </span>
            <span
              className="relative mt-[0.6em] block flex-1 leading-relaxed text-white/85 line-clamp-3"
              style={{ fontSize: "clamp(0.78rem,3.4vw,0.95rem)" }}
            >
              {item.description}
            </span>

            <span className="relative mt-[0.9em] flex items-center justify-between">
              <span
                className="font-bold uppercase tracking-[0.14em] text-white/75"
                style={{ fontSize: "clamp(0.62rem,2.4vw,0.72rem)" }}
              >
                Buka halaman
              </span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-all duration-300 group-hover:bg-white group-hover:text-navy-deep" aria-hidden>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
