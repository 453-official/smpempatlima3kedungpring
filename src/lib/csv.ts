/**
 * Parser CSV/TSV ringan (mendukung tanda kutip, koma, titik koma, dan TAB —
 * termasuk tabel Excel yang disalin sebagai teks — serta BOM).
 * Berkas tabel berekstensi .xlsx juga dapat dibaca lewat parseXlsxToText().
 */

export type CsvDelimiter = "," | ";" | "\t" | "|";

export function detectDelimiter(text: string): CsvDelimiter {
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean.split(/\r?\n/).filter((l) => l.trim() !== "");
  const firstLine = lines[0] ?? "";
  const counts: Array<[CsvDelimiter, number]> = [
    [",", (firstLine.match(/,/g) ?? []).length],
    [";", (firstLine.match(/;/g) ?? []).length],
    ["\t", (firstLine.match(/\t/g) ?? []).length],
    ["|", (firstLine.match(/\|/g) ?? []).length],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

export function parseCsv(text: string, delimiter?: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const delim = delimiter ?? detectDelimiter(clean);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch !== "\r") field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const normalizeHeader = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, "");

export interface CsvPersonRow {
  line: number;
  name: string;
  identity: string;
  className?: string;
}

export interface CsvParseResult {
  rows: CsvPersonRow[];
  errors: { line: number; message: string }[];
  headers: string[];
}

const NAME_KEYS = ["nama", "namalengkap", "name", "fullname"];
const IDENTITY_KEYS = ["nuptk", "nik", "nuptknik", "nisn", "nomorinduk", "induk", "identitas"];
const CLASS_KEYS = ["kelas", "class", "rombel", "rombonganbelajar"];

/** Ubah CSV menjadi baris identitas (nama + NUPTK/NIK atau NISN). */
export function parsePeopleCsv(text: string): CsvParseResult {
  const table = parseCsv(text);
  const errors: { line: number; message: string }[] = [];
  if (table.length < 2) return { rows: [], errors: [{ line: 1, message: "Berkas CSV kosong atau hanya berisi judul kolom." }], headers: table[0] ?? [] };
  const headers = table[0].map((h) => h.trim());
  const keys = headers.map(normalizeHeader);
  let nameIdx = keys.findIndex((k) => NAME_KEYS.includes(k) || k.includes("nama"));
  let identityIdx = keys.findIndex((k) => IDENTITY_KEYS.includes(k) || k.includes("nisn") || k.includes("nuptk") || k.includes("nomorinduk"));
  let classIdx = keys.findIndex((k) => CLASS_KEYS.includes(k) || k.includes("kelas") || k.includes("rombel"));
  if ((nameIdx < 0 || identityIdx < 0) && headers.length >= 2) {
    // Judul kolom bebas (mis. buatan tabel sendiri): anggap kolom 1 = nama,
    // kolom 2 = identitas, kolom 3 = kelas bila ada.
    nameIdx = 0;
    identityIdx = 1;
    if (classIdx < 0 && headers.length >= 3) classIdx = 2;
  }
  if (nameIdx < 0 || identityIdx < 0) {
    return { rows: [], errors: [{ line: 1, message: "Kolom wajib tidak ditemukan. Sertakan kolom 'nama' dan 'NUPTK/NIK' (guru) atau 'NISN' (siswa)." }], headers };
  }
  const rows: CsvPersonRow[] = [];
  const seen = new Map<string, number>();
  for (let i = 1; i < table.length; i++) {
    const r = table[i];
    const line = i + 1;
    const name = (r[nameIdx] ?? "").trim();
    let identity = (r[identityIdx] ?? "").replace(/\D/g, "");
    // NISN tersimpan sebagai angka di Excel kehilangan nol di depannya (9 digit) — pulihkan menjadi 10 digit.
    if (identity.length === 9) identity = identity.padStart(10, "0");
    if (!name || name.length < 3) { errors.push({ line, message: "Nama kosong atau terlalu pendek." }); continue; }
    if (!identity || identity.length < 6) { errors.push({ line, message: "NUPTK/NIK/NISN harus berupa angka minimal 6 digit." }); continue; }
    if (seen.has(identity)) { errors.push({ line, message: `Identitas ganda di berkas (sama dengan baris ${seen.get(identity)}); baris ini dilewati.` }); continue; }
    seen.set(identity, line);
    rows.push({ line, name, identity, className: classIdx >= 0 ? (r[classIdx] ?? "").trim() || undefined : undefined });
  }
  return { rows, errors, headers };
}

export const TEMPLATE_GURU = "nama,NUPTK\nContoh Nama Guru,1234567890123456\n";
export const TEMPLATE_SISWA = "nama,NISN,kelas\nContoh Nama Siswa,0123456789,VII\n";

/**
 * Pembaca .xlsx minimal tanpa library tambahan (ZIP + XML sheet pertama),
 * memakai DecompressionStream bawaan browser. Mengambil shared strings dan
 * sel lembar pertama menjadi teks TSV yang dapat diparsing parsePeopleCsv().
 */
export async function parseXlsxToText(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const readU16 = (o: number) => view.getUint16(o, true);
  const readU32 = (o: number) => view.getUint32(o, true);

  let eocd = -1;
  for (let i = bytes.length - 22; i >= 0; i--) {
    if (readU32(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Berkas bukan dokumen Excel (.xlsx) yang valid.");
  const entryCount = readU16(eocd + 10);
  const cdOffset = readU32(eocd + 16);

  const entries = new Map<string, Uint8Array>();
  let pos = cdOffset;
  for (let n = 0; n < entryCount; n++) {
    if (readU32(pos) !== 0x02014b50) break;
    const method = readU16(pos + 10);
    const compSize = readU32(pos + 20);
    const nameLen = readU16(pos + 28);
    const extraLen = readU16(pos + 30);
    const commentLen = readU16(pos + 32);
    const localOffset = readU32(pos + 42);
    const name = new TextDecoder().decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    if (name === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(name)) {
      const lNameLen = readU16(localOffset + 26);
      const lExtraLen = readU16(localOffset + 28);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const comp = bytes.subarray(dataStart, dataStart + compSize);
      if (method === 8) {
        const ds = new DecompressionStream("deflate-raw" as CompressionFormat);
        const buf = await new Response(new Blob([comp as BlobPart]).stream().pipeThrough(ds)).arrayBuffer();
        entries.set(name, new Uint8Array(buf));
      } else if (method === 0) {
        entries.set(name, comp);
      } else {
        throw new Error("Metode kompresi berkas Excel tidak didukung browser ini.");
      }
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }

  const decodeXmlText = (raw: string): string => raw
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, num) => String.fromCharCode(Number(num)))
    .replace(/&amp;/g, "&");

  const shared: string[] = [];
  const sharedXml = entries.get("xl/sharedStrings.xml");
  if (sharedXml) {
    const xml = new TextDecoder().decode(sharedXml);
    for (const si of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      shared.push([...si[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((m) => decodeXmlText(m[1])).join(""));
    }
  }

  const sheetName = [...entries.keys()].filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];
  if (!sheetName) throw new Error("Lembar kerja Excel tidak ditemukan pada berkas.");
  const sheetXml = new TextDecoder().decode(entries.get(sheetName)!);

  const colIndex = (ref: string): number => {
    const m = ref.match(/^[A-Za-z]+/);
    if (!m) return 0;
    let n = 0;
    for (const ch of m[0].toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  };

  const outLines: string[] = [];
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells: string[] = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cellMatch[1];
      const idx = colIndex(attrs.match(/r="([^"]+)"/)?.[1] ?? "");
      while (cells.length <= idx) cells.push("");
      const inner = cellMatch[2];
      const typeAttr = attrs.match(/t="([^"]+)"/)?.[1] ?? "";
      const vText = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? "";
      const isText = [...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((m) => decodeXmlText(m[1])).join("");
      cells[idx] = typeAttr === "s" ? (shared[Number(vText)] ?? "") : typeAttr === "inlineStr" ? isText : decodeXmlText(vText);
    }
    if (cells.some((c) => c.trim() !== "")) outLines.push(cells.map((c) => c.replace(/[\t\r\n]+/g, " ").trim()).join("\t"));
    if (outLines.length >= 5000) break;
  }
  if (outLines.length === 0) throw new Error("Lembar kerja Excel kosong atau tidak berisi data.");
  return outLines.join("\n");
}
