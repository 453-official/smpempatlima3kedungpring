"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { LayoutGrid, Menu, PanelLeftClose, PanelLeftOpen, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface HybridNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  short?: string;
}

/** Keadaan sidebar kecil/penuh untuk satu panel, menetap di localStorage per kunci. */
export function useHybridNavCollapsed(storageKey: string): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined" && window.localStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  });
  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(storageKey, next ? "1" : "0");
      } catch {
        /* penyimpanan lokal opsional */
      }
      return next;
    });
  }, [storageKey]);
  return [collapsed, toggle];
}

/** Daftar menu sidebar/drawer: berlabel penuh, atau ikon saja saat sidebar diperkecil. */
export function HybridSidebarNav({
  items,
  collapsed = false,
  isActive,
  ariaLabel,
  onNavigate,
  className,
}: {
  items: HybridNavItem[];
  collapsed?: boolean;
  isActive: (href: string) => boolean;
  ariaLabel: string;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <nav aria-label={ariaLabel} className={cn("flex flex-col", className)}>
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={`${item.href}:${item.label}`}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            title={collapsed ? item.label : undefined}
            className={cn(
              "mb-1 flex items-center rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98]",
              collapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3 py-2.5",
              active
                ? "bg-gradient-to-r from-royal to-cyan-soft/70 font-semibold text-white shadow-lg shadow-royal/40"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Tombol perkecil/perluas sidebar (tablet & desktop). */
export function HybridCollapseToggle({
  collapsed,
  onToggle,
  className,
}: {
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={collapsed ? "Perluas navigasi" : "Perkecil navigasi"}
      aria-expanded={!collapsed}
      title={collapsed ? "Perluas navigasi" : "Perkecil navigasi"}
      onClick={onToggle}
      className={cn("hidden md:inline-flex", className)}
    >
      {collapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden /> : <PanelLeftClose className="h-5 w-5" aria-hidden />}
    </Button>
  );
}

/** Tombol hamburger pembuka drawer (mobile & tablet). */
export function HybridDrawerTrigger({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <Button type="button" variant="ghost" size="icon" aria-label="Buka semua menu" onClick={onClick} className={cn("lg:hidden", className)}>
      <Menu className="h-5 w-5" aria-hidden />
    </Button>
  );
}

/** Drawer melayang kiri berisi seluruh menu panel (dipakai mobile & tablet). */
export function HybridDrawer({
  open,
  onOpenChange,
  ariaLabel,
  header,
  items,
  isActive,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ariaLabel: string;
  header: ReactNode;
  items: HybridNavItem[];
  isActive: (href: string) => boolean;
  footer?: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 overflow-y-auto theme-sidebar p-0 text-white">
        <SheetTitle className="sr-only">{ariaLabel}</SheetTitle>
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">{header}</div>
        <HybridSidebarNav items={items} isActive={isActive} ariaLabel={ariaLabel} onNavigate={() => onOpenChange(false)} className="p-3" />
        {footer && <div className="border-t border-white/10 p-3">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}

/**
 * Bottom navigation melayang khusus mobile (<md): maks. 4 pintasan + tombol Menu
 * di tengah yang membuka drawer berisi seluruh menu.
 */
export function HybridBottomNav({
  items,
  isActive,
  open = false,
  menuActive = false,
  onMenu,
  autoHidden = false,
  ariaLabel = "Navigasi bawah",
}: {
  items: HybridNavItem[];
  isActive: (href: string) => boolean;
  open?: boolean;
  /** Halaman aktif berada di dalam drawer (mis. Pengaturan) — nyalakan tombol Menu. */
  menuActive?: boolean;
  onMenu: () => void;
  autoHidden?: boolean;
  ariaLabel?: string;
}) {
  const dockClass = (active: boolean) =>
    cn(
      "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[9px] font-bold leading-none transition-all duration-300",
      active ? "bg-gradient-to-br from-royal to-cyan-soft text-white shadow-md shadow-royal/40" : "text-slate-300 hover:bg-white/10 hover:text-white"
    );
  const renderLink = (item: HybridNavItem) => {
    const Icon = item.icon;
    return (
      <Link key={`${item.href}:${item.label}`} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={dockClass(isActive(item.href))}>
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
        <span className="max-w-full truncate">{item.short ?? item.label}</span>
      </Link>
    );
  };
  return (
    <nav
      aria-label={ariaLabel}
      className={cn("fixed inset-x-2.5 bottom-2 z-40 transition-all duration-300 md:hidden", autoHidden ? "pointer-events-none translate-y-[140%] opacity-0" : "translate-y-0 opacity-100")}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="relative rounded-[1.35rem] bg-navy-deep/95 shadow-2xl shadow-navy-deep/50 ring-1 ring-white/15 backdrop-blur-xl">
        <div aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-soft to-transparent" />
        <div className="flex items-stretch justify-around px-1.5 pb-1.5 pt-2">
          {items.slice(0, 2).map(renderLink)}
          <button type="button" aria-label="Buka semua menu" aria-expanded={open} onClick={onMenu} className={dockClass(open || menuActive)}>
            <LayoutGrid className="h-[18px] w-[18px] shrink-0" aria-hidden />
            <span>Menu</span>
          </button>
          {items.slice(2, 4).map(renderLink)}
        </div>
      </div>
    </nav>
  );
}
