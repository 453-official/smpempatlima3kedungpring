import webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Web Push (server) — mengirim notifikasi live ke perangkat pengguna
 * yang berlangganan melalui PWA. Kunci VAPID dibaca dari env worker:
 * VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:...).
 * Semua kegagalan ditelan agar alur utama (registrasi/PPDB/pesan) tidak terganggu.
 */
export interface PushPayload { title: string; body: string; url?: string; tag?: string }

let configured = false;
function ensureVapid(): boolean {
  const pub = process.env.VAPID_PUBLIC_KEY ?? "";
  const priv = process.env.VAPID_PRIVATE_KEY ?? "";
  const subject = process.env.VAPID_SUBJECT || "mailto:smpempatlima3mj.kdp@gmail.com";
  if (!pub || !priv) return false;
  try {
    webpush.setVapidDetails(subject, pub, priv);
    configured = true;
    return true;
  } catch {
    return false;
  }
}

export function pushConfigured(): boolean {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

type SubRow = { id: string; endpoint: string; p256dh: string; auth: string };

async function sendToSubscriptions(sb: SupabaseClient, subs: SubRow[], payload: PushPayload): Promise<number> {
  if (!subs.length || !ensureVapid()) return 0;
  const body = JSON.stringify(payload);
  let sent = 0;
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } } as never,
        body,
        { TTL: 60 * 60 * 12, urgency: "high" },
      );
      sent += 1;
      await sb.from("push_subscriptions").update({ last_seen_at: new Date().toISOString() }).eq("id", sub.id).then(() => {}, () => {});
    } catch (e) {
      const status = (e as { statusCode?: number })?.statusCode;
      if (status === 410 || status === 404) {
        await sb.from("push_subscriptions").delete().eq("id", sub.id).then(() => {}, () => {});
      }
    }
  }
  return sent;
}

/** Kirim push ke seluruh Super Administrator (profil administrator aktif). */
export async function pushToSuperAdmins(sb: SupabaseClient, payload: PushPayload): Promise<number> {
  try {
    const { data } = await sb.from("profiles").select("id").eq("role", "administrator").eq("active", true);
    const ids = ((data ?? []) as { id: string }[]).map((r) => r.id);
    if (!ids.length) return 0;
    const { data: subs } = await sb.from("push_subscriptions").select("id,endpoint,p256dh,auth").in("user_id", ids);
    return await sendToSubscriptions(sb, (subs ?? []) as SubRow[], payload);
  } catch {
    return 0;
  }
}

/** Kirim push ke pengguna tertentu (mis. siswa yang dinilai). */
export async function pushToUsers(sb: SupabaseClient, userIds: string[], payload: PushPayload): Promise<number> {
  try {
    const ids = [...new Set(userIds.filter(Boolean))];
    if (!ids.length) return 0;
    const { data: subs } = await sb.from("push_subscriptions").select("id,endpoint,p256dh,auth").in("user_id", ids);
    return await sendToSubscriptions(sb, (subs ?? []) as SubRow[], payload);
  } catch {
    return 0;
  }
}

void configured;
