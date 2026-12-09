import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ContentStatus } from "@/types";

export function Container({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props}>
      {children}
    </div>
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
  align = "left",
  className,
}: {
  kicker?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center", className)}>
      {kicker && (
        <p className={cn("mb-3 flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] text-royal", align === "center" && "justify-center")}>
          <span aria-hidden className="h-px w-8 bg-gradient-to-r from-royal via-cyan-soft to-orange-soft" />
          <span className="rounded-full bg-royal/10 px-3 py-1 ring-1 ring-royal/15">{kicker}</span>
          {align === "center" && <span aria-hidden className="h-px w-8 bg-gradient-to-l from-royal via-cyan-soft to-orange-soft" />}
        </p>
      )}
      <h2 className="text-[1.55rem] font-bold leading-tight tracking-tight text-navy-deep sm:text-[2rem]">{title}</h2>
      {description && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
    </div>
  );
}

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm text-muted-foreground", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="inline-flex items-center gap-1 rounded hover:text-royal" aria-label="Beranda">
            <Home className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {item.href ? (
              <Link href={item.href} className="rounded hover:text-royal">{item.label}</Link>
            ) : (
              <span className="font-medium text-foreground" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  kicker,
  title,
  description,
  crumbs,
  image,
}: {
  kicker?: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-br from-navy-deep via-navy to-royal text-white">
      {image && (
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${image})` }}
        />
      )}
      <div aria-hidden className="absolute inset-0 grid-pattern opacity-50" />
      <div aria-hidden className="anim-float-slow absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-soft/20 blur-3xl" />
      <div aria-hidden className="anim-float-slower absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-royal/30 blur-3xl" />
      <Container className="relative py-10 sm:py-14">
        {crumbs && <Breadcrumbs items={crumbs} className="mb-4 text-slate-300 [&_a]:text-slate-300 [&_a:hover]:text-white [&_span]:text-white" />}
        {kicker && (
          <p className="anim-fade-up mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-soft/30 bg-cyan-soft/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyan-soft">
            {kicker}
          </p>
        )}
        <h1 className="anim-fade-up-1 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <span aria-hidden className="mt-4 block h-1 w-24 rounded-full bg-gradient-to-r from-cyan-soft via-royal to-orange-soft" />
        {description && <p className="anim-fade-up-2 mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">{description}</p>}
      </Container>
    </section>
  );
}

const STATUS_META: Record<ContentStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-slate-200 text-slate-700" },
  published: { label: "Terbit", className: "bg-emerald-100 text-emerald-800" },
  scheduled: { label: "Terjadwal", className: "bg-amber-100 text-amber-800" },
  archived: { label: "Arsip", className: "bg-slate-200 text-slate-600" },
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.draft;
  return <Badge className={cn("border-0", meta.className)}>{meta.label}</Badge>;
}

export function SimulatedBadge({ label = "Data contoh" }: { label?: string }) {
  return (
    <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800" title="Data simulasi pengembangan, bukan data resmi sekolah">
      {label}
    </Badge>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
      <p className="font-semibold text-navy-deep">{title}</p>
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Memuat…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border bg-card p-10 text-sm text-muted-foreground">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-royal border-t-transparent" aria-hidden />
      {label}
    </div>
  );
}

export function ErrorState({ title = "Terjadi kesalahan", description, onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
      <p className="font-semibold text-red-800">{title}</p>
      {description && <p className="mt-2 text-sm text-red-700">{description}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-100">
          Coba lagi
        </button>
      )}
    </div>
  );
}
