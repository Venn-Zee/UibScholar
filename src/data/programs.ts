export const STUDY_PROGRAMS = [
  "Akuntansi",
  "Manajemen",
  "Teknik Sipil",
  "Hukum",
  "Pariwisata",
  "Sistem Informasi",
  "Teknik Informatika",
] as const;

export const JOURNAL_INDEXES = [
  "Sinta 1",
  "Sinta 2",
  "Sinta 3",
  "Sinta 4",
  "Sinta 5",
  "Sinta 6",
  "Q1",
  "Q2",
  "Q3",
  "Q4",
] as const;

export const PUBLICATION_TYPES = [
  ...JOURNAL_INDEXES,
  "Lainnya",
] as const;

export const RESEARCH_METHODS = [
  "Kualitatif",
  "Kuantitatif",
  "Mixed Methods",
  "Eksperimental",
  "Studi Kasus",
  "Deskriptif",
  "Yuridis Normatif",
  "Yuridis Empiris",
  "R&D",
  "Survei",
] as const;

export const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;
