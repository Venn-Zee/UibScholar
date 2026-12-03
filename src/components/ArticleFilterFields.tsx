import { MultiSelect } from "@/src/components/ui/MultiSelect";
import { useT } from "@/src/context/language";
import { PUBLICATION_TYPES, RESEARCH_METHODS, STUDY_PROGRAMS } from "@/src/data/programs";
import { indexLabel } from "@/src/lib/format";
import { uniqueTopics, uniqueYears } from "@/src/lib/search";
import { Filters } from "@/src/types/research";
import { useMemo } from "react";

type Props = {
  draft: Filters;
  onPatch: (patch: Partial<Filters>) => void;
};

/**
 * Lima kolom filter artikel (semua pilihan ganda dengan pencarian dinamis).
 * Dipakai bersama oleh halaman Filter artikel (Jelajahi) dan profil peneliti.
 */
export function ArticleFilterFields({ draft, onPatch }: Props) {
  const { t } = useT();
  const yearOptions = useMemo(() => uniqueYears(), []);
  const topicOptions = useMemo(() => uniqueTopics(), []);

  return (
    <>
      <MultiSelect
        label={t("Program Studi")}
        values={draft.studyPrograms}
        options={STUDY_PROGRAMS}
        onChange={(v) => onPatch({ studyPrograms: v })}
        searchPlaceholder={t("Cari program studi...")}
      />
      <MultiSelect
        label={t("Tahun Publikasi")}
        values={draft.years}
        options={yearOptions}
        onChange={(v) => onPatch({ years: v })}
        searchPlaceholder={t("Cari tahun...")}
      />
      <MultiSelect
        label={t("Jenis Publikasi / Indexing")}
        values={draft.publicationTypes}
        options={PUBLICATION_TYPES}
        formatOption={(v) => t(indexLabel(v))}
        onChange={(v) => onPatch({ publicationTypes: v })}
        searchPlaceholder={t("Cari indeks...")}
      />
      <MultiSelect
        label={t("Topik")}
        values={draft.topics}
        options={topicOptions}
        onChange={(v) => onPatch({ topics: v })}
        searchPlaceholder={t("Cari topik...")}
      />
      <MultiSelect
        label={t("Metode Penelitian")}
        values={draft.methods}
        options={RESEARCH_METHODS}
        onChange={(v) => onPatch({ methods: v })}
        searchPlaceholder={t("Cari metode penelitian...")}
      />
    </>
  );
}
