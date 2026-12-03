"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/lib/site";
import type { NavItem } from "@/types";

let _id = 0;
const withIds = (items: NavItem[], prefix = "n"): NavItem[] => items.map((i) => ({ ...i, id: i.id ?? `${prefix}-${_id++}`, children: i.children ? withIds(i.children, prefix + "-c") : undefined }));

export default function Page() {
  const [items, setItems] = useState<NavItem[]>(() => withIds(JSON.parse(JSON.stringify(NAV_ITEMS)) as NavItem[])); const [saved, setSaved] = useState(false);
  const update = (id: string, patch: Partial<NavItem>) => setItems((arr) => arr.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const add = () => setItems((arr) => [...arr, { id: `n-${_id++}`, label: "Menu baru", href: "/", enabled: true, order: arr.length + 1 }]);
  const remove = (id: string) => setItems((arr) => arr.filter((i) => i.id !== id));
  return (<><AdminPageHeader title="Menu navigasi" description="Kelola menu navigasi utama (simulasi)." action={<Button size="sm" onClick={add}>+ Menu</Button>} />
    <Card className="max-w-3xl border bg-white p-5">
      <div className="grid gap-2">
        {items.map((i) => <div key={i.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center">
          <input value={i.label} onChange={(e) => update(i.id!, { label: e.target.value })} aria-label="Label menu" className="rounded border px-2 py-1.5 text-sm" />
          <input value={i.href} onChange={(e) => update(i.id!, { href: e.target.value })} aria-label="Tautan" className="rounded border px-2 py-1.5 text-sm" />
          <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={i.enabled ?? true} onChange={(e) => update(i.id!, { enabled: e.target.checked })} className="h-3.5 w-3.5 accent-royal" />Aktif</label>
          <button type="button" onClick={() => remove(i.id!)} className="text-sm text-red-600 hover:underline">Hapus</button>
        </div>)}
      </div>
      <div className="mt-4 flex items-center gap-3"><Button onClick={() => setSaved(true)}>Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </Card></>);
}
