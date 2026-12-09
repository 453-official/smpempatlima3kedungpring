"use client";

/** Helper langganan Web Push dari browser (dipakai menu akun & lonceng admin). */

export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normalized);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export async function getExistingSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

/** Aktifkan langganan push perangkat ini untuk pengguna yang sedang login. */
export async function subscribeToPush(): Promise<void> {
  if (!pushSupported()) throw new Error("Browser ini tidak mendukung notifikasi perangkat. Gunakan Chrome terbaru, atau pasang aplikasi ini (menu browser → Tambahkan ke Layar Utama) lalu aktifkan dari dalam aplikasi.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Izin notifikasi ditolak browser.");
  const keyRes = await fetch("/api/push/subscribe", { cache: "no-store" });
  const keyJson = (await keyRes.json().catch(() => ({}))) as { publicKey?: string | null };
  if (!keyJson.publicKey) throw new Error("Kunci notifikasi server belum dikonfigurasi.");
  const reg = await navigator.serviceWorker.ready;
  const existing = await reg.pushManager.getSubscription();
  const sub = existing ?? await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey) as BufferSource,
  });
  const res = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sub.toJSON()),
  });
  if (!res.ok) throw new Error("Gagal menyimpan langganan notifikasi.");
}

/** Matikan langganan push perangkat ini. */
export async function unsubscribeFromPush(): Promise<void> {
  const existing = await getExistingSubscription();
  if (!existing) return;
  await fetch("/api/push/subscribe", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: existing.endpoint }),
  }).catch(() => {});
  await existing.unsubscribe().catch(() => {});
}
