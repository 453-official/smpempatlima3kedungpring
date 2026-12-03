"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SocialAccountRow, SocialStatusBadge, SOCIAL_STATUS_LABELS } from "@/components/school/social";
import { SimulatedBadge } from "@/components/school/common";
import { MOCK_SOCIAL_ACCOUNTS, MOCK_SOCIAL_POSTS } from "@/lib/data/content";
import type { SocialConnectionStatus, SocialPlatformInfo } from "@/types";

const STATUSES = Object.keys(SOCIAL_STATUS_LABELS) as SocialConnectionStatus[];

export default function Page() {
  const [accounts, setAccounts] = useState<SocialPlatformInfo[]>(MOCK_SOCIAL_ACCOUNTS);
  const update = (id: string, patch: Partial<SocialPlatformInfo>) => setAccounts((a) => a.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (id: string, dir: -1 | 1) => {
    const list = [...accounts].sort((a, b) => a.order - b.order); const i = list.findIndex((x) => x.id === id); const j = i + dir;
    if (j < 0 || j >= list.length) return; const order = list[i].order; update(list[i].id, { order: list[j].order }); update(list[j].id, { order });
    setAccounts((a) => [...a].sort((x, y) => x.order - y.order));
  };

  return (<><AdminPageHeader title="Media sosial" description="Pengaturan akun, status koneksi, urutan, konten, & sinkronisasi." action={<SimulatedBadge label="Simulasi Fase 1" />} />
    <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Koneksi aktual, token, & OAuth dikerjakan Fase 2. Status di bawah simulasi. Akun resmi belum dikonfirmasi.</div>
    <Card className="mb-6 border bg-white p-5">
      <h2 className="mb-4 font-bold text-navy-deep">Akun Media Sosial</h2>
      <div className="grid gap-3">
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
      </div>
    </Card>

    {/* Sinkronisasi */}
    <Card className="mb-6 border bg-white p-5">
      <h2 className="mb-3 font-bold text-navy-deep">Sinkronisasi Konten</h2>
      <p className="text-sm text-muted-foreground">Arsitektur siap mengambil postingan terbaru via API resmi / embed resmi, update terjadwal, thumbnail, caption, tanggal, tautan asli. Tanpa scraping. Pada Fase 1 konten simulasi.</p>
      <Button className="mt-3" variant="outline" disabled title="Aktif pada Fase 2">Sinkronkan sekarang (Fase 2)</Button>
    </Card>

    {/* Feed preview */}
    <Card className="border bg-white p-5">
      <h2 className="mb-3 font-bold text-navy-deep">Pratinjau Feed ({MOCK_SOCIAL_POSTS.length} konten simulasi)</h2>
      <ul className="grid gap-2 text-sm">{MOCK_SOCIAL_POSTS.map((p) => <li key={p.id} className="flex items-center gap-2 border-b py-2 last:border-0"><span className="font-medium capitalize">{p.platform}</span><span className="line-clamp-1 text-muted-foreground">{p.caption}</span><span className="ml-auto shrink-0"><SocialStatusBadge status="belum_dikonfigurasi" /></span></li>)}</ul>
    </Card></>);
}
