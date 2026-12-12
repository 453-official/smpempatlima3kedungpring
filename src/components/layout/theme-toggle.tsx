"use client";

import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const THEME_STORAGE_KEY = "smp453-theme";
const THEME_EVENT = "smp453-theme-change";

/** Terapkan/mode gelap terang pada <html> dan simpan preferensi di perangkat ini saja. */
export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    /* penyimpanan lokal opsional */
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: dark }));
}

/** State mode gelap bersama untuk semua tombol switch di halaman yang sama. */
export function useThemeDark(): [boolean, () => void] {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains("dark"));
    sync();
    const onEvent = (event: Event) => setDark(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener(THEME_EVENT, onEvent);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(THEME_EVENT, onEvent);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      applyTheme(next);
      return next;
    });
  }, []);
  return [dark, toggle];
}

/** Tombol switch terang/gelap (ikon matahari ↔ bulan) untuk header situs. */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, toggle] = useThemeDark();
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
      title={dark ? "Mode terang" : "Mode gelap"}
      className={cn(className)}
    >
      {dark ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
    </Button>
  );
}
