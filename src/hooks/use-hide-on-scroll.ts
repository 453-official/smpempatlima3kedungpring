"use client";

import { useEffect, useState } from "react";

/**
 * Sembunyikan navigasi bawah mobile saat pengguna menggulir ke bawah,
 * tampilkan kembali saat menggulir ke atas atau kembali ke dekat puncak halaman.
 */
export function useHideOnScroll(): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (y < 48) setHidden(false);
        else if (y - lastY > 6) setHidden(true);
        else if (lastY - y > 6) setHidden(false);
        lastY = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return hidden;
}
