"use client";

import { useEffect, useState } from "react";
import { Megaphone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { getJsonSetting } from "@/lib/services/settings-store";
import { DEFAULT_GLOBAL_NOTICE, noticeStorageKey, type GlobalNotice } from "@/lib/global-notice";

/**
 * Popup notifikasi untuk SELURUH akun yang sedang login (semua peran/kategori).
 * Isi dikendalikan Super Administrator di Admin → Pengaturan Website.
 * Pengunjung yang belum login tidak melihat popup ini.
 */
export function GlobalNoticePopup() {
  const pathname = usePathname();
  const suppressed = Boolean(pathname?.startsWith("/admin/mfa-challenge") || pathname?.includes("/login") || pathname?.startsWith("/reset-password"));
  const [notice, setNotice] = useState<GlobalNotice | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (suppressed) return;
    let cancelled = false;
    (async () => {
      try {
        const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
        const sessionJson = (await sessionRes.json().catch(() => ({}))) as { user?: { id?: string } | null };
        if (cancelled || !sessionJson.user) return;
        const { data } = await getJsonSetting<{ globalNotice?: Partial<GlobalNotice> }>("site_settings");
        const loaded: GlobalNotice = { ...DEFAULT_GLOBAL_NOTICE, ...(data.globalNotice ?? {}) };
        if (cancelled || !loaded.enabled || !loaded.body.trim()) return;
        let dismissed = false;
        try { dismissed = window.localStorage.getItem(noticeStorageKey(loaded)) === "1"; } catch { /* abaikan */ }
        if (dismissed) return;
        setNotice(loaded);
        setVisible(true);
      } catch { /* popup bersifat opsional */ }
    })();
    return () => { cancelled = true; };
  }, []);

  if (suppressed || !visible || !notice) return null;

  const dismiss = () => {
    try { window.localStorage.setItem(noticeStorageKey(notice), "1"); } catch { /* abaikan */ }
    setVisible(false);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="global-notice-title">
      <button type="button" aria-label="Tutup notifikasi" onClick={dismiss} className="absolute inset-0 bg-navy-deep/60 backdrop-blur-[2px]" />
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-navy-deep/40">
        <div aria-hidden className="h-1.5 bg-gradient-to-r from-royal via-cyan-soft to-orange-soft" />
        <div className="p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-royal/10 text-royal"><Megaphone className="h-5 w-5" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <h2 id="global-notice-title" className="text-lg font-extrabold leading-snug text-navy-deep [font-family:var(--font-heading)]">
                {notice.title.trim() || "Pemberitahuan Sekolah"}
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{notice.body}</p>
            </div>
            <button type="button" onClick={dismiss} aria-label="Tutup notifikasi" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-cream hover:text-navy-deep">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <button type="button" onClick={dismiss} className="mt-5 w-full rounded-xl bg-royal px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-royal/90 active:scale-[0.98]">
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
