import { Currency, Journal, journals as localJournals } from "@/src/data/journals";
import { indexGroup, indexLabel } from "@/src/lib/format";
import { supabase } from "@/src/lib/supabase";

export type JournalFeeCurrencyFilter = "all" | Currency;

export type JournalFilters = {
  indexes: string[];                     // Sinta 1..6, Q1..Q4
  publishMonths: string[];               // Januari..Desember
  feeCurrency: JournalFeeCurrencyFilter; // "all" | "IDR" | "USD"
  feeMin: string;                        // batas bawah biaya publikasi (teks angka)
  feeMax: string;                        // batas atas biaya publikasi (teks angka)
};

export const emptyJournalFilters: JournalFilters = {
  indexes: [],
  publishMonths: [],
  feeCurrency: "all",
  feeMin: "",
  feeMax: "",
};

/** Parse teks input angka (mengabaikan pemisah titik/koma/spasi). */
export function parseFeeInput(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

export function countActiveJournalFilters(f: JournalFilters): number {
  const hasFeeRange = parseFeeInput(f.feeMin) !== null || parseFeeInput(f.feeMax) !== null;
  return (
    f.indexes.length +
    f.publishMonths.length +
    (f.feeCurrency !== "all" ? 1 : 0) +
    (hasFeeRange ? 1 : 0)
  );
}

/**
 * Saring daftar jurnal berdasarkan kata kunci, chip grup cepat (Semua/Scopus/Sinta),
 * indeks Sinta/Scopus, bulan publikasi, dan rentang biaya publikasi.
 */
export function filterJournals(
  list: Journal[],
  query: string,
  group: "Semua" | "Scopus" | "Sinta",
  filters: JournalFilters,
): Journal[] {
  const q = query.trim().toLowerCase();
  const minFee = parseFeeInput(filters.feeMin);
  const maxFee = parseFeeInput(filters.feeMax);

  return list.filter((j) => {
    if (group !== "Semua" && indexGroup(j.index) !== group) return false;
    if (filters.indexes.length && !filters.indexes.includes(j.index)) return false;
    if (
      filters.publishMonths.length &&
      !j.publishMonths.some((m) => filters.publishMonths.includes(m))
    ) {
      return false;
    }
    if (filters.feeCurrency !== "all" && j.feeCurrency !== filters.feeCurrency) return false;
    if (minFee !== null && j.feeAmount < minFee) return false;
    if (maxFee !== null && j.feeAmount > maxFee) return false;

    if (!q) return true;
    return [j.name, j.publisher, j.scope, j.index, indexLabel(j.index), ...j.topics]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

type JournalRow = {
  id: string;
  name: string;
  issn: string | null;
  e_issn: string | null;
  index: string;
  publisher: string | null;
  scope: string | null;
  publish_months: string[] | null;
  frequency: string | null;
  fee_amount: number | null;
  fee_currency: string | null;
  access_type: string | null;
  language: string | null;
  country: string | null;
  website: string | null;
  topics: string[] | null;
  description: string | null;
};

function fromRow(r: JournalRow): Journal {
  const fallback = localJournals.find((j) => j.id === r.id || j.name === r.name);
  const currency: Currency =
    r.fee_currency === "USD"
      ? "USD"
      : r.fee_currency === "IDR"
        ? "IDR"
        : fallback?.feeCurrency ?? "IDR";

  return {
    id: r.id,
    name: r.name,
    issn: r.issn ?? undefined,
    eIssn: r.e_issn ?? undefined,
    index: r.index,
    publisher: r.publisher ?? "-",
    scope: r.scope ?? "-",
    publishMonths:
      r.publish_months && r.publish_months.length > 0
        ? r.publish_months
        : fallback?.publishMonths ?? ["Juni", "Desember"],
    feeAmount: typeof r.fee_amount === "number" ? r.fee_amount : fallback?.feeAmount ?? 0,
    feeCurrency: currency,
    accessType: r.access_type ?? "-",
    language: r.language ?? "-",
    country: r.country ?? "-",
    website: r.website ?? undefined,
    topics: r.topics ?? [],
    description: r.description ?? "",
  };
}

/**
 * Ambil daftar jurnal. Urutan: Supabase (tabel `journals`) -> fallback data dummy lokal.
 * Fallback dipakai jika tabel belum dibuat, kosong, atau request gagal.
 */
export async function fetchJournals(): Promise<{ data: Journal[]; source: "supabase" | "dummy" }> {
  try {
    const { data, error } = await supabase.from("journals").select("*").order("name");
    if (!error && data && data.length > 0) {
      return { data: (data as JournalRow[]).map(fromRow), source: "supabase" };
    }
  } catch {
    // abaikan, pakai data dummy
  }
  return { data: localJournals, source: "dummy" };
}
