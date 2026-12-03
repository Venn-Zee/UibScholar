/**
 * Hapus gelar akademik dari nama untuk ditampilkan.
 * "Herman, S.Kom., M.Kom." → "Herman" · "Dr. Budi Santoso, M.T." → "Budi Santoso"
 * Data asli tidak diubah (gelar masih dipakai internal untuk membedakan dosen/mahasiswa).
 */
export function stripTitles(name: string): string {
  if (!name) return name;
  return name
    .split(",")[0]
    .replace(/^((Prof|Dr|Ir|Drs|Dra)\.?\s+)+/i, "")
    .trim();
}

/** Label lengkap indexing. Scopus memakai kuartil: "Q1" → "Scopus Q1". */
export function indexLabel(journalIndex: string): string {
  return /^Q[1-4]$/i.test(journalIndex.trim()) ? `Scopus ${journalIndex.trim().toUpperCase()}` : journalIndex;
}

/** Kelompok indexing: "Scopus" (Q1–Q4) atau "Sinta" atau "Lainnya". */
export function indexGroup(journalIndex: string): "Scopus" | "Sinta" | "Lainnya" {
  if (/^Q[1-4]$/i.test(journalIndex.trim())) return "Scopus";
  if (/^Sinta/i.test(journalIndex.trim())) return "Sinta";
  return "Lainnya";
}

/**
 * Singkat nama indeks jurnal menjadi kode ringkas untuk ditampilkan di thumbnail.
 * Contoh: "Sinta 4" → "S4", "Q1" → "Q1", "Scopus" → "SC"
 */
export function abbreviateJournalIndex(journalIndex: string): string {
  const s = journalIndex.trim();
  const sintaMatch = s.match(/Sinta\s*(\d+)/i);
  if (sintaMatch) return `S${sintaMatch[1]}`;
  const qMatch = s.match(/^Q(\d+)$/i);
  if (qMatch) return `Q${qMatch[1]}`;
  if (/scopus/i.test(s)) return "SC";
  if (/wos|web of science/i.test(s)) return "WS";
  return s.slice(0, 2).toUpperCase();
}

/**
 * Warna kotak indexing sesuai kuartil Scopus (Q1–Q4) dan peringkat Sinta (S1–S6).
 * - Scopus: Q1 hijau, Q2 kuning, Q3 oren, Q4 merah.
 * - Sinta : S1 hijau, S2 hijau ke kuning, S3 kuning, S4 kuning ke oren, S5 oren, S6 oren ke merah.
 */
export function indexColor(journalIndex: string): string {
  const s = journalIndex.trim().toLowerCase();
  if (/^(scopus\s*)?q1$/.test(s) || /^s(inta)?\s*1$/.test(s)) return "#16A34A"; // Hijau
  if (/^s(inta)?\s*2$/.test(s)) return "#65A30D"; // Hijau agak ke kuning
  if (/^(scopus\s*)?q2$/.test(s) || /^s(inta)?\s*3$/.test(s)) return "#E0AF00"; // Kuning
  if (/^s(inta)?\s*4$/.test(s)) return "#EC8400"; // Kuning ke oren
  if (/^(scopus\s*)?q3$/.test(s) || /^s(inta)?\s*5$/.test(s)) return "#EA580C"; // Oren
  if (/^s(inta)?\s*6$/.test(s)) return "#E13C1A"; // Oren ke merah
  if (/^(scopus\s*)?q4$/.test(s)) return "#DC2626"; // Merah
  return "#4A80C4";
}

/**
 * Warna teks di dalam kotak indexing:
 * - Scopus (Q1–Q4): hitam (#111827) agar langsung berbeda dengan Sinta.
 * - Sinta (S1–S6) & lainnya: putih (#FFFFFF).
 */
export function indexTextColor(journalIndex: string): string {
  return indexGroup(journalIndex) === "Scopus" ? "#111827" : "#FFFFFF";
}

/** Warna subteks di bawah kode kotak indexing pada halaman detail. */
export function indexSubtextColor(journalIndex: string): string {
  return indexGroup(journalIndex) === "Scopus"
    ? "rgba(17,24,39,0.78)"
    : "rgba(255,255,255,0.82)";
}

/** Daftar nama penulis (tanpa gelar). */
function cleanAuthors(author: string, authors?: string[]): string[] {
  const list = authors && authors.length > 0 ? authors : author ? [author] : [];
  return list.map(stripTitles).filter(Boolean);
}

/**
 * Format nama penulis dalam gaya sitasi (citation style), tanpa gelar.
 * - 1 penulis : "Herman"
 * - 2 penulis : "Herman & Jessica S"
 * - 3+ penulis: "Herman, et al."
 * Jika hanya ada satu nama tanpa daftar penulis, ditambah "et al." karena karya ilmiah umumnya beregu.
 */
export function formatCitationAuthor(author: string, authors?: string[]): string {
  if (!authors?.length && /\b(et al|dkk)\b/i.test(author ?? "")) return author;

  const names = cleanAuthors(author, authors);
  if (names.length === 0) return "-";
  if (names.length === 1) return authors?.length ? names[0] : `${names[0]}, et al.`;
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]}, et al.`;
}

/**
 * Daftar penulis lengkap tanpa gelar, tanda "&" sebelum nama terakhir.
 * 1 penulis: "A" · 2 penulis: "A & B" · 3+ penulis: "A, B, & C"
 */
export function formatAuthorList(author: string, authors?: string[]): string {
  const names = cleanAuthors(author, authors);
  if (names.length === 0) return "-";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
}

/**
 * Ambil ID Google Scholar dari input ID langsung atau URL profil Google Scholar.
 * Contoh: "https://scholar.google.com/citations?user=A1B2C3&hl=id" → "A1B2C3"
 */
export function parseScholarId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/[?&]user=([^&#\s]+)/i);
  return match ? decodeURIComponent(match[1]).trim() : trimmed;
}

/** Format daftar nama bulan terbit sesuai bahasa aktif. */
export function formatPublishMonths(
  months: string[],
  t: (key: string) => string,
): string {
  if (!months || months.length === 0) return "-";
  return months.map((m) => t(m)).join(", ");
}

/** Simbol mata uang yang tampil menyatu dengan nominal (di luar kotak kode mata uang). */
export function currencySymbol(currency: string): string {
  switch (currency.trim().toUpperCase()) {
    case "IDR":
      return "Rp ";
    case "USD":
      return "$";
    case "SGD":
      return "S$";
    case "JPY":
      return "¥";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
    case "MYR":
      return "RM ";
    default:
      return "";
  }
}

/** Format angka biaya publikasi (pemisah ribuan titik untuk IDR/EUR, koma untuk mata uang lain). */
export function formatFeeAmount(amount: number, currency: string): string {
  const rounded = Math.max(0, Math.round(amount));
  const code = currency.trim().toUpperCase();
  const sep = code === "IDR" || code === "EUR" ? "." : ",";
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/** Format simbol + nominal, mis. "Rp 350.000", "$450", "S$450", "¥50,000". */
export function formatFeeWithSymbol(amount: number, currency: string): string {
  return `${currencySymbol(currency)}${formatFeeAmount(amount, currency)}`;
}

/** Format teks biaya publikasi lengkap untuk ekspor / tampilan teks polos. */
export function formatFeeText(
  amount: number,
  currency: string,
  t: (key: string) => string,
): string {
  const code = currency.trim().toUpperCase();
  if (amount <= 0) {
    return `${code} 0 (${t("Gratis")})`;
  }
  return `${code} ${formatFeeAmount(amount, code)}`;
}
