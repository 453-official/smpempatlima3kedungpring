"use client";

import { useEffect, useRef } from "react";

interface TurnstileApi {
  render: (el: HTMLElement, opts: { sitekey: string; callback?: (token: string) => void; "expired-callback"?: () => void; "error-callback"?: () => void }) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
}

declare global {
  interface Window { turnstile?: TurnstileApi }
}

export function turnstileEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

/**
 * Widget CAPTCHA Cloudflare Turnstile. Token diteruskan ke Supabase Auth
 * (options.captchaToken) dan diverifikasi server-side oleh Supabase.
 * `resetSignal` berubah -> widget dirender ulang (token lama sudah terpakai).
 */
export function TurnstileWidget({ onToken, resetSignal = 0 }: { onToken: (token: string | null) => void; resetSignal?: number }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    const render = () => {
      if (cancelled || !window.turnstile || !hostRef.current) return;
      if (widgetIdRef.current) {
        try { window.turnstile.remove(widgetIdRef.current); } catch { /* abaikan */ }
        widgetIdRef.current = null;
      }
      hostRef.current.innerHTML = "";
      widgetIdRef.current = window.turnstile.render(hostRef.current, {
        sitekey: siteKey,
        callback: (token: string) => onToken(token),
        "expired-callback": () => onToken(null),
        "error-callback": () => onToken(null),
      });
    };
    if (window.turnstile) {
      render();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]');
      if (existing) {
        const t = setInterval(() => { if (window.turnstile) { clearInterval(t); render(); } }, 100);
        window.setTimeout(() => clearInterval(t), 8000);
      } else {
        const s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.async = true;
        s.defer = true;
        s.onload = render;
        document.head.appendChild(s);
      }
    }
    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current); } catch { /* abaikan */ }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, onToken, resetSignal]);

  if (!siteKey) return null;
  return <div ref={hostRef} className="flex justify-center py-1" aria-label="Verifikasi keamanan CAPTCHA" />;
}
