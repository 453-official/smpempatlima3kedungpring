import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Pusat notifikasi Super Administrator: aktivitas terbaru yang dilakukan
 * pengguna LAIN (bukan super administrator yang sedang login) —
 * pendaftar akun baru, verifikasi/persetujuan akun, impor data,
 * peralihan kategori, pendaftar PPDB & daftar ulang, pesan kontak.
 */
export interface AdminNotification {
  id: string;
  kind: "account" | "verification" | "import" | "category" | "ppdb" | "reregistration" | "contact" | "audit";
  title: string;
  detail: string;
  href: string | null;
  at: string;
}

type Row = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
const iso = (v: unknown): string => (typeof v === "string" && v ? v : "");

const VERIFICATION_LABELS: Record<string, string> = {
  registrasi: "Pendaftar menyelesaikan registrasi akun",
  approve: "Akun disetujui administrator",
  set_categories: "Kategori akses akun diubah",
  reject: "Akun ditolak",
  request_fix: "Perbaikan data diminta",
  suspend: "Akun ditangguhkan",
  reactivate: "Akun diaktifkan kembali",
};

export async function GET() {
  const userSb = await createServerSupabase();
  if (!userSb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ error: "Layanan database belum dikonfigurasi." }, { status: 503 });

  const { data: profile } = await sb.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  let isSuper = (profile as { role?: string } | null)?.role === "administrator";
  if (!isSuper) {
    const { data: rels } = await sb.from("user_categories").select("category_id").eq("user_id", user.id).is("revoked_at", null);
    const ids = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      const { data: cats } = await sb.from("access_categories").select("legacy_role,active").in("id", ids);
      isSuper = ((cats ?? []) as { legacy_role?: string; active?: boolean }[]).some((c) => c.active !== false && String(c.legacy_role ?? "") === "administrator");
    }
  }
  if (!isSuper || (profile as { active?: boolean } | null)?.active === false) {
    return NextResponse.json({ error: "Notifikasi khusus Super Administrator." }, { status: 403 });
  }

  const uid = user.id;
  const events: AdminNotification[] = [];

  const [newProfiles, verifications, audits, ppdb, rereg, contacts] = await Promise.all([
    sb.from("profiles").select("id,name,email,role,verification_status,created_at").neq("id", uid).order("created_at", { ascending: false }).limit(8),
    sb.from("user_verifications").select("id,user_id,action,status_after,note,actor_id,created_at").or(`actor_id.neq.${uid},actor_id.is.null`).order("created_at", { ascending: false }).limit(10),
    sb.from("audit_logs").select("id,actor_id,action,entity,entity_id,meta,created_at").neq("actor_id", uid).order("created_at", { ascending: false }).limit(15),
    sb.from("ppdb_submissions").select("id,full_name,created_at,status").order("created_at", { ascending: false }).limit(5),
    sb.from("daftar_ulang_submissions").select("id,full_name,created_at,status").order("created_at", { ascending: false }).limit(5),
    sb.from("contact_messages").select("id,name,subject,handled,created_at").eq("handled", false).order("created_at", { ascending: false }).limit(5),
  ]);

  // Pendaftar akun baru
  for (const r of ((newProfiles.data ?? []) as Row[])) {
    const status = str(r.verification_status);
    events.push({
      id: `profile-${str(r.id)}`,
      kind: "account",
      title: `Pendaftar akun baru: ${str(r.name) || str(r.email) || "Pengguna"}`,
      detail: [str(r.email), str(r.role), status ? `status: ${status}` : ""].filter(Boolean).join(" · "),
      href: "/admin/verifikasi-akun",
      at: iso(r.created_at),
    });
  }

  // Nama untuk verifikasi & audit
  const nameIds = new Set<string>();
  for (const r of ((verifications.data ?? []) as Row[])) { if (str(r.user_id)) nameIds.add(str(r.user_id)); if (str(r.actor_id)) nameIds.add(str(r.actor_id)); }
  for (const r of ((audits.data ?? []) as Row[])) { if (str(r.actor_id)) nameIds.add(str(r.actor_id)); }
  const nameById = new Map<string, string>();
  if (nameIds.size > 0) {
    const { data: people } = await sb.from("profiles").select("id,name,email").in("id", [...nameIds]);
    for (const p of ((people ?? []) as Row[])) nameById.set(str(p.id), str(p.name) || str(p.email));
  }

  // Verifikasi akun (registrasi/persetujuan oleh orang lain)
  for (const r of ((verifications.data ?? []) as Row[])) {
    const action = str(r.action);
    const targetName = nameById.get(str(r.user_id)) ?? "pengguna";
    const actorName = str(r.actor_id) ? nameById.get(str(r.actor_id)) : null;
    const label = VERIFICATION_LABELS[action] ?? `Aktivitas akun: ${action}`;
    events.push({
      id: `verif-${str(r.id)}`,
      kind: "verification",
      title: action === "registrasi" ? `Registrasi baru: ${targetName}` : `${label}: ${targetName}`,
      detail: [actorName && action !== "registrasi" ? `oleh ${actorName}` : "", str(r.note)].filter(Boolean).join(" · ") || str(r.status_after),
      href: "/admin/verifikasi-akun",
      at: iso(r.created_at),
    });
  }

  // Audit lain (impor, peralihan kategori) — hindari duplikasi aksi verifikasi
  const VERIF_ACTIONS = new Set(["approve", "set_categories", "reject", "request_fix", "suspend", "reactivate"]);
  for (const r of ((audits.data ?? []) as Row[])) {
    const action = str(r.action);
    if (VERIF_ACTIONS.has(action)) continue;
    const meta = (typeof r.meta === "string" ? JSON.parse(r.meta) : (r.meta ?? {})) as Record<string, unknown>;
    const actorName = nameById.get(str(r.actor_id)) ?? "Pengguna lain";
    if (action.startsWith("import_master_")) {
      const kindLabel = action === "import_master_guru" ? "Guru/Tendik" : "Siswa";
      events.push({
        id: `audit-${str(r.id)}`,
        kind: "import",
        title: `Impor data induk ${kindLabel} selesai`,
        detail: `${actorName} · ${String(meta.fileName ?? "berkas CSV")} · ${Number(meta.added ?? 0)} ditambahkan, ${Number(meta.updated ?? 0)} diperbarui, ${Number(meta.skipped ?? 0)} dilewati`,
        href: "/admin/impor-data",
        at: iso(r.created_at),
      });
    } else if (action === "category_switch") {
      events.push({
        id: `audit-${str(r.id)}`,
        kind: "category",
        title: "Pengguna berpindah kategori akses",
        detail: `${actorName} kini sebagai ${str(meta.label ?? meta.code ?? "-")}`,
        href: "/admin/pengguna",
        at: iso(r.created_at),
      });
    } else if (action) {
      events.push({
        id: `audit-${str(r.id)}`,
        kind: "audit",
        title: `Aktivitas: ${action}`,
        detail: actorName,
        href: null,
        at: iso(r.created_at),
      });
    }
  }

  for (const r of ((ppdb.data ?? []) as Row[])) {
    events.push({
      id: `ppdb-${str(r.id)}`,
      kind: "ppdb",
      title: `Pendaftar PPDB baru: ${str(r.full_name) || "Calon siswa"}`,
      detail: str(r.status) ? `status: ${str(r.status)}` : "",
      href: "/admin/pendaftar",
      at: iso(r.created_at),
    });
  }

  for (const r of ((rereg.data ?? []) as Row[])) {
    events.push({
      id: `rereg-${str(r.id)}`,
      kind: "reregistration",
      title: `Daftar ulang masuk: ${str(r.full_name) || "Siswa"}`,
      detail: str(r.status) ? `status: ${str(r.status)}` : "",
      href: "/admin/daftar-ulang",
      at: iso(r.created_at),
    });
  }

  for (const r of ((contacts.data ?? []) as Row[])) {
    events.push({
      id: `contact-${str(r.id)}`,
      kind: "contact",
      title: `Pesan kontak baru${str(r.subject) ? `: ${str(r.subject)}` : ""}`,
      detail: str(r.name),
      href: "/admin/pesan",
      at: iso(r.created_at),
    });
  }

  events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return NextResponse.json({ events: events.filter((e) => e.at && !Number.isNaN(Date.parse(e.at))).slice(0, 25), serverTime: new Date().toISOString() });
}
