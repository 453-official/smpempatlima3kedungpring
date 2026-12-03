"use client";

import { useRef, useState } from "react";
import {
  Bold, Italic, List, ListOrdered, Heading1, Heading2, Heading3, Pilcrow, Link as LinkIcon,
  Image as ImageIcon, Video, Eye, Code, Quote, Undo2, Redo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function RichTextEditor({ value, onChange, label = "Konten artikel" }: { value: string; onChange: (html: string) => void; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState(false);
  const [caption, setCaption] = useState("");

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };
  const emit = () => onChange(ref.current?.innerHTML ?? "");

  const insertBlock = (html: string) => {
    ref.current?.focus();
    document.execCommand("insertHTML", false, html);
    emit();
  };

  const addLink = () => {
    const url = window.prompt("URL tautan:", "https://");
    if (url) exec("createLink", url);
  };
  const addImage = () => {
    const url = window.prompt("URL gambar (atau gunakan uploader):", "");
    if (url) insertBlock(`<figure><img src="${url}" alt="" />${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`);
  };
  const addVideo = () => {
    const url = window.prompt("URL video embed (YouTube/TikTok/file):", "");
    if (url) insertBlock(`<figure class="video"><a href="${url}">Video: ${url}</a>${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`);
  };

  const tools: { icon: typeof Bold; label: string; run: () => void }[] = [
    { icon: Undo2, label: "Undo", run: () => exec("undo") },
    { icon: Redo2, label: "Redo", run: () => exec("redo") },
    { icon: Heading1, label: "Heading 1", run: () => exec("formatBlock", "H1") },
    { icon: Heading2, label: "Heading 2", run: () => exec("formatBlock", "H2") },
    { icon: Heading3, label: "Heading 3", run: () => exec("formatBlock", "H3") },
    { icon: Pilcrow, label: "Paragraf", run: () => exec("formatBlock", "P") },
    { icon: Bold, label: "Bold", run: () => exec("bold") },
    { icon: Italic, label: "Italic", run: () => exec("italic") },
    { icon: List, label: "Daftar", run: () => exec("insertUnorderedList") },
    { icon: ListOrdered, label: "Daftar bernomor", run: () => exec("insertOrderedList") },
    { icon: Quote, label: "Kutipan", run: () => exec("formatBlock", "BLOCKQUOTE") },
    { icon: LinkIcon, label: "Tautan", run: addLink },
    { icon: ImageIcon, label: "Gambar", run: addImage },
    { icon: Video, label: "Video embed", run: addVideo },
  ];

  return (
    <div className="rounded-xl border bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b p-2" role="toolbar" aria-label="Alat editor">
        {tools.map((t) => <Button key={t.label} type="button" variant="ghost" size="icon" aria-label={t.label} title={t.label} onClick={t.run} className="h-8 w-8"><t.icon className="h-4 w-4" /></Button>)}
        <span className="mx-1 h-5 w-px bg-border" aria-hidden />
        <Button type="button" variant="ghost" size="sm" aria-pressed={preview} onClick={() => setPreview((p) => !p)}><Eye className="h-4 w-4" /> {preview ? "Edit" : "Preview"}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertBlock("<p></p>")}><Code className="h-4 w-4" /> HTML</Button>
      </div>
      <div className="flex items-center gap-2 border-b px-3 py-2 text-xs text-muted-foreground">
        <span className="font-medium">Caption media:</span>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Teks caption untuk gambar/video" className="flex-1 rounded border px-2 py-1" aria-label="Caption media" />
      </div>
      {preview ? (
        <div className="prose prose-slate min-h-[200px] max-w-none p-4" aria-label="Preview artikel" dangerouslySetInnerHTML={{ __html: value }} />
      ) : (
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onBlur={emit}
          dangerouslySetInnerHTML={{ __html: value }}
          className="prose prose-slate min-h-[240px] max-w-none p-4 outline-none focus:ring-0 [&_img]:max-w-full [&_figure]:my-3"
        />
      )}
      <p className="border-t px-3 py-2 text-xs text-muted-foreground">Editor rich text: heading, paragraf, bold/italic, daftar, tautan, gambar, video embed, caption, preview. Konten disanitasi pada Fase 2.</p>
    </div>
  );
}
