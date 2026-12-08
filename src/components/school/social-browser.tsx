"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ExternalLink, Play } from "lucide-react";
import { SectionHeading } from "@/components/school/common";
import { SocialPostCard } from "@/components/school/social";
import { SocialAccountViewer, SOCIAL_THUMBNAILS, confirmLeave } from "@/components/school/social-viewer";
import { Card } from "@/components/ui/card";
import type { SocialPlatformInfo, SocialPost } from "@/types";

const PLATFORMS = ["Semua", "instagram", "facebook", "youtube", "tiktok", "lainnya"];
const PLATFORM_LABELS: Record<string, string> = {
  Semua: "Semua platform",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
  lainnya: "Lainnya",
};

export function SocialBrowser({ accounts, posts }: { accounts: SocialPlatformInfo[]; posts: SocialPost[] }) {
  const [platform, setPlatform] = useState("Semua");
  const [type, setType] = useState<"Semua" | "image" | "video">("Semua");

  const filtered = useMemo(
    () => posts.filter((p) => (platform === "Semua" || p.platform === platform) && (type === "Semua" || p.type === type)),
    [posts, platform, type],
  );

  const visibleAccounts = accounts.filter((a) => a.enabled);
  const filteredAccounts = visibleAccounts.filter((a) => platform === "Semua" || a.platform === platform);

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
            <select id="soc-platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">{PLATFORMS.map((p) => <option key={p} value={p}>{PLATFORM_LABELS[p] ?? p}</option>)}</select>
            <label className="sr-only" htmlFor="soc-type">Jenis</label>
            <select id="soc-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-lg border bg-background px-3 py-2 text-sm"><option value="Semua">Foto & video</option><option value="image">Foto</option><option value="video">Video</option></select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div>
            <p className="mb-4 max-w-3xl text-sm text-muted-foreground">
              Postingan terbaru yang ditambahkan admin akan tampil di sini. Sementara itu, kunjungi akun resmi sekolah melalui thumbnail berikut — membuka platform aslinya akan meminta persetujuan Anda terlebih dahulu.
            </p>
            {filteredAccounts.length === 0 ? (
              <p className="rounded-2xl border border-dashed bg-cream/60 px-4 py-8 text-center text-sm text-muted-foreground">Belum ada akun media sosial resmi yang dikonfirmasi untuk filter ini.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredAccounts.map((acc) => {
                  const thumb = SOCIAL_THUMBNAILS[acc.platform];
                  return (
                    <Card key={acc.id} className="flex h-full flex-col overflow-hidden border bg-white">
                      {thumb ? (
                        <button
                          type="button"
                          onClick={() => { if (acc.url && confirmLeave(acc.url)) window.open(acc.url, "_blank", "noopener,noreferrer"); }}
                          className="group relative block aspect-video w-full bg-navy-deep focus:outline-none focus:ring-2 focus:ring-royal"
                          aria-label={`Lihat tayangan ${acc.label} resmi sekolah (persetujuan keluar situs)`}
                        >
                          <Image src={thumb} alt={`Thumbnail ${acc.label} resmi SMP Empat Lima 3 Kedungpring`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-navy-deep/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                            <Play className="h-3 w-3" aria-hidden /> Lihat tayangan
                          </span>
                        </button>
                      ) : null}
                      <div className="flex flex-1 flex-col gap-1 p-3">
                        <p className="font-bold text-navy-deep">{acc.label} resmi sekolah</p>
                        <p className="truncate text-xs text-muted-foreground">{acc.username ? `@${acc.username}` : "belum tersedia"}</p>
                        {acc.url && (
                          <button
                            type="button"
                            onClick={() => { if (acc.url && confirmLeave(acc.url)) window.open(acc.url, "_blank", "noopener,noreferrer"); }}
                            className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-royal hover:underline"
                          >
                            Lihat tayangan <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((p) => <SocialPostCard key={p.id} post={p} />)}</div>
        )}
      </section>
    </>
  );
}
