export interface TimelineItem { year: string; title: string; description?: string; }

export function Timeline({ items, title }: { items: TimelineItem[]; title?: string }) {
  return (
    <figure className="w-full" aria-label={title}>
      {title && <figcaption className="mb-4 text-sm font-semibold text-navy-deep">{title}</figcaption>}
      <ol className="relative grid gap-5 before:absolute before:left-[15px] before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-gradient-to-b before:from-royal before:to-cyan-soft md:before:left-1/2 md:before:-translate-x-1/2">
        {items.map((it, i) => (
          <li key={`${it.year}-${it.title}`} className="relative pl-10 md:grid md:grid-cols-2 md:gap-8 md:pl-0">
            <span className="absolute left-0 top-1 z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-royal bg-white text-[10px] font-bold text-royal md:left-1/2 md:-translate-x-1/2" aria-hidden>{i + 1}</span>
            <div className={`rounded-xl border bg-card p-4 shadow-sm ${i % 2 === 0 ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}>
              <p className="text-sm font-bold text-royal">{it.year}</p>
              <p className="font-semibold text-navy-deep">{it.title}</p>
              {it.description && <p className="mt-1 text-sm text-muted-foreground">{it.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
