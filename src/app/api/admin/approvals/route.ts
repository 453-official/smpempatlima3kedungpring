import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

type Action = "approve" | "set_categories" | "reject" | "request_fix" | "suspend" | "reactivate";

export async function POST(req: Request) {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const db = createAdminSupabase() ?? sb;
  const { data: actor } = await db.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  if (actor?.role !== "administrator" || actor?.active === false) {
    return NextResponse.json({ error: "Hanya administrator yang dapat menyetujui akun." }, { status: 403 });
  }

  const b = (await req.json().catch(() => ({}))) as {
    userId?: string; action?: Action; categoryIds?: string[]; primaryCategoryId?: string | null; note?: string;
  };
  const targetId = String(b.userId ?? "");
  const action = String(b.action ?? "") as Action;
  const note = String(b.note ?? "").trim() || null;
  if (!targetId) return NextResponse.json({ error: "Pengguna tidak valid." }, { status: 400 });

  const { data: target } = await db.from("profiles").select("id,role,verification_status,master_ref_type,master_ref_id,student_id,class_id").eq("id", targetId).maybeSingle();
  if (!target) return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
  const statusBefore = String(target.verification_status ?? "");
  const audit = async (act: string, meta: Record<string, unknown>) => {
    await db.from("audit_logs").insert({ actor_id: user.id, action: act, entity: "profile", entity_id: targetId, meta }).then(() => {}, () => {});
    await db.from("user_verifications").insert({ user_id: targetId, action: act, status_before: statusBefore || null, status_after: String(meta.statusAfter ?? statusBefore), note, actor_id: user.id }).then(() => {}, () => {});
  };

  if (action === "approve" || action === "set_categories") {
    const categoryIds = Array.isArray(b.categoryIds) ? b.categoryIds.filter(Boolean) : [];
    // Cabut semua penetapan aktif lalu tetapkan ulang.
    await db.from("user_categories").update({ revoked_at: new Date().toISOString() }).eq("user_id", targetId).is("revoked_at", null);
    let primaryLegacyRole = "viewer";
    if (categoryIds.length) {
      const { data: cats } = await db.from("access_categories").select("id,code,legacy_role").in("id", categoryIds);
      const byId = new Map(((cats ?? []) as { id: string; code: string; legacy_role: string }[]).map((c) => [c.id, c]));
      const primaryId = b.primaryCategoryId && byId.has(b.primaryCategoryId) ? b.primaryCategoryId : categoryIds[0];
      primaryLegacyRole = byId.get(primaryId)?.legacy_role || "viewer";
      const rows = categoryIds.filter((id) => byId.has(id)).map((id) => ({
        user_id: targetId,
        category_id: id,
        is_primary: id === primaryId,
        granted_by: user.id,
      }));
      if (rows.length) {
        const { error } = await db.from("user_categories").insert(rows);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }
    const patch: Record<string, unknown> = { role: primaryLegacyRole, active: true, approval_note: note };
    if (action === "approve") patch.verification_status = "disetujui";
    // Tautkan otomatis ke data induk hasil verifikasi identitas: riwayat aktif
    // (kehadiran, tugas, nilai) yang tercatat atas nama orangnya langsung melekat ke akun ini,
    // sekalipun sebelumnya ia belum memiliki akun website.
    const refType = String((target as { master_ref_type?: string }).master_ref_type ?? "");
    const refId = String((target as { master_ref_id?: string }).master_ref_id ?? "");
    if ((refType === "student" || refType === "alumni") && refId) {
      patch.student_id = refId;
      const { data: stu } = await db.from("students").select("class_id").eq("id", refId).maybeSingle();
      patch.class_id = (stu as { class_id?: string } | null)?.class_id ?? null;
    } else if (refType === "personnel" && refId) {
      await db.from("teachers").update({ user_id: targetId }).eq("id", refId).is("user_id", null).then(() => {}, () => {});
      // Bila guru ini wali kelas suatu rombel, tetapkan kelas binaannya pada profil.
      const { data: homeroomCls } = await db.from("classes").select("id").eq("homeroom_teacher_id", refId).limit(1);
      const homeroomClassId = ((homeroomCls ?? [])[0] as { id?: string } | undefined)?.id;
      if (homeroomClassId) patch.class_id = homeroomClassId;
    }
    const { error } = await db.from("profiles").update(patch).eq("id", targetId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await audit(action, { categoryIds, primaryLegacyRole, statusAfter: patch.verification_status ?? statusBefore });
    return NextResponse.json({ ok: true });
  }

  const statusMap: Record<string, Partial<Record<string, unknown>>> = {
    reject: { verification_status: "ditolak", role: "viewer", approval_note: note },
    request_fix: { verification_status: "perbaikan_diminta", approval_note: note },
    suspend: { verification_status: "ditangguhkan", active: false, approval_note: note },
    reactivate: { active: true, verification_status: "menunggu_persetujuan", approval_note: note },
  };
  const patch = statusMap[action];
  if (!patch) return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
  if (action === "reject") {
    await db.from("user_categories").update({ revoked_at: new Date().toISOString() }).eq("user_id", targetId).is("revoked_at", null);
  }
  const { error } = await db.from("profiles").update(patch).eq("id", targetId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await audit(action, { statusAfter: patch.verification_status ?? statusBefore });
  return NextResponse.json({ ok: true });
}
