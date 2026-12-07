"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle, Share2 } from "lucide-react";
import { Facebook } from "@/components/school/brand-icons";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE.url.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  const text = encodeURIComponent(`${title} — ${SITE.name}`);
  const encodedUrl = encodeURIComponent(url);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const btn =
    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5";

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Bagikan ke media sosial">
      <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Bagikan</span>
      <a className={`${btn} border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:bg-emerald-100`} href={`https://wa.me/?text=${text}%20${encodedUrl}`} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
      </a>
      <a className={`${btn} border-sky-600/30 bg-sky-50 text-sky-800 hover:bg-sky-100`} href={`https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`} target="_blank" rel="noopener noreferrer">
        <Share2 className="h-4 w-4" aria-hidden /> X
      </a>
      <a className={`${btn} border-blue-700/30 bg-blue-50 text-blue-800 hover:bg-blue-100`} href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer">
        <Facebook className="h-4 w-4" aria-hidden /> Facebook
      </a>
      <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={copy} aria-live="polite">
        {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
        {copied ? "Tersalin" : "Salin tautan"}
      </Button>
    </div>
  );
}
