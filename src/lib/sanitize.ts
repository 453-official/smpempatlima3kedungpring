import sanitizeHtmlLib from "sanitize-html";

/**
 * Sanitasi HTML berbasis parser (sanitize-html/htmlparser2) untuk konten artikel
 * dan sambutan. Hanya tag/atribut allowlist yang dipertahankan; skrip, handler
 * on*, URL javascript:, iframe/svg/form, atribut style, dan atribut data-*
 * (kotoran tempel dari Google Docs) dibuang. Dipakai di server sebelum konten
 * ditampilkan — pertahanan kedua setelah hak akses penulis.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, {
    allowedTags: [
      "a", "abbr", "b", "blockquote", "br", "caption", "cite", "code", "div", "em",
      "figcaption", "figure", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img",
      "li", "ol", "p", "pre", "q", "s", "small", "source", "span", "strong", "sub",
      "sup", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "u", "ul", "video",
    ],
    allowedAttributes: {
      "*": ["class", "title"],
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      video: ["src", "controls", "preload", "width", "height", "poster"],
      source: ["src", "type"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      blockquote: ["cite"],
      q: ["cite"],
      time: ["datetime"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
      video: ["http", "https"],
      source: ["http", "https"],
    },
    disallowedTagsMode: "discard",
    nonTextTags: ["script", "style", "iframe", "object", "embed", "svg", "math", "form", "noscript", "textarea", "title"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: attribs.target === "_blank" ? { ...attribs, rel: "noopener noreferrer" } : attribs,
      }),
    },
  });
}

export function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}
