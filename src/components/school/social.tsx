"use client";

import Image from "next/image";
import Link from "next/link";
import { Music2, MessageCircle, Globe, Play, BadgeCheck, Clock, ExternalLink } from "lucide-react";
import { Facebook, Instagram, Youtube } from "./brand-icons";
import type { SocialPlatform, SocialPlatformInfo, SocialPost } from "@/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SimulatedBadge } from "./common";
import { cn } from "@/lib/utils";
import { confirmLeave } from "./social-viewer";

export function SocialIcon({ platform, className }: { platform: SocialPlatform; className?: string }) {
  const props = { className: cn("h-4 w-4", className), "aria-hidden": true } as const;
  switch (platform) {
    case "facebook": return <Facebook {...props} />;
    case "instagram": return <Instagram {...props} />;
    case "youtube": return <Youtube {...props} />;
    case "tiktok": return <Music2 {...props} />;
    case "whatsapp": return <MessageCircle {...props} />;
    default: return <Globe {...props} />;
  }
}

export const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  facebook: "#1877F2",
  instagram: "#E4405F",
  youtube: "#FF0000",
  tiktok: "#000000",
  whatsapp: "#25D366",
  lainnya: "#1e4fd6",
};

export const SOCIAL_STATUS_LABELS: Record<SocialPlatformInfo["connectionStatus"], string> = {
  belum_dikonfigurasi: "Belum dikonfigurasi",
  menunggu_autentikasi: "Menunggu autentikasi",
  terhubung: "Terhubung",
  gagal_terhubung: "Gagal terhubung",
  perlu_pembaruan_token: "Perlu pembaruan token",
};

export function SocialStatusBadge({ status }: { status: SocialPlatformInfo["connectionStatus"] }) {
  const tone =
    status === "terhubung"
      ? "bg-emerald-100 text-emerald-800"
      : status === "gagal_terhubung"
      ? "bg-red-100 text-red-800"
      : status === "menunggu_autentikasi" || status === "perlu_pembaruan_token"
      ? "bg-amber-100 text-amber-800"
      : "bg-slate-100 text-slate-600";
  return <Badge className={cn("border-0", tone)}>{SOCIAL_STATUS_LABELS[status]}</Badge>;
}

export function SocialPostCard({ post }: { post: SocialPost }) {
  const date = new Date(post.publishedAt);
  return (
    <Card className="group flex h-full flex-col overflow-hidden border bg-card transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image src={post.thumbnail} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <span
          className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-white shadow"
          style={{ background: PLATFORM_COLORS[post.platform] }}
        >
          <SocialIcon platform={post.platform} />
        </span>
        {post.type === "video" && (
          <span className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white" aria-label="Video">
            <Play className="h-4 w-4" aria-hidden />
          </span>
        )}
        {post.isSimulation && (
          <span className="absolute bottom-3 left-3">
            <SimulatedBadge label="Simulasi" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold text-muted-foreground">{post.author}</p>
        <p className="line-clamp-3 flex-1 text-sm leading-relaxed">{post.caption}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden />
            {isNaN(date.getTime()) ? post.publishedAt : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
          </span>
          {post.url && post.url !== "#" ? (
            <button
              type="button"
              onClick={() => { if (confirmLeave(post.url)) window.open(post.url, "_blank", "noopener,noreferrer"); }}
              className="inline-flex items-center gap-1 font-semibold text-royal hover:underline"
            >
              Lihat postingan asli <ExternalLink className="h-3 w-3" aria-hidden />
            </button>
          ) : (
            <span className="italic">Tautan asli diisi admin</span>
          )}
        </div>
      </div>
    </Card>
  );
}

export function SocialAccountRow({ account, onToggle, onChange }: {
  account: SocialPlatformInfo;
  onToggle?: (id: string, enabled: boolean) => void;
  onChange?: (id: string, patch: Partial<SocialPlatformInfo>) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: PLATFORM_COLORS[account.platform] }}>
        <SocialIcon platform={account.platform} className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{account.label}</p>
        <p className="truncate text-xs text-muted-foreground">{account.username ? `@${account.username}` : "Username belum diisi"}</p>
      </div>
      <SocialStatusBadge status={account.connectionStatus} />
      {(onToggle || onChange) && (
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={account.enabled}
            onChange={(e) => onToggle?.(account.id, e.target.checked)}
            className="h-4 w-4 accent-royal"
          />
          Aktif
        </label>
      )}
      {account.url ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { if (account.url && confirmLeave(account.url)) window.open(account.url, "_blank", "noopener,noreferrer"); }}
        >
          Buka akun <BadgeCheck className="h-3.5 w-3.5" />
        </Button>
      ) : null}
    </div>
  );
}
