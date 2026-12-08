"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Columns3, Download, LayoutGrid, Play, Square, X } from "lucide-react";
import type { GalleryPhoto } from "@/types";
import {
  GALLERY_OTHER_MAIN,
  GALLERY_TAXONOMY,
  getGallerySubCategories,
  normalizeGalleryCategory,
  type GalleryTaxonomyEntry,
} from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "./common";

export function Gallery({ photos, taxonomy = GALLERY_TAXONOMY }: { photos: GalleryPhoto[]; taxonomy?: GalleryTaxonomyEntry[] }) {
  const [mainCategory, setMainCategory] = useState("Semua");
  const [subCategory, setSubCategory] = useState("Semua");
  const [year, setYear] = useState("Semua");
  const [layout, setLayout] = useState<"masonry" | "grid">("masonry");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);

  const normalized = useMemo(
    () => photos.map((p) => ({ photo: p, cat: normalizeGalleryCategory(p, taxonomy) })),
    [photos, taxonomy]
  );

  const mainCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const { cat } of normalized) m.set(cat.main, (m.get(cat.main) ?? 0) + 1);
    return m;
  }, [normalized]);

  const mainOptions = useMemo(() => {
    const mains = taxonomy.map((t) => t.main);
    if ((mainCounts.get(GALLERY_OTHER_MAIN) ?? 0) > 0) mains.push(GALLERY_OTHER_MAIN);
    return ["Semua", ...mains];
  }, [mainCounts]);

  const subOptions = useMemo(() => {
    if (mainCategory === "Semua") return [];
    const base = getGallerySubCategories(mainCategory, taxonomy);
    const legacy = Array.from(
      new Set(
        normalized
          .filter(({ cat }) => cat.main === mainCategory && cat.sub && !base.includes(cat.sub))
          .map(({ cat }) => cat.sub)
      )
    );
    return ["Semua", ...base, ...legacy];
  }, [mainCategory, normalized, taxonomy]);

  const years = useMemo(() => ["Semua", ...Array.from(new Set(photos.map((p) => p.academicYear))).sort().reverse()], [photos]);

  const filtered = useMemo(
    () =>
      normalized
        .filter(
          ({ photo: p, cat }) =>
            (mainCategory === "Semua" || cat.main === mainCategory) &&
            (subCategory === "Semua" || cat.sub === subCategory || p.category === subCategory) &&
            (year === "Semua" || p.academicYear === year)
        )
        .map(({ photo }) => photo)
        .sort((a, b) => a.order - b.order),
    [normalized, mainCategory, subCategory, year]
  );

  const pickMain = (m: string) => {
    setMainCategory(m);
    setSubCategory("Semua");
  };

  const close = useCallback(() => { setLightbox(null); setSlideshow(false); }, []);
  const go = useCallback((dir: number) => {
    setLightbox((i) => (i === null ? i : (i + dir + filtered.length) % filtered.length));
  }, [filtered.length]);

  // keyboard navigation + slideshow
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, close, go]);

  useEffect(() => {
    if (!slideshow || lightbox === null) return;
    const t = setInterval(() => go(1), 3000);
    return () => clearInterval(t);
  }, [slideshow, lightbox, go]);

  const current = lightbox !== null ? filtered[lightbox] : null;

  return (
    <div>
      {/* Controls: kategori utama -> sub-kategori (chip, ringan di HP) */}
      <div className="mb-5 rounded-2xl border bg-card p-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-royal">Kategori Utama</p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Kategori utama galeri">
          {mainOptions.map((m) => {
            const active = mainCategory === m;
            const count = m === "Semua" ? photos.length : mainCounts.get(m) ?? 0;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => pickMain(m)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-300 ${
                  active
                    ? "bg-gradient-to-r from-royal to-cyan-soft text-white shadow-md shadow-royal/25"
                    : "border bg-background text-navy-deep hover:border-royal/40 hover:text-royal"
                }`}
              >
                {m}
                <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${active ? "bg-white/25 text-white" : "bg-royal/10 text-royal"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {mainCategory !== "Semua" && (
          <div className="anim-fade-up mt-3 border-t border-dashed pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Sub-kategori · {mainCategory}</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Sub-kategori galeri">
              {subOptions.map((s) => {
                const active = subCategory === s;
                return (
                  <button
                    key={s}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSubCategory(s)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all duration-300 ${
                      active
                        ? "bg-orange-soft text-navy-deep shadow-sm"
                        : "border bg-background text-foreground hover:border-orange-soft hover:text-navy-deep"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-dashed pt-3">
          <label className="grid min-w-[170px] flex-1 gap-1 text-sm sm:max-w-[240px]">
            <span className="font-medium">Tahun Pelajaran</span>
            <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
              {years.map((y) => <option key={y} value={y}>{y === "Semua" ? "Semua tahun" : y}</option>)}
            </select>
          </label>
          <div className="flex rounded-lg border p-0.5" role="group" aria-label="Tata letak">
            <button type="button" aria-pressed={layout === "masonry"} onClick={() => setLayout("masonry")} className={`rounded-md p-2 ${layout === "masonry" ? "bg-royal text-white" : "hover:bg-muted"}`} title="Masonry"><Columns3 className="h-4 w-4" /><span className="sr-only">Masonry</span></button>
            <button type="button" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} className={`rounded-md p-2 ${layout === "grid" ? "bg-royal text-white" : "hover:bg-muted"}`} title="Grid"><LayoutGrid className="h-4 w-4" /><span className="sr-only">Grid</span></button>
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} foto
        {mainCategory !== "Semua" && <> · {mainCategory}{subCategory !== "Semua" && <> · {subCategory}</>}</>}
      </p>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada foto" description="Belum ada foto pada kategori/sub-kategori ini. Coba pilihan lain atau ubah tahun pelajaran." />
      ) : layout === "masonry" ? (
        <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 [&>*]:mb-3">
          {filtered.map((p, i) => <PhotoTile key={p.id} photo={p} onOpen={() => setLightbox(i)} square={false} taxonomy={taxonomy} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p, i) => <PhotoTile key={p.id} photo={p} onOpen={() => setLightbox(i)} square taxonomy={taxonomy} />)}
        </div>
      )}

      {/* Lightbox */}
      {current && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/90" role="dialog" aria-modal="true" aria-label="Pratinjau foto">
          <div className="flex items-center justify-between p-3">
            <span className="text-sm text-white/70">{lightbox! + 1} / {filtered.length}</span>
            <div className="flex items-center gap-2">
              <a href={current.src} download target="_blank" rel="noopener noreferrer" aria-label="Unduh foto" title="Unduh foto" className="grid h-10 w-10 place-items-center rounded-md text-white transition-colors hover:bg-white/10"><Download className="h-5 w-5" aria-hidden /></a>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" aria-label={slideshow ? "Hentikan slideshow" : "Mulai slideshow"} onClick={() => setSlideshow((s) => !s)}>
                {slideshow ? <Square className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" aria-label="Tutup" onClick={close}><X className="h-5 w-5" /></Button>
            </div>
          </div>
          <div className="relative flex-1" onClick={close}>
            <div className="absolute inset-0" onClick={(e) => e.stopPropagation()}>
              <Image src={current.src} alt={current.caption} fill sizes="100vw" className="object-contain" />
            </div>
          </div>
          {filtered.length > 1 && (
            <>
              <button type="button" aria-label="Foto sebelumnya" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" aria-label="Foto berikutnya" onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
          <div className="bg-black/60 p-4 text-white">
            <p className="font-semibold">{current.caption}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/70">
              <Badge variant="outline" className="border-white/30 text-white/80">{normalizeGalleryCategory(current, taxonomy).main}{normalizeGalleryCategory(current, taxonomy).sub ? ` · ${normalizeGalleryCategory(current, taxonomy).sub}` : ""}</Badge>
              <span>{current.academicYear}</span>
              <span>{new Date(current.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoTile({ photo, onOpen, square, taxonomy = GALLERY_TAXONOMY }: { photo: GalleryPhoto; onOpen: () => void; square: boolean; taxonomy?: GalleryTaxonomyEntry[] }) {
  return (
    <button type="button" onClick={onOpen} className="group block w-full break-inside-avoid overflow-hidden rounded-xl border bg-[linear-gradient(180deg,#ffffff,#f3f7ff)] text-left shadow-sm transition-all duration-300 hover:shadow-lg active:scale-[0.98]" aria-label={`Lihat foto: ${photo.caption || "Foto kegiatan"}`}>
      <div className={`relative w-full overflow-hidden ${square ? "aspect-square" : "aspect-[4/3]"}`}>
        <Image src={photo.src || "/images/gallery.svg"} alt={photo.caption || "Foto galeri"} fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized={photo.src?.startsWith("blob:")} />
        {photo.featured && <span className="absolute left-2 top-2 rounded-full bg-[linear-gradient(135deg,#f59e42,#d9a521)] px-2 py-0.5 text-[10px] font-bold text-navy-deep shadow-sm">Unggulan</span>}
      </div>
      <span className="block px-2.5 py-2">
        <span className="block truncate text-xs font-medium text-navy-deep group-hover:text-royal">{photo.caption || "Foto kegiatan"}</span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {(() => { const c = normalizeGalleryCategory(photo, taxonomy); return `${c.sub || photo.category}${photo.academicYear ? ` · ${photo.academicYear}` : ""}`; })()}
        </span>
      </span>
    </button>
  );
}
