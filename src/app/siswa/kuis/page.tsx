import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import Inner from "./kuis-client";

export const metadata: Metadata = { title: "Kuis", robots: { index: false } };

/** Alumni tidak memiliki menu kuis — kembalikan ke dashboard arsipnya bila membuka URL langsung. */
export default async function Page() {
  let pureAlumni = false;
  try {
    const sb = await createServerSupabase();
    if (sb) {
      const { data: { user } } = await sb.auth.getUser();
      if (user) {
        const { data: rels } = await sb.from("user_categories").select("category_id").eq("user_id", user.id).is("revoked_at", null);
        const ids = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
        if (ids.length > 0) {
          const { data: cats } = await sb.from("access_categories").select("code").in("id", ids);
          const codes = ((cats ?? []) as { code?: string }[]).map((c) => c.code);
          pureAlumni = codes.includes("ALUMNI") && !codes.includes("SISWA");
        }
      }
    }
  } catch { /* tampilkan halaman kuis seperti biasa bila pengecekan gagal */ }
  if (pureAlumni) redirect("/siswa/dashboard");
  return <Inner />;
}
