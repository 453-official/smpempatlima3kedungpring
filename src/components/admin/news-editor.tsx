"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { createMockCollection, uid } from "@/lib/services/mock-store";
import { NEWS_CATEGORIES } from "@/lib/site";
import { MOCK_NEWS } from "@/lib/data/news";
import type { ContentStatus, NewsArticle } from "@/types";

const store = createMockCollection<NewsArticle>("admin.berita", MOCK_NEWS);

const EMPTY: NewsArticle = {
  id: "", slug: "", title: "", category: NEWS_CATEGORIES[0], publishedAt: "", author: "", summary: "", content: "",
  thumbnail: "", images: [], tags: [], relatedIds: [], status: "draft", createdAt: "", updatedAt: "",
};

export function NewsEditor({ article }: { article?: NewsArticle }) {
  const router = useRouter();
  const [f, setF] = useState<NewsArticle>(article ? { ...article } : { ...EMPTY });
  const set = <K extends keyof NewsArticle>(k: K, v: NewsArticle[K]) => setF((x) => ({ ...x, [k]: v }));
  const [saved, setSaved] = useState<string | null>(null);

  const save = (status?: ContentStatus) => {
    const next: NewsArticle = {
      ...f,
      status: status ?? f.status,
      id: f.id || uid("news"),
      createdAt: f.createdAt || new Date().toISOString(),
      slug: f.slug || f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      publishedAt: (status ?? f.status) === "published" && !f.publishedAt ? new Date().toISOString() : f.publishedAt,
      updatedAt: new Date().toISOString(),
    };
    if (store.list().some((n) => n.id === next.id)) store.update(next.id, next); else store.add(next);
    setSaved(status ?? f.status);
  };

  return (
    <Card className="max-w-3xl border bg-white p-5">
      <div className="grid gap-4">
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Judul *</span><input value={f.title} onChange={(e) => set("title", e.target.value)} required className="rounded-lg border px-3 py-2" /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Kategori</span><select value={f.category} onChange={(e) => set("category", e.target.value)} className="rounded-lg border px-3 py-2">{NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Slug</span><input value={f.slug} onChange={(e) => set("slug", e.target.value)} className="rounded-lg border px-3 py-2" placeholder="otomatis dari judul" /></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Penulis</span><input value={f.author} onChange={(e) => set("author", e.target.value)} className="rounded-lg border px-3 py-2" /></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Tanggal publikasi</span><input type="date" value={f.publishedAt ? f.publishedAt.slice(0, 10) : ""} onChange={(e) => set("publishedAt", e.target.value)} className="rounded-lg border px-3 py-2" /></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Thumbnail (URL)</span><input value={f.thumbnail} onChange={(e) => set("thumbnail", e.target.value)} className="rounded-lg border px-3 py-2" placeholder="/images/…" /></label>
          <label className="grid gap-1.5 text-sm"><span className="font-medium">Tag (pisahkan koma)</span><input value={f.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trim()).filter(Boolean))} className="rounded-lg border px-3 py-2" /></label>
        </div>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Ringkasan</span><textarea value={f.summary} onChange={(e) => set("summary", e.target.value)} rows={2} className="rounded-lg border px-3 py-2" /></label>
        <div><p className="mb-1.5 text-sm font-medium">Isi artikel</p><RichTextEditor value={f.content} onChange={(html) => set("content", html)} /></div>

        {/* status */}
        <div className="flex flex-wrap items-center gap-3 border-t pt-4">
          <label className="flex items-center gap-2 text-sm">Status
            <select value={f.status} onChange={(e) => set("status", e.target.value as ContentStatus)} className="rounded-lg border px-2 py-1.5"><option value="draft">Draft</option><option value="published">Terbit</option><option value="scheduled">Terjadwal</option><option value="archived">Arsip</option></select>
          </label>
          {f.status === "scheduled" && <label className="flex items-center gap-2 text-sm">Jadwal<input type="datetime-local" value={f.scheduledAt ?? ""} onChange={(e) => set("scheduledAt", e.target.value)} className="rounded-lg border px-2 py-1.5" /></label>}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => save("draft")}>Simpan sebagai draft</Button>
          <Button type="button" onClick={() => save("published")}>Publikasikan</Button>
          <Button type="button" variant="outline" onClick={() => save("scheduled")}>Jadwalkan</Button>
          <Button type="button" variant="outline" onClick={() => save("archived")}>Arsipkan</Button>
          <Button type="button" variant="ghost" onClick={() => router.push("/admin/berita")}>Batal</Button>
        </div>
        {saved && <p className="text-sm text-emerald-700">Tersimpan (simulasi) sebagai {saved}.</p>}
      </div>
    </Card>
  );
}
