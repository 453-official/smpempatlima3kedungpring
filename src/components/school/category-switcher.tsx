"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Layers, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

interface Cat { code: string; label: string; dashboard_path: string; isPrimary?: boolean }
interface MeState { categories: Cat[]; active: Cat | null }

function useMyCategories(): MeState {
  const [state, setState] = useState<MeState>({ categories: [], active: null });
  useEffect(() => {
    let cancelled = false;
    fetch("/api/category/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.user) return;
        setState({ categories: (d.categories ?? []) as Cat[], active: (d.activeCategory ?? null) as Cat | null });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return state;
}

function SwitcherControls({ categories, active }: MeState) {
  const [target, setTarget] = useState<Cat | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!active || categories.length === 0) return null;

  const confirmSwitch = async () => {
    if (!target) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/category/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: target.code }),
      });
      if (!res.ok) throw new Error("gagal");
      window.location.assign(target.dashboard_path);
    } catch {
      setError("Gagal berpindah kategori. Hak akses Anda mungkin baru saja dicabut administrator.");
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-royal/10 px-3 py-1.5 text-xs font-bold text-royal ring-1 ring-royal/20">
          <Layers className="h-3.5 w-3.5" aria-hidden /> {active.label}
        </span>
        {categories.filter((c) => c.code !== active.code).map((c) => (
          <Button key={c.code} type="button" size="sm" variant="outline" className="rounded-full" onClick={() => { setTarget(c); setError(null); }}>
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden /> {c.label}
          </Button>
        ))}
      </div>

      <Dialog open={target !== null} onOpenChange={(o) => { if (!o) setTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Perpindahan Kategori</DialogTitle>
            <DialogDescription>
              Saat ini Anda menggunakan akses sebagai <strong>{active.label}</strong>.
              Anda akan berpindah menggunakan akses sebagai <strong>{target?.label}</strong>.
              Apakah Anda yakin ingin berpindah kategori?
            </DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setTarget(null)}>Batal</Button>
            <Button type="button" disabled={busy} onClick={confirmSwitch}>
              {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memproses…</> : "Ya, Pindah Kategori"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Chip kategori aktif + tombol pindah (untuk header portal). */
export function CategorySwitcher() {
  const state = useMyCategories();
  return <SwitcherControls {...state} />;
}

/** Bilah atas portal: hanya tampil bila pengguna memiliki kategori akses. */
export function PortalCategoryBar() {
  const state = useMyCategories();
  if (!state.active || state.categories.length === 0) return null;
  return (
    <div className="sticky top-0 z-40 border-b border-royal/10 bg-white/90 px-4 py-2 backdrop-blur">
      <SwitcherControls {...state} />
    </div>
  );
}
