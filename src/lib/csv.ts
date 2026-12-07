/** Parser CSV ringan (mendukung tanda kutip, koma/titik koma, dan BOM). */

export function detectDelimiter(text: string): "," | ";" {
  const firstLine = text.split(/\r?\n/)[0] ?? "";
  const semis = (firstLine.match(/;/g) ?? []).length;
  const commas = (firstLine.match(/,/g) ?? []).length;
  return semis > commas ? ";" : ",";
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
  const nameIdx = keys.findIndex((k) => NAME_KEYS.includes(k));
  const identityIdx = keys.findIndex((k) => IDENTITY_KEYS.includes(k));
  const classIdx = keys.findIndex((k) => CLASS_KEYS.includes(k));
  if (nameIdx < 0 || identityIdx < 0) {
    return { rows: [], errors: [{ line: 1, message: "Kolom wajib tidak ditemukan. Sertakan kolom 'nama' dan 'NUPTK/NIK' (guru) atau 'NISN' (siswa)." }], headers };
  }
  const rows: CsvPersonRow[] = [];
  const seen = new Map<string, number>();
  for (let i = 1; i < table.length; i++) {
    const r = table[i];
    const line = i + 1;
    const name = (r[nameIdx] ?? "").trim();
    const identity = (r[identityIdx] ?? "").replace(/\D/g, "");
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
