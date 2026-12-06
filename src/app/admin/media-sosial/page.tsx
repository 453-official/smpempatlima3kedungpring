"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SocialAccountRow, SocialStatusBadge, SOCIAL_STATUS_LABELS } from "@/components/school/social";
import { MOCK_SOCIAL_ACCOUNTS, MOCK_SOCIAL_POSTS } from "@/lib/data/content";
import { listRows, saveRows } from "@/lib/services/settings-store";
import { RefCrud } from "@/components/admin/ref-crud";
import type { SocialConnectionStatus, SocialPlatformInfo } from "@/types";

const STATUSES = Object.keys(SOCIAL_STATUS_LABELS) as SocialConnectionStatus[];

export default function Page() {
  const [accounts, setAccounts] = useState<SocialPlatformInfo[]>(MOCK_SOCIAL_ACCOUNTS);
  const [existingIds, setExistingIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listRows<Record<string, unknown>>("social_accounts", { column: "order_idx" }).then((rows) => {
      if (rows.length) {
        setExistingIds(rows.map((r) => String(r.id)));
        setAccounts(rows.map((r) => ({
          id: String(r.id),
          platform: (String(r.platform) as SocialPlatformInfo["platform"]) || "lainnya",
          label: String(r.label ?? ""),
          url: r.url ? String(r.url) : null,
          username: r.username ? String(r.username) : null,
          enabled: r.enabled !== false,
          order: Number(r.order_idx ?? 0),
          showFeed: r.show_feed !== false,
          connectionStatus: (String(r.connection_status) as SocialConnectionStatus) || "belum_dikonfigurasi",
        })).sort((a, b) => a.order - b.order));
      }
    }).finally(() => setLoading(false));
  }, []);

  const update = (id: string, patch: Partial<SocialPlatformInfo>) => setAccounts((a) => a.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (id: string, dir: -1 | 1) => {
    const list = [...accounts].sort((a, b) => a.order - b.order); const i = list.findIndex((x) => x.id === id); const j = i + dir;
    if (j < 0 || j >= list.length) return; const order = list[i].order; update(list[i].id, { order: list[j].order }); update(list[j].id, { order });
  };

  const save = async () => {
    setBusy(true); setSaved(false); setError(null);
    try {
      const sorted = [...accounts].sort((a, b) => a.order - b.order);
      const payload = sorted.map((a, idx) => ({
        id: a.id,
        platform: a.platform,
        label: a.label,
        url: a.url || null,
        username: a.username || null,
        enabled: a.enabled,
        order_idx: idx + 1,
        show_feed: a.showFeed,
        connection_status: a.connectionStatus,
      }));
      await saveRows("social_accounts", payload as unknown as Record<string, unknown>[], existingIds);
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Media sosial" description="Pengaturan akun resmi, status koneksi, urutan, dan tampil feed. Tersimpan ke Supabase." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Koneksi API/OAuth aktual memerlukan kredensial resmi tiap platform dan belum dikonfigurasi. Sinkronisasi feed otomatis belum aktif; postingan contoh pada pratinjau ditandai simulasi.</div>
    <Card className="mb-6 border bg-white p-5">
      <h2 className="mb-4 font-bold text-navy-deep">Akun Media Sosial</h2>
      {loading ? <p className="text-sm text-muted-foreground">Memuat…</p> : <div className="grid gap-3">
        {[...accounts].sort((a, b) => a.order - b.order).map((acc) => (
          <div key={acc.id} className="rounded-xl border p-3">
            <SocialAccountRow account={acc} onToggle={(id, enabled) => update(id, { enabled })} onChange={update} />
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <label className="grid gap-1 text-xs"><span className="font-medium">URL akun resmi</span><input value={acc.url ?? ""} onChange={(e) => update(acc.id, { url: e.target.value || null })} placeholder="https://…" className="rounded-lg border px-2 py-1.5" /></label>
              <label className="grid gap-1 text-xs"><span className="font-medium">Username</span><input value={acc.username ?? ""} onChange={(e) => update(acc.id, { username: e.target.value || null })} placeholder="nama akun" className="rounded-lg border px-2 py-1.5" /></label>
              <label className="grid gap-1 text-xs"><span className="font-medium">Status koneksi</span><select value={acc.connectionStatus} onChange={(e) => update(acc.id, { connectionStatus: e.target.value as SocialConnectionStatus })} className="rounded-lg border px-2 py-1.5">{STATUSES.map((s) => <option key={s} value={s}>{SOCIAL_STATUS_LABELS[s]}</option>)}</select></label>
              <div className="flex flex-col gap-1.5 text-xs">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={acc.showFeed} onChange={(e) => update(acc.id, { showFeed: e.target.checked })} className="h-3.5 w-3.5 accent-royal" />Tampilkan konten</label>
                <div className="flex gap-1"><button type="button" onClick={() => move(acc.id, -1)} className="rounded border px-2 py-1 hover:bg-cream">↑</button><button type="button" onClick={() => move(acc.id, 1)} className="rounded border px-2 py-1 hover:bg-cream">↓</button><span className="self-center">Urutan</span></div>
              </div>
            </div>
          </div>
        ))}
      </div>}
      <div className="mt-4 flex items-center gap-3"><Button onClick={save} disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan akun"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div>
    </Card>

    <Card className="mb-6 border bg-white p-5">
      <h2 className="mb-3 font-bold text-navy-deep">Sinkronisasi Konten</h2>
      <p className="text-sm text-muted-foreground">Arsitektur siap mengambil postingan terbaru via API resmi / embed resmi setelah token platform dikonfigurasi administrator. Tanpa scraping. Saat ini feed publik membaca tabel postingan di database.</p>
      <Button className="mt-3" variant="outline" disabled title="Memerlukan kredensial platform resmi">Sinkronkan sekarang (menunggu kredensial)</Button>
    </Card>

    <div className="mb-6">
      <RefCrud
        hideHeader
        table="social_posts"
        title="Postingan media sosial"
        description="Kelola postingan yang tampil di beranda dan halaman media sosial."
        orderBy="published_at"
        searchKeys={["caption", "author", "platform"]}
        defaults={{ is_simulation: false, type: "image", platform: "instagram" }}
        fields={[
          { key: "platform", label: "Platform", type: "select", options: [
            { value: "instagram", label: "Instagram" }, { value: "facebook", label: "Facebook" },
            { value: "youtube", label: "YouTube" }, { value: "tiktok", label: "TikTok" },
            { value: "whatsapp", label: "WhatsApp" }, { value: "lainnya", label: "Lainnya" },
          ] },
          { key: "author", label: "Penulis/akun" },
          { key: "caption", label: "Caption", placeholder: "Teks postingan" },
          { key: "thumbnail_url", label: "Thumbnail (URL)" },
          { key: "url", label: "Tautan postingan asli" },
          { key: "published_at", label: "Tanggal terbit", type: "date" },
          { key: "type", label: "Jenis", type: "select", options: [{ value: "image", label: "Foto" }, { value: "video", label: "Video" }] },
          { key: "is_simulation", label: "Tandai sebagai simulasi", type: "checkbox" },
        ]}
      />
    </div>

    <Card className="border bg-white p-5">
      <h2 className="mb-3 font-bold text-navy-deep">Pratinjau Feed ({MOCK_SOCIAL_POSTS.length} konten simulasi)</h2>
      <ul className="grid gap-2 text-sm">{MOCK_SOCIAL_POSTS.map((p) => <li key={p.id} className="flex items-center gap-2 border-b py-2 last:border-0"><span className="font-medium capitalize">{p.platform}</span><span className="line-clamp-1 text-muted-foreground">{p.caption}</span><span className="ml-auto shrink-0"><SocialStatusBadge status="belum_dikonfigurasi" /></span></li>)}</ul>
    </Card></>);
}
