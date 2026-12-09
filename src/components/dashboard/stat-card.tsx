import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type StatTone = "royal" | "orange" | "emerald" | "amber" | "sky" | "red";

const TONE_BAR: Record<StatTone, string> = {
  royal: "from-royal via-cyan-soft to-cyan-soft/40",
  orange: "from-orange-soft via-gold to-gold/40",
  emerald: "from-emerald-500 via-teal-400 to-cyan-soft/50",
  amber: "from-amber-400 via-orange-soft to-gold/50",
  sky: "from-sky-500 via-cyan-soft to-royal/60",
  red: "from-red-500 via-orange-soft to-gold/50",
};

const TONE_TILE: Record<StatTone, string> = {
  royal: "bg-gradient-to-br from-royal to-cyan-soft shadow-royal/30",
  orange: "bg-gradient-to-br from-orange-soft to-gold shadow-orange-soft/40",
  emerald: "bg-gradient-to-br from-emerald-500 to-teal-400 shadow-emerald-500/30",
  amber: "bg-gradient-to-br from-amber-400 to-orange-soft shadow-amber-400/40",
  sky: "bg-gradient-to-br from-sky-500 to-cyan-soft shadow-sky-500/30",
  red: "bg-gradient-to-br from-red-500 to-orange-soft shadow-red-500/30",
};

/** Kartu statistik dashboard bertema situs: bilah gradasi atas, ikon bergradasi, efek angkat saat disentuh. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  tone = "royal",
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
  tone?: StatTone;
}) {
  const inner = (
    <>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", TONE_BAR[tone])} />
      <div className="flex items-center justify-between gap-2">
        <span className={cn("grid h-9 w-9 place-items-center rounded-lg text-white shadow-md", TONE_TILE[tone])}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        {href && <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-royal" aria-hidden />}
      </div>
      <p className="mt-2 text-2xl font-extrabold leading-none text-navy-deep">{value}</p>
      <p className="mt-1 text-[13px] font-medium text-muted-foreground">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </>
  );
  const cls = "group relative h-full overflow-hidden rounded-2xl border bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy-deep/15";
  const card = <Card className={cls}>{inner}</Card>;
  return href ? (
    <Link href={href} className="block h-full rounded-2xl" aria-label={`${label}: ${value}`}>{card}</Link>
  ) : card;
}
