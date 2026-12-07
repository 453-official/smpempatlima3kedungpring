"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, RefreshCw, Star, Trash2, Upload } from "lucide-react";
import { GALLERY_MAIN_CATEGORIES, getGallerySubCategories, normalizeGalleryCategory } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isUuid } from "@/lib/data/news-db";
import { createMockCollection, uid } from "@/lib/services/mock-store";
import { MOCK_ALBUMS, MOCK_PHOTOS } from "@/lib/data/content";
import type { GalleryPhoto } from "@/types";

const STORAGE_KEY = "admin.galeri";
const BUCKET = "media";

type Row = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
const bool = (v: unknown): boolean => v === true || v === "true";
const dateOnly = (v: unknown): string => (typeof v === "string" && v ? v.slice(0, 10) : "");
const statusOf = (v: unknown): GalleryPhoto["status"] => (v === "draft" || v === "scheduled" || v === "archived" || v === "published" ? v : "draft");

/** Kompresi sisi klien: perkecil dimensi maks 1920px agar unggahan ringan di HP. */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 800 * 1024) { bmp.close(); return file; }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) { bmp.close(); return file; }
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } catch { return file; }
}

const photoFromRow = (r: Row): GalleryPhoto => ({
  id: str(r.id),
  src: str(r.url),
  caption: str(r.caption),
  category: str(r.category),
  parentCategory: str(r.parent_category) || undefined,
  academicYear: str(r.academic_year),
  albumId: str(r.album_id) || undefined,
  date: dateOnly(r.date),
  featured: bool(r.featured),
  order: typeof r.order_idx === "number" ? r.order_idx : Number(r.order_idx ?? 0),
  originalName: str(r.original_name) || undefined,
  cropRatio: str(r.crop_ratio) || undefined,
  compressed: bool(r.compressed),
  status: statusOf(r.status),
  createdAt: str(r.created_at),
  updatedAt: str(r.created_at),
});

export function PhotoManager() {
  const configured = isSupabaseConfigured();
  const [collection] = useState(() => createMockCollection<GalleryPhoto>(STORAGE_KEY, MOCK_PHOTOS));
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => (configured ? [] : collection.list().sort((a, b) => a.order - b.order)));
  const [loading, setLoading] = useState(configured);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ file: File; name: string; url: string; caption: string; category: string; parentCategory: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);

  const [albums, setAlbums] = useState<{ id: string; title: string }[]>(MOCK_ALBUMS.map((a) => ({ id: a.id, title: a.title })));

  const refresh = async () => {
    const sb = createClient();
    if (!sb) { setPhotos(collection.list().sort((a, b) => a.order - b.order)); return; }
    const { data: albumRows } = await sb.from("gallery_albums").select("id,title").order("date", { ascending: false });
    if (albumRows?.length) setAlbums((albumRows as Row[]).map((r) => ({ id: str(r.id), title: str(r.title) })));
    const { data, error: err } = await sb.from("gallery_photos").select("*").order("order_idx", { ascending: true });
    if (err) setError(err.message); else setPhotos(((data ?? []) as Row[]).map(photoFromRow));
  };

  useEffect(() => { if (configured) { void refresh().finally(() => setLoading(false)); } }, [configured]);

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    const defaultMain = GALLERY_MAIN_CATEGORIES[0];
    const next = Array.from(files).map((f) => ({ file: f, name: f.name, url: URL.createObjectURL(f), caption: f.name.replace(/\.[^.]+$/, ""), category: getGallerySubCategories(defaultMain)[0] ?? "", parentCategory: defaultMain }));
    setPending((p) => [...p, ...next]);
  };

  const commitPending = async () => {
    setError(null);
    const sb = createClient();
    if (!sb) {
      const maxOrder = Math.max(0, ...photos.map((p) => p.order));
      pending.forEach((p, i) => collection.add({ id: uid("photo"), src: p.url, caption: p.caption, category: p.category, parentCategory: p.parentCategory, academicYear: "2025/2026", date: new Date().toISOString().slice(0, 10), featured: false, order: maxOrder + i + 1, status: "draft", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), originalName: p.name }));
      setPending([]); await refresh(); return;
    }
    setBusy(true);
    try {
      const maxOrder = Math.max(0, ...photos.map((p) => p.order));
      for (let i = 0; i < pending.length; i++) {
        const p = pending[i];
        const uploadFile = await compressImage(p.file);
        const ext = uploadFile.name.includes(".") ? uploadFile.name.split(".").pop()?.toLowerCase() || "jpg" : "jpg";
        const path = `gallery/${new Date().getFullYear()}/${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await sb.storage.from(BUCKET).upload(path, uploadFile, { cacheControl: "3600", upsert: false });
        if (up.error) throw new Error(`Upload gagal (${p.name}): ${up.error.message}`);
        const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
        const row: Record<string, unknown> = { url: pub.publicUrl, storage_path: path, caption: p.caption, category: p.category, parent_category: p.parentCategory || null, academic_year: "2025/2026", date: new Date().toISOString().slice(0, 10), featured: false, order_idx: maxOrder + i + 1, status: "draft", original_name: p.name };
        let ins = await sb.from("gallery_photos").insert(row);
        if (ins.error && /parent_category/.test(ins.error.message)) {
          // Kolom parent_category belum ada (migrasi 0016 belum dijalankan): simpan tanpa kolom itu.
          const { parent_category: _omit, ...rowTanpaParent } = row;
          ins = await sb.from("gallery_photos").insert(rowTanpaParent);
        }
        if (ins.error) throw new Error(ins.error.message);
      }
      setPending([]);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal mengunggah foto."); }
    finally { setBusy(false); }
  };

  const update = async (id: string, patch: Partial<GalleryPhoto>) => {
    setError(null);
    const sb = createClient();
    if (!sb || !isUuid(id)) { collection.update(id, patch); await refresh(); return; }
    const row: Record<string, unknown> = {};
    if (patch.src !== undefined) row.url = patch.src;
    if (patch.originalName !== undefined) row.original_name = patch.originalName;
    if (patch.caption !== undefined) row.caption = patch.caption;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.parentCategory !== undefined) row.parent_category = patch.parentCategory || null;
    if (patch.date !== undefined) row.date = patch.date || null;
    if (patch.albumId !== undefined) row.album_id = patch.albumId || null;
    if (patch.featured !== undefined) row.featured = patch.featured;
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.order !== undefined) row.order_idx = patch.order;
    let { error: err } = await sb.from("gallery_photos").update(row).eq("id", id);
    if (err && /parent_category/.test(err.message) && "parent_category" in row) {
      const { parent_category: _omit, ...rowTanpaParent } = row;
      ({ error: err } = await sb.from("gallery_photos").update(rowTanpaParent).eq("id", id));
    }
    if (err) setError(err.message); else await refresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus foto ini?")) return;
    setError(null);
    const sb = createClient();
    if (!sb || !isUuid(id)) { collection.remove(id); await refresh(); return; }
    const { error: err } = await sb.from("gallery_photos").delete().eq("id", id);
    if (err) setError(err.message); else await refresh();
  };

  const replacePhoto = async (file: File | undefined) => {
    const id = replaceId;
    setReplaceId(null);
    if (!file || !id) return;
    setError(null);
    const sb = createClient();
    if (!sb || !isUuid(id)) { collection.update(id, { src: URL.createObjectURL(file), originalName: file.name }); await refresh(); return; }
    setBusy(true);
    try {
      const uploadFile = await compressImage(file);
      const ext = uploadFile.name.includes(".") ? uploadFile.name.split(".").pop()?.toLowerCase() || "jpg" : "jpg";
      const path = `gallery/replace/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const up = await sb.storage.from(BUCKET).upload(path, uploadFile, { cacheControl: "3600", upsert: false });
      if (up.error) throw new Error(up.error.message);
      const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
      const { error: err } = await sb.from("gallery_photos").update({ url: pub.publicUrl, storage_path: path, original_name: file.name }).eq("id", id);
      if (err) throw new Error(err.message);
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal mengganti foto."); }
    finally { setBusy(false); }
  };

  const move = async (id: string, dir: -1 | 1) => {
    const list = [...photos].sort((a, b) => a.order - b.order);
    const i = list.findIndex((p) => p.id === id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const a = list[i], b = list[j];
    const sb = createClient();
    if (!sb || !isUuid(a.id) || !isUuid(b.id)) { collection.update(a.id, { order: b.order }); collection.update(b.id, { order: a.order }); await refresh(); return; }
    await sb.from("gallery_photos").update({ order_idx: b.order }).eq("id", a.id);
    await sb.from("gallery_photos").update({ order_idx: a.order }).eq("id", b.id);
    await refresh();
  };

  return (
    <div className="grid gap-6">
      {configured ? <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900"><strong>Terhubung Supabase.</strong> Foto diunggah ke Storage bucket <code>media</code> dan tampil di galeri publik setelah diterbitkan.</p> : <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"><strong>Simulasi.</strong> Supabase belum terkonfigurasi; foto hanya lokal di perangkat ini.</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div
        className="rounded-2xl border-2 border-dashed border-royal/30 bg-white p-6 text-center transition-colors hover:border-royal/60"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
      >
        <ImagePlus className="mx-auto h-8 w-8 text-royal" aria-hidden />
        <p className="mt-2 font-semibold text-navy-deep">Upload foto tunggal atau banyak sekaligus</p>
        <p className="mt-1 text-sm text-muted-foreground">{configured ? "Foto disimpan ke Supabase Storage (otomatis diperkecil maks. 1920px). Seret & letakkan file di sini, atau pilih dari HP/komputer. Tambahkan sebagai Draft lalu terbitkan." : "Mode simulasi lokal."}</p>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        <input ref={replaceRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void replacePhoto(e.target.files?.[0]); e.target.value = ""; }} />
        <Button className="mt-4" onClick={() => fileRef.current?.click()} disabled={busy}><Upload className="h-4 w-4" /> Pilih Foto</Button>
      </div>

      {pending.length > 0 && (
        <div className="rounded-2xl border bg-white p-4">
          <h3 className="mb-3 font-bold text-navy-deep">Pratinjau sebelum upload ({pending.length})</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((p, i) => (
              <div key={p.name + i} className="rounded-xl border p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={p.url} alt={p.name} fill sizes="200px" className="object-cover" unoptimized /></div>
                <input value={p.caption} onChange={(e) => setPending((arr) => arr.map((x, idx) => idx === i ? { ...x, caption: e.target.value } : x))} placeholder="Caption" aria-label="Caption" className="mt-2 w-full rounded border px-2 py-1 text-sm" />
                <div className="mt-2 grid gap-1.5">
                  <select value={p.parentCategory} onChange={(e) => setPending((arr) => arr.map((x, idx) => idx === i ? { ...x, parentCategory: e.target.value, category: getGallerySubCategories(e.target.value)[0] ?? "" } : x))} className="w-full rounded border px-2 py-1 text-xs" aria-label="Kategori Utama">{GALLERY_MAIN_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                  <select value={p.category} onChange={(e) => setPending((arr) => arr.map((x, idx) => idx === i ? { ...x, category: e.target.value } : x))} className="w-full rounded border px-2 py-1 text-xs" aria-label="Sub-kategori">{getGallerySubCategories(p.parentCategory).map((c) => <option key={c} value={c}>{c}</option>)}</select>
                </div>
                <button type="button" onClick={() => setPending((arr) => arr.filter((_, idx) => idx !== i))} className="mt-2 text-xs text-red-600 hover:underline">Batalkan</button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setPending([])} disabled={busy}>Batal</Button><Button onClick={commitPending} disabled={busy}>{busy ? "Mengunggah…" : "Tambahkan ke galeri"}</Button></div>
          <p className="mt-2 text-xs text-muted-foreground">Foto ditambahkan sebagai Draft; terbitkan setelah diperiksa.</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? <div className="rounded-xl border bg-white p-6 text-center text-sm text-muted-foreground">Memuat…</div> : photos.length === 0 ? <div className="rounded-xl border bg-white p-6 text-center text-sm text-muted-foreground">Belum ada foto.</div> : photos.map((p) => (
          <div key={p.id} className="rounded-xl border bg-white p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"><Image src={p.src || "/images/gallery.svg"} alt={p.caption || "Foto"} fill sizes="200px" className="object-cover" unoptimized={p.src.startsWith("blob:")} /></div>
            <input value={p.caption} onChange={(e) => setPhotos((arr) => arr.map((x) => x.id === p.id ? { ...x, caption: e.target.value } : x))} onBlur={(e) => update(p.id, { caption: e.target.value })} aria-label="Caption" className="mt-2 w-full rounded border px-2 py-1 text-sm" />
            <div className="mt-2 grid gap-1.5">
              {(() => {
                const norm = normalizeGalleryCategory(p);
                const subs = Array.from(new Set([...getGallerySubCategories(norm.main), ...(norm.sub ? [norm.sub] : []), ...(p.category && p.category !== norm.sub ? [p.category] : [])]));
                return (<>
                  <select value={norm.main} onChange={(e) => update(p.id, { parentCategory: e.target.value, category: getGallerySubCategories(e.target.value)[0] ?? norm.sub })} className="rounded border px-2 py-1 text-xs" aria-label="Kategori Utama">
                    {GALLERY_MAIN_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    {!GALLERY_MAIN_CATEGORIES.includes(norm.main) && <option value={norm.main}>{norm.main}</option>}
                  </select>
                  <select value={norm.sub || p.category} onChange={(e) => update(p.id, { category: e.target.value, parentCategory: norm.main })} className="rounded border px-2 py-1 text-xs" aria-label="Sub-kategori">
                    {subs.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </>);
              })()}
              <select value={p.albumId ?? ""} onChange={(e) => update(p.id, { albumId: e.target.value || undefined })} className="rounded border px-2 py-1 text-xs" aria-label="Album"><option value="">Tanpa album</option>{albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
              <input type="date" value={p.date} onChange={(e) => update(p.id, { date: e.target.value })} className="rounded border px-2 py-1 text-xs" aria-label="Tanggal" />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <Button variant="outline" size="icon" className="h-7 w-7" aria-label="Naikkan urutan" onClick={() => move(p.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
              <Button variant="outline" size="icon" className="h-7 w-7" aria-label="Turunkan urutan" onClick={() => move(p.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
              <Button variant="outline" size="icon" className={`h-7 w-7 ${p.featured ? "bg-orange-soft text-navy-deep" : ""}`} aria-label="Foto unggulan" aria-pressed={p.featured} onClick={() => update(p.id, { featured: !p.featured })}><Star className="h-3.5 w-3.5" /></Button>
              <Button variant="outline" size="icon" className="h-7 w-7" aria-label="Ganti foto" title="Ganti foto" disabled={busy} onClick={() => { setReplaceId(p.id); replaceRef.current?.click(); }}><RefreshCw className="h-3.5 w-3.5" /></Button>
              <select value={p.status} onChange={(e) => update(p.id, { status: e.target.value as GalleryPhoto["status"] })} className="rounded border px-1.5 py-1 text-xs" aria-label="Status publikasi"><option value="draft">Draft</option><option value="published">Terbit</option><option value="scheduled">Terjadwal</option><option value="archived">Arsip</option></select>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label="Hapus" onClick={() => remove(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
