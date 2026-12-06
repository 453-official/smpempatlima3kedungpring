"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, LayoutGrid, Play, Square, X, Columns3 } from "lucide-react";
import type { GalleryPhoto } from "@/types";
import { GALLERY_CATEGORIES } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "./common";

export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [category, setCategory] = useState("Semua");
  const [year, setYear] = useState("Semua");
  const [layout, setLayout] = useState<"masonry" | "grid">("masonry");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);

  const categories = useMemo(() => ["Semua", ...Array.from(new Set([...GALLERY_CATEGORIES, ...photos.map((p) => p.category)]))], [photos]);
  const years = useMemo(() => ["Semua", ...Array.from(new Set(photos.map((p) => p.academicYear))).sort().reverse()], [photos]);

  const filtered = useMemo(
    () => photos.filter((p) => (category === "Semua" || p.category === category) && (year === "Semua" || p.academicYear === year)).sort((a, b) => a.order - b.order),
    [photos, category, year]
  );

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
      {/* Controls */}
      <div className="mb-5 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Kategori</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Tahun Pelajaran</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
            {years.map((y) => <option key={y} value={y}>{y === "Semua" ? "Semua tahun" : y}</option>)}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <div className="flex rounded-lg border p-0.5" role="group" aria-label="Tata letak">
            <button type="button" aria-pressed={layout === "masonry"} onClick={() => setLayout("masonry")} className={`rounded-md p-2 ${layout === "masonry" ? "bg-royal text-white" : "hover:bg-muted"}`} title="Masonry"><Columns3 className="h-4 w-4" /><span className="sr-only">Masonry</span></button>
            <button type="button" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} className={`rounded-md p-2 ${layout === "grid" ? "bg-royal text-white" : "hover:bg-muted"}`} title="Grid"><LayoutGrid className="h-4 w-4" /><span className="sr-only">Grid</span></button>
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{filtered.length} foto</p>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada foto" description="Coba ubah filter kategori atau tahun pelajaran." />
      ) : layout === "masonry" ? (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {filtered.map((p, i) => <PhotoTile key={p.id} photo={p} onOpen={() => setLightbox(i)} square={false} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p, i) => <PhotoTile key={p.id} photo={p} onOpen={() => setLightbox(i)} square />)}
        </div>
      )}

      {/* Lightbox */}
      {current && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/90" role="dialog" aria-modal="true" aria-label="Pratinjau foto">
          <div className="flex items-center justify-between p-3">
            <span className="text-sm text-white/70">{lightbox! + 1} / {filtered.length}</span>
            <div className="flex items-center gap-2">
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
              <Badge variant="outline" className="border-white/30 text-white/80">{current.category}</Badge>
              <span>{current.academicYear}</span>
              <span>{new Date(current.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoTile({ photo, onOpen, square }: { photo: GalleryPhoto; onOpen: () => void; square: boolean }) {
  return (
    <button type="button" onClick={onOpen} className="group block w-full break-inside-avoid overflow-hidden rounded-xl border bg-muted text-left transition-all hover:shadow-lg">
      <div className={`relative w-full overflow-hidden ${square ? "aspect-square" : "aspect-[4/3]"}`}>
        <Image src={photo.src || "/images/gallery.svg"} alt={photo.caption || "Foto galeri"} fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized={photo.src?.startsWith("blob:")} />
        {photo.featured && <span className="absolute left-2 top-2 rounded-full bg-orange-soft px-2 py-0.5 text-[10px] font-bold text-navy-deep">Unggulan</span>}
      </div>
      <span className="block p-2.5">
        <span className="block truncate text-xs font-medium text-navy-deep">{photo.caption || "Foto kegiatan"}</span>
        <span className="block text-[11px] text-muted-foreground">{photo.category} · {photo.academicYear}</span>
      </span>
    </button>
  );
}
