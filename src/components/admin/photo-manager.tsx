"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2, Upload } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { createMockCollection, uid } from "@/lib/services/mock-store";
import type { GalleryPhoto } from "@/types";
import { MOCK_ALBUMS, MOCK_PHOTOS } from "@/lib/data/content";

const RATIOS = ["1:1", "4:3", "3:2", "16:9", "4:5", "3:4"];
const STORAGE = "admin.galeri";

export function PhotoManager() {
  const [collection] = useState(() => createMockCollection<GalleryPhoto>(STORAGE, MOCK_PHOTOS));
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => collection.list().sort((a, b) => a.order - b.order));
  const [pending, setPending] = useState<{ name: string; url: string; caption: string; category: string; ratio: string; compress: boolean }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const refresh = () => setPhotos(collection.list().sort((a, b) => a.order - b.order));

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).map((f) => ({ name: f.name, url: URL.createObjectURL(f), caption: f.name.replace(/\.[^.]+$/, ""), category: GALLERY_CATEGORIES[0], ratio: "4:3", compress: true }));
    setPending((p) => [...p, ...next]); // Preview sebelum upload
  };

  const setPendingField = (i: number, patch: Partial<(typeof pending)[number]>) => setPending((p) => p.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

  const commitPending = () => {
    const maxOrder = Math.max(0, ...photos.map((p) => p.order));
    pending.forEach((p, i) => {
      collection.add({
        id: uid("photo"), src: p.url, caption: p.caption, category: p.category, academicYear: "2025/2026", date: new Date().toISOString().slice(0, 10),
        featured: false, order: maxOrder + i + 1, status: "draft", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        originalName: p.name, cropRatio: p.ratio, compressed: p.compress,
      });
    });
    setPending([]);
    refresh();
  };

  const update = (id: string, patch: Partial<GalleryPhoto>) => { collection.update(id, patch); refresh(); };
  const remove = (id: string) => { collection.remove(id); refresh(); };
  const move = (id: string, dir: -1 | 1) => {
    const list = collection.list().sort((a, b) => a.order - b.order);
    const i = list.findIndex((p) => p.id === id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const a = list[i], b = list[j];
    collection.update(a.id, { order: b.order }); collection.update(b.id, { order: a.order });
    refresh();
  };

  return (
    <div className="grid gap-6">
      {/* Upload area */}
      <div className="rounded-2xl border-2 border-dashed border-royal/30 bg-white p-6 text-center">
        <ImagePlus className="mx-auto h-8 w-8 text-royal" aria-hidden />
        <p className="mt-2 font-semibold text-navy-deep">Upload foto tunggal atau banyak sekaligus</p>
        <p className="mt-1 text-sm text-muted-foreground">Pratinjau sebelum upload · kompresi · crop rasio · (penyimpanan lokal sementara; Supabase Storage Fase 2)</p>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        <Button className="mt-4" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Pilih Foto</Button>
      </div>

      {/* Pending preview */}
      {pending.length > 0 && (
        <div className="rounded-2xl border bg-white p-4">
          <h3 className="mb-3 font-bold text-navy-deep">Pratinjau sebelum upload ({pending.length})</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((p, i) => (
              <div key={p.name + i} className="rounded-xl border p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={p.url} alt={p.name} fill sizes="200px" className="object-cover" unoptimized /></div>
                <input value={p.caption} onChange={(e) => setPendingField(i, { caption: e.target.value })} placeholder="Caption" aria-label="Caption" className="mt-2 w-full rounded border px-2 py-1 text-sm" />
                <div className="mt-2 grid gap-1.5">
                  <select value={p.category} onChange={(e) => setPendingField(i, { category: e.target.value })} className="rounded border px-2 py-1 text-xs" aria-label="Kategori">{GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                  <div className="flex items-center gap-2"><label className="text-xs">Rasio</label><select value={p.ratio} onChange={(e) => setPendingField(i, { ratio: e.target.value })} className="rounded border px-2 py-1 text-xs" aria-label="Rasio crop">{RATIOS.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
                  <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={p.compress} onChange={(e) => setPendingField(i, { compress: e.target.checked })} className="h-3.5 w-3.5 accent-royal" />Kompresi gambar</label>
                </div>
                <button type="button" onClick={() => setPending((arr) => arr.filter((_, idx) => idx !== i))} className="mt-2 text-xs text-red-600 hover:underline">Batalkan</button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setPending([])}>Batal</Button><Button onClick={commitPending}>Tambahkan ke galeri</Button></div>
          <p className="mt-2 text-xs text-muted-foreground">Foto ditambahkan sebagai Draft; atur kategori/tanggal/album/unggulan & terbitkan di bawah. Crop visual dapat disempurnakan admin.</p>
        </div>
      )}

      {/* Existing photos */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => (
          <div key={p.id} className="rounded-xl border bg-white p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={p.src} alt={p.caption} fill sizes="200px" className="object-cover" unoptimized={p.src.startsWith("blob:")} /></div>
            <input value={p.caption} onChange={(e) => update(p.id, { caption: e.target.value })} aria-label="Caption" className="mt-2 w-full rounded border px-2 py-1 text-sm" />
            <div className="mt-2 grid gap-1.5">
              <select value={p.category} onChange={(e) => update(p.id, { category: e.target.value })} className="rounded border px-2 py-1 text-xs" aria-label="Kategori">{GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
              <div className="flex items-center gap-2"><input type="date" value={p.date} onChange={(e) => update(p.id, { date: e.target.value })} className="flex-1 rounded border px-2 py-1 text-xs" aria-label="Tanggal" /></div>
              <select value={p.albumId ?? ""} onChange={(e) => update(p.id, { albumId: e.target.value || undefined })} className="rounded border px-2 py-1 text-xs" aria-label="Album"><option value="">Tanpa album</option>{MOCK_ALBUMS.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <Button variant="outline" size="icon" className="h-7 w-7" aria-label="Naikkan urutan" onClick={() => move(p.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
              <Button variant="outline" size="icon" className="h-7 w-7" aria-label="Turunkan urutan" onClick={() => move(p.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
              <Button variant="outline" size="icon" className={`h-7 w-7 ${p.featured ? "bg-orange-soft text-navy-deep" : ""}`} aria-label="Foto unggulan" aria-pressed={p.featured} onClick={() => update(p.id, { featured: !p.featured })}><Star className="h-3.5 w-3.5" /></Button>
              <select value={p.status} onChange={(e) => update(p.id, { status: e.target.value as GalleryPhoto["status"] })} className="rounded border px-1.5 py-1 text-xs" aria-label="Status publikasi"><option value="draft">Draft</option><option value="published">Terbit</option><option value="scheduled">Terjadwal</option><option value="archived">Arsip</option></select>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label="Hapus" onClick={() => remove(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
