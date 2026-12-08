import type { ReactNode } from "react";

/**
 * Teks isi pengumuman yang ditata ulang untuk keterbacaan:
 * - Pemisah butir "•"/"·" di tengah paragraf dijadikan daftar butir berstruktur.
 * - Baris baru asli dipertahankan sebagai paragraf.
 * - Email & URL otomatis menjadi tautan yang aman membungkus di layar sempit.
 * Isi data tidak diubah — hanya penyajian teksnya.
 */

const LINK_RE = /(https?:\/\/[^\s)]+|www\.[^\s)]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
const LINK_CLASS = "font-medium text-royal underline decoration-royal/30 underline-offset-2 [overflow-wrap:anywhere] hover:decoration-royal";

function renderRich(text: string, keyPrefix: string): ReactNode[] {
  return text.split(LINK_RE).map((part, i) => {
    if (!part) return null;
    const key = `${keyPrefix}-${i}`;
    if (/^https?:\/\//i.test(part)) {
      return (
        <a key={key} href={part} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {part}
        </a>
      );
    }
    if (/^www\./i.test(part)) {
      return (
        <a key={key} href={`https://${part}`} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {part}
        </a>
      );
    }
    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(part)) {
      return (
        <a key={key} href={`mailto:${part}`} className={LINK_CLASS}>
          {part}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

export function AnnouncementContent({ content }: { content: string }) {
  const normalized = (content ?? "").replace(/\s+([•·])\s*/g, "\n$1 ").replace(/[ \t]{2,}/g, " ");
  const lines = normalized.split(/\n+/).map((s) => s.trim()).filter(Boolean);

  const blocks: ReactNode[] = [];
  let bulletBuffer: string[] = [];
  const flushBullets = (key: string) => {
    if (bulletBuffer.length === 0) return;
    const items = bulletBuffer;
    bulletBuffer = [];
    blocks.push(
      <ul key={key} className="mb-2 space-y-1.5 last:mb-0">
        {items.map((item, li) => (
          <li key={li} className="flex gap-2">
            <span aria-hidden className="mt-[0.1em] shrink-0 text-[13px] font-bold leading-relaxed text-orange-soft">•</span>
            <span className="min-w-0 flex-1">{renderRich(item, `${key}-li-${li}`)}</span>
          </li>
        ))}
      </ul>,
    );
  };

  lines.forEach((line, idx) => {
    if (/^[•·]\s*/.test(line)) {
      bulletBuffer.push(line.replace(/^[•·]\s*/, ""));
    } else {
      flushBullets(`p-${idx}`);
      blocks.push(
        <p key={`p-${idx}`} className="mb-2 last:mb-0">
          {renderRich(line, `p-${idx}`)}
        </p>,
      );
    }
  });
  flushBullets("p-end");

  return (
    <div className="max-w-[68ch] text-[14px] leading-[1.75] text-slate-700 [overflow-wrap:break-word]">
      {blocks}
    </div>
  );
}
