"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "@/lib/supabase/sign-in";

const SESSION_KEYS = ["smp453.admin.role", "smp453.student.session", "smp453.wali.session", "smp453.kepala.session", "smp453.guru.session", "smp453.waka.session", "smp453.viewer.session"];

export interface AutoLogoutOptions {
  /** total idle timeout ms (default 5 menit) */
  idleMs?: number;
  /** show warning ms before timeout (default 60s) */
  warnMs?: number;
  /** login path to redirect after logout */
  loginPath: string;
  /** redirect fn */
  onLogout?: () => void;
}

export function clearSession() {
  if (typeof window === "undefined") return;
  for (const k of SESSION_KEYS) { try { window.localStorage.removeItem(k); } catch {} }
  void signOut().catch(() => {}); // cabut sesi Supabase bila aktif
}

export function useAutoLogout({ idleMs = 5 * 60 * 1000, warnMs = 60 * 1000, loginPath, onLogout }: AutoLogoutOptions) {
  const [warning, setWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(warnMs / 1000));
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  const logout = useCallback(() => { clearSession(); onLogout?.(); if (typeof window !== "undefined") { window.location.href = loginPath; } }, [loginPath, onLogout]);

  const reset = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current); if (warnTimer.current) clearTimeout(warnTimer.current); if (tick.current) clearInterval(tick.current);
    setWarning(false); setSecondsLeft(Math.ceil(warnMs / 1000));
    warnTimer.current = setTimeout(() => { setWarning(true); setSecondsLeft(Math.ceil(warnMs / 1000)); tick.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000); }, Math.max(0, idleMs - warnMs));
    idleTimer.current = setTimeout(logout, idleMs);
  }, [idleMs, warnMs, logout]);

  useEffect(() => {
    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"];
    const onActivity = () => reset();
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    reset();
    return () => { events.forEach((e) => window.removeEventListener(e, onActivity)); if (idleTimer.current) clearTimeout(idleTimer.current); if (warnTimer.current) clearTimeout(warnTimer.current); if (tick.current) clearInterval(tick.current); };
  }, [reset]);

  return { warning, secondsLeft, stayActive: reset, logout };
}
