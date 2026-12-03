/**
 * Sanitasi HTML ringan untuk konten artikel (simulasi frontend).
 * Pada Fase 2, sanitasi final dilakukan server-side (mis. DOMPurify / Supabase).
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return html
    // remove script/style/iframe/object/embed blocks
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*\/?>/gi, "")
    // remove event handler attributes onXxx="..."
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // remove javascript: URLs
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*("|')/gi, '$1=$2#$2')
    // remove data: URLs in src (except images inline safe)
    .replace(/src\s*=\s*("|')\s*data:(?!image\/)[^"']*("|')/gi, 'src=$1#$2');
}

export function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}
