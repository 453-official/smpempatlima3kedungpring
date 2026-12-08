"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SocialAccountRow, SOCIAL_STATUS_LABELS } from "@/components/school/social";
import { MOCK_SOCIAL_ACCOUNTS } from "@/lib/data/content";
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
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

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

  const syncNow = async () => {
    setSyncing(true); setSyncMsg(null); setError(null);
    try {
      const res = await fetch("/api/social/sync", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error || "Gagal menyinkronkan.");
      setSyncMsg(data.message || "Sinkronisasi selesai.");
      // muat ulang status terbaru
      const rows = await listRows<Record<string, unknown>>("social_accounts", { column: "order_idx" });
      if (rows.length) {
        setAccounts(rows.map((r) => ({
          id: String(r.id), platform: (String(r.platform) as SocialPlatformInfo["platform"]) || "lainnya",
          label: String(r.label ?? ""), url: r.url ? String(r.url) : null, username: r.username ? String(r.username) : null,
          enabled: r.enabled !== false, order: Number(r.order_idx ?? 0), showFeed: r.show_feed !== false,
          connectionStatus: (String(r.connection_status) as SocialConnectionStatus) || "belum_dikonfigurasi",
        })).sort((a, b) => a.order - b.order));
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyinkronkan."); }
    finally { setSyncing(false); }
  };

  return (<><AdminPageHeader title="Media sosial" description="Kelola akun resmi sekolah, tautan, dan postingan yang tampil di situs. Tersimpan ke Supabase." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="mb-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">Isi URL akun resmi yang sudah dikonfirmasi, simpan, lalu klik <strong>Sinkronkan sekarang</strong>. Status koneksi diperbarui dari tautan resmi yang terisi. Pengambilan postingan otomatis baru aktif setelah kredensial API resmi tiap platform dikonfigurasi (tanpa scraping); untuk sekarang postingan dikelola lewat daftar “Postingan media sosial” di bawah.</div>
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
      <p className="text-sm text-muted-foreground">Menyinkronkan status akun resmi berdasarkan tautan yang tersimpan. Pengambilan postingan otomatis via API resmi/ embed resmi baru aktif setelah kredensial platform dikonfigurasi (tanpa scraping). Saat ini feed publik membaca postingan dari database.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={syncNow} disabled={syncing || loading}>{syncing ? "Menyinkronkan…" : "Sinkronkan sekarang"}</Button>
        {syncMsg && <span className="text-sm text-emerald-700">{syncMsg}</span>}
      </div>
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

  </>);
}
