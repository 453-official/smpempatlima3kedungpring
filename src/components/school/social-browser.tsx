"use client";

import { useMemo, useState } from "react";
import { SectionHeading, EmptyState } from "@/components/school/common";
import { SocialPostCard } from "@/components/school/social";
import { SocialAccountViewer } from "@/components/school/social-viewer";
import type { SocialPlatformInfo, SocialPost } from "@/types";

const PLATFORMS = ["Semua", "instagram", "facebook", "youtube", "tiktok", "lainnya"];

export function SocialBrowser({ accounts, posts }: { accounts: SocialPlatformInfo[]; posts: SocialPost[] }) {
  const [platform, setPlatform] = useState("Semua");
  const [type, setType] = useState<"Semua" | "image" | "video">("Semua");

  const filtered = useMemo(
    () => posts.filter((p) => (platform === "Semua" || p.platform === platform) && (type === "Semua" || p.type === type)),
    [posts, platform, type],
  );

  const visibleAccounts = accounts.filter((a) => a.enabled);

  return (
    <>
      <section className="mb-10" aria-label="Akun media sosial resmi">
        <SectionHeading kicker="Akun Resmi" title="Akun Media Sosial Sekolah" description="Lihat akun resmi sekolah di dalam situs ini. Membuka halaman di luar situs sekolah akan meminta persetujuan Anda terlebih dahulu." className="mb-5" />
        <SocialAccountViewer accounts={visibleAccounts} />
      </section>

      <section aria-label="Social Media Feed">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <SectionHeading kicker="Social Media Feed" title="Konten Terbaru" />
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="soc-platform">Platform</label>
            <select id="soc-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">{PLATFORMS.map((p) => <option key={p} value={p}>{p === "Semua" ? "Semua platform" : p}</option>)}</select>
            <label className="sr-only" htmlFor="soc-type">Jenis</label>
            <select id="soc-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-lg border bg-background px-3 py-2 text-sm"><option value="Semua">Foto & video</option><option value="image">Foto</option><option value="video">Video</option></select>
          </div>
        </div>
        {filtered.length === 0 ? <EmptyState title="Belum ada postingan" description="Postingan media sosial yang ditambahkan admin akan tampil di sini." /> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((p) => <SocialPostCard key={p.id} post={p} />)}</div>}
      </section>
    </>
  );
}
