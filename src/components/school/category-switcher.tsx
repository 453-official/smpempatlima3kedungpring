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
/** @deprecated Diganti CategorySwitchButton yang ringkas di header/sidebar agar tidak menutupi layar. */
export function PortalCategoryBar() {
  const state = useMyCategories();
  if (!state.active || state.categories.length === 0) return null;
  return (
    <div className="sticky top-0 z-40 border-b border-royal/10 bg-white/90 px-4 py-2 backdrop-blur">
      <SwitcherControls {...state} />
    </div>
  );
}

/**
 * Tombol ringkas pengalih kategori (satu chip di header/sidebar) — membuka dialog
 * daftar kategori dengan konfirmasi, menggantikan bilah kategori penuh di atas layar.
 */
export function CategorySwitchButton({ className = "" }: { className?: string }) {
  const { categories, active } = useMyCategories();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Cat | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!active || categories.length === 0) return null;
  if (categories.length === 1) {
    return (
      <span className={`inline-flex max-w-[160px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white ${className}`}>
        <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="truncate">{active.label}</span>
      </span>
    );
  }

  const confirmSwitch = async () => {
    if (!pending) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/category/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: pending.code }),
      });
      if (!res.ok) throw new Error("gagal");
      window.location.assign(pending.dashboard_path);
    } catch {
      setError("Gagal berpindah kategori. Hak akses Anda mungkin baru saja dicabut administrator.");
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); setPending(null); setError(null); }}
        className={`inline-flex max-w-[170px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20 ${className}`}
        aria-label={`Kategori aktif: ${active.label}. Ketuk untuk berpindah kategori.`}
      >
        <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="truncate">{active.label}</span>
      </button>

      <Dialog open={open} onOpenChange={(o) => { if (!o) { setOpen(false); setPending(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ganti Kategori Akses</DialogTitle>
            <DialogDescription>
              Saat ini Anda menggunakan akses sebagai <strong>{active.label}</strong>. Pilih kategori lain untuk berpindah — Anda akan diminta konfirmasi.
            </DialogDescription>
          </DialogHeader>
          <div className="grid max-h-[45vh] gap-2 overflow-y-auto">
            {categories.map((c) => {
              const isActive = c.code === active.code;
              const isPending = pending?.code === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  disabled={isActive || busy}
                  onClick={() => { setPending(c); setError(null); }}
                  aria-pressed={isPending}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${isActive ? "border-royal/40 bg-royal/10 text-royal" : isPending ? "border-royal bg-royal/5 text-navy-deep" : "border-slate-200 text-navy-deep hover:border-royal/40 hover:text-royal"}`}
                >
                  <span>{c.label}{isActive && <span className="ml-2 text-xs font-medium text-muted-foreground">(aktif)</span>}</span>
                  {isPending && <span className="text-xs font-bold text-royal">Terpilih</span>}
                </button>
              );
            })}
          </div>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => { setOpen(false); setPending(null); }}>Batal</Button>
            <Button type="button" disabled={busy || !pending} onClick={confirmSwitch}>
              {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memproses…</> : pending ? `Ya, Pindah ke ${pending.label}` : "Pilih kategori dulu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
