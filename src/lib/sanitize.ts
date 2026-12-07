/**
 * Sanitasi HTML ringan untuk konten artikel dan sambutan.
 * Dipakai di server sebelum/render saat konten ditampilkan. Ini bukan pengganti
 * sanitizer berbasis parser (DOMPurify); konten dari editor admin tetap dipercaya
 * dibatasi oleh hak akses penulis, tetapi tag/aksesoris berbahaya dibuang di sini.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return html
    // remove script/style/iframe/object/embed/svg/math/form blocks
    .replace(/<(script|style|iframe|object|embed|noscript|svg|math|form)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|noscript|svg|math|form)\b[^>]*\/?>/gi, "")
    // remove inline style attributes (cegah injeksi CSS)
    .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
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
