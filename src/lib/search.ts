import { JOURNAL_INDEXES } from "@/src/data/programs";
import { researches } from "@/src/data/research";
import { Filters, Research } from "@/src/types/research";

export const emptyFilters: Filters = {
  studyPrograms: [],
  years: [],
  publicationTypes: [],
  topics: [],
  methods: [],
};

export function countActiveFilters(f: Filters): number {
  return (
    f.studyPrograms.length +
    f.years.length +
    f.publicationTypes.length +
    f.topics.length +
    f.methods.length
  );
}

const KNOWN_INDEXES: readonly string[] = JOURNAL_INDEXES;

/**
 * Saring daftar penelitian berdasarkan kata kunci dan filter multi-select.
 * Dipakai oleh Jelajahi (`searchResearches`) dan profil peneliti (`peneliti/[name]`).
 */
export function filterResearches(list: Research[], query: string, filters: Filters): Research[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const topics = filters.topics.map((t) => t.toLowerCase());
  const methods = filters.methods.map((m) => m.toLowerCase());

  return list.filter((r) => {
    if (filters.studyPrograms.length && !filters.studyPrograms.includes(r.studyProgram)) return false;
    if (filters.years.length && !filters.years.includes(String(r.year))) return false;
    if (filters.publicationTypes.length) {
      const matched = filters.publicationTypes.some((pt) =>
        pt === "Lainnya" ? !KNOWN_INDEXES.includes(r.journalIndex) : r.journalIndex === pt,
      );
      if (!matched) return false;
    }
    if (topics.length && !r.keywords.some((k) => topics.includes(k.toLowerCase()))) return false;
    if (methods.length && !methods.some((m) => r.method.toLowerCase().includes(m))) return false;

    if (words.length === 0) return true;
    const haystack = [
      r.title,
      r.abstract,
      r.author,
      ...(r.authors || []),
      r.studyProgram,
      r.journal,
      r.journalIndex,
      ...r.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}

// Semua pencarian lewat sini, jadi saat backend siap cukup ganti isi fungsi ini dengan panggilan API.
export function searchResearches(query: string, filters: Filters): Research[] {
  return filterResearches(researches, query, filters);
}

export function uniqueYears(list: Research[] = researches): string[] {
  return [...new Set(list.map((r) => String(r.year)))].sort((a, b) => Number(b) - Number(a));
}

export function uniqueTopics(list: Research[] = researches): string[] {
  return [...new Set(list.flatMap((r) => r.keywords))].sort((a, b) => a.localeCompare(b));
}

export type Researcher = {
  name: string;
  institution: string;
  count: number;
  programs: string[];
  keywords: string[];
};

export function getResearchers(): Researcher[] {
  const map = new Map<string, Researcher>();
  for (const r of researches) {
    const cur = map.get(r.author);
    if (cur) {
      cur.count += 1;
      if (!cur.programs.includes(r.studyProgram)) cur.programs.push(r.studyProgram);
      for (const kw of r.keywords) {
        if (!cur.keywords.includes(kw)) cur.keywords.push(kw);
      }
    } else {
      map.set(r.author, {
        name: r.author,
        institution: r.institution,
        count: 1,
        programs: [r.studyProgram],
        keywords: [...r.keywords],
      });
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function countByProgram(program: string): number {
  return researches.filter((r) => r.studyProgram === program).length;
}
